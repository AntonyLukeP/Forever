import React, { useState } from "react";
import axios from "axios";
import RazorpayButton from "./RazorpayButton";

const BASE = import.meta.env.VITE_BACKEND_URL;

const DEV_TEST_CARD = {
    cardNumber: "4100 2800 0000 1007",
    expiry: "12 / 28",
    cvc: "788",
    name: "AAA",
    country: "India",
};

const formatCardNumber = (value) => {
    const digits = value.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(.{4})/g, "$1 ").trim();
};

const formatExpiry = (value) => {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
};

const PaymentGateway = ({ checkoutId, amount, onSuccess, onError }) => {
    const [activeMethod, setActiveMethod] = useState("card"); // "card" | "razorpay"
    const [cardNumber, setCardNumber] = useState("");
    const [expiry, setExpiry] = useState("");
    const [cvc, setCvc] = useState("");
    const [cardName, setCardName] = useState("");
    const [country, setCountry] = useState("India");
    const [usingTestCard, setUsingTestCard] = useState(false);
    const [paying, setPaying] = useState(false);
    const [validationError, setValidationError] = useState("");

    const handleFillTestCard = () => {
        setActiveMethod("card");
        setCardNumber(DEV_TEST_CARD.cardNumber);
        setExpiry(DEV_TEST_CARD.expiry);
        setCvc(DEV_TEST_CARD.cvc);
        setCardName(DEV_TEST_CARD.name);
        setCountry(DEV_TEST_CARD.country);
        setUsingTestCard(true);
        setValidationError("");
    };

    const handleCardPay = async () => {
        setValidationError("");
        const rawNumber = cardNumber.replace(/\s+/g, "");
        const rawExpiry = expiry.replace(/\s+/g, "");
        const rawCvc = cvc.trim();

        if (rawNumber.length < 13) {
            setValidationError("Please enter a valid card number.");
            return;
        }
        if (!/^\d{2}\/\d{2}(\d{2})?$/.test(rawExpiry)) {
            setValidationError("Please enter a valid expiration date (MM / YY).");
            return;
        }
        if (rawCvc.length < 3) {
            setValidationError("Please enter a valid security code (CVC).");
            return;
        }

        const isDevCard =
            rawNumber === "4100280000001007" &&
            (rawExpiry === "12/28" || rawExpiry === "12/2028") &&
            rawCvc === "788";

        if (!isDevCard) {
            setValidationError(
                'In development mode, click "Pay with test card" above or switch to Razorpay.'
            );
            return;
        }

        setPaying(true);
        try {
            const paymentDetails = JSON.stringify({
                method: "DEV_TEST_CARD",
                last4: rawNumber.slice(-4),
                cardHolder: cardName.trim() || "AAA",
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
                method: "DEV_TEST_CARD",
                last4: rawNumber.slice(-4),
            });
        } catch (err) {
            console.error("Test card payment error:", err);
            onError(err);
            setPaying(false);
        }
    };

    return (
        <div className="border border-gray-200 rounded-xl bg-white shadow-sm p-5 space-y-4">
            {/* Development Mode Banner (matches reference image) */}
            <div
                className="rounded-lg border border-orange-200 p-3.5 text-center space-y-2.5"
                style={{
                    backgroundImage:
                        "repeating-linear-gradient(-45deg, #fff7ed, #fff7ed 10px, #ffedd5 10px, #ffedd5 20px)",
                }}
            >
                <p className="text-sm font-semibold text-orange-600">
                    Development mode
                </p>
                <button
                    type="button"
                    onClick={handleFillTestCard}
                    className="w-full py-2 px-4 bg-white border border-gray-200 rounded-lg text-sm font-semibold text-gray-800 shadow-sm hover:bg-gray-50 transition-colors cursor-pointer"
                >
                    Pay with test card
                </button>
            </div>

            {/* Payment Method Selector Tabs */}
            <div className="grid grid-cols-2 gap-3">
                <button
                    type="button"
                    onClick={() => setActiveMethod("card")}
                    className={`flex flex-col items-start p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        activeMethod === "card"
                            ? "border-blue-600 ring-1 ring-blue-600 text-blue-600 bg-blue-50/30"
                            : "border-gray-200 text-gray-700 hover:bg-gray-50"
                    }`}
                >
                    <svg
                        className="w-5 h-5 mb-1"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.8}
                        viewBox="0 0 24 24"
                    >
                        <rect x="2" y="5" width="20" height="14" rx="2" />
                        <path d="M2 10h20" />
                    </svg>
                    <span className="text-sm font-medium">Card</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveMethod("razorpay")}
                    className={`flex flex-col items-start p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        activeMethod === "razorpay"
                            ? "border-blue-600 ring-1 ring-blue-600 text-blue-600 bg-blue-50/30"
                            : "border-gray-200 text-gray-700 hover:bg-gray-50"
                    }`}
                >
                    <span className="text-sm font-bold tracking-tight mb-1">RZP</span>
                    <span className="text-sm font-medium">Razorpay</span>
                </button>
            </div>

            {activeMethod === "card" ? (
                <div className="space-y-3.5">
                    {usingTestCard && (
                        <div className="text-xs bg-orange-50 border border-orange-200 text-orange-800 rounded-md px-3 py-2 flex items-center justify-between">
                            <span>Developer test card applied (•••• 1007)</span>
                            <button
                                type="button"
                                onClick={() => {
                                    setCardNumber("");
                                    setExpiry("");
                                    setCvc("");
                                    setCardName("");
                                    setUsingTestCard(false);
                                }}
                                className="underline font-medium hover:text-orange-950 cursor-pointer"
                            >
                                Clear
                            </button>
                        </div>
                    )}

                    {/* Card Number */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Card number
                        </label>
                        <div className="relative flex items-center">
                            <input
                                type="text"
                                inputMode="numeric"
                                placeholder="1234 1234 1234 1234"
                                value={cardNumber}
                                onChange={(e) => {
                                    setUsingTestCard(false);
                                    setCardNumber(formatCardNumber(e.target.value));
                                }}
                                className="w-full p-2.5 pr-36 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <div className="absolute right-2.5 flex items-center gap-1 pointer-events-none">
                                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-blue-800 text-white rounded">
                                    VISA
                                </span>
                                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-gray-900 text-orange-400 rounded">
                                    MC
                                </span>
                                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-sky-600 text-white rounded">
                                    AMEX
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Expiration & Security Code */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Expiration date
                            </label>
                            <input
                                type="text"
                                inputMode="numeric"
                                placeholder="MM / YY"
                                value={expiry}
                                onChange={(e) => {
                                    setUsingTestCard(false);
                                    setExpiry(formatExpiry(e.target.value));
                                }}
                                className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Security code
                            </label>
                            <input
                                type="text"
                                inputMode="numeric"
                                maxLength={4}
                                placeholder="CVC"
                                value={cvc}
                                onChange={(e) => {
                                    setUsingTestCard(false);
                                    setCvc(e.target.value.replace(/\D/g, "").slice(0, 4));
                                }}
                                className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    {/* Name on Card */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Name on card
                        </label>
                        <input
                            type="text"
                            placeholder="Cardholder name"
                            value={cardName}
                            onChange={(e) => {
                                setUsingTestCard(false);
                                setCardName(e.target.value);
                            }}
                            className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Country */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Country
                        </label>
                        <select
                            value={country}
                            onChange={(e) => setCountry(e.target.value)}
                            className="w-full p-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="India">India</option>
                            <option value="United States">United States</option>
                            <option value="United Kingdom">United Kingdom</option>
                            <option value="Canada">Canada</option>
                        </select>
                    </div>

                    {validationError && (
                        <p className="text-xs text-red-600 font-medium">{validationError}</p>
                    )}

                    <button
                        type="button"
                        onClick={handleCardPay}
                        disabled={paying}
                        className={`w-full py-3 rounded-lg font-semibold text-white transition-colors ${
                            paying
                                ? "bg-gray-400 cursor-not-allowed"
                                : "bg-blue-600 hover:bg-blue-700 cursor-pointer"
                        }`}
                    >
                        {paying
                            ? "Processing Payment..."
                            : `Pay ₹${amount?.toLocaleString("en-IN")}`}
                    </button>
                </div>
            ) : (
                <div className="pt-1">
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
            )}
        </div>
    );
};

export default PaymentGateway;
