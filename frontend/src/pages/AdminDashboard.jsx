import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { Users, Store, Star, LogOut, Search, ArrowUpDown, UserPlus } from 'lucide-react';

const AdminDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [usersList, setUsersList] = useState([]);
  const [storesList, setStoresList] = useState([]);
  const [viewMode, setViewMode] = useState('users'); // Toggle: 'users' or 'stores'
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');

  // Form State for creating new users or stores
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', address: '', role: 'Normal' });
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const apiConfig = { headers: { Authorization: `Bearer ${user?.token}` } };

  useEffect(() => {
    fetchStats();
    fetchUsers();
    fetchStores();
  }, [sortField, sortOrder]);

  const fetchStats = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/admin/dashboard-stats', apiConfig);
      setStats(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/admin/users?sortBy=${sortField}&order=${sortOrder}`, apiConfig);
      setUsersList(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchStores = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/admin/stores?sortBy=${sortField === 'role' ? 'name' : sortField}&order=${sortOrder}`, apiConfig);
      setStoresList(res.data);
    } catch (err) { console.error(err); }
  };

  const handleSort = (field) => {
    const order = sortField === field && sortOrder === 'ASC' ? 'DESC' : 'ASC';
    setSortField(field);
    setSortOrder(order);
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    // Challenge Criteria Validation Rules Check
    if (newUser.name.length < 20 || newUser.name.length > 60) {
      setFormError("Name must be between 20 and 60 characters long.");
      return;
    }
    if (newUser.address.length > 400) {
      setFormError("Address cannot exceed 400 characters.");
      return;
    }
    if (newUser.password.length < 8 || newUser.password.length > 16 || !/[A-Z]/.test(newUser.password) || !/[!@#$%^&*()]/.test(newUser.password)) {
      setFormError("Password must be 8-16 chars, with 1 uppercase letter and 1 special character.");
      return;
    }

    try {
      await axios.post('http://localhost:5000/api/admin/users', newUser, apiConfig);
      setFormSuccess('User account generated cleanly!');
      setNewUser({ name: '', email: '', password: '', address: '', role: 'Normal' });
      fetchStats();
      fetchUsers();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Error processing request.');
    }
  };

  // Local matching filters
  const filteredUsers = usersList.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredStores = storesList.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 font-sans">
      {/* Top Navbar Header */}
      <header className="flex justify-between items-center mb-8 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">System Operations Console</h1>
          <p className="text-slate-400 text-sm">Log entry: Admin Context initialized</p>
        </div>
        <button onClick={logout} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold text-sm transition-colors shadow">
          <LogOut size={16} /> Sign Out
        </button>
      </header>

      {/* Aggregate Scorecard Dashboard Layout Rows */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center gap-4 shadow">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-lg"><Users size={24} /></div>
          <div><p className="text-sm text-slate-400 font-medium">Total Global Users</p><p className="text-2xl font-bold text-white">{stats.totalUsers}</p></div>
        </div>
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center gap-4 shadow">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-lg"><Store size={24} /></div>
          <div><p className="text-sm text-slate-400 font-medium">Stores Registered</p><p className="text-2xl font-bold text-white">{stats.totalStores}</p></div>
        </div>
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center gap-4 shadow">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-lg"><Star size={24} /></div>
          <div><p className="text-sm text-slate-400 font-medium">Ratings Processed</p><p className="text-2xl font-bold text-white">{stats.totalRatings}</p></div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Hand: Management Action Provision Form Panel */}
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 h-fit shadow">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><UserPlus size={18} className="text-indigo-400" /> Provision System User</h2>
          {formError && <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg text-xs mb-4">{formError}</div>}
          {formSuccess && <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3 rounded-lg text-xs mb-4">{formSuccess}</div>}
          <form onSubmit={handleCreateUser} className="space-y-4 text-sm">
            <div>
              <label className="block text-slate-400 mb-1">User Full Name ({newUser.name.length}/60)</label>
              <input type="text" required value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-indigo-500" placeholder="Min 20 characters required" />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Email Address</label>
              <input type="email" required value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Password Credentials</label>
              <input type="password" required value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-indigo-500" placeholder="8-16 chars, 1 Upper, 1 Special" />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">System Account Role</label>
              <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-indigo-500">
                <option value="Normal">Normal User</option>
                <option value="Admin">System Administrator</option>
                <option value="Owner">Store Owner</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Physical Location Address ({newUser.address.length}/400)</label>
              <textarea rows="3" required value={newUser.address} onChange={e => setNewUser({...newUser, address: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-indigo-500 resize-none"></textarea>
            </div>
            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2.5 rounded-lg transition-colors">Deploy Account</button>
          </form>
        </div>

        {/* Right Hand Tables System Listings Grid Panel Container */}
        <div className="lg:col-span-2 bg-slate-800 p-6 rounded-xl border border-slate-700 shadow">
          {/* Table Control Filters Bar */}
           <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
             <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-700 text-sm">
               <button onClick={() => { setViewMode('users'); setSortField('name'); }} className={`px-4 py-2 rounded-md font-semibold transition-all ${viewMode === 'users' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}>Platform Users</button>
               <button onClick={() => { setViewMode('stores'); setSortField('name'); }} className={`px-4 py-2 rounded-md font-semibold transition-all ${viewMode === 'stores' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}>Registered Stores</button>
             </div>
             <div className="relative w-full sm:w-auto">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
               <input type="text" placeholder="Global structural filtering..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full sm:w-80 bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-white focus:outline-none focus:border-indigo-500" />
             </div>
           </div>

           {/* Master Listing Data Table */}
           {((viewMode === 'users' && filteredUsers.length === 0) || (viewMode === 'stores' && filteredStores.length === 0)) && (
             <div className="text-center py-12 text-slate-400">
               <p>No match records located within local state metrics.</p>
             </div>
           )}

           {viewMode === 'users' && filteredUsers.length > 0 && (
             <div className="overflow-x-auto">
               <table className="w-full text-sm">
                 <thead>
                   <tr className="border-b border-slate-700">
                     <th className="text-left py-3 px-4 text-slate-400 font-semibold">User Details</th>
                     <th className="text-left py-3 px-4 text-slate-400 font-semibold">Contact</th>
                     <th className="text-left py-3 px-4 text-slate-400 font-semibold">Address</th>
                     <th className="text-left py-3 px-4 text-slate-400 font-semibold">Role</th>
                   </tr>
                 </thead>
                 <tbody>
                   {filteredUsers.map((user, idx) => (
                     <tr key={idx} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                       <td className="py-3 px-4">
                         <p className="font-medium text-white">{user.name}</p>
                       </td>
                       <td className="py-3 px-4 text-slate-300">{user.email}</td>
                       <td className="py-3 px-4 text-slate-300 max-w-xs truncate">{user.address}</td>
                       <td className="py-3 px-4">
                         <span className={`px-2 py-1 rounded text-xs font-semibold ${user.role === 'Admin' ? 'bg-purple-500/20 text-purple-400' : user.role === 'Owner' ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-500/20 text-slate-400'}`}>
                           {user.role}
                         </span>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
           )}

           {viewMode === 'stores' && filteredStores.length > 0 && (
             <div className="overflow-x-auto">
               <table className="w-full text-sm">
                 <thead>
                   <tr className="border-b border-slate-700">
                     <th className="text-left py-3 px-4 text-slate-400 font-semibold">Store Name</th>
                     <th className="text-left py-3 px-4 text-slate-400 font-semibold">Address</th>
                     <th className="text-left py-3 px-4 text-slate-400 font-semibold">Owner</th>
                     <th className="text-left py-3 px-4 text-slate-400 font-semibold">Rating</th>
                   </tr>
                 </thead>
                 <tbody>
                   {filteredStores.map((store, idx) => (
                     <tr key={idx} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                       <td className="py-3 px-4">
                         <p className="font-medium text-white">{store.name}</p>
                       </td>
                       <td className="py-3 px-4 text-slate-300 max-w-xs truncate">{store.address}</td>
                       <td className="py-3 px-4 text-slate-300">{store.owner?.name || 'N/A'}</td>
                       <td className="py-3 px-4">
                         <div className="flex items-center gap-1">
                           <Star size={14} className="text-amber-400 fill-amber-400" />
                           <span className="text-white font-medium">{store.averageRating?.toFixed(1) || '0.0'}</span>
                         </div>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
           )}
         </div>
       </div>
     </div>
   );
 };

 export default AdminDashboard;
