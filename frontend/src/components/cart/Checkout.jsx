import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PaymentGateway from './PaymentGateway';
import { useDispatch, useSelector } from 'react-redux';
import { createCheckout } from '../../redux/slices/checkoutSlice';
import { fetchSavedAddresses, addSavedAddress } from '../../redux/slices/addressSlice';
import axios from 'axios';

const EMPTY_SHIPPING = {
  firstName: "",
  lastName: "",
  address: "",
  city: "",
  postalCode: "",
  country: "",
  phone: ""
};

const Checkout = () => {

  const [checkoutId, setCheckoutId] = useState(null);
  const dispatch = useDispatch();
  const { cart, loading, error } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  const { addresses } = useSelector((state) => state.addresses);
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState(EMPTY_SHIPPING);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [saveAddress, setSaveAddress] = useState(true);
  const [addressLabel, setAddressLabel] = useState("");

  useEffect(() => {
    if (!cart || !cart.cartItems || cart.cartItems.length === 0) {
      navigate("/");
    }
  }, [cart, navigate]);

  useEffect(() => {
    if (user) {
      dispatch(fetchSavedAddresses());
    }
  }, [user, dispatch]);

  const handleSelectSavedAddress = (addr) => {
    setSelectedAddressId(addr.id);
    setShippingAddress({
      firstName: addr.firstName || "",
      lastName: addr.lastName || "",
      address: addr.address || "",
      city: addr.city || "",
      postalCode: addr.postalCode || "",
      country: addr.country || "",
      phone: addr.phone || "",
    });
    setSaveAddress(false);
  };

  const handleUseNewAddress = () => {
    setSelectedAddressId(null);
    setShippingAddress(EMPTY_SHIPPING);
    setSaveAddress(true);
    setAddressLabel("");
  };

  const handleFieldChange = (field, value) => {
    setSelectedAddressId(null);
    setShippingAddress((prev) => ({ ...prev, [field]: value }));
  };

  const handleCreateCheckout = async (e) => {
    e.preventDefault();
    if (cart && cart.cartItems && cart.cartItems.length > 0) {
      if (user && !selectedAddressId && saveAddress && addressLabel.trim()) {
        try {
          await dispatch(addSavedAddress({
            label: addressLabel.trim(),
            ...shippingAddress,
          })).unwrap();
        } catch (err) {
          console.error("Failed to save address:", err);
        }
      }

      const res = await dispatch(createCheckout({
        checkoutItems: cart.cartItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
          size: item.size,
          color: item.color
        })),
        shippingAddress,
        paymentMethod: "Razorpay",
        totalPrice: cart.cartTotalPrice,
      }));
      if (res.payload && res.payload.checkoutId) {
        setCheckoutId(res.payload.checkoutId);
      }
    }
  };

  const handlePaymentSuccess = async (razorpayResponse) => {
    try {
      // Checkout is already marked PAID by /verify — just finalize
      await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/checkout/${checkoutId}/finalize`,
        {},
        { headers: { Authorization: `Bearer ${localStorage.getItem("userToken")}` } }
      );
      navigate("/order-confirmation");
    } catch (err) {
      console.error("Finalize error:", err);
      alert("Payment succeeded but order finalization failed. Please contact support.");
    }
  };

  const handlePaymentError = (err) => {
    console.error("Payment error:", err);
    alert("Payment failed: " + (err?.message || "Please try again."));
  };

  if (loading) return <p>Loading cart ...</p>;
  if (error) return <p>Error loading cart: {error}</p>;
  if (!cart || !cart.cartItems || cart.cartItems.length === 0) {
    navigate("/");
    return null;
  }

  return (
    <div className='grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto py-10 px-6 tracking-tighter'>
      <div className='p-6'>
        <h2 className='text-2xl font-medium uppercase mb-6'>Checkout</h2>
        <form onSubmit={handleCreateCheckout}>
          <h3 className='text-lg mb-4'>Contact Details</h3>
          <div className='mb-4'>
            <label className='block text-gray-700'>Email</label>
            <input type="email" value={user ? user.email : ""} disabled className='w-full bg-gray-100 p-2 rounded'/>
          </div>
          <h3 className='text-lg mb-4'>Delivery</h3>

          {user && addresses.length > 0 && (
            <div className='mb-5'>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                Saved Addresses
              </label>
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-2.5'>
                {addresses.map((addr) => {
                  const isSelected = selectedAddressId === addr.id;
                  return (
                    <button
                      key={addr.id}
                      type='button'
                      onClick={() => handleSelectSavedAddress(addr)}
                      className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-black bg-gray-50 ring-1 ring-black'
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className='flex items-center justify-between mb-1'>
                        <span className='text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-200 text-gray-800'>
                          {addr.label}
                        </span>
                        {isSelected && <span className='text-xs font-semibold text-black'>✓ Selected</span>}
                      </div>
                      <p className='text-sm font-medium text-gray-900 truncate'>
                        {addr.firstName} {addr.lastName}
                      </p>
                      <p className='text-xs text-gray-600 truncate'>{addr.address}</p>
                      <p className='text-xs text-gray-500 truncate'>
                        {addr.city}{addr.postalCode ? `, ${addr.postalCode}` : ''}
                      </p>
                    </button>
                  );
                })}
                <button
                  type='button'
                  onClick={handleUseNewAddress}
                  className={`text-left p-3 rounded-lg border border-dashed transition-colors cursor-pointer flex items-center justify-center text-sm font-medium ${
                    selectedAddressId === null
                      ? 'border-black bg-gray-50 text-black'
                      : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  + Use a new address
                </button>
              </div>
            </div>
          )}

          <div className='grid grid-cols-2 mb-4 gap-2'>
            <div>
              <label className='block text-gray-700'>First Name</label>
              <input type="text" required value={shippingAddress.firstName} className='w-full p-2 border rounded'
                onChange={(e) => handleFieldChange("firstName", e.target.value)}/>
            </div>
            <div>
              <label className='block text-gray-700'>Last Name</label>
              <input type="text" required value={shippingAddress.lastName} className='w-full p-2 border rounded'
                onChange={(e) => handleFieldChange("lastName", e.target.value)}/>
            </div>
          </div>
          <div className='mb-4'>
            <label className='block text-gray-700'>Address</label>
            <input type="text" required className='w-full p-2 border rounded' value={shippingAddress.address}
              onChange={(e) => handleFieldChange("address", e.target.value)}/>
          </div>
          <div className='grid grid-cols-2 mb-4 gap-2'>
            <div>
              <label className='block text-gray-700'>City</label>
              <input type="text" required value={shippingAddress.city} className='w-full p-2 border rounded'
                onChange={(e) => handleFieldChange("city", e.target.value)}/>
            </div>
            <div>
              <label className='block text-gray-700'>Postal Code</label>
              <input type="text" required value={shippingAddress.postalCode} className='w-full p-2 border rounded'
                onChange={(e) => handleFieldChange("postalCode", e.target.value)}/>
            </div>
          </div>
          <div className='mb-4'>
            <label className='block text-gray-700'>Country</label>
            <input type="text" required className='w-full p-2 border rounded' value={shippingAddress.country}
              onChange={(e) => handleFieldChange("country", e.target.value)}/>
          </div>
          <div className='mb-4'>
            <label className='block text-gray-700'>Phone</label>
            <input type="tel" required className='w-full p-2 border rounded' value={shippingAddress.phone}
              onChange={(e) => handleFieldChange("phone", e.target.value)}/>
          </div>

          {user && !selectedAddressId && !checkoutId && (
            <div className='mb-4 p-3 border rounded-lg bg-gray-50 space-y-2'>
              <label className='flex items-center gap-2 text-sm font-medium text-gray-800 cursor-pointer'>
                <input
                  type='checkbox'
                  checked={saveAddress}
                  onChange={(e) => setSaveAddress(e.target.checked)}
                />
                Save this address for future orders
              </label>
              {saveAddress && (
                <div>
                  <label className='block text-xs font-medium text-gray-600 mb-1'>
                    Address Name <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    required
                    placeholder='e.g. Home, Office, Parents House'
                    value={addressLabel}
                    onChange={(e) => setAddressLabel(e.target.value)}
                    className='w-full p-2 border rounded bg-white text-sm'
                  />
                </div>
              )}
            </div>
          )}
          <div className='mb-4'>
            {!checkoutId ? (
              <button
                type='submit'
                className='w-full py-3 bg-black text-white rounded font-semibold hover:bg-gray-800 transition-colors'
              >
                Continue to Payment
              </button>
            ) : (
              <div>
                <h3 className='text-lg font-medium mb-3'>Pay Securely</h3>
                <PaymentGateway
                  checkoutId={checkoutId}
                  amount={cart.cartTotalPrice}
                  onSuccess={handlePaymentSuccess}
                  onError={handlePaymentError}
                />
              </div>
            )}
          </div>
        </form>
      </div>

      {/* Order Summary */}
      <div className='bg-gray-50 p-6 rounded-lg'>
        <h3 className='text-lg mb-4'>Order Summary</h3>
        <div className='border-t border-gray-300 py-4 mb-4'>
          {cart.cartItems.map((product, index) => (
            <div key={index} className='flex items-start justify-between py-2 border-b border-gray-300'>
              <div className='flex items-start'>
                <img src={product.image} alt={product.name} className='w-28 h-24 object-cover mr-4'/>
                <div>
                  <h3 className='text-md'>{product.name}</h3>
                  <p className='text-gray-500'>Size: {product.size}</p>
                  <p className='text-gray-500'>Colour: {product.color}</p>
                </div>
              </div>
              <p className='text-xl'>₹{product.price?.toLocaleString("en-IN")}</p>
            </div>
          ))}
        </div>
        <div className='flex justify-between items-center text-lg'>
          <p>Subtotal</p>
          <p>₹{cart.cartTotalPrice?.toLocaleString("en-IN")}</p>
        </div>
        <div className='flex justify-between items-center text-lg'>
          <p>Shipping</p>
          <p>Free</p>
        </div>
        <div className='flex justify-between items-center text-lg mt-4 border-t border-gray-300 pt-4 font-semibold'>
          <p>Total</p>
          <p>₹{cart.cartTotalPrice?.toLocaleString("en-IN")}</p>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
