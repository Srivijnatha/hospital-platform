import React, { useState, useEffect } from 'react';
import { Clock, Plus, Trash, Save, Calendar, CheckSquare, PlusCircle } from 'lucide-react';
import api from '../../utils/api';

const DoctorAvailability = () => {
  const [availability, setAvailability] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  // Weekly defaults
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // Form states
  const [slotsConfig, setSlotsConfig] = useState([]);
  const [slotDuration, setSlotDuration] = useState(30);
  const [maxPatients, setMaxPatients] = useState(15);
  
  // Holiday states
  const [holidays, setHolidays] = useState([]);
  const [newHoliday, setNewHoliday] = useState('');

  // Leave states
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [newLeave, setNewLeave] = useState({ startDate: '', endDate: '', reason: '' });

  const fetchAvailability = async () => {
    try {
      setLoading(true);
      const res = await api.get('/doctor/availability');
      const data = res.data;
      setAvailability(data);
      setSlotsConfig(data.slotsConfig || []);
      setSlotDuration(data.slotDuration || 30);
      setMaxPatients(data.maxPatients || 15);
      setHolidays(data.holidays || []);
      setLeaveRequests(data.leaveRequests || []);
    } catch (err) {
      console.error('Error fetching availability:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAvailability();
  }, []);

  const handleSlotChange = (day, field, value) => {
    setSlotsConfig(prev => {
      const idx = prev.findIndex(s => s.day === day);
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], [field]: value };
        return updated;
      }
      return prev;
    });
  };

  const toggleDaySelection = (day) => {
    setSlotsConfig(prev => {
      const exists = prev.some(s => s.day === day);
      if (exists) {
        return prev.filter(s => s.day !== day);
      } else {
        return [...prev, { day, startTime: '09:00', endTime: '17:00' }];
      }
    });
  };

  const handleAddHoliday = (e) => {
    e.preventDefault();
    if (!newHoliday) return;
    if (holidays.some(h => new Date(h).toDateString() === new Date(newHoliday).toDateString())) {
      alert('Holiday already exists');
      return;
    }
    setHolidays(prev => [...prev, new Date(newHoliday)]);
    setNewHoliday('');
  };

  const handleRemoveHoliday = (idx) => {
    setHolidays(prev => prev.filter((_, i) => i !== idx));
  };

  const handleAddLeave = (e) => {
    e.preventDefault();
    if (!newLeave.startDate || !newLeave.endDate || !newLeave.reason) {
      alert('Please fill out all leave fields.');
      return;
    }
    setLeaveRequests(prev => [...prev, { ...newLeave, status: 'pending' }]);
    setNewLeave({ startDate: '', endDate: '', reason: '' });
  };

  const handleRemoveLeave = (idx) => {
    setLeaveRequests(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    setSaving(true);
    setSuccess('');
    try {
      await api.post('/doctor/availability', {
        slotsConfig,
        slotDuration,
        maxPatients,
        holidays,
        leaveRequests
      });
      setSuccess('Availability and schedules saved successfully!');
      fetchAvailability();
    } catch (err) {
      alert('Error saving timings availability details.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-400 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl">
      
      {/* Title */}
      <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Configure Timings & Availability</h1>
          <p className="text-xs text-slate-400 mt-1">Manage working schedules, slot durations, holidays, and leave logs.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-3 bg-primary-400 hover:bg-primary-500 text-white font-bold rounded-2xl text-xs tracking-wider transition-all flex items-center gap-1.5 shadow-md shadow-primary-500/10"
        >
          <Save className="h-4.5 w-4.5" />
          <span>{saving ? 'SAVING...' : 'SAVE CONFIGURATION'}</span>
        </button>
      </div>

      {success && (
        <div className="p-4 bg-teal-50 text-teal-600 rounded-2xl text-sm font-semibold border border-teal-100">{success}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Working Hours Setup */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 p-6 rounded-[28px] shadow-sm space-y-5">
          <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-base border-b border-slate-50 dark:border-slate-800 pb-2">Weekly Schedule Blocks</h3>
          
          <div className="space-y-4">
            {daysOfWeek.map((day) => {
              const config = slotsConfig.find(s => s.day === day);
              const isChecked = !!config;

              return (
                <div key={day} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100/30">
                  <label className="flex items-center gap-2.5 cursor-pointer font-semibold text-slate-700 dark:text-slate-200 text-sm">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleDaySelection(day)}
                      className="rounded border-slate-300 text-primary-600 focus:ring-primary-500 h-4.5 w-4.5"
                    />
                    <span>{day}</span>
                  </label>

                  {isChecked && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <input
                        type="time"
                        value={config.startTime}
                        onChange={(e) => handleSlotChange(day, 'startTime', e.target.value)}
                        className="px-2 py-1 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl"
                      />
                      <span>to</span>
                      <input
                        type="time"
                        value={config.endTime}
                        onChange={(e) => handleSlotChange(day, 'endTime', e.target.value)}
                        className="px-2 py-1 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Configurations, Holidays & Leaves */}
        <div className="space-y-8">
          
          {/* Base Slots Config */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 p-6 rounded-[28px] shadow-sm space-y-4">
            <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-base border-b border-slate-50 dark:border-slate-800 pb-2">Session Durations & Capacity</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Slot Duration (Mins)</label>
                <input
                  type="number"
                  value={slotDuration}
                  onChange={(e) => setSlotDuration(Number(e.target.value))}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-850 border border-slate-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-primary-400 text-sm shadow-inner"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Max Patients / Day</label>
                <input
                  type="number"
                  value={maxPatients}
                  onChange={(e) => setMaxPatients(Number(e.target.value))}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-850 border border-slate-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-primary-400 text-sm shadow-inner"
                />
              </div>
            </div>
          </div>

          {/* Holiday Calendar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 p-6 rounded-[28px] shadow-sm space-y-4">
            <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-base border-b border-slate-50 dark:border-slate-800 pb-2">Holidays Calendar</h3>
            
            <form onSubmit={handleAddHoliday} className="flex gap-2">
              <input
                type="date"
                value={newHoliday}
                onChange={(e) => setNewHoliday(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-850 border border-slate-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-primary-400 text-xs shadow-inner"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-primary-400 hover:bg-primary-500 text-white font-bold rounded-xl text-xs flex items-center gap-1 transition-colors shrink-0"
              >
                <PlusCircle className="h-4 w-4" />
                <span>ADD</span>
              </button>
            </form>

            <div className="flex flex-wrap gap-2 pt-2 max-h-36 overflow-y-auto">
              {holidays.length === 0 ? (
                <span className="text-xs text-slate-400">No holidays declared.</span>
              ) : (
                holidays.map((h, i) => (
                  <div key={i} className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-xs text-slate-750 dark:text-slate-300 rounded-full">
                    <span>{new Date(h).toLocaleDateString()}</span>
                    <button type="button" onClick={() => handleRemoveHoliday(i)} className="text-slate-400 hover:text-rose-500 font-bold">&times;</button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Leave Requests Logs */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 p-6 rounded-[28px] shadow-sm space-y-4">
            <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-base border-b border-slate-50 dark:border-slate-800 pb-2">Submit Leave Log</h3>
            
            <form onSubmit={handleAddLeave} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Start Date</label>
                  <input
                    type="date"
                    value={newLeave.startDate}
                    onChange={(e) => setNewLeave(prev => ({ ...prev, startDate: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-100 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-0.5">End Date</label>
                  <input
                    type="date"
                    value={newLeave.endDate}
                    onChange={(e) => setNewLeave(prev => ({ ...prev, endDate: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-100 rounded-xl text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Reason</label>
                <input
                  type="text"
                  value={newLeave.reason}
                  onChange={(e) => setNewLeave(prev => ({ ...prev, reason: e.target.value }))}
                  placeholder="Medical Seminar, Annual Vacation"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-100 rounded-xl text-xs focus:ring-1 focus:ring-primary-400"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-slate-950 dark:bg-primary-600 hover:bg-slate-850 text-white font-bold rounded-xl text-xs transition-colors"
              >
                SUBMIT REQUEST
              </button>
            </form>

            <div className="space-y-2 max-h-40 overflow-y-auto pt-2">
              {leaveRequests.map((leave, i) => (
                <div key={i} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-850 rounded-xl border border-slate-100/30 text-xs">
                  <div className="text-left">
                    <p className="font-bold text-slate-700 dark:text-slate-300">{leave.reason}</p>
                    <p className="text-[10px] text-slate-400">{new Date(leave.startDate).toLocaleDateString()} to {new Date(leave.endDate).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase
                      ${leave.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}
                    `}>
                      {leave.status}
                    </span>
                    <button type="button" onClick={() => handleRemoveLeave(i)} className="text-slate-300 hover:text-rose-500">&times;</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default DoctorAvailability;
