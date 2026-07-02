import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Star, 
  MapPin, 
  DollarSign, 
  Award, 
  BookOpen, 
  Briefcase, 
  Calendar,
  Heart,
  ChevronLeft
} from 'lucide-react';
import api from '../../utils/api';

const DoctorProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [docData, setDocData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  // Booking states
  const [bookingDate, setBookingDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [bookingError, setBookingError] = useState('');

  const fetchDoctorProfile = async () => {
    try {
      setLoading(true);
      const [docRes, profileRes] = await Promise.all([
        api.get(`/patient/doctors/${id}`),
        api.get('/patient/profile')
      ]);
      setDocData(docRes.data);
      // Check if doc is in patient favorites
      setIsFavorite(profileRes.data.favorites.includes(id));
      
      // Set default booking date to tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];
      setBookingDate(tomorrowStr);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorProfile();
  }, [id]);

  // Fetch available slots when bookingDate changes
  useEffect(() => {
    if (!bookingDate) return;
    
    const fetchSlots = async () => {
      setLoadingSlots(true);
      setSelectedSlot('');
      setBookingError('');
      try {
        const res = await api.get(`/patient/doctors/${id}/slots?date=${bookingDate}`);
        setAvailableSlots(res.data.slots);
      } catch (err) {
        console.error(err);
        setAvailableSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchSlots();
  }, [bookingDate, id]);

  const toggleFavorite = async () => {
    try {
      const res = await api.put(`/patient/favorites/${id}`);
      setIsFavorite(res.data.favorites.includes(id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleBookAppointment = async () => {
    if (!bookingDate || !selectedSlot) return;

    setBookingError('');
    setBookingSuccess('');
    
    try {
      await api.post('/patient/appointments', {
        doctorId: id,
        date: bookingDate,
        timeSlot: selectedSlot
      });
      setBookingSuccess('Appointment request submitted successfully! Status is pending doctor approval.');
      setSelectedSlot('');
      // Refresh slots
      const res = await api.get(`/patient/doctors/${id}/slots?date=${bookingDate}`);
      setAvailableSlots(res.data.slots);
    } catch (err) {
      setBookingError(err.response?.data?.message || 'Double booking or capacity exceeded.');
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-400 border-t-transparent"></div>
      </div>
    );
  }

  const { doctor, reviews } = docData;

  const minDateStr = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl">
      
      {/* Back button */}
      <div>
        <button 
          onClick={() => navigate('/patient')} 
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ChevronLeft className="h-4.5 w-4.5" />
          <span>Back to Search</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Profile Card & Info */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Header Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 rounded-[28px] p-6 shadow-sm flex flex-col sm:flex-row gap-6 relative">
            <button 
              onClick={toggleFavorite}
              className={`absolute top-6 right-6 p-2 rounded-xl border transition-colors
                ${isFavorite 
                  ? 'bg-rose-50 border-rose-100 text-rose-500 dark:bg-rose-950/20 dark:border-rose-900/50' 
                  : 'bg-slate-50 border-slate-100 text-slate-400 hover:text-rose-500'}
              `}
            >
              <Heart className="h-5 w-5 fill-current" />
            </button>

            <div className="h-24 w-24 rounded-2xl bg-[#f0efff] overflow-hidden shrink-0 shadow-inner">
              {doctor.profilePhoto ? (
                <img src={`http://localhost:5000${doctor.profilePhoto}`} alt={doctor.name} className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full flex items-center justify-center font-bold text-3xl text-primary-400 uppercase">{doctor.name.charAt(0)}</div>
              )}
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100">{doctor.name}</h2>
              <p className="text-sm text-primary-500 font-bold">{doctor.qualification} - {doctor.specialization}</p>
              
              <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-2">
                <span className="flex items-center gap-1"><MapPin className="h-4 w-4 text-slate-400" /> {doctor.branch}</span>
                <span className="flex items-center gap-1"><Star className="h-4 w-4 text-amber-500 fill-amber-500" /> {doctor.rating || '0.0'} ({doctor.totalReviews} reviews)</span>
              </div>
            </div>
          </div>

          {/* Details sections */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 rounded-[28px] p-6 shadow-sm space-y-6">
            
            {/* Bio */}
            <div>
              <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-sm flex items-center gap-1.5 border-b border-slate-50 dark:border-slate-850 pb-2 mb-3">
                <BookOpen className="h-4 w-4 text-primary-400" />
                <span>Biography</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {doctor.biography || 'No biography details provided.'}
              </p>
            </div>

            {/* Experience */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-sm flex items-center gap-1.5 border-b border-slate-50 dark:border-slate-850 pb-2 mb-3">
                  <Briefcase className="h-4 w-4 text-primary-400" />
                  <span>Clinical Information</span>
                </h3>
                <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                  <p><span className="font-bold text-slate-700 dark:text-slate-300">Department:</span> {doctor.department}</p>
                  <p><span className="font-bold text-slate-700 dark:text-slate-300">Experience:</span> {doctor.experience} years</p>
                  <p><span className="font-bold text-slate-700 dark:text-slate-300">Languages:</span> {doctor.languages.join(', ')}</p>
                </div>
              </div>

              <div>
                <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-sm flex items-center gap-1.5 border-b border-slate-50 dark:border-slate-850 pb-2 mb-3">
                  <Award className="h-4 w-4 text-primary-400" />
                  <span>Awards & Honors</span>
                </h3>
                <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                  {doctor.awards.length === 0 ? (
                    <span className="text-slate-400 italic">No awards listed.</span>
                  ) : (
                    doctor.awards.map((award, i) => <p key={i}>- {award}</p>)
                  )}
                </div>
              </div>
            </div>

          </div>

          {/* Patient Reviews Log */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 rounded-[28px] p-6 shadow-sm space-y-4">
            <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-sm border-b border-slate-50 dark:border-slate-850 pb-2">Patient Feedback ({reviews.length})</h3>
            
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
              {reviews.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-4">No reviews have been written for this doctor yet.</p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev._id} className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100/50 dark:border-slate-800">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-bold text-slate-800 dark:text-slate-200 text-xs">{rev.patientId.name}</span>
                      <div className="flex items-center gap-0.5 text-xs text-amber-500 font-bold bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded-lg">
                        <span>{rev.rating}</span>
                        <span>★</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 italic">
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

        {/* Dynamic Booking Form Sidebar widget */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 p-6 rounded-[28px] shadow-sm space-y-6 self-start">
          <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-base border-b border-slate-50 dark:border-slate-800 pb-2 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary-400" />
            <span>Book Appointment</span>
          </h3>

          {bookingSuccess && (
            <div className="p-3 bg-teal-50 text-teal-600 rounded-xl text-xs font-semibold border border-teal-100 leading-relaxed text-center">
              {bookingSuccess}
            </div>
          )}

          {bookingError && (
            <div className="p-3 bg-rose-50 text-rose-600 rounded-xl text-xs font-semibold border border-rose-100 text-center">
              {bookingError}
            </div>
          )}

          {/* Date Picker */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500 uppercase">1. Select consultation date</label>
            <input
              type="date"
              value={bookingDate}
              min={minDateStr}
              onChange={(e) => setBookingDate(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-850 border border-slate-100 text-slate-850 dark:text-slate-150 rounded-xl text-xs"
            />
          </div>

          {/* Slots Selector */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-500 uppercase">2. Select an available slot</label>
            
            {loadingSlots ? (
              <div className="flex h-20 items-center justify-center">
                <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary-400 border-t-transparent"></div>
              </div>
            ) : availableSlots.length === 0 ? (
              <div className="p-4 bg-slate-50 dark:bg-slate-850 border border-dashed rounded-2xl text-center text-xs text-slate-400">
                Doctor is unavailable on this date.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                {availableSlots.map((slot) => (
                  <button
                    key={slot}
                    onClick={() => setSelectedSlot(slot)}
                    className={`px-2.5 py-2.5 text-[10px] font-bold rounded-xl border text-center transition-all
                      ${selectedSlot === slot 
                        ? 'bg-primary-400 border-primary-400 text-white shadow-sm' 
                        : 'bg-slate-50 border-slate-100 text-slate-700 hover:bg-slate-100'}
                    `}
                  >
                    {slot.split(' - ')[0]} {/* display start time only for compactness */}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Fee Card */}
          <div className="bg-[#f0efff] dark:bg-slate-950/60 p-4 rounded-2xl border border-primary-100/50 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
            <div className="flex justify-between"><span className="font-bold">Consultation Fee:</span> <span className="font-semibold text-slate-850 dark:text-slate-200">${doctor.consultationFee}</span></div>
            <div className="flex justify-between"><span className="font-bold">Admin/System Tax:</span> <span className="font-semibold text-slate-850 dark:text-slate-200">$0.00</span></div>
            <div className="pt-2 border-t border-primary-200/35 dark:border-slate-800 flex justify-between font-bold text-sm text-primary-700 dark:text-primary-400">
              <span>Total Payable:</span>
              <span>${doctor.consultationFee}</span>
            </div>
          </div>

          {/* Book button */}
          <button
            onClick={handleBookAppointment}
            disabled={!selectedSlot}
            className="w-full py-4 bg-slate-950 dark:bg-primary-600 hover:bg-slate-850 text-white font-bold rounded-full tracking-wider hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none text-xs"
          >
            CONFIRM APPOINTMENT
          </button>
        </div>

      </div>
    </div>
  );
};

export default DoctorProfile;
