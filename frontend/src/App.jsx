import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AssetRegistration from './pages/AssetRegistration';
import AssetAllocation from './pages/AssetAllocation';
import Booking from './pages/Booking';
import OrganizationOverview from './pages/OrganizationOverview';
import OrganizationNavigation from './pages/OrganizationNavigation';
import AssetTimeline from './pages/AssetTimeline';

function AppLayout({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <Navbar />
        <div className="app-content">{children}</div>
      </div>
      <Chatbot />
    </div>
  );
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} />} />

      <Route path="/dashboard" element={
        <ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>
      } />
      <Route path="/assets" element={
        <ProtectedRoute><AppLayout><AssetRegistration /></AppLayout></ProtectedRoute>
      } />
      <Route path="/allocations" element={
        <ProtectedRoute><AppLayout><AssetAllocation /></AppLayout></ProtectedRoute>
      } />
      <Route path="/bookings" element={
        <ProtectedRoute><AppLayout><Booking /></AppLayout></ProtectedRoute>
      } />
      <Route path="/organization" element={
        <ProtectedRoute><AppLayout><OrganizationOverview /></AppLayout></ProtectedRoute>
      } />
      <Route path="/organization-tree" element={
        <ProtectedRoute><AppLayout><OrganizationNavigation /></AppLayout></ProtectedRoute>
      } />
      <Route path="/timeline" element={
        <ProtectedRoute><AppLayout><AssetTimeline /></AppLayout></ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
