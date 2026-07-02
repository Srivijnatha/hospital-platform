import React, { useState, useEffect } from 'react';
import { 
  Users, 
  FileCheck, 
  CheckCircle, 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  ClipboardList, 
  XCircle,
  TrendingDown
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';
import api from '../../utils/api';

const COLORS = ['#7b66ff', '#a092ff', '#ccc6ff', '#f0efff', '#6447ff', '#a855f7', '#ec4899', '#f43f5e'];

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, chartsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/charts')
      ]);
      setStats(statsRes.data);
      setCharts(chartsRes.data);
    } catch (err) {
      setError('Failed to load dashboard data. Ensure MongoDB is active.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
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
      <div className="p-6 bg-rose-50 text-rose-600 rounded-2xl border border-rose-100 dark:bg-rose-950/20 dark:border-rose-900 text-center font-semibold">
        {error}
      </div>
    );
  }

  // Cards layout config
  const kpiCards = [
    { label: 'Total Doctors', value: stats.totalDoctors, icon: Users, color: 'text-primary-600 bg-primary-50 dark:bg-primary-950/30' },
    { label: 'Pending Applications', value: stats.pendingApps, icon: FileCheck, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/30' },
    { label: 'Approved Doctors', value: stats.approvedDocs, icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30' },
    { label: 'Total Patients', value: stats.totalPatients, icon: Users, color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/30' },
    { label: 'Total Appointments', value: stats.totalAppointments, icon: ClipboardList, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/30' },
    { label: "Today's Appointments", value: stats.todaysAppointments, icon: Calendar, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/30' },
    { label: "Today's Revenue", value: `$${stats.todaysRevenue}`, icon: DollarSign, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/30' },
    { label: 'Total Revenue', value: `$${stats.totalRevenue}`, icon: DollarSign, color: 'text-violet-600 bg-violet-50 dark:bg-violet-950/30' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Hospital Analytics</h1>
          <p className="text-xs text-slate-400 mt-1">Real-time indicators compiled from dynamic MongoDB records.</p>
        </div>
        
        {/* Growth badge */}
        <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 px-4 py-2.5 rounded-2xl shadow-sm">
          <div className={`p-1.5 rounded-lg ${Number(stats.growth) >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
            {Number(stats.growth) >= 0 ? <TrendingUp className="h-4.5 w-4.5" /> : <TrendingDown className="h-4.5 w-4.5" />}
          </div>
          <div className="text-left">
            <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider">Monthly Growth</span>
            <span className="text-sm font-extrabold text-slate-800 dark:text-slate-200">{stats.growth}%</span>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 p-5 rounded-[24px] shadow-sm flex items-center gap-4 transition-transform hover:-translate-y-0.5 duration-200">
              <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${card.color}`}>
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">{card.label}</span>
                <span className="text-2xl font-black text-slate-800 dark:text-slate-100 mt-0.5">{card.value}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 1. Revenue & Appointments Area Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 rounded-[28px] p-6 shadow-sm lg:col-span-2">
          <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-4">Monthly Revenue Trends</h3>
          <div className="h-72">
            {charts.revenueTrend.length === 0 ? (
              <div className="flex h-full items-center justify-center text-slate-400 text-sm">No transaction history available.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.revenueTrend}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7b66ff" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#7b66ff" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f1" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 16 }} />
                  <Area type="monotone" dataKey="revenue" stroke="#7b66ff" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* 2. Patient Age Distribution Pie Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 rounded-[28px] p-6 shadow-sm">
          <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-4">Patient Demographics (Age)</h3>
          <div className="h-72 flex flex-col justify-center">
            {charts.ageDistribution.every(a => a.value === 0) ? (
              <div className="text-center text-slate-400 text-sm">No patient data available.</div>
            ) : (
              <div className="h-60 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={charts.ageDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {charts.ageDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                
                {/* Custom Legend */}
                <div className="absolute bottom-0 inset-x-0 flex flex-wrap justify-center gap-3 text-xs">
                  {charts.ageDistribution.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                      <span className="text-slate-500 dark:text-slate-400 font-medium">{item.name} ({item.value})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 3. Department Wise Patients Bar Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 rounded-[28px] p-6 shadow-sm">
          <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-4">Consultations by Department</h3>
          <div className="h-72">
            {charts.departmentPatients.length === 0 ? (
              <div className="flex h-full items-center justify-center text-slate-400 text-sm">No appointments completed.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.departmentPatients} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f1f1" />
                  <XAxis type="number" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} tickLine={false} width={80} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#7b66ff" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* 4. Doctor Booking Rankings */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 rounded-[28px] p-6 shadow-sm">
          <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-4">Top Booked Doctors</h3>
          <div className="h-72">
            {charts.doctorAppointments.length === 0 ? (
              <div className="flex h-full items-center justify-center text-slate-400 text-sm">No bookings recorded.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.doctorAppointments}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f1" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#a092ff" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* 5. Blood Group Distribution */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 rounded-[28px] p-6 shadow-sm">
          <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-4">Blood Group Distribution</h3>
          <div className="h-72 flex flex-col justify-center">
            {charts.bloodGroups.length === 0 ? (
              <div className="text-center text-slate-400 text-sm">No blood group records found.</div>
            ) : (
              <div className="h-60 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={charts.bloodGroups}
                      cx="50%"
                      cy="50%"
                      outerRadius={75}
                      dataKey="value"
                    >
                      {charts.bloodGroups.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                
                <div className="absolute bottom-0 inset-x-0 flex flex-wrap justify-center gap-3 text-[10px]">
                  {charts.bloodGroups.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                      <span className="text-slate-500 dark:text-slate-400 font-bold">{item.name} ({item.value})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
