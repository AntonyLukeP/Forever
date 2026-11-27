import React, { useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminOrderDetails, updateOrderStatus } from '../../redux/slices/adminOrderSlice';

// Status badge helper
const StatusBadge = ({ value, type }) => {
    const paid   = { true:  'bg-green-100 text-green-700', false: 'bg-yellow-100 text-yellow-700' };
    const status = {
        DELIVERED:  'bg-green-100 text-green-700',
        SHIPPED:    'bg-blue-100  text-blue-700',
        PROCESSING: 'bg-yellow-100 text-yellow-700',
        CANCELLED:  'bg-red-100   text-red-700',
    };
    const cls = type === 'paid' ? paid[value] : (status[value] ?? 'bg-gray-100 text-gray-700');
    return (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${cls}`}>
            {type === 'paid' ? (value ? 'Paid' : 'Pending Payment') : value}
        </span>
    );
};

const AdminOrderDetails = () => {
    const { orderId } = useParams();
    const dispatch    = useDispatch();
    const navigate    = useNavigate();
    const { orderDetails, loading, error } = useSelector((state) => state.adminOrders);
    const { user } = useSelector((state) => state.auth);

    useEffect(() => {
        if (!user || user.role !== 'ADMIN') { navigate('/'); return; }
        dispatch(fetchAdminOrderDetails(orderId));
    }, [orderId, dispatch, user, navigate]);

    const handleStatusChange = (e) => {
        dispatch(updateOrderStatus({ id: orderId, status: e.target.value }));
    };

    if (loading) return (
        <div className='flex items-center justify-center h-64'>
            <div className='w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin'/>
        </div>
    );
    if (error)  return <p className='p-6 text-red-500'>Error: {error}</p>;
    if (!orderDetails) return null;

    const o = orderDetails;
    const addr = o.shippingAddress;

    return (
        <div className='max-w-5xl mx-auto p-4 sm:p-6'>
            {/* Back link */}
            <Link to='/admin/orders' className='inline-flex items-center gap-1 text-sm text-gray-500 hover:text-black mb-6'>
                ← Back to Orders
            </Link>

            <div className='flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4'>
                <div>
                    <h2 className='text-2xl font-bold'>Order Details</h2>
                    <p className='text-gray-500 text-sm mt-1 font-mono'>#{o.orderId}</p>
                    {o.createdAt && (
                        <p className='text-gray-400 text-xs mt-0.5'>
                            Placed on {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                    )}
                </div>
                <div className='flex items-center gap-2 flex-wrap'>
                    <StatusBadge value={o.isPaid}  type='paid' />
                    <StatusBadge value={o.status} type='status' />
                </div>
            </div>

            {/* Order Items */}
            <div className='border rounded-xl overflow-hidden mb-6'>
                <div className='bg-gray-50 px-4 py-3 font-semibold text-sm text-gray-700 border-b'>
                    Items ({o.items?.length ?? 0})
                </div>
                <div className='divide-y'>
                    {o.items?.map((item, idx) => (
                        <div key={idx} className='flex items-center gap-4 p-4'>
                            {item.productImage ? (
                                <img
                                    src={item.productImage}
                                    alt={item.productName}
                                    className='w-16 h-16 object-cover rounded-lg flex-shrink-0 border'
                                />
                            ) : (
                                <div className='w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 text-gray-300 text-xs'>
                                    No img
                                </div>
                            )}
                            <div className='flex-1 min-w-0'>
                                <p className='font-medium text-gray-900 truncate'>{item.productName}</p>
                                <p className='text-xs text-gray-400 mt-0.5'>
                                    {item.size && `Size: ${item.size}`}
                                    {item.size && item.color && ' · '}
                                    {item.color && `Color: ${item.color}`}
                                </p>
                            </div>
                            <div className='text-right flex-shrink-0'>
                                <p className='text-sm text-gray-500'>₹{item.price?.toLocaleString('en-IN')} × {item.quantity}</p>
                                <p className='font-semibold text-gray-900 mt-0.5'>
                                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
                {/* Total */}
                <div className='bg-gray-50 px-4 py-3 border-t flex justify-end items-center gap-3'>
                    <span className='text-gray-600 font-medium'>Order Total</span>
                    <span className='text-xl font-bold text-gray-900'>
                        ₹{o.totalPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                </div>
            </div>

            {/* Info Grid */}
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6'>
                {/* Customer */}
                <div className='border rounded-xl p-4'>
                    <h4 className='font-semibold text-sm text-gray-700 mb-2'>Customer</h4>
                    {o.userName || o.userEmail ? (
                        <div className='text-sm text-gray-600 space-y-1'>
                            <p className='font-medium text-gray-900'>{o.userName || '—'}</p>
                            <p className='break-all'>{o.userEmail || '—'}</p>
                            {o.userId && <p className='text-xs text-gray-400 font-mono truncate' title={o.userId}>ID: {o.userId}</p>}
                        </div>
                    ) : (
                        <p className='text-sm text-gray-400'>No user details available</p>
                    )}
                </div>

                {/* Payment */}
                <div className='border rounded-xl p-4'>
                    <h4 className='font-semibold text-sm text-gray-700 mb-2'>Payment</h4>
                    <p className='text-sm text-gray-600'>Method: <span className='font-medium text-gray-900'>{o.paymentMethod || '—'}</span></p>
                    <p className='text-sm text-gray-600 mt-1'>Status: <StatusBadge value={o.isPaid} type='paid' /></p>
                    {o.isPaid && o.paidAt && (
                        <p className='text-xs text-gray-400 mt-1'>
                            Paid {new Date(o.paidAt).toLocaleDateString('en-IN')}
                        </p>
                    )}
                </div>

                {/* Shipping Address */}
                <div className='border rounded-xl p-4'>
                    <h4 className='font-semibold text-sm text-gray-700 mb-2'>Shipping Address</h4>
                    {addr ? (
                        <address className='text-sm text-gray-600 not-italic leading-relaxed'>
                            {addr.firstName} {addr.lastName}<br />
                            {addr.address}<br />
                            {addr.city}{addr.postalCode && `, ${addr.postalCode}`}<br />
                            {addr.country}<br />
                            {addr.phone && <span>📞 {addr.phone}</span>}
                        </address>
                    ) : (
                        <p className='text-sm text-gray-400'>No address available</p>
                    )}
                </div>

                {/* Change Status */}
                <div className='border rounded-xl p-4'>
                    <h4 className='font-semibold text-sm text-gray-700 mb-2'>Order Status</h4>
                    <StatusBadge value={o.status} type='status' />
                    <div className='mt-3'>
                        <label className='text-xs text-gray-500 mb-1 block'>Update Status</label>
                        <select
                            value={o.status}
                            onChange={handleStatusChange}
                            className='w-full border border-gray-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black'
                        >
                            <option value='PROCESSING'>Processing</option>
                            <option value='SHIPPED'>Shipped</option>
                            <option value='DELIVERED'>Delivered</option>
                            <option value='CANCELLED'>Cancelled</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminOrderDetails;
