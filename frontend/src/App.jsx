import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import UserDashboard from './pages/UserDashboard';
// 1. Add Component Import to top of file
import OwnerDashboard from './pages/OwnerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ThemeToggle from './components/ThemeToggle';
import Landing from './pages/Landing';

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('platform_theme') || 'light');

  useEffect(() => {
    localStorage.setItem('platform_theme', theme);
  }, [theme]);

  return (
    <AuthProvider>
      <Router>
        <div className={`app-shell theme-${theme}`}>
          <div className="theme-control"><ThemeToggle theme={theme} onToggle={() => setTheme(theme === 'light' ? 'dark' : 'light')} /></div>
        <Routes>
          <Route path="/" element={<Landing />} />
          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/owner" element={
            <ProtectedRoute allowedRoles={['Owner']}>
              <OwnerDashboard />
            </ProtectedRoute>
          } />

          <Route path="/dashboard" element={
            <ProtectedRoute allowedRoles={['Normal']}>
              <UserDashboard />
            </ProtectedRoute>
          } />

          {/* Dynamic Catch-all Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
