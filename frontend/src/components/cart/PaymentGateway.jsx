import React, { useState } from "react";
import axios from "axios";
import RazorpayButton from "./RazorpayButton";

const BASE = import.meta.env.VITE_BACKEND_URL;

const PaymentGateway = ({ checkoutId, amount, onSuccess, onError }) => {
    const [payingTestCard, setPayingTestCard] = useState(false);

    const handlePayWithTestCard = async () => {
        setPayingTestCard(true);
        try {
            const paymentDetails = JSON.stringify({
                method: "RAZORPAY_DEV_TEST_CARD",
                last4: "1007",
                cardHolder: "AAA",
            });

            await axios.put(
                `${BASE}/api/checkout/${checkoutId}/pay`,
                paymentDetails,
                {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
                    },
                }
            );

            onSuccess({
                method: "RAZORPAY_DEV_TEST_CARD",
                last4: "1007",
            });
        } catch (err) {
            console.error("Test card payment error:", err);
            onError(err);
            setPayingTestCard(false);
        }
    };

    return (
        <div className="border border-gray-200 rounded-xl bg-white shadow-sm p-5 space-y-4">
            {/* Development Mode Option attached directly to Razorpay */}
            <div
                className="rounded-lg border border-orange-200 p-3.5 text-center space-y-2"
                style={{
                    backgroundImage:
                        "repeating-linear-gradient(-45deg, #fff7ed, #fff7ed 10px, #ffedd5 10px, #ffedd5 20px)",
                }}
            >
                <p className="text-sm font-semibold text-orange-600">
                    Development mode
                </p>
                <p className="text-xs text-gray-600">
                    Test Card: <span className="font-mono font-medium">4100 2800 0000 1007</span> · 12/28 · CVV 788 · AAA
                </p>
                <button
                    type="button"
                    onClick={handlePayWithTestCard}
                    disabled={payingTestCard}
                    className="w-full py-2 px-4 bg-white border border-gray-200 rounded-lg text-sm font-semibold text-gray-800 shadow-sm hover:bg-gray-50 disabled:opacity-50 transition-colors cursor-pointer"
                >
                    {payingTestCard
                        ? "Processing test payment..."
                        : `Pay with test card (₹${amount?.toLocaleString("en-IN")})`}
                </button>
            </div>

            <div className="flex items-center gap-3">
                <hr className="flex-1 border-gray-200" />
                <span className="text-xs text-gray-400 uppercase">or</span>
                <hr className="flex-1 border-gray-200" />
            </div>

            {/* Standard Razorpay Checkout */}
            <div>
                <RazorpayButton
                    checkoutId={checkoutId}
                    amount={amount}
                    onSuccess={onSuccess}
                    onError={onError}
                />
                <p className="text-xs text-gray-400 mt-2 text-center">
                    Powered by Razorpay · UPI · Cards · NetBanking · Wallets
                </p>
            </div>
        </div>
    );
};

export default PaymentGateway;
