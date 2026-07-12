import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      login(res.data);
      
      // Dynamic Role-Based Access Control rerouting layout matrix
      if (res.data.role === 'Admin') navigate('/admin');
      else if (res.data.role === 'Owner') navigate('/owner');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials selection.');
    }
  };

  return (
    <div className="login-container bg-slate-900">
      <div className="login-image-wrapper">
        <img 
          src="/assests/shopping-people-flat-composition-with-indoor-view-clothing-store-with-checkout-cashier-female-visitors-vector-illustration_1284-80727.avif" 
          alt="Shopping Store Illustration" 
          className="login-image-float login-image-glow"
        />
      </div>
      <div className="login-form-wrapper">
        <div className="bg-slate-800 rounded-xl p-8 shadow-2xl border border-slate-700">
          <h2 className="text-3xl font-extrabold text-white text-center mb-6">Account Login</h2>
          {error && <div className="bg-red-500/20 text-red-400 p-3 rounded-lg text-sm mb-4 border border-red-500/30">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-slate-300 text-sm font-semibold mb-2">Email Address</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-slate-900 text-white rounded-lg p-3 border border-slate-600 focus:outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-slate-300 text-sm font-semibold mb-2">Password</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-900 text-white rounded-lg p-3 border border-slate-600 focus:outline-none focus:border-indigo-500" />
            </div>
            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-3 rounded-lg transition-colors shadow-lg">Sign In</button>
          </form>
          <p className="text-slate-400 text-sm text-center mt-6">New around here? <Link to="/signup" className="text-indigo-400 hover:underline">Create a normal account</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Login;