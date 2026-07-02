import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Star, MapPin, DollarSign, Calendar, ThumbsUp } from 'lucide-react';
import api from '../../utils/api';

const DoctorSearch = () => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search / Filters state
  const [filters, setFilters] = useState({
    name: '',
    department: '',
    specialization: '',
    experience: '',
    minFee: '',
    maxFee: '',
    rating: '',
    gender: '',
    language: '',
    availableToday: false,
    availableTomorrow: false,
    sort: 'rating'
  });

  const departments = [
    'General Medicine',
    'Cardiology',
    'Dermatology',
    'Pediatrics',
    'Orthopedics',
    'Neurology',
    'Gynecology',
    'Psychiatry',
    'Ophthalmology'
  ];

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key] !== '' && filters[key] !== false) {
          queryParams.append(key, filters[key]);
        }
      });
      const res = await api.get(`/patient/doctors?${queryParams.toString()}`);
      setDoctors(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, [filters]);

  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const clearFilters = () => {
    setFilters({
      name: '',
      department: '',
      specialization: '',
      experience: '',
      minFee: '',
      maxFee: '',
      rating: '',
      gender: '',
      language: '',
      availableToday: false,
      availableTomorrow: false,
      sort: 'rating'
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Find an Approved Doctor</h1>
        <p className="text-xs text-slate-400 mt-1">Book consultations with verified, state-licensed healthcare specialists.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Side: Filter Options Sidebar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 p-6 rounded-[28px] shadow-sm space-y-6 self-start">
          <div className="flex justify-between items-center border-b border-slate-50 dark:border-slate-800 pb-3">
            <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-sm flex items-center gap-1.5">
              <Filter className="h-4 w-4 text-primary-400" />
              <span>Search Filters</span>
            </h3>
            <button 
              onClick={clearFilters}
              className="text-[10px] font-bold text-primary-400 hover:text-primary-600 uppercase"
            >
              Clear All
            </button>
          </div>

          {/* Department */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500 uppercase">Department</label>
            <select
              name="department"
              value={filters.department}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-100 text-slate-800 dark:text-slate-100 rounded-xl text-xs focus:ring-1 focus:ring-primary-400"
            >
              <option value="">All Departments</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          {/* Specialization */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500 uppercase">Specialization Keyword</label>
            <input
              type="text"
              name="specialization"
              value={filters.specialization}
              onChange={handleFilterChange}
              placeholder="e.g. Surgeon, Heart"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-100 text-slate-800 dark:text-slate-100 rounded-xl text-xs"
            />
          </div>

          {/* Consultation Fee Range */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 uppercase">Fee Range ($)</label>
            <div className="flex gap-2">
              <input
                type="number" name="minFee" value={filters.minFee} onChange={handleFilterChange}
                placeholder="Min" className="w-1/2 px-3 py-2 bg-slate-50 border rounded-xl text-xs text-center"
              />
              <input
                type="number" name="maxFee" value={filters.maxFee} onChange={handleFilterChange}
                placeholder="Max" className="w-1/2 px-3 py-2 bg-slate-50 border rounded-xl text-xs text-center"
              />
            </div>
          </div>

          {/* Experience */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500 uppercase">Min Experience (Yrs)</label>
            <select
              name="experience" value={filters.experience} onChange={handleFilterChange}
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs"
            >
              <option value="">Any Experience</option>
              <option value="2">2+ years</option>
              <option value="5">5+ years</option>
              <option value="10">10+ years</option>
              <option value="15">15+ years</option>
            </select>
          </div>

          {/* Rating */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500 uppercase">Minimum Rating</label>
            <select
              name="rating" value={filters.rating} onChange={handleFilterChange}
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs"
            >
              <option value="">Any Rating</option>
              <option value="4">4.0 ★ and above</option>
              <option value="4.5">4.5 ★ and above</option>
            </select>
          </div>

          {/* Gender */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500 uppercase">Doctor Gender</label>
            <select
              name="gender" value={filters.gender} onChange={handleFilterChange}
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs"
            >
              <option value="">Any Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>

          {/* Languages */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-500 uppercase">Languages</label>
            <input
              type="text" name="language" value={filters.language} onChange={handleFilterChange}
              placeholder="e.g. Spanish"
              className="w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs"
            />
          </div>

          {/* Availability Checkboxes */}
          <div className="space-y-3 pt-2 border-t border-slate-50 dark:border-slate-800">
            <label className="flex items-center gap-2.5 cursor-pointer font-bold text-xs text-slate-500 uppercase">
              <input
                type="checkbox" name="availableToday" checked={filters.availableToday} onChange={handleFilterChange}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500 h-4.5 w-4.5"
              />
              <span>Available Today</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer font-bold text-xs text-slate-500 uppercase">
              <input
                type="checkbox" name="availableTomorrow" checked={filters.availableTomorrow} onChange={handleFilterChange}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500 h-4.5 w-4.5"
              />
              <span>Available Tomorrow</span>
            </label>
          </div>

        </div>

        {/* Right Side: List Grid & Sorting */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* Top Search Bar & Sort Dropdown */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 p-4 rounded-2xl shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative w-full sm:flex-1">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="h-4.5 w-4.5" />
              </div>
              <input
                type="text"
                name="name"
                value={filters.name}
                onChange={handleFilterChange}
                placeholder="Search Doctor by full name..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-primary-400 text-sm shadow-inner"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
              <span className="text-xs font-bold text-slate-400 uppercase">Sort By</span>
              <select
                name="sort"
                value={filters.sort}
                onChange={handleFilterChange}
                className="flex-1 sm:flex-initial px-3 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs font-semibold text-slate-700 focus:ring-1 focus:ring-primary-400"
              >
                <option value="rating">Highest Rated</option>
                <option value="fee_low">Lowest Fee</option>
                <option value="fee_high">Highest Fee</option>
                <option value="experience">Most Experienced</option>
              </select>
            </div>
          </div>

          {/* Doctor Cards list */}
          {loading ? (
            <div className="flex h-60 items-center justify-center">
              <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-400 border-t-transparent"></div>
            </div>
          ) : doctors.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-12 rounded-[28px] text-center text-slate-400">
              <h3 className="font-bold text-slate-750 dark:text-slate-300 text-lg">No doctors found</h3>
              <p className="text-sm text-slate-400 mt-1">Try broadening your filters or editing your search keyword.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {doctors.map((doc) => (
                <div key={doc._id} className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 rounded-[28px] p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                  
                  {/* Doctor Info */}
                  <div>
                    <div className="flex gap-4 items-center">
                      <div className="h-16 w-16 rounded-full overflow-hidden shrink-0 bg-[#f0efff]">
                        {doc.profilePhoto ? (
                          <img src={`http://localhost:5000${doc.profilePhoto}`} alt={doc.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center font-bold text-2xl text-primary-400 uppercase">{doc.name.charAt(0)}</div>
                        )}
                      </div>
                      <div className="truncate">
                        <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-base truncate">{doc.name}</h3>
                        <p className="text-xs text-primary-500 font-semibold">{doc.qualification}</p>
                        <p className="text-[10px] text-slate-400 font-medium">{doc.specialization}</p>
                      </div>
                    </div>

                    <div className="mt-5 space-y-2 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-50 dark:border-slate-800 pt-4">
                      <div className="flex justify-between items-center"><span className="font-bold text-slate-400 uppercase text-[9px] tracking-wider">Department</span> <span className="font-semibold">{doc.department}</span></div>
                      <div className="flex justify-between items-center"><span className="font-bold text-slate-400 uppercase text-[9px] tracking-wider">Experience</span> <span className="font-semibold">{doc.experience} years</span></div>
                      <div className="flex justify-between items-center"><span className="font-bold text-slate-400 uppercase text-[9px] tracking-wider">Languages</span> <span className="font-semibold truncate max-w-[120px]">{doc.languages.join(', ')}</span></div>
                    </div>
                  </div>

                  {/* Rating & Action */}
                  <div className="mt-6 pt-4 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between gap-4">
                    <div className="text-left shrink-0">
                      <div className="flex items-center gap-1">
                        <Star className="h-4.5 w-4.5 text-amber-500 fill-amber-500" />
                        <span className="font-black text-slate-800 dark:text-slate-200">{doc.rating || '0.0'}</span>
                        <span className="text-[10px] text-slate-450">({doc.totalReviews || 0})</span>
                      </div>
                      <span className="block mt-0.5 text-xs font-extrabold text-slate-800 dark:text-slate-100">${doc.consultationFee} <span className="text-[9px] text-slate-400 font-normal">/ consult</span></span>
                    </div>

                    <button
                      onClick={() => navigate(`/patient/doctors/${doc._id}`)}
                      className="flex-1 py-3 bg-[#f0efff] hover:bg-primary-100 text-primary-700 font-bold rounded-2xl text-xs tracking-wider transition-colors text-center"
                    >
                      BOOK CONSULT
                    </button>
                  </div>

                </div>
              ))}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default DoctorSearch;
