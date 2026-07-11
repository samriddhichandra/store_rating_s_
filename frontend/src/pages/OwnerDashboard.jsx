import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { Store, Star, LogOut, KeyRound, CheckCircle, Users, Calendar } from 'lucide-react';

const OwnerDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [dashboardData, setDashboardData] = useState({ storeName: '', averageRating: 0, reviews: [] });
  const [loading, setLoading] = useState(true);

  // Password Update Form State
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '' });
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');

  const apiConfig = { headers: { Authorization: `Bearer ${user?.token}` } };

  useEffect(() => {
    fetchOwnerMetrics();
  }, []);

  const fetchOwnerMetrics = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/platform/owner/dashboard', apiConfig);
      setDashboardData(res.data);
    } catch (err) {
      console.error('Error loading dashboard properties:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');

    // Challenge criteria length checks
    if (passwordForm.newPassword.length < 8 || passwordForm.newPassword.length > 16) {
      setPwdError("New password must be between 8 and 16 characters long.");
      return;
    }
    if (!/[A-Z]/.test(passwordForm.newPassword) || !/[!@#$%^&*()]/.test(passwordForm.newPassword)) {
      setPwdError("Password requires 1 uppercase letter and 1 special symbol modifier.");
      return;
    }

    try {
      await axios.put('http://localhost:5000/api/auth/change-password', passwordForm, apiConfig);
      setPwdSuccess('Owner credentials successfully updated!');
      setPasswordForm({ oldPassword: '', newPassword: '' });
    } catch (err) {
      setPwdError(err.response?.data?.message || 'Processing update failed.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <div className="text-center font-semibold text-slate-400">Compiling store analytics data matrix...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 font-sans">
      {/* Platform Navigation Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 border-b border-slate-800 pb-4 gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">{dashboardData.storeName || 'Owner Management Panel'}</h1>
          <p className="text-slate-400 text-sm">Store Owner Portal Metrics Session active</p>
        </div>
        <button onClick={logout} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold text-sm transition-colors shadow">
          <LogOut size={16} /> Sign Out
        </button>
      </header>

      {/* Aggregate Scorecards Layout Rows */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center gap-4 shadow">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-lg"><Star size={24} fill="currentColor" /></div>
          <div>
            <p className="text-sm text-slate-400 font-medium">Average Store Rating</p>
            <p className="text-3xl font-black text-white">{dashboardData.averageRating ? dashboardData.averageRating.toFixed(1) : '0.0'} <span className="text-xs text-slate-500 font-normal">/ 5.0</span></p>
          </div>
        </div>
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center gap-4 shadow">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-lg"><Users size={24} /></div>
          <div>
            <p className="text-sm text-slate-400 font-medium">Total Received Feedback Loops</p>
            <p className="text-3xl font-black text-white">{dashboardData.reviews?.length || 0}</p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Hand: Security Profile Settings Column */}
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 h-fit shadow">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <KeyRound size={18} className="text-indigo-400" /> Security Settings
          </h2>
          {pwdError && <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg text-xs mb-4">{pwdError}</div>}
          {pwdSuccess && <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3 rounded-lg text-xs mb-4 flex items-center gap-1"><CheckCircle size={14} />{pwdSuccess}</div>}
          
          <form onSubmit={handlePasswordChange} className="space-y-4 text-sm">
            <div>
              <label className="block text-slate-400 mb-1">Current Password</label>
              <input type="password" required value={passwordForm.oldPassword} onChange={e => setPasswordForm({...passwordForm, oldPassword: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">New Secure Password</label>
              <input type="password" required value={passwordForm.newPassword} onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-indigo-500" placeholder="8-16 chars, 1 Upper, 1 Special" />
            </div>
            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2.5 rounded-lg transition-colors">Commit Password Update</button>
          </form>
        </div>

        {/* Right Hand: Reviews Logs Activity Stream */}
        <div className="lg:col-span-2 bg-slate-800 p-6 rounded-xl border border-slate-700 shadow">
          <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <Store size={18} className="text-indigo-400" /> Customer Review History Logs
          </h2>

          <div className="space-y-4">
            {dashboardData.reviews?.map((review) => (
              <div key={review.id} className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-slate-700 transition-colors">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-white tracking-tight">{review.user?.name}</p>
                  <p className="text-xs text-slate-400">{review.user?.email}</p>
                  <div className="flex items-center gap-1 text-slate-500 text-[11px] pt-1">
                    <Calendar size={12} />
                    <span>Submitted: {new Date(review.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                  </div>
                </div>

                {/* Score badge render vectors */}
                <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 px-3 py-1 rounded-lg text-sm font-black shrink-0">
                  <span className="text-slate-300 font-medium text-xs mr-1">Rated:</span>
                  {review.rating_value} <Star size={14} fill="currentColor" className="inline" />
                </div>
              </div>
            ))}

            {(!dashboardData.reviews || dashboardData.reviews.length === 0) && (
              <div className="text-center py-12 text-slate-500 bg-slate-900/50 rounded-xl border border-slate-800 border-dashed">
                No user rating logs located for this storefront workspace session.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;
