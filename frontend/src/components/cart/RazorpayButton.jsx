import React, { useState } from "react";
import axios from "axios";

const BASE = import.meta.env.VITE_BACKEND_URL;

/**
 * RazorpayButton
 *
 * Props:
 *   checkoutId  – UUID of the backend Checkout record
 *   amount      – total price in INR (number)
 *   onSuccess   – called with razorpay response after signature verified
 *   onError     – called with error object on failure
 */
const RazorpayButton = ({ checkoutId, amount, onSuccess, onError }) => {
    const [loading, setLoading] = useState(false);

    const loadScript = () =>
        new Promise((resolve) => {
            if (document.getElementById("razorpay-script")) {
                resolve(true);
                return;
            }
            const script = document.createElement("script");
            script.id = "razorpay-script";
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });

    const handlePay = async () => {
        setLoading(true);
        try {
            // 1. Load Razorpay SDK
            const sdkLoaded = await loadScript();
            if (!sdkLoaded) {
                throw new Error("Failed to load Razorpay SDK. Check your internet connection.");
            }

            // 2. Create Razorpay order on backend
            const { data: orderData } = await axios.post(
                `${BASE}/api/payments/razorpay/create-order`,
                { checkoutId, amount, currency: "INR" },
                { headers: { Authorization: `Bearer ${localStorage.getItem("userToken")}` } }
            );

            // 3. Open Razorpay popup
            const options = {
                key: orderData.key,
                amount: orderData.amount * 100,   // paise
                currency: orderData.currency,
                name: "Rabbit Store",
                description: "Order Payment",
                order_id: orderData.razorpayOrderId,
                handler: async (response) => {
                    // 4. Verify signature on backend
                    try {
                        const { data: verifyData } = await axios.post(
                            `${BASE}/api/payments/razorpay/verify`,
                            {
                                checkoutId,
                                razorpayOrderId: response.razorpay_order_id,
                                razorpayPaymentId: response.razorpay_payment_id,
                                razorpaySignature: response.razorpay_signature,
                            },
                            { headers: { Authorization: `Bearer ${localStorage.getItem("userToken")}` } }
                        );

                        if (verifyData.verified) {
                            onSuccess(response);
                        } else {
                            onError(new Error("Payment verification failed"));
                        }
                    } catch (verifyErr) {
                        console.error("Verification error:", verifyErr);
                        onError(verifyErr);
                    }
                },
                prefill: {
                    name: "",
                    email: "",
                    contact: "",
                },
                theme: {
                    color: "#ea2e0e",   // rabbit-red
                },
                modal: {
                    ondismiss: () => {
                        setLoading(false);
                    },
                },
            };

            const rzp = new window.Razorpay(options);
            rzp.on("payment.failed", (resp) => {
                console.error("Payment failed:", resp.error);
                onError(new Error(resp.error.description));
                setLoading(false);
            });
            rzp.open();
        } catch (err) {
            console.error("Razorpay error:", err);
            onError(err);
            setLoading(false);
        }
    };

    return (
        <button
            type="button"
            onClick={handlePay}
            disabled={loading}
            className={`w-full py-3 rounded font-semibold text-white transition-colors duration-150
                ${loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-rabbit-red hover:bg-red-700 cursor-pointer"
                }`}
        >
            {loading ? "Opening Payment..." : "Pay with Razorpay"}
        </button>
    );
};

export default RazorpayButton;

