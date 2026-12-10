import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './index.css';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, PublicOnlyRoute } from './components/auth/ProtectedRoute';
import { AuthLoadingScreen } from './components/auth/AuthShell';

const App = lazy(() => import('./App.jsx'));
const AuthCallback = lazy(() => import('./components/auth/AuthCallback.jsx').then((module) => ({ default: module.AuthCallback })));
const ForgotPassword = lazy(() => import('./components/auth/ForgotPassword.jsx').then((module) => ({ default: module.ForgotPassword })));
const Login = lazy(() => import('./components/auth/Login.jsx').then((module) => ({ default: module.Login })));
const ResetPassword = lazy(() => import('./components/auth/ResetPassword.jsx').then((module) => ({ default: module.ResetPassword })));
const Signup = lazy(() => import('./components/auth/Signup.jsx').then((module) => ({ default: module.Signup })));
const VerifyEmail = lazy(() => import('./components/auth/VerifyEmail.jsx').then((module) => ({ default: module.VerifyEmail })));

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<AuthLoadingScreen label="Opening AR Music…" />}>
          <Routes>
            <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
            <Route path="/signup" element={<PublicOnlyRoute><Signup /></PublicOnlyRoute>} />
            <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPassword /></PublicOnlyRoute>} />
            <Route path="/verify-email" element={<PublicOnlyRoute><VerifyEmail /></PublicOnlyRoute>} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/" element={<ProtectedRoute><App /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
