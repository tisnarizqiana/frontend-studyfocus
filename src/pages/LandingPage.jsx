import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Sparkles, Target, Zap, Clock, ChevronRight } from 'lucide-react';
import useAuthStore from '../store/authStore';

export default function LandingPage() {
  const { user } = useAuthStore();

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-blue-600 selection:text-white">
      {/* Navigation */}
      <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="text-blue-600 w-8 h-8" />
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              StudyFocus
            </span>
          </div>
          <div className="flex gap-4">
            {user ? (
              <Link to="/dashboard" className="px-6 py-2.5 rounded-full font-medium text-white bg-blue-600 hover:bg-blue-700 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="px-6 py-2.5 rounded-full font-medium text-gray-700 hover:bg-gray-100 transition-colors">
                  Login
                </Link>
                <Link to="/register" className="px-6 py-2.5 rounded-full font-medium text-white bg-blue-600 hover:bg-blue-700 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5">
                  Get Started Free
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 relative overflow-hidden">
        {/* Decorative backgrounds */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-400/20 rounded-full blur-[100px] -z-10"></div>
        
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-700 font-medium text-sm mb-8 animate-bounce">
            <Sparkles size={16} />
            <span>Powered by Gemini AI</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
            Supercharge Your Study<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              With Artificial Intelligence
            </span>
          </h1>
          
          <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed">
            Stop procrastinating. StudyFocus uses AI to break down your massive assignments into bite-sized, manageable tasks and keeps you on track with built-in Pomodoro timers.
          </p>
          
          <div className="flex justify-center gap-4">
            <Link to={user ? "/dashboard" : "/register"} className="px-8 py-4 rounded-full font-bold text-white bg-blue-600 hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/30 hover:-translate-y-1 flex items-center gap-2 text-lg">
              Start Studying Now
              <ChevronRight size={20} />
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 bg-white relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Everything you need to ace your exams</h2>
            <p className="text-gray-500">A complete toolkit for the modern student.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-gray-50 border border-gray-100 hover:shadow-xl hover:-translate-y-2 transition-all group">
              <div className="w-14 h-14 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 mb-6 group-hover:scale-110 transition-transform">
                <Zap size={28} />
              </div>
              <h3 className="text-xl font-bold mb-3">AI Task Breakdown</h3>
              <p className="text-gray-500 leading-relaxed">
                Paste your complex syllabus or assignment prompt, and our AI will automatically break it down into a step-by-step checklist.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-gray-50 border border-gray-100 hover:shadow-xl hover:-translate-y-2 transition-all group">
              <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600 mb-6 group-hover:scale-110 transition-transform">
                <Clock size={28} />
              </div>
              <h3 className="text-xl font-bold mb-3">Pomodoro Pro</h3>
              <p className="text-gray-500 leading-relaxed">
                Stay hyper-focused with our advanced Pomodoro timer featuring desktop push notifications and soft ambient alarms.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-gray-50 border border-gray-100 hover:shadow-xl hover:-translate-y-2 transition-all group">
              <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center text-green-600 mb-6 group-hover:scale-110 transition-transform">
                <Target size={28} />
              </div>
              <h3 className="text-xl font-bold mb-3">Focus Analytics</h3>
              <p className="text-gray-500 leading-relaxed">
                Track your study time automatically. Gamify your productivity and see your focus streaks grow day by day.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-12 px-6 text-center text-gray-400">
        <div className="max-w-7xl mx-auto flex flex-col items-center">
          <div className="flex items-center gap-2 mb-4 grayscale opacity-70">
            <BookOpen className="w-6 h-6" />
            <span className="text-xl font-bold">StudyFocus</span>
          </div>
          <p>© 2026 StudyFocus SaaS. All rights reserved.</p>
          <p className="text-sm mt-2">Built with React, Tailwind, and Turso DB.</p>
        </div>
      </footer>
    </div>
  );
}
