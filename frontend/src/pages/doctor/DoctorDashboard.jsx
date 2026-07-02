import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  DollarSign, 
  Star, 
  Clock, 
  Users, 
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import api from '../../utils/api';

const COLORS = ['#7b66ff', '#a092ff', '#ccc6ff'];

const DoctorDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDoctorStats = async () => {
    try {
      setLoading(true);
      const res = await api.get('/doctor/stats');
      setStats(res.data);
    } catch (err) {
      setError('Error loading dashboard stats.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorStats();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-400 border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-rose-50 text-rose-600 rounded-2xl border border-rose-100 dark:bg-rose-950/20 dark:border-rose-900 text-center font-semibold animate-fade-in">
        {error}
      </div>
    );
  }

  const kpis = [
    { label: "Today's Appointments", value: stats.todayAppointments, icon: Calendar, color: 'text-primary-600 bg-primary-50 dark:bg-primary-950/30' },
    { label: 'Upcoming Bookings', value: stats.upcomingAppointments, icon: Clock, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/30' },
    { label: 'Monthly Earnings', value: `$${stats.monthlyEarnings}`, icon: DollarSign, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30' },
    { label: 'Average Patient Rating', value: `${stats.averageRating} ★`, icon: Star, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/30' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Doctor Portal Overview</h1>
        <p className="text-xs text-slate-400 mt-1">Review schedules, view ratings, and monitor monthly clinical earnings.</p>
      </div>

      {/* KPIs Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div key={i} className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 p-5 rounded-[24px] shadow-sm flex items-center gap-4 transition-transform hover:-translate-y-0.5 duration-200">
              <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${kpi.color}`}>
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">{kpi.label}</span>
                <span className="text-2xl font-black text-slate-800 dark:text-slate-100 mt-0.5">{kpi.value}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics Charts & Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Earnings & Appointment breakdown info */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 rounded-[28px] p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-4">Patient Demographics (Gender)</h3>
            <div className="h-44 flex items-center justify-center relative">
              {stats.demographics.length === 0 ? (
                <div className="text-slate-400 text-sm">No demographic records.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.demographics}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {stats.demographics.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
          
          <div className="space-y-3 mt-4 border-t border-slate-50 dark:border-slate-800 pt-4 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex justify-between"><span className="font-bold">Most Active Day:</span> <span className="font-semibold text-slate-700 dark:text-slate-350">{stats.mostCommonDay}</span></div>
            <div className="flex justify-between"><span className="font-bold">Repeat Patient Rate:</span> <span className="font-semibold text-slate-700 dark:text-slate-350">{stats.repeatPatientPercentage}%</span></div>
            <div className="flex justify-between"><span className="font-bold">Completion Rate:</span> <span className="font-semibold text-slate-700 dark:text-slate-350">{stats.completionRate}%</span></div>
          </div>
        </div>

        {/* Right Side: Reviews Log */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 rounded-[28px] p-6 shadow-sm lg:col-span-2 flex flex-col">
          <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-4">Recent Patient Reviews ({stats.reviews.length})</h3>
          
          <div className="space-y-4 overflow-y-auto max-h-[300px] flex-1 pr-2">
            {stats.reviews.length === 0 ? (
              <div className="flex h-44 items-center justify-center text-slate-400 text-sm">
                No patient reviews submitted yet.
              </div>
            ) : (
              stats.reviews.map((rev) => (
                <div key={rev._id} className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100/50 dark:border-slate-800/80">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">{rev.patientId.name}</span>
                    <div className="flex items-center gap-0.5 text-xs text-amber-500 font-bold bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded-lg border border-amber-100/50 dark:border-amber-900/50">
                      <span>{rev.rating}</span>
                      <span>★</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic leading-relaxed">
                    "{rev.comment}"
                  </p>
                  <span className="block mt-2 text-[9px] text-slate-400">
                    Reviewed on {new Date(rev.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default DoctorDashboard;
