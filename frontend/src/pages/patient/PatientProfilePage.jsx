import React, { useState, useEffect } from 'react';
import { Save, User, ShieldAlert, Heart } from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const PatientProfilePage = () => {
  const { updateUserProfile } = useAuth();
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    dob: '',
    gender: '',
    bloodGroup: '',
    height: '',
    weight: '',
    address: '',
    emergencyContact: { name: '', phone: '', relation: '' },
    allergies: '',
    medicalConditions: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get('/patient/profile');
      const data = res.data;
      setFormData({
        name: data.name || '',
        phone: data.phone || '',
        dob: data.dob ? data.dob.split('T')[0] : '',
        gender: data.gender || 'Male',
        bloodGroup: data.bloodGroup || 'O+',
        height: data.height || '',
        weight: data.weight || '',
        address: data.address || '',
        emergencyContact: data.emergencyContact || { name: '', phone: '', relation: '' },
        allergies: data.allergies ? data.allergies.join(', ') : '',
        medicalConditions: data.medicalConditions ? data.medicalConditions.join(', ') : '',
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('ec_')) {
      const field = name.replace('ec_', '');
      setFormData(prev => ({
        ...prev,
        emergencyContact: { ...prev.emergencyContact, [field]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');

    const payload = {
      ...formData,
      height: Number(formData.height),
      weight: Number(formData.weight),
      allergies: formData.allergies ? formData.allergies.split(',').map(s => s.trim()).filter(s => s) : [],
      medicalConditions: formData.medicalConditions ? formData.medicalConditions.split(',').map(s => s.trim()).filter(s => s) : [],
    };

    try {
      const res = await api.put('/patient/profile', payload);
      setSuccess('Profile updated successfully!');
      // Update global context name/details
      updateUserProfile({ name: res.data.patient.name });
    } catch (err) {
      alert('Error updating profile');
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
    <div className="space-y-6 animate-fade-in max-w-3xl">
      
      {/* Title */}
      <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Edit Profile</h1>
          <p className="text-xs text-slate-400 mt-1">Keep your contact details, metrics, and emergency contacts up to date.</p>
        </div>
      </div>

      {success && (
        <div className="p-4 bg-teal-50 text-teal-600 rounded-2xl text-sm font-semibold border border-teal-100">{success}</div>
      )}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 p-8 rounded-[28px] shadow-sm space-y-8">
        
        {/* Account Info */}
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-50 dark:border-slate-800 pb-2">
            <User className="h-4.5 w-4.5 text-primary-400" />
            <span>Personal Information</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Full Name</label>
              <input
                type="text" required name="name" value={formData.name} onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 border border-slate-100 rounded-2xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Phone Number</label>
              <input
                type="tel" required name="phone" value={formData.phone} onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 border border-slate-100 rounded-2xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Date of Birth</label>
              <input
                type="date" required name="dob" value={formData.dob} onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 border border-slate-100 rounded-2xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Gender</label>
              <select
                name="gender" value={formData.gender} onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 border border-slate-100 rounded-2xl text-sm"
              >
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Mailing Address</label>
              <input
                type="text" required name="address" value={formData.address} onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 border border-slate-100 rounded-2xl text-sm"
              />
            </div>
          </div>
        </div>

        {/* Metrics Info */}
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-50 dark:border-slate-800 pb-2">
            <Heart className="h-4.5 w-4.5 text-primary-400" />
            <span>Health Metrics</span>
          </h3>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Height (cm)</label>
              <input
                type="number" required name="height" value={formData.height} onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 border border-slate-100 rounded-2xl text-sm text-center"
              />
            </div>
            
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Weight (kg)</label>
              <input
                type="number" required name="weight" value={formData.weight} onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 border border-slate-100 rounded-2xl text-sm text-center"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Blood Group</label>
              <select
                name="bloodGroup" value={formData.bloodGroup} onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-slate-150 border border-slate-100 rounded-2xl text-sm"
              >
                <option>A+</option>
                <option>A-</option>
                <option>B+</option>
                <option>B-</option>
                <option>O+</option>
                <option>O-</option>
                <option>AB+</option>
                <option>AB-</option>
              </select>
            </div>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-50 dark:border-slate-800 pb-2">
            <ShieldAlert className="h-4.5 w-4.5 text-primary-400" />
            <span>Emergency Contact</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Name</label>
              <input
                type="text" required name="ec_name" value={formData.emergencyContact.name} onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 border border-slate-100 rounded-2xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Relationship</label>
              <input
                type="text" required name="ec_relation" value={formData.emergencyContact.relation} onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 border border-slate-100 rounded-2xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Phone Number</label>
              <input
                type="tel" required name="ec_phone" value={formData.emergencyContact.phone} onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 border border-slate-100 rounded-2xl text-sm"
              />
            </div>
          </div>
        </div>

        {/* History / Allergies */}
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-50 dark:border-slate-800 pb-2">
            <span>Allergies & Medical History (Comma-separated)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Allergies</label>
              <input
                type="text" name="allergies" value={formData.allergies} onChange={handleChange}
                placeholder="Penicillin, Peanuts"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 border border-slate-100 rounded-2xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Medical Conditions</label>
              <input
                type="text" name="medicalConditions" value={formData.medicalConditions} onChange={handleChange}
                placeholder="Asthma, Gastritis"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 border border-slate-100 rounded-2xl text-sm"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-4 bg-slate-950 dark:bg-primary-600 hover:bg-slate-850 text-white font-bold rounded-full tracking-wider hover:shadow-lg transition-all flex items-center justify-center gap-2 text-xs"
        >
          <Save className="h-4.5 w-4.5" />
          <span>{saving ? 'SAVING CHANGES...' : 'SAVE PROFILE'}</span>
        </button>

      </form>
    </div>
  );
};

export default PatientProfilePage;
