import React, { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FiMessageSquare, FiX, FiSend } from "react-icons/fi";
import ReactMarkdown from "react-markdown";

// The chat reply arrives as newline-delimited JSON: one event per line, streamed.
//   {"type":"text","text":"..."}      a piece of the answer
//   {"type":"products","products":[]} the products the answer is talking about
//   {"type":"error","message":"..."}  generation broke part way through
// Anything that does not parse as an event is treated as plain text, so an older
// server (or a proxy that mangles the body) still shows its answer.
const parseChatEvent = (line) => {
    const trimmed = line.trim();
    if (!trimmed) return null;
    try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === "object" && typeof parsed.type === "string") {
            return parsed;
        }
    } catch {
        // fall through to plain text
    }
    return { type: "text", text: line };
};

const ProductCard = ({ product, onOpen }) => (
    <Link
        to={`/product/${product._id}`}
        onClick={onOpen}
        className="w-32 shrink-0 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden block"
    >
        <div className="w-full h-24 bg-gray-100 overflow-hidden">
            {product.image ? (
                <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className="w-full h-full object-cover"
                />
            ) : (
                <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">
                    No image
                </div>
            )}
        </div>
        <div className="p-2">
            <p className="text-[11px] font-medium text-gray-900 leading-snug line-clamp-2">{product.name}</p>
            <p className="text-[11px] font-bold text-[#A38EAD] mt-1">
                $ {Number(product.price || 0).toFixed(2)}
            </p>
        </div>
    </Link>
);

