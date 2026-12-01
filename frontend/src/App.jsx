import React, { useCallback, useEffect } from 'react'
import { BrowserRouter, useNavigate } from 'react-router-dom'
import AllRoutes from './routes/AllRoutes'
import { Toaster, toast } from 'sonner'
import { Provider, useDispatch, useSelector } from "react-redux";
import store from "./redux/store";
import { fetchCart, clearCart } from './redux/slices/cartSlice';
import { logout } from './redux/slices/authSlice';
import { getTokenRemainingMs, isTokenExpired } from './utils/jwt';
import { setupAxiosInterceptors } from './utils/setupAxiosInterceptors';

const MAX_TIMEOUT_MS = 2_147_483_647;

const AppContent = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, guestId } = useSelector((state) => state.auth);

  const handleSessionExpired = useCallback(() => {
    dispatch(logout());
    dispatch(clearCart());
    toast.error("Session expired. Please log in again.");
    navigate("/login");
  }, [dispatch, navigate]);

  useEffect(() => {
    return setupAxiosInterceptors(store, handleSessionExpired);
  }, [handleSessionExpired]);

  useEffect(() => {
    if (!user) return;

    const token = localStorage.getItem("userToken");
    if (!token || isTokenExpired(token)) {
      handleSessionExpired();
      return;
    }

    const remainingMs = getTokenRemainingMs(token);
    const timeoutId = setTimeout(
      handleSessionExpired,
      Math.min(remainingMs, MAX_TIMEOUT_MS)
    );

    return () => clearTimeout(timeoutId);
  }, [user, handleSessionExpired]);

  useEffect(() => {
    // Only fetch cart if user is logged in OR if there might be a guest cart
    const existingCart = localStorage.getItem("cart");
    const hasGuestCart = existingCart && JSON.parse(existingCart)?.cartItems?.length > 0;
    if (user || hasGuestCart) {
      dispatch(fetchCart({ guestId }));
    }
  }, [dispatch, user, guestId]);

  return (
    <>
      <Toaster position='top-right' />
      <AllRoutes/>
    </>
  );
};

const App = () => {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </Provider>
  );
};

export default App;
