import React, { useEffect, useState } from 'react';
import MyOrders from './MyOrders';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../redux/slices/authSlice';
import { clearCart } from '../redux/slices/cartSlice';
import {
    fetchSavedAddresses,
    addSavedAddress,
    deleteSavedAddress,
} from '../redux/slices/addressSlice';
import { toast } from 'sonner';

const EMPTY_ADDRESS = {
    label: '',
    firstName: '',
    lastName: '',
    address: '',
    city: '',
    postalCode: '',
    country: '',
    phone: '',
};

const Profile = () => {
    const { user } = useSelector((state) => state.auth);
    const { addresses, loading: addressesLoading } = useSelector((state) => state.addresses);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [showAddForm, setShowAddForm] = useState(false);
    const [newAddress, setNewAddress] = useState(EMPTY_ADDRESS);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!user) {
            navigate('/login');
        } else {
            dispatch(fetchSavedAddresses());
        }
    }, [user, navigate, dispatch]);

    const handleLogout = () => {
        dispatch(logout());
        dispatch(clearCart());
        navigate('/login');
    };

    const handleAddAddress = async (e) => {
        e.preventDefault();
        if (!newAddress.label.trim()) {
            toast.error('Please enter an address name (e.g. Home, Office).');
            return;
        }
        setSaving(true);
        try {
            await dispatch(addSavedAddress(newAddress)).unwrap();
            toast.success('Address saved!');
            setNewAddress(EMPTY_ADDRESS);
            setShowAddForm(false);
        } catch (err) {
            toast.error(typeof err === 'string' ? err : 'Failed to save address.');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteAddress = async (id) => {
        try {
            await dispatch(deleteSavedAddress(id)).unwrap();
            toast.success('Address deleted.');
        } catch (err) {
            toast.error(typeof err === 'string' ? err : 'Failed to delete address.');
        }
    };

    return (
        <div className='min-h-screen'>
            <div className='grow container mx-auto p-4 md:p-6'>
                <div className='flex flex-col md:flex-row md:space-x-6 space-y-6 md:space-y-0'>
                    {/* Left Profile Card */}
                    <div className='w-full md:w-1/3 lg:w-1/4 shadow-md rounded-lg p-6 flex flex-col items-center justify-center self-start'>
                        <h1 className='text-2xl md:text-3xl font-bold mb-4'>{user?.name}</h1>
                        <p className='text-lg text-gray-600 mb-4 break-all'>{user?.email}</p>
                        <button
                            onClick={handleLogout}
                            className='bg-red-500 text-white py-2 px-4 w-full rounded hover:bg-red-600 cursor-pointer'
                        >
                            Logout
                        </button>
                    </div>

                    {/* Right Column: Orders + Saved Addresses */}
                    <div className='w-full space-y-8'>
                        {/* Saved Addresses Section */}
                        <div className='bg-white shadow-md rounded-lg p-6'>
                            <div className='flex items-center justify-between mb-4'>
                                <h2 className='text-xl sm:text-2xl font-bold'>Saved Addresses</h2>
                                <button
                                    type='button'
                                    onClick={() => setShowAddForm((prev) => !prev)}
                                    className='px-4 py-2 text-sm font-medium bg-black text-white rounded-lg hover:bg-gray-800 cursor-pointer'
                                >
                                    {showAddForm ? 'Cancel' : '+ Add Address'}
                                </button>
                            </div>

                            {showAddForm && (
                                <form onSubmit={handleAddAddress} className='border rounded-lg p-4 mb-6 bg-gray-50 space-y-3'>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 mb-1'>
                                            Address Name <span className='text-red-500'>*</span>
                                        </label>
                                        <input
                                            type='text'
                                            required
                                            placeholder='e.g. Home, Office, Parents House'
                                            value={newAddress.label}
                                            onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                                            className='w-full p-2 border rounded bg-white text-sm'
                                        />
                                    </div>
                                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                                        <input
                                            type='text'
                                            required
                                            placeholder='First Name'
                                            value={newAddress.firstName}
                                            onChange={(e) => setNewAddress({ ...newAddress, firstName: e.target.value })}
                                            className='w-full p-2 border rounded bg-white text-sm'
                                        />
                                        <input
                                            type='text'
                                            required
                                            placeholder='Last Name'
                                            value={newAddress.lastName}
                                            onChange={(e) => setNewAddress({ ...newAddress, lastName: e.target.value })}
                                            className='w-full p-2 border rounded bg-white text-sm'
                                        />
                                    </div>
                                    <input
                                        type='text'
                                        required
                                        placeholder='Street Address'
                                        value={newAddress.address}
                                        onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })}
                                        className='w-full p-2 border rounded bg-white text-sm'
                                    />
                                    <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
                                        <input
                                            type='text'
                                            required
                                            placeholder='City'
                                            value={newAddress.city}
                                            onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                                            className='w-full p-2 border rounded bg-white text-sm'
                                        />
                                        <input
                                            type='text'
                                            required
                                            placeholder='Postal Code'
                                            value={newAddress.postalCode}
                                            onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                                            className='w-full p-2 border rounded bg-white text-sm'
                                        />
                                        <input
                                            type='text'
                                            required
                                            placeholder='Country'
                                            value={newAddress.country}
                                            onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })}
                                            className='w-full p-2 border rounded bg-white text-sm'
                                        />
                                    </div>
                                    <input
                                        type='tel'
                                        required
                                        placeholder='Phone'
                                        value={newAddress.phone}
                                        onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                                        className='w-full p-2 border rounded bg-white text-sm'
                                    />
                                    <button
                                        type='submit'
                                        disabled={saving}
                                        className='px-5 py-2 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800 disabled:opacity-50 cursor-pointer'
                                    >
                                        {saving ? 'Saving...' : 'Save Address'}
                                    </button>
                                </form>
                            )}

                            {addressesLoading ? (
                                <p className='text-sm text-gray-500'>Loading addresses...</p>
                            ) : addresses.length === 0 ? (
                                <p className='text-sm text-gray-500'>No saved addresses yet. Add one here or save it during checkout.</p>
                            ) : (
                                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                                    {addresses.map((addr) => (
                                        <div key={addr.id} className='border rounded-lg p-4 flex flex-col justify-between'>
                                            <div>
                                                <div className='flex items-center justify-between mb-2'>
                                                    <span className='px-2.5 py-0.5 text-xs font-semibold bg-gray-100 text-gray-800 rounded-full'>
                                                        {addr.label}
                                                    </span>
                                                    <button
                                                        type='button'
                                                        onClick={() => handleDeleteAddress(addr.id)}
                                                        className='text-xs text-red-600 hover:underline cursor-pointer'
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                                <p className='font-medium text-gray-900 text-sm'>
                                                    {addr.firstName} {addr.lastName}
                                                </p>
                                                <p className='text-sm text-gray-600 mt-1'>{addr.address}</p>
                                                <p className='text-sm text-gray-600'>
                                                    {addr.city}{addr.postalCode ? `, ${addr.postalCode}` : ''}
                                                </p>
                                                <p className='text-sm text-gray-600'>{addr.country}</p>
                                                {addr.phone && (
                                                    <p className='text-xs text-gray-500 mt-1'>📞 {addr.phone}</p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <MyOrders />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
