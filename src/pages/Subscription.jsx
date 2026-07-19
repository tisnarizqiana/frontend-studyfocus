import React, { useState } from 'react';
import { Check, Star, Zap, Building } from 'lucide-react';
import api from '../lib/axios';
import useAuthStore from '../store/authStore';

export default function Subscription() {
  const { user, login } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async (planType) => {
    setLoading(true);
    try {
      // Panggil backend simulasi
      await api.put('/users/subscription', { planType });
      // Update local storage statis (simulasi re-login manual)
      const updatedUser = { ...user, role: planType };
      login(updatedUser, localStorage.getItem('token') || 'dummy-token'); // Pertahankan token jika ada
      alert(`Berhasil upgrade ke paket ${planType.toUpperCase()}! (Fitur Mock)`);
    } catch (err) {
      alert('Gagal melakukan upgrade.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900">Pilih Paket Belajar Anda</h1>
        <p className="text-gray-500 mt-2">Dapatkan fitur AI tanpa batas dan sinkronisasi otomatis</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mt-12">
        {/* Basic Plan */}
        <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm flex flex-col">
          <div className="mb-4">
            <h3 className="text-xl font-bold text-gray-900">Basic</h3>
            <p className="text-gray-500 text-sm mt-1">Sempurna untuk memulai</p>
          </div>
          <div className="mb-6">
            <span className="text-4xl font-extrabold text-gray-900">Rp0</span>
            <span className="text-gray-500">/bulan</span>
          </div>
          <ul className="space-y-4 flex-1 mb-8">
            <li className="flex items-center gap-3 text-sm text-gray-600">
              <Check size={18} className="text-green-500" /> Manajemen Tugas Kanban
            </li>
            <li className="flex items-center gap-3 text-sm text-gray-600">
              <Check size={18} className="text-green-500" /> Pomodoro Timer
            </li>
            <li className="flex items-center gap-3 text-sm text-gray-600">
              <Check size={18} className="text-green-500" /> AI Task Breakdown (Terbatas)
            </li>
          </ul>
          <button 
            disabled={user?.role === 'basic' || !user?.role || user?.role === 'student'}
            className="w-full py-3 px-4 rounded-xl font-medium bg-gray-100 text-gray-700 disabled:opacity-50"
          >
            {user?.role === 'basic' || user?.role === 'student' || !user?.role ? 'Paket Saat Ini' : 'Pilih Basic'}
          </button>
        </div>

        {/* Premium Plan */}
        <div className="bg-gradient-to-b from-blue-600 to-indigo-700 p-8 rounded-2xl shadow-xl flex flex-col relative transform md:-translate-y-4">
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide flex items-center gap-1">
            <Star size={12} /> Paling Populer
          </div>
          <div className="mb-4">
            <h3 className="text-xl font-bold text-white">Premium</h3>
            <p className="text-blue-200 text-sm mt-1">Produktivitas maksimal</p>
          </div>
          <div className="mb-6">
            <span className="text-4xl font-extrabold text-white">Rp49k</span>
            <span className="text-blue-200">/bulan</span>
          </div>
          <ul className="space-y-4 flex-1 mb-8 text-blue-50">
            <li className="flex items-center gap-3 text-sm">
              <Check size={18} className="text-yellow-400" /> Semua fitur Basic
            </li>
            <li className="flex items-center gap-3 text-sm font-semibold">
              <Zap size={18} className="text-yellow-400" /> AI Tutor Chatbot Unlimited
            </li>
            <li className="flex items-center gap-3 text-sm font-semibold">
              <Check size={18} className="text-yellow-400" /> Analitik Mingguan
            </li>
            <li className="flex items-center gap-3 text-sm font-semibold">
              <Check size={18} className="text-yellow-400" /> Sinkronisasi Google Calendar
            </li>
          </ul>
          <button 
            onClick={() => handleUpgrade('premium')}
            disabled={loading || user?.role === 'premium'}
            className="w-full py-3 px-4 rounded-xl font-bold bg-white text-blue-600 hover:bg-blue-50 transition-colors disabled:opacity-50"
          >
            {loading ? 'Memproses...' : user?.role === 'premium' ? 'Paket Saat Ini' : 'Upgrade Premium'}
          </button>
        </div>

        {/* B2B / Campus Plan */}
        <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm flex flex-col">
          <div className="mb-4">
            <h3 className="text-xl font-bold text-gray-900">Lisensi Kampus</h3>
            <p className="text-gray-500 text-sm mt-1">Untuk BEM & Universitas</p>
          </div>
          <div className="mb-6">
            <span className="text-4xl font-extrabold text-gray-900">B2B</span>
          </div>
          <ul className="space-y-4 flex-1 mb-8">
            <li className="flex items-center gap-3 text-sm text-gray-600">
              <Building size={18} className="text-indigo-500" /> Dashboard Analytics Kampus
            </li>
            <li className="flex items-center gap-3 text-sm text-gray-600">
              <Check size={18} className="text-indigo-500" /> Domain khusus (@kampus.ac.id)
            </li>
            <li className="flex items-center gap-3 text-sm text-gray-600">
              <Check size={18} className="text-indigo-500" /> Manajemen tugas kolaboratif
            </li>
          </ul>
          <button 
            onClick={() => handleUpgrade('b2b')}
            disabled={loading || user?.role === 'b2b'}
            className="w-full py-3 px-4 rounded-xl font-medium bg-gray-900 text-white hover:bg-gray-800 transition-colors disabled:opacity-50"
          >
             {loading ? 'Memproses...' : user?.role === 'b2b' ? 'Paket Saat Ini' : 'Hubungi Sales (Demo B2B)'}
          </button>
        </div>
      </div>
    </div>
  );
}