const ChatSidebar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: "assistant", content: "Hi there! I'm your NexCart AI assistant. How can I help you today?" }
    ]);
    const [inputText, setInputText] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const messagesEndRef = useRef(null);
    const cart = useSelector((state) => state.cart || {});

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen]);

    const handleSendMessage = async (e, textOverride = null) => {
        if (e) e.preventDefault();

        const text = textOverride || inputText;
        if (!text.trim()) return;

        const userMessage = { role: "user", content: text };
        const newMessages = [...messages, userMessage];

        setMessages(newMessages);
        setInputText("");
        setIsLoading(true);

        let assistantReply = "";
        let assistantProducts = [];

        const updateAssistantMessage = (extra = {}) => {
            setMessages((prev) => {
                const next = [...prev];
                const last = next[next.length - 1];
                if (!last || last.role !== "assistant") return next;
                next[next.length - 1] = {
                    ...last,
                    content: assistantReply,
                    products: assistantProducts,
                    ...extra
                };
                return next;
            });
        };

        const handleEvent = (event) => {
            if (!event) return;
            if (event.type === "text" && typeof event.text === "string") {
                assistantReply += event.text;
                updateAssistantMessage();
            } else if (event.type === "products" && Array.isArray(event.products)) {
                assistantProducts = event.products;
                updateAssistantMessage();
            } else if (event.type === "error") {
                console.error("Chat stream error:", event.message);
                updateAssistantMessage({ streamError: event.message || "The answer stopped early." });
            }
        };

        try {
            const apiBaseURL = import.meta.env.DEV ? "http://localhost:9000" : (import.meta.env.VITE_API_URL || "");

            const response = await fetch(`${apiBaseURL}/api/chat`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: newMessages,
                    cart: cart
                })
            });

            if (!response.ok) {
                throw new Error("Network error from chat API");
            }

            setMessages((prev) => [...prev, { role: "assistant", content: "", products: [] }]);
            setIsLoading(false); // streaming starts

            const reader = response.body.getReader();
            const decoder = new TextDecoder("utf-8");
            let buffer = "";

            while (true) {
                const { value, done } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split("\n");
                // The last piece has no newline yet, so it may be half an event.
                buffer = lines.pop();
                lines.forEach((line) => handleEvent(parseChatEvent(line)));
            }

            buffer += decoder.decode();
            if (buffer.trim()) {
                handleEvent(parseChatEvent(buffer));
            }

            // A reply with no text and no products is a dead stream, not an answer.
            if (!assistantReply.trim() && assistantProducts.length === 0) {
                updateAssistantMessage({
                    content: "I didn't get an answer back. Please try again.",
                    streamError: null
                });
            }
        } catch (error) {
            console.error("Failed to send message:", error);
            setIsLoading(false);
            if (assistantReply.trim()) {
                // Keep the words that did arrive, and say the rest is missing.
                updateAssistantMessage({ streamError: "The connection dropped before the answer finished." });
            } else {
                setMessages((prev) => [
                    ...prev,
                    { role: "assistant", content: "Oops! Something went wrong connecting to the AI. Please try again." }
                ]);
            }
        }
    };

    const suggestedReplies = [
        "Track my order",
        "What's in my cart?",
        "Find me a product",
    ];

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 z-50 bg-[#A38EAD] text-white p-4 rounded-full shadow-2xl hover:scale-105 hover:shadow-[#A38EAD]/50 transition-all duration-300 ease-in-out"
            >
                <FiMessageSquare size={28} />
            </button>
        );
    }

    return (
        <div className="fixed top-2 bottom-2 right-2 h-[calc(100%-1rem)] w-[calc(100%-1rem)] sm:w-[400px] sm:top-4 sm:bottom-4 sm:right-4 sm:h-[calc(100%-2rem)] bg-white/90 backdrop-blur-xl shadow-2xl z-50 flex flex-col transform transition-transform duration-300 rounded-3xl border border-white/20">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-[#A38EAD] text-white shadow-md rounded-t-3xl">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md">
                        <FiMessageSquare size={20} />
                    </div>
                    <div>
                        <h3 className="font-semibold text-lg tracking-wide">Nexcart Assistant</h3>
                        <div className="flex items-center gap-1.5 opacity-80 text-xs">
                            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                            Online
                        </div>
                    </div>
                </div>
                <button
                    onClick={() => setIsOpen(false)}
                    className="p-2 hover:bg-white/20 rounded-full transition-colors"
                >
                    <FiX size={24} />
                </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-50/50">
                {messages.map((msg, index) => (
                    <div
                        key={index}
                        className={`flex flex-col gap-2 ${msg.role === "user" ? "items-end" : "items-start"}`}
                    >
                        <div
                            className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${
                                msg.role === "user"
                                    ? "bg-[#A38EAD] text-white rounded-br-none"
                                    : "bg-white text-gray-800 rounded-bl-none border border-gray-100"
                            }`}
                        >
                            {msg.role === "assistant" ? (
                                <div className="prose prose-sm leading-relaxed text-gray-800">
                                    <ReactMarkdown>
                                        {msg.content}
                                    </ReactMarkdown>
                                </div>
                            ) : (
                                <p className="text-[15px] leading-relaxed">{msg.content}</p>
                            )}
                        </div>

                        {msg.role === "assistant" && msg.products && msg.products.length > 0 && (
                            <div className="w-full">
                                <div className="flex gap-3 overflow-x-auto pb-1 -mx-1 px-1 hide-scrollbar">
                                    {msg.products.map((product) => (
                                        <ProductCard
                                            key={product._id}
                                            product={product}
                                            onOpen={() => setIsOpen(false)}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {msg.role === "assistant" && msg.streamError && (
                            <p className="text-[11px] text-red-500 px-1">{msg.streamError}</p>
                        )}
                    </div>
                ))}

                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-white rounded-2xl rounded-bl-none px-4 py-3 shadow-sm border border-gray-100 flex items-center gap-2">
                            <span className="w-2 h-2 bg-[#9caebb] rounded-full animate-bounce"></span>
                            <span className="w-2 h-2 bg-[#9caebb] rounded-full animate-bounce delay-100"></span>
                            <span className="w-2 h-2 bg-[#9caebb] rounded-full animate-bounce delay-200"></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Quick Replies */}
            {messages.length < 3 && (
                <div className="px-4 pb-2 flex flex-wrap gap-2">
                    {suggestedReplies.map((reply) => (
                        <button
                            key={reply}
                            onClick={() => handleSendMessage(null, reply)}
                            className="bg-[#A38EAD]/10 hover:bg-[#A38EAD]/20 text-[#A38EAD] text-xs px-3 py-1.5 rounded-full border border-[#A38EAD]/30 transition-colors shadow-sm font-medium"
                        >
                            {reply}
                        </button>
                    ))}
                </div>
            )}

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-gray-100 rounded-b-3xl">
                <form
                    onSubmit={handleSendMessage}
                    className="flex gap-2 items-end bg-gray-50 p-1.5 rounded-2xl border border-gray-200 focus-within:border-[#A38EAD] focus-within:ring-2 focus-within:ring-[#A38EAD]/30 transition-all"
                >
                    <textarea
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSendMessage(e);
                            }
                        }}
                        placeholder="Type a message..."
                        className="flex-1 max-h-32 min-h-[44px] bg-transparent text-sm resize-none focus:outline-none px-3 py-2.5 text-gray-700 placeholder-gray-400 font-medium"
                        rows={1}
                    />
                    <button
                        type="submit"
                        disabled={!inputText.trim() || isLoading}
                        className="p-3 bg-[#A38EAD] hover:bg-[#9caebb] text-white rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md mb-0.5 mr-0.5"
                    >
                        <FiSend size={18} />
                    </button>
                </form>
            </div>

        </div>
    );
};

export default ChatSidebar;
