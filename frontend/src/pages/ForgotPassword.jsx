import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Key } from 'lucide-react';
import api from '../utils/api';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [resetLink, setResetLink] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setError('');
    setMessage('');
    setResetLink('');

    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.data.message);
      if (res.data.resetToken) {
        setResetLink(`/reset-password/${res.data.resetToken}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-primary-100 via-white to-primary-200 px-4 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-2xl border border-primary-100/50 dark:border-slate-800 transition-all duration-300">
        
        <div className="flex flex-col items-center">
          <div className="h-12 w-12 rounded-2xl bg-[#f0efff] dark:bg-slate-800 flex items-center justify-center text-primary-400 mb-4">
            <Key className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 font-sans tracking-wide">
            Forgot Password
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 text-center leading-relaxed">
            Enter your email and we'll generate a recovery token to reset your password.
          </p>
        </div>

        {error && (
          <div className="mt-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 text-sm font-semibold text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/50 text-center">
            {error}
          </div>
        )}

        {message && (
          <div className="mt-6 p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/30 text-sm font-semibold text-teal-600 dark:text-teal-400 border border-teal-100 dark:border-teal-900/50 text-center space-y-3">
            <p>{message}</p>
            {resetLink && (
              <div className="pt-2 border-t border-teal-100 dark:border-teal-900/50">
                <Link 
                  to={resetLink} 
                  className="inline-block text-xs font-bold bg-primary-400 hover:bg-primary-500 text-white px-4 py-2 rounded-full transition-all shadow-md"
                >
                  Click Here to Reset Password
                </Link>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
              <Mail className="h-5 w-5" />
            </div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your registered email"
              className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 border border-slate-100 dark:border-slate-700 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-400 dark:focus:ring-primary-500 text-sm transition-all shadow-inner"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-slate-950 dark:bg-primary-600 hover:bg-slate-800 dark:hover:bg-primary-700 text-white font-bold rounded-full tracking-wider hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            {loading ? 'GENERATING LINK...' : 'GENERATE RECOVERY LINK'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link to="/login" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">
            <ArrowLeft className="h-4.5 w-4.5" />
            <span>Back to Login</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
