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
    <div className="min-h-screen bg-[#f7f9fb] text-[#0F172A] font-sans selection:bg-[#DBEAFE] selection:text-[#001a42] py-10 pb-32 md:py-20 px-6 flex flex-col items-center">
      
      {/* Header Section */}
      <div className="text-center max-w-2xl mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-[11px] font-bold uppercase tracking-widest mb-6">
          <Star size={12} className="fill-blue-600" />
          <span>StudyFocus Premium</span>
        </div>
        <h1 className="text-[40px] md:text-[52px] font-extrabold text-[#0F172A] leading-[1.1] tracking-tight mb-5">
          Invest in your <span className="text-[#2563EB]">Focus.</span>
        </h1>
        <p className="text-[16px] text-[#64748B] font-medium leading-relaxed px-4">
          Upgrade your study routine with unlimited AI assistance, advanced analytics, and seamless calendar sync. Choose the plan that fits your ambition.
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="grid md:grid-cols-3 gap-6 max-w-6xl w-full items-start">
        
        {/* Basic Plan */}
        <div className="bg-white p-8 rounded-[32px] border border-[#eceef0] shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-all flex flex-col h-full mt-4">
          <div className="mb-6">
            <h3 className="text-[20px] font-bold text-[#0F172A]">Basic</h3>
            <p className="text-[#64748B] text-[13px] font-medium mt-1">Perfect for getting started</p>
          </div>
          <div className="mb-8 flex items-baseline gap-1">
            <span className="text-[42px] font-extrabold text-[#0F172A] tracking-tight">Free</span>
          </div>
          <ul className="space-y-4 flex-1 mb-10">
            <li className="flex items-start gap-3 text-[14px] font-medium text-[#424754]">
              <div className="mt-0.5 bg-[#f2f4f6] p-1 rounded-full text-[#64748B]"><Check size={14} strokeWidth={3} /></div> 
              Kanban Task Management
            </li>
            <li className="flex items-start gap-3 text-[14px] font-medium text-[#424754]">
              <div className="mt-0.5 bg-[#f2f4f6] p-1 rounded-full text-[#64748B]"><Check size={14} strokeWidth={3} /></div> 
              Pomodoro Focus Timer
            </li>
            <li className="flex items-start gap-3 text-[14px] font-medium text-[#424754]">
              <div className="mt-0.5 bg-[#f2f4f6] p-1 rounded-full text-[#64748B]"><Check size={14} strokeWidth={3} /></div> 
              AI Task Breakdown (Limited)
            </li>
          </ul>
          <button 
            disabled={user?.role === 'basic' || !user?.role || user?.role === 'student'}
            className="w-full py-3.5 px-6 rounded-full text-[14px] font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed border-2 border-[#eceef0] text-[#0F172A] hover:border-[#0F172A]"
          >
            {user?.role === 'basic' || user?.role === 'student' || !user?.role ? 'Current Plan' : 'Select Basic'}
          </button>
        </div>

        {/* Premium Plan (Highlighted) */}
        <div className="bg-[#0F172A] p-8 rounded-[32px] shadow-[0_20px_40px_rgba(15,23,42,0.2)] flex flex-col h-full relative transform md:-translate-y-4 border border-[#1e293b]">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#2563EB] text-white text-[11px] font-bold px-4 py-1.5 rounded-full uppercase tracking-widest shadow-[0_4px_12px_rgba(37,99,235,0.4)]">
            Most Popular
          </div>
          <div className="mb-6 mt-2">
            <h3 className="text-[20px] font-bold text-white">Premium</h3>
            <p className="text-[#94a3b8] text-[13px] font-medium mt-1">Maximum productivity unlocked</p>
          </div>
          <div className="mb-8 flex items-baseline gap-1">
            <span className="text-[42px] font-extrabold text-white tracking-tight">Rp49k</span>
            <span className="text-[#94a3b8] text-[14px] font-medium">/mo</span>
          </div>
          <ul className="space-y-4 flex-1 mb-10">
            <li className="flex items-start gap-3 text-[14px] font-medium text-white">
              <div className="mt-0.5 bg-[#2563EB]/20 p-1 rounded-full text-[#3b82f6]"><Check size={14} strokeWidth={3} /></div> 
              Everything in Basic
            </li>
            <li className="flex items-start gap-3 text-[14px] font-bold text-white">
              <div className="mt-0.5 bg-[#2563EB] p-1 rounded-full text-white shadow-[0_0_10px_rgba(37,99,235,0.5)]"><Zap size={14} fill="currentColor" /></div> 
              Unlimited AI Tutor Chatbot
            </li>
            <li className="flex items-start gap-3 text-[14px] font-medium text-white">
              <div className="mt-0.5 bg-[#2563EB]/20 p-1 rounded-full text-[#3b82f6]"><Check size={14} strokeWidth={3} /></div> 
              Weekly Focus Analytics
            </li>
            <li className="flex items-start gap-3 text-[14px] font-medium text-white">
              <div className="mt-0.5 bg-[#2563EB]/20 p-1 rounded-full text-[#3b82f6]"><Check size={14} strokeWidth={3} /></div> 
              Google Calendar Auto-Sync
            </li>
          </ul>
          <button 
            onClick={() => handleUpgrade('premium')}
            disabled={loading || user?.role === 'premium'}
            className="w-full py-3.5 px-6 rounded-full text-[14px] font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-[0_4px_12px_rgba(37,99,235,0.3)] active:scale-95"
          >
            {loading ? 'Processing...' : user?.role === 'premium' ? 'Current Plan' : 'Upgrade to Premium'}
          </button>
        </div>

        {/* B2B Plan */}
        <div className="bg-white p-8 rounded-[32px] border border-[#eceef0] shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-all flex flex-col h-full mt-4">
          <div className="mb-6">
            <h3 className="text-[20px] font-bold text-[#0F172A]">Campus License</h3>
            <p className="text-[#64748B] text-[13px] font-medium mt-1">For BEM & Universities</p>
          </div>
          <div className="mb-8 flex items-baseline gap-1">
            <span className="text-[42px] font-extrabold text-[#0F172A] tracking-tight">Custom</span>
          </div>
          <ul className="space-y-4 flex-1 mb-10">
            <li className="flex items-start gap-3 text-[14px] font-medium text-[#424754]">
              <div className="mt-0.5 bg-[#f2f4f6] p-1 rounded-full text-[#64748B]"><Building size={14} strokeWidth={3} /></div> 
              Campus Analytics Dashboard
            </li>
            <li className="flex items-start gap-3 text-[14px] font-medium text-[#424754]">
              <div className="mt-0.5 bg-[#f2f4f6] p-1 rounded-full text-[#64748B]"><Check size={14} strokeWidth={3} /></div> 
              Custom Domain (@kampus.ac.id)
            </li>
            <li className="flex items-start gap-3 text-[14px] font-medium text-[#424754]">
              <div className="mt-0.5 bg-[#f2f4f6] p-1 rounded-full text-[#64748B]"><Check size={14} strokeWidth={3} /></div> 
              Collaborative Task Management
            </li>
          </ul>
          <button 
            onClick={() => handleUpgrade('b2b')}
            disabled={loading || user?.role === 'b2b'}
            className="w-full py-3.5 px-6 rounded-full text-[14px] font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-[#f2f4f6] text-[#0F172A] hover:bg-[#eceef0]"
          >
             {loading ? 'Processing...' : user?.role === 'b2b' ? 'Current Plan' : 'Contact Sales'}
          </button>
        </div>

      </div>
    </div>
  );
}
