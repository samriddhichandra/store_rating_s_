import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { Star, LogOut, Search, Store, MapPin } from 'lucide-react';

const UserDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [stores, setStores] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStore, setSelectedStore] = useState(null);
  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [message, setMessage] = useState({ type: '', text: '' });

  const apiConfig = { headers: { Authorization: `Bearer ${user?.token}` } };

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/stores', apiConfig);
      setStores(res.data);
    } catch (err) {
      console.error('Error fetching stores:', err);
    }
  };

  const handleRating = async (storeId, rating) => {
    try {
      await axios.post(`http://localhost:5000/api/ratings/${storeId}`, { rating }, apiConfig);
      setMessage({ type: 'success', text: 'Rating submitted successfully!' });
      setUserRating(0);
      setSelectedStore(null);
      fetchStores();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Error submitting rating.' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const filteredStores = stores.filter(store =>
    store.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    store.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 font-sans">
      {/* Top Navbar Header */}
      <header className="flex justify-between items-center mb-8 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">User Rating Center</h1>
          <p className="text-slate-400 text-sm">Welcome, {user?.name}</p>
        </div>
        <button onClick={logout} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold text-sm transition-colors shadow">
          <LogOut size={16} /> Sign Out
        </button>
      </header>

      {/* Message Display */}
      {message.text && (
        <div className={`mb-6 p-4 rounded-lg ${message.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : 'bg-red-500/10 border border-red-500/30 text-red-400'}`}>
          {message.text}
        </div>
      )}

      {/* Search Section */}
      <div className="mb-8">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Search stores by name or address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Stores Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStores.map((store) => (
          <div key={store.id} className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow hover:border-indigo-500 transition-colors">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                  <Store size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{store.name}</h3>
                  <div className="flex items-center gap-1 text-slate-400 text-sm mt-1">
                    <MapPin size={14} />
                    <span className="truncate max-w-xs">{store.address}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Average Rating Display */}
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-slate-700">
              <div className="flex items-center gap-1">
                <Star size={18} className="text-amber-400 fill-amber-400" />
                <span className="text-xl font-bold text-white">{store.averageRating?.toFixed(1) || '0.0'}</span>
              </div>
              <span className="text-slate-400 text-sm">/ 5.0</span>
            </div>

            {/* Rating Section */}
            {selectedStore === store.id ? (
              <div className="space-y-3">
                <p className="text-sm text-slate-300">Rate this store:</p>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setUserRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        size={28}
                        className={
                          star <= (hoverRating || userRating)
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-600'
                        }
                      />
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleRating(store.id, userRating)}
                    disabled={userRating === 0}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold py-2 rounded-lg transition-colors text-sm"
                  >
                    Submit Rating
                  </button>
                  <button
                    onClick={() => {
                      setSelectedStore(null);
                      setUserRating(0);
                    }}
                    className="px-4 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2 rounded-lg transition-colors text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setSelectedStore(store.id)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm"
              >
                Rate This Store
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredStores.length === 0 && (
        <div className="text-center py-16">
          <Store size={48} className="text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg">No stores found matching your search.</p>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;