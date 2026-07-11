import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const Signup = () => {
  const [formData, setFormData] = useState({ name: '', email: '', address: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    // 1. Structural requirements checks
    if (formData.name.length < 20 || formData.name.length > 60) {
      return "Name must be between 20 and 60 characters long.";
    }
    if (formData.address.length > 400) {
      return "Address cannot exceed 400 characters.";
    }
    // 2. Complex Password layout validation checks
    if (formData.password.length < 8 || formData.password.length > 16) {
      return "Password must be between 8 and 16 characters long.";
    }
    if (!/[A-Z]/.test(formData.password)) {
      return "Password must contain at least one uppercase letter.";
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.password)) {
      return "Password must contain at least one special character.";
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    const operationalError = validateForm();
    if (operationalError) {
      setError(operationalError);
      return;
    }

    try {
      await axios.post('http://localhost:5000/api/auth/signup', formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration processing failed.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4 py-12">
      <div className="max-w-md w-full bg-slate-800 rounded-xl p-8 shadow-2xl border border-slate-700">
        <h2 className="text-3xl font-extrabold text-white text-center mb-6">Create Account</h2>
        {error && <div className="bg-red-500/20 text-red-400 p-3 rounded-lg text-sm mb-4 border border-red-500/30">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-slate-300 text-sm font-semibold mb-1">Full Name ({formData.name.length}/60)</label>
            <input type="text" name="name" required value={formData.name} onChange={handleInputChange} className="w-full bg-slate-900 text-white rounded-lg p-3 border border-slate-600 focus:outline-none focus:border-indigo-500 text-sm" placeholder="Minimum 20 characters required" />
          </div>
          <div>
            <label className="block text-slate-300 text-sm font-semibold mb-1">Email Address</label>
            <input type="email" name="email" required value={formData.email} onChange={handleInputChange} className="w-full bg-slate-900 text-white rounded-lg p-3 border border-slate-600 focus:outline-none focus:border-indigo-500 text-sm" />
          </div>
          <div>
            <label className="block text-slate-300 text-sm font-semibold mb-1">Physical Address ({formData.address.length}/400)</label>
            <textarea name="address" required rows="3" value={formData.address} onChange={handleInputChange} className="w-full bg-slate-900 text-white rounded-lg p-3 border border-slate-600 focus:outline-none focus:border-indigo-500 text-sm resize-none"></textarea>
          </div>
          <div>
            <label className="block text-slate-300 text-sm font-semibold mb-1">Password</label>
            <input type="password" name="password" required value={formData.password} onChange={handleInputChange} className="w-full bg-slate-900 text-white rounded-lg p-3 border border-slate-600 focus:outline-none focus:border-indigo-500 text-sm" placeholder="8-16 chars, 1 Upper, 1 Special" />
          </div>
          <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-3 rounded-lg transition-colors shadow-lg mt-2">Register</button>
        </form>
        <p className="text-slate-400 text-sm text-center mt-4">Already registered? <Link to="/login" className="text-indigo-400 hover:underline">Sign in here</Link></p>
      </div>
    </div>
  );
};

export default Signup;
