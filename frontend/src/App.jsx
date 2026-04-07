import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Menu from './pages/Menu';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import ResetPassword from './pages/ResetPassword';
import ProtectedRoute from './components/ProtectedRoute';
import { GoogleOAuthProvider } from '@react-oauth/google';

import { CartProvider } from './context/CartContext';
import { SessionProvider } from './context/SessionContext';
import QRMenuLanding from './pages/QRMenuLanding';

function App() {
  return (
    <SessionProvider>
      <CartProvider>
        <BrowserRouter>
          <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
            <Routes>
              <Route path='/' element={<Menu />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/order-confirmation" element={<OrderConfirmation />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'RESTAURANT_ADMIN']} redirectPath="/login">
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </GoogleOAuthProvider>
        </BrowserRouter>
      </CartProvider>
    </SessionProvider>
  );
}

export default App;
