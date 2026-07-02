import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Lock, Eye, EyeOff, CheckCircle2, ArrowRight } from 'lucide-react';
import api from '../utils/api';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.post('/auth/reset-password', { token, newPassword });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password. Token may be invalid or expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-primary-100 via-white to-primary-200 px-4 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-2xl border border-primary-100/50 dark:border-slate-800 transition-all duration-300">
        
        {success ? (
          <div className="flex flex-col items-center py-6 text-center">
            <div className="h-16 w-16 rounded-full bg-teal-50 dark:bg-teal-950/40 flex items-center justify-center text-teal-500 mb-6 shadow-inner">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 font-sans">
              Password Updated!
            </h2>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Your password has been reset successfully. You can now log in with your new password.
            </p>
            <button
              onClick={() => navigate('/login')}
              className="mt-8 px-8 py-3.5 bg-slate-950 dark:bg-primary-600 hover:bg-slate-800 dark:hover:bg-primary-700 text-white font-bold rounded-full tracking-wider hover:shadow-lg transition-all flex items-center gap-2"
            >
              <span>GO TO LOGIN</span>
              <ArrowRight className="h-4.5 w-4.5" />
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center">
              <h2 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 font-sans tracking-wide">
                Reset Password
              </h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 text-center leading-relaxed">
                Set a strong, new password for your account access.
              </p>
            </div>

            {error && (
              <div className="mt-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 text-sm font-semibold text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/50 text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              
              {/* New Password */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New Password"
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

              {/* Confirm Password */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm New Password"
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 border border-slate-100 dark:border-slate-700 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-400 dark:focus:ring-primary-500 text-sm transition-all shadow-inner"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-slate-950 dark:bg-primary-600 hover:bg-slate-800 dark:hover:bg-primary-700 text-white font-bold rounded-full tracking-wider hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                {loading ? 'RESETTING...' : 'RESET PASSWORD'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
