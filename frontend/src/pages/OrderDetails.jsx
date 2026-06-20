import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { useParams, Link } from 'react-router-dom'
import { fetchOrderDetails } from '../redux/slices/orderSlice';

const OrderDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { orderDetails, loading, error } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchOrderDetails(id));
  }, [id, dispatch]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div className='max-w-7xl mx-auto p-4 sm:p-6'>
      <h2 className='text-2xl md:text-3xl font-bold mb-6'>Order Details</h2>
      {!orderDetails ? (
        <p>No order details found</p>
      ) : (
        <div className='border rounded-lg p-4 sm:p-6'>
          <div className='flex flex-col sm:flex-row justify-between mb-8'>
            <div>
              <h3 className='text-lg md:text-xl font-semibold'>Order ID: #{orderDetails.orderId}</h3>
              <p className='text-gray-600'>{new Date(orderDetails.createdAt).toLocaleDateString()}</p>
            </div>
            <div className='flex flex-col items-start sm:items-end mt-4 sm:mt-0'>
              <span className={`${orderDetails.isPaid ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"} px-3 py-1 rounded-full text-sm font-medium mb-2`}>
                {orderDetails.isPaid ? "Paid" : "Pending Payment"}
              </span>
              <span className={`${orderDetails.status === "DELIVERED" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"} px-3 py-1 rounded-full text-sm font-medium`}>
                {orderDetails.status}
              </span>
            </div>
          </div>
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mb-8'>
            <div>
              <h4 className='text-lg font-semibold mb-2'>Payment Info</h4>
              <p>Payment Method: {orderDetails.paymentMethod || "Paypal"}</p>
              <p>Status: {orderDetails.isPaid ? "Paid" : "Unpaid"}</p>
            </div>
            <div>
              <h4 className='text-lg font-semibold mb-2'>Shipping Info</h4>
              <p>Address:{" "}
                {orderDetails.shippingAddress
                  ? `${orderDetails.shippingAddress.city}, ${orderDetails.shippingAddress.country}`
                  : "N/A"}
              </p>
            </div>
          </div>
          <div className='overflow-x-auto'>
            <h4 className='text-lg font-semibold mb-4'>Products</h4>
            <table className='min-w-full text-gray-600 mb-4'>
              <thead className='bg-gray-100'>
                <tr>
                  <th className='py-2 px-4'>Name</th>
                  <th className='py-2 px-4'>Unit Price</th>
                  <th className='py-2 px-4'>Quantity</th>
                  <th className='py-2 px-4'>Total</th>
                </tr>
              </thead>
              <tbody>
                {orderDetails.items?.map((item, index) => (
                  <tr className='border-b' key={index}>
                    <td className='py-2 px-4 flex items-center'>
                      {item.productImage && (
                        <img src={item.productImage} alt={item.productName}
                          className='w-12 h-12 object-cover rounded-lg mr-4'/>
                      )}
                      <span>{item.productName}</span>
                    </td>
                    <td className='py-2 px-4'>${item.price}</td>
                    <td className='py-2 px-4'>{item.quantity}</td>
                    <td className='py-2 px-4'>${item.price * item.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Link to="/my-orders" className='hover:underline text-blue-500'>Back to My Orders</Link>
        </div>
      )}
    </div>
  );
};

export default OrderDetails;
