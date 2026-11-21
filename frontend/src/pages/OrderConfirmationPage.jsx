import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { clearCart } from '../redux/slices/cartSlice';

const OrderConfirmationPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { checkout } = useSelector((state) => state.checkout);

    useEffect(() => {
        if (checkout && checkout.checkoutId) {
            dispatch(clearCart());
            localStorage.removeItem("cart");
        } else {
            navigate("/");
        }
    }, [dispatch, checkout, navigate]);

    return (
        <div className='max-w-2xl mx-auto p-6 bg-white'>
            <h1 className='text-4xl font-bold text-center text-emerald-700 mb-8'>Thank You for Your Order!</h1>
            {checkout && (
                <div className='p-6 rounded-lg border'>
                    <div className='flex justify-between mb-8'>
                        <div>
                            <h2 className='text-xl font-semibold'>Order ID: {checkout.checkoutId}</h2>
                            <p className='text-gray-500 mt-1'>Payment Status: {checkout.paymentStatus}</p>
                        </div>
                        <div>
                            <p className='text-emerald-700 text-lg font-semibold'>
                                Total: ₹{checkout.totalPrice?.toFixed(2)}
                            </p>
                        </div>
                    </div>
                    <p className='text-gray-600 mb-6'>
                        Your order has been placed successfully. You will receive a confirmation shortly.
                    </p>
                    <button
                        onClick={() => navigate("/my-orders")}
                        className='w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800'>
                        View My Orders
                    </button>
                </div>
            )}
        </div>
    );
};

export default OrderConfirmationPage;
