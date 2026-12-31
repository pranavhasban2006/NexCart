const axios = require("axios");

// PayPal REST base URL. Use https://api-m.paypal.com for real payments.
const getBaseUrl = () => process.env.PAYPAL_API_BASE || "https://api-m.sandbox.paypal.com";

// Ask PayPal for an access token using the server's own client id and secret.
const getAccessToken = async () => {
    const auth = Buffer.from(
        `${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_SECRET}`
    ).toString("base64");

    const response = await axios.post(
        `${getBaseUrl()}/v1/oauth2/token`,
        "grant_type=client_credentials",
        {
            headers: {
                Authorization: `Basic ${auth}`,
                "Content-Type": "application/x-www-form-urlencoded",
            },
        }
    );

    return response.data.access_token;
};

// Capture the PayPal order on the server and return PayPal's own response.
// This throws if PayPal rejects the capture, so the caller decides what to do.
const capturePaypalOrder = async (paypalOrderId) => {
    const accessToken = await getAccessToken();

    const response = await axios.post(
        `${getBaseUrl()}/v2/checkout/orders/${paypalOrderId}/capture`,
        {},
        {
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
            },
        }
    );

    return response.data;
};

// Read a PayPal order back from PayPal. Used only as a fallback when the
// capture response does not carry the checkout id we stamped on the order.
const fetchPaypalOrder = async (paypalOrderId) => {
    const accessToken = await getAccessToken();

    const response = await axios.get(
        `${getBaseUrl()}/v2/checkout/orders/${paypalOrderId}`,
        {
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
            },
        }
    );

    return response.data;
};

module.exports = { capturePaypalOrder, fetchPaypalOrder };
