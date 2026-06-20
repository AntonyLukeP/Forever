import React, { useEffect } from 'react'
import {BrowserRouter} from 'react-router-dom'
import AllRoutes from './routes/AllRoutes'
import { Toaster } from 'sonner'
import { Provider, useDispatch, useSelector } from "react-redux";
import store from "./redux/store";
import { fetchCart } from './redux/slices/cartSlice';

const AppContent = () => {
  const dispatch = useDispatch();
  const { user, guestId } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchCart({ guestId }));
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
