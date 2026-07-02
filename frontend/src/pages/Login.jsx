import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import doctorsImg from '../assets/doctors_illustration.png';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    
    setError('');
    setSubmitting(true);
    
    const result = await login(email, password);
    setSubmitting(false);

    if (result.success) {
      const role = result.user.role;
      if (role === 'admin') navigate('/admin');
      else if (role === 'doctor') navigate('/doctor');
      else if (role === 'patient') navigate('/patient');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-primary-100 via-white to-primary-200 px-4 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      
      {/* Outer Card wrapping the layout */}
      <div className="w-full max-w-sm flex flex-col items-center bg-white dark:bg-slate-900 rounded-[36px] overflow-hidden shadow-2xl border border-primary-100/50 dark:border-slate-800 transition-all duration-300">
        
        {/* Top 3D Doctors Image Header */}
        <div className="w-full bg-[#f0efff] dark:bg-slate-950/60 p-6 flex justify-center items-center border-b border-primary-50/50 dark:border-slate-800">
          <img 
            src={doctorsImg} 
            alt="Doctors Illustration" 
            className="h-44 w-auto object-contain transform hover:scale-105 transition-transform duration-500"
          />
        </div>

        {/* Form Container */}
        <div className="w-full px-8 py-8 flex flex-col">
          <div className="text-center mb-5">
            <h1 className="text-3xl font-extrabold text-primary-500 dark:text-primary-400 tracking-tight font-sans">
              MediLavender
            </h1>
            <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 dark:text-slate-500 mt-1">
              Hospital Platform
            </p>
          </div>

          <h2 className="text-center font-bold text-lg text-slate-600 dark:text-slate-300 flex items-center justify-center gap-1.5 font-sans tracking-wide">
            WELCOME BACK 🌻
          </h2>

          {error && (
            <div className="mt-4 p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/30 text-xs font-semibold text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/50 text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            
            {/* Email Field */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <Mail className="h-5 w-5" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 border border-slate-100 dark:border-slate-700 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-400 dark:focus:ring-primary-500 text-sm transition-all shadow-inner"
              />
            </div>

            {/* Password Field */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <Lock className="h-5 w-5" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full pl-12 pr-12 py-3.5 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 border border-slate-100 dark:border-slate-700 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-400 dark:focus:ring-primary-500 text-sm transition-all shadow-inner"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>

            {/* Forgot Password Link */}
            <div className="text-center">
              <Link 
                to="/forgot-password" 
                className="text-xs font-semibold text-primary-400 hover:text-primary-600 dark:hover:text-primary-300 transition-colors"
              >
                Forgot Your Password?
              </Link>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-slate-950 dark:bg-primary-600 hover:bg-slate-800 dark:hover:bg-primary-700 text-white font-bold rounded-full tracking-wider hover:shadow-lg transition-all flex items-center justify-center gap-2 mt-4"
            >
              {submitting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                'LOGIN'
              )}
            </button>
          </form>

          {/* Registration Links */}
          <div className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
            <div>
              New patient?{' '}
              <Link to="/register" className="font-bold text-primary-400 hover:text-primary-600 dark:hover:text-primary-300">
                Register Here
              </Link>
            </div>
            <div>
              Are you a doctor?{' '}
              <Link to="/register-doctor" className="font-bold text-primary-400 hover:text-primary-600 dark:hover:text-primary-300">
                Submit Application
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
