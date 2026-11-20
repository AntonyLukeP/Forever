import React from 'react'
import { RiDeleteBin3Line } from "react-icons/ri";
import { useDispatch } from 'react-redux';
import { addToCart, removeFromCart } from '../../redux/slices/cartSlice';

const CartContents = ({ cart, userId, guestId }) => {
    const dispatch = useDispatch();

    const handleQuantityChange = (productId, size, color, action) => {
    dispatch(
        updateCartQuantity({
            productId,
            size,
            color,
            guestId,
            action
        })
    );
};

    const items = cart?.cartItems || [];

    return (
        <div>
            {items.map((product, index) => (
                <div key={index} className='flex items-start justify-between py-4 border-b'>
                    <div className='flex items-start'>
                        <img src={product.image} alt={product.name} className='w-20 h-24 object-cover mr-4 rounded'/>
                        <div>
                            <h3>{product.name}</h3>
                            <p>Size: {product.size} | Colour: {product.color}</p>
                            <div className='flex items-center mt-2'>
                                <button
                                    onClick={() => handleQuantityChange(product.productId, product.quantity - 1, product.size, product.color)}
                                    className='border rounded px-2 py-1 text-xl font-medium'>-</button>
                                <span className='mx-4'>{product.quantity}</span>
                                <button
                                    onClick={() => 
                                            handleQuantityChange(
                                                product.productId,
                                                product.size,
                                                product.color,
                                                "INCREMENT"
                                            )}
                                    className='border rounded px-2 py-1 text-xl font-medium'>+</button>
                            </div>
                        </div>
                    </div>
                    <div className='flex flex-col h-24 justify-between'>
                        <p>₹{product.price}</p>
                        <RiDeleteBin3Line
                            onClick={() => handleQuantityChange(
                                                product.productId,
                                                product.size,
                                                product.color,
                                                "INCREMENT"
                                            )}
                            className='h-6 w-6 text-gray-600 hover:text-red-500 cursor-pointer'
                        />
                    </div>
                </div>
            ))}
        </div>
    );
};

export default CartContents;
