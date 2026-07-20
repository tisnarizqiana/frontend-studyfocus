import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/authStore';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import LandingPage from './pages/LandingPage';
import ScheduleKanban from './pages/ScheduleKanban';
import Subscription from './pages/Subscription';
import FocusRoom from './pages/FocusRoom';
import FloatingPomodoro from './components/FloatingPomodoro';
import MobileNavbar from './components/MobileNavbar';

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const { user } = useAuthStore();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// Public Route Wrapper
const PublicRoute = ({ children }) => {
  const { user } = useAuthStore();
  
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

function App() {
  return (
    <>
      <Routes>
      <Route 
        path="/" 
        element={<LandingPage />} 
      />
      
      <Route 
        path="/login" 
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        } 
      />
      
      <Route 
        path="/register" 
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        } 
      />
      
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } 
      />

      <Route 
        path="/kanban" 
        element={
          <ProtectedRoute>
            <ScheduleKanban />
          </ProtectedRoute>
        } 
      />

      <Route 
        path="/focus" 
        element={
          <ProtectedRoute>
            <FocusRoom />
          </ProtectedRoute>
        } 
      />

      {/* Halaman Langganan */}
      <Route 
        path="/subscription" 
        element={
          <ProtectedRoute>
            <Subscription />
          </ProtectedRoute>
        } 
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <FloatingPomodoro />
    <MobileNavbar />
    </>
  );
}

export default App;
