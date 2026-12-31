const express = require("express");
const Checkout = require("../models/checkout");
const Cart = require("../models/cart");
const Product = require("../models/Product");
const router = express.Router();
const Order = require("../models/order");
const { protect } = require("../middleware/authMiddleware");
const { capturePaypalOrder, fetchPaypalOrder } = require("../config/paypal");

//@route post /api/checkout
//@desc create checkout session
//@access private
router.post("/", protect, async (req, res) => {
    // Safety check for req.body existence
    if (!req.body) {
        return res.status(400).json({ message: "Request body is missing. Ensure you are sending JSON." });
    }

    const { checkoutItems, shippingAddress, paymentMethod } = req.body;

    if (!checkoutItems || checkoutItems.length === 0) {
        return res.status(400).json({ message: "Checkout items are required" });
    }

    try {
        // Build the items and the total from the database, never from the browser.
        const items = [];
        let totalPrice = 0;

        for (const item of checkoutItems) {
            const quantity = Number(item.quantity);

            if (!Number.isInteger(quantity) || quantity < 1) {
                return res.status(400).json({ message: "Quantity must be a whole number of 1 or more" });
            }

            const product = await Product.findById(item.productId).catch(() => null);
            if (!product) {
                return res.status(400).json({ message: "One of the products in your cart no longer exists" });
            }

            if (!product.images || product.images.length === 0) {
                return res.status(400).json({ message: `Product has no image: ${product.name}` });
            }

            items.push({
                productId: product._id,
                name: product.name,
                image: product.images[0]?.url || product.images[0],
                price: product.price,
                quantity: quantity,
                size: item.size || "M",
                color: item.color || "Black",
            });

            totalPrice += product.price * quantity;
        }

        totalPrice = Math.round(totalPrice * 100) / 100;

        const newCheckout = await Checkout.create({
            user: req.user.id,
            checkoutItems: items,
            shippingAddress,
            paymentMethod,
            totalPrice,
            paymentStatus: "pending",
            isPaid: false,
        });

        console.log(`Checkout created for user ${req.user.id}`);
        res.status(201).json(newCheckout);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

//@route put /api/checkout/:id/pay
//@desc capture the PayPal payment on the server and mark the checkout paid
//@access private
router.put("/:id/pay", protect, async (req, res) => {
    const { paypalOrderId } = req.body || {};

    if (!paypalOrderId) {
        return res.status(400).json({ message: "paypalOrderId is required" });
    }

    try {
        const checkout = await Checkout.findById(req.params.id);
        if (!checkout) {
            return res.status(404).json({ message: "Checkout not found" });
        }

        if (checkout.user.toString() !== req.user.id) {
            return res.status(403).json({ message: "This checkout belongs to another user" });
        }

        // Already paid: give back the checkout and do not charge PayPal twice.
        if (checkout.isPaid) {
            return res.status(200).json(checkout);
        }

        const usedElsewhere = await Checkout.findOne({ paypalOrderId });
        if (usedElsewhere && usedElsewhere._id.toString() !== checkout._id.toString()) {
            return res.status(400).json({ message: "This PayPal payment was already used" });
        }

        // Capture on the server with the server's PayPal credentials.
        let captured;
        try {
            captured = await capturePaypalOrder(paypalOrderId);
        } catch (error) {
            console.log("PayPal capture failed:", error.response ? error.response.data : error.message);
            return res.status(400).json({ message: "PayPal could not capture this payment" });
        }

        if (!captured || captured.status !== "COMPLETED") {
            return res.status(400).json({ message: "PayPal has not completed this payment" });
        }

        const unit = captured.purchase_units && captured.purchase_units[0];
        const capture = unit && unit.payments && unit.payments.captures && unit.payments.captures[0];

        if (!capture) {
            return res.status(400).json({ message: "PayPal returned no captured amount" });
        }

        if (capture.amount.currency_code !== "USD") {
            return res.status(400).json({ message: "Payment currency must be USD" });
        }

        const paidAmount = Number(capture.amount.value);
        if (Math.abs(paidAmount - checkout.totalPrice) > 0.01) {
            return res.status(400).json({ message: "Paid amount does not match the checkout total" });
        }

        // PayPal does not always return custom_id in the same place: the capture
        // object normally carries it, and some responses put it on the purchase
        // unit. Read both, then ask PayPal for the order itself as a last resort.
        const expectedCheckoutId = checkout._id.toString();
        let receivedCustomId = unit.custom_id || capture.custom_id || null;

        if (!receivedCustomId) {
            try {
                const order = await fetchPaypalOrder(paypalOrderId);
                const orderUnit = order && order.purchase_units && order.purchase_units[0];
                receivedCustomId = (orderUnit && orderUnit.custom_id) || null;
            } catch (error) {
                console.log("Could not read the PayPal order back:", error.response ? error.response.data : error.message);
            }
        }

        // Nothing to compare against: say so, instead of claiming a mismatch.
        if (!receivedCustomId) {
            return res.status(400).json({
                message: "PayPal did not return the checkout id on this payment, so it could not be matched to a checkout. Nothing was marked paid.",
                reason: "custom_id missing",
                paypalOrderId,
                expectedCheckoutId,
            });
        }

        if (receivedCustomId !== expectedCheckoutId) {
            return res.status(400).json({
                message: "This payment belongs to a different checkout.",
                reason: "custom_id mismatch",
                paypalOrderId,
                receivedCustomId,
                expectedCheckoutId,
            });
        }

        checkout.paymentStatus = "paid";
        checkout.isPaid = true;
        checkout.paidAt = Date.now();
        checkout.paypalOrderId = paypalOrderId;
        checkout.paymentDetails = captured;
        await checkout.save();

        res.status(200).json(checkout);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

//@route post /api/checkout/:id/finalize
//@desc confirm checkout and convert to order after payment confirmation
//@access private
router.post("/:id/finalize", protect, async (req, res) => {
    try {
        const checkout = await Checkout.findById(req.params.id);
        if (!checkout) {
            return res.status(404).json({ message: "Checkout not found" });
        }

        if (checkout.user.toString() !== req.user.id) {
            return res.status(403).json({ message: "This checkout belongs to another user" });
        }

        if (checkout.isPaid && !checkout.isFinalized) {
            // Convert checkout to Final Order
            const finalOrder = await Order.create({
                user: checkout.user,
                orderItems: checkout.checkoutItems.map(item => ({
                    productId: item.productId,
                    name: item.name,
                    image: item.image,
                    price: item.price,
                    quantity: item.quantity || 1, // Ensure quantity exists
                    size: item.size || "M",       // Default size if not provided
                    color: item.color || "Black"  // Default color if not provided
                })),
                shippingAddress: checkout.shippingAddress,
                paymentMethod: checkout.paymentMethod,
                totalPrice: checkout.totalPrice,
                paymentStatus: checkout.paymentStatus,
                isPaid: checkout.isPaid,
                paidAt: checkout.paidAt,
                status: "processing"
            });

            // Mark checkout as finalized
            checkout.isFinalized = true;
            checkout.finalizedAt = Date.now();
            await checkout.save();

            // DELETE the cart associated with the user after successful order
            await Cart.findOneAndDelete({ user: req.user.id });

            res.status(200).json(finalOrder);
        } else if (!checkout.isPaid) {
            return res.status(400).json({ message: "Checkout not paid" });
        } else if (checkout.isFinalized) {
            return res.status(400).json({ message: "Checkout already finalized" });
        } else {
            return res.status(400).json({ message: "Invalid checkout status" });
        }
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

module.exports = router;
