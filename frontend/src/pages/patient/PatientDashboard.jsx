import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, FileText, Download, Star, CheckSquare, Heart, AlertCircle, Trash, Plus
} from 'lucide-react';
import api from '../../utils/api';

const PatientDashboard = () => {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');

  // Review modal state
  const [reviewingApp, setReviewingApp] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewSuccess, setReviewSuccess] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [appRes, profileRes] = await Promise.all([
        api.get('/patient/appointments'),
        api.get('/patient/profile')
      ]);
      setAppointments(appRes.data);
      setProfile(profileRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleCancelAppointment = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await api.post(`/patient/appointments/${id}/cancel`, { cancellationReason: 'Cancelled by patient' });
      fetchDashboardData();
    } catch (err) {
      alert('Error cancelling appointment.');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.comment) return;

    try {
      await api.post(`/patient/appointments/${reviewingApp._id}/review`, reviewForm);
      setReviewSuccess('Thank you! Your rating has been recorded.');
      setReviewForm({ rating: 5, comment: '' });
      setTimeout(() => {
        setReviewingApp(null);
        setReviewSuccess('');
        fetchDashboardData();
      }, 1500);
    } catch (err) {
      alert(err.response?.data?.message || 'Error submitting review.');
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-400 border-t-transparent"></div>
      </div>
    );
  }

  // Segmenting appointments
  const upcomingVisits = appointments.filter(a => ['pending', 'confirmed'].includes(a.status));
  const pastVisits = appointments.filter(a => ['completed', 'cancelled', 'rejected', 'noshow'].includes(a.status));

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Patient Portal Overview</h1>
          <p className="text-xs text-slate-400 mt-1">Check scheduled appointments, download prescriptions, and manage favorites.</p>
        </div>
        <button
          onClick={() => navigate('/patient')}
          className="px-5 py-3 bg-primary-400 hover:bg-primary-500 text-white font-bold rounded-2xl text-xs tracking-wider transition-colors flex items-center gap-1.5 shadow-md shadow-primary-500/10"
        >
          <Plus className="h-4 w-4" />
          <span>BOOK NEW VISIT</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100 dark:border-slate-850">
        {[
          { id: 'upcoming', label: `Scheduled Visits (${upcomingVisits.length})` },
          { id: 'history', label: `Medical History (${pastVisits.filter(a => a.status === 'completed').length})` },
          { id: 'all_history', label: `All Visits (${pastVisits.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-4 font-bold text-sm tracking-wide border-b-2 transition-all
              ${activeTab === tab.id 
                ? 'border-primary-400 text-primary-600' 
                : 'border-transparent text-slate-400 hover:text-slate-650'}
            `}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main List */}
      <div className="grid grid-cols-1 gap-6">
        
        {activeTab === 'upcoming' && (
          upcomingVisits.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-12 rounded-[28px] text-center text-slate-400">
              <Calendar className="h-10 w-10 mx-auto text-slate-350 mb-3" />
              <h3 className="font-bold text-slate-755 dark:text-slate-300">No upcoming appointments</h3>
              <p className="text-xs text-slate-400 mt-1">Book a doctor consultation to schedule one.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {upcomingVisits.map((app) => (
                <div key={app._id} className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 p-6 rounded-[28px] shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-slate-850 dark:text-slate-200 text-lg">Dr. {app.doctorId.name}</h3>
                        <p className="text-xs text-primary-500 font-semibold">{app.doctorId.qualification} - {app.doctorId.specialization}</p>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase
                        ${app.status === 'confirmed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}
                      `}>
                        {app.status}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-50 dark:border-slate-800 pt-4 mb-4">
                      <p><span className="font-bold">Scheduled Date:</span> {new Date(app.date).toLocaleDateString()}</p>
                      <p><span className="font-bold">Time Slot:</span> {app.timeSlot}</p>
                      <p><span className="font-bold">Consultation Fee:</span> ${app.feePaid}</p>
                      <p><span className="font-bold">Hospital Branch:</span> {app.doctorId.branch}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleCancelAppointment(app._id)}
                    className="w-full py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-xl text-xs flex items-center justify-center gap-1 transition-colors border border-rose-100/50"
                  >
                    <Trash className="h-4 w-4" />
                    <span>CANCEL APPOINTMENT</span>
                  </button>
                </div>
              ))}
            </div>
          )
        )}

        {activeTab === 'history' && (
          pastVisits.filter(a => a.status === 'completed').length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-12 rounded-[28px] text-center text-slate-400">
              <FileText className="h-10 w-10 mx-auto text-slate-350 mb-3" />
              <h3 className="font-bold text-slate-750 dark:text-slate-300">No completed consultations</h3>
              <p className="text-xs text-slate-400 mt-1">Prescriptions and timeline notes appear after consultations finish.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pastVisits.filter(a => a.status === 'completed').map((app) => (
                <div key={app._id} className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 p-6 rounded-[24px] shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="space-y-1">
                    <h3 className="font-bold text-slate-850 dark:text-slate-200 text-base">Dr. {app.doctorId.name}</h3>
                    <p className="text-xs text-primary-500 font-medium">{app.doctorId.specialization} ({app.doctorId.department})</p>
                    <p className="text-[10px] text-slate-400 font-medium">{new Date(app.date).toLocaleDateString()} at {app.timeSlot}</p>
                    {app.prescriptionId && (
                      <div className="mt-2 text-xs p-3 bg-slate-50 dark:bg-slate-850 rounded-xl max-w-lg">
                        <span className="font-extrabold block mb-1">Diagnosis:</span>
                        <span className="text-slate-600 dark:text-slate-400 italic">"{app.prescriptionId.diagnosis}"</span>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 w-full sm:w-auto shrink-0 mt-3 sm:mt-0">
                    {app.prescriptionId && (
                      <a
                        href={`http://localhost:5000/api/prescriptions/${app.prescriptionId._id}/pdf`}
                        target="_blank" rel="noreferrer"
                        className="flex-1 sm:flex-initial px-4 py-2.5 bg-primary-400 hover:bg-primary-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm shadow-primary-500/10"
                      >
                        <Download className="h-4 w-4" />
                        <span>DOWNLOAD RX PDF</span>
                      </a>
                    )}
                    
                    <button
                      onClick={() => setReviewingApp(app)}
                      className="flex-1 sm:flex-initial px-4 py-2.5 bg-[#f0efff] hover:bg-primary-100 text-primary-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1 transition-colors"
                    >
                      <Star className="h-4 w-4" />
                      <span>RATE DOCTOR</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {activeTab === 'all_history' && (
          pastVisits.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-12 rounded-[28px] text-center text-slate-400">
              <AlertCircle className="h-10 w-10 mx-auto text-slate-350 mb-3" />
              <h3 className="font-bold text-slate-750 dark:text-slate-300">No past visits</h3>
              <p className="text-xs text-slate-400 mt-1">Historical appointments log will record here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pastVisits.map((app) => (
                <div key={app._id} className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 p-5 rounded-[20px] flex justify-between items-center shadow-sm text-xs">
                  <div className="text-left space-y-1">
                    <p className="font-bold text-slate-800 dark:text-slate-200">Dr. {app.doctorId.name}</p>
                    <p className="text-slate-450">{new Date(app.date).toLocaleDateString()} at {app.timeSlot}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase
                    ${app.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}
                  `}>
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          )
        )}

      </div>

      {/* Review Modal */}
      {reviewingApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-[32px] overflow-hidden shadow-2xl p-6 border border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-extrabold text-slate-850 dark:text-slate-100 text-lg">Leave a Review</h3>
              <button onClick={() => setReviewingApp(null)} className="text-slate-400 hover:text-slate-600 font-bold text-xl">&times;</button>
            </div>

            {reviewSuccess ? (
              <div className="p-4 bg-teal-50 text-teal-600 rounded-2xl text-xs font-semibold border text-center leading-relaxed">
                {reviewSuccess}
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                
                {/* Stars Dropdown */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Rating</label>
                  <select
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, rating: Number(e.target.value) }))}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-bold text-sm text-slate-750 focus:ring-1 focus:ring-primary-400"
                  >
                    <option value="5">5 Stars (Excellent)</option>
                    <option value="4">4 Stars (Good)</option>
                    <option value="3">3 Stars (Average)</option>
                    <option value="2">2 Stars (Poor)</option>
                    <option value="1">1 Star (Very Bad)</option>
                  </select>
                </div>

                {/* Comment */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Comment</label>
                  <textarea
                    required rows="3"
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                    placeholder="Describe your clinical visit, the doctor's communication, and treatment recommendations."
                    className="w-full px-3 py-2.5 bg-slate-50 border rounded-xl text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-slate-950 dark:bg-primary-600 hover:bg-slate-850 text-white font-bold rounded-xl text-xs tracking-wider transition-colors"
                >
                  SUBMIT REVIEW
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default PatientDashboard;
