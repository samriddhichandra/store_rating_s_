import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import UserDashboard from './pages/UserDashboard';
// 1. Add Component Import to top of file
import OwnerDashboard from './pages/OwnerDashboard';

// 2. Locate and swap the route mapping block precisely
<Route path="/owner" element={
  <ProtectedRoute allowedRoles={['Owner']}>
    <OwnerDashboard />
  </ProtectedRoute>
} />

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Placeholders for roles to be connected next */}
          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <div className="p-8 text-white bg-slate-900 min-h-screen"><h1>Admin System Board Live</h1></div>
            </ProtectedRoute>
          } />
          
          <Route path="/owner" element={
            <ProtectedRoute allowedRoles={['Owner']}>
              <div className="p-8 text-white bg-slate-900 min-h-screen"><h1>Store Owner Dashboard Live</h1></div>
            </ProtectedRoute>
          } />

          <Route path="/dashboard" element={
            <ProtectedRoute allowedRoles={['Normal']}>
              <UserDashboard />
            </ProtectedRoute>
          } />

          {/* Dynamic Catch-all Redirect */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
