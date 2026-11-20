import React from 'react'
import {IoMdClose } from "react-icons/io";
import CartContents from '../cart/CartContents';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
const 
CartDrawer = ({drawerOpen,toggleCartDrawer}) => {

    const { user,guestId } = useSelector((state)=> state.auth)
    const { cart } = useSelector((state) => state.cart);
    const userId = user ? user.id : null;

    const navigate = useNavigate();

    const handleCheckout = ()=>
    {
        
        toggleCartDrawer();
        if(!user)
        {
            navigate("/login?redirect=/checkout")
        }
        else
        {
            navigate("/checkout")
        }
    }

  return (
    <div className={`fixed top-0 right-0 w-3/4 sm:w-1/2 md:w-120 h-full bg-white shadow-lg transform
    transition-transform duration-300 flex flex-col z-50 ${drawerOpen?"translate-x-0":"translate-x-full"}`}>
        <div className='flex justify-end p-4'>
            <button onClick={toggleCartDrawer} className='cursor-pointer'>
                <IoMdClose  className='h-6 w-6 text-gray-600 hover:text-gray-800' />
            </button>
        </div>
        <div className='grow p-4 overflow-y-auto'>
            <h2 className='text-xl font-semibold mb-4'>Your Cart</h2>
            { cart && cart?.cartItems?.length > 0 ?( <CartContents cart={cart} userId={userId} guestId={guestId} />):(
                <p>Your cart is empty</p>
            ) }
        </div>
        <div className='p-4 bg-white sticky bottom-0 border-t'>
            { cart && cart?.cartItems?.length > 0 && (
                <>
                <div className='flex justify-between mb-3 font-semibold text-gray-800'>
                    <span>Subtotal</span>
                    <span>₹{cart.cartTotalPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <button
            onClick={handleCheckout}
            className='w-full bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition'>Checkout</button>
            <p className='text-sm tracking-tighter text-gray-500 mt-2 text-center'>Shipping, taxes, and discount codes calculated at checkout.</p>
                </>
            )}
        </div>
    </div>
  )
}

export default CartDrawer