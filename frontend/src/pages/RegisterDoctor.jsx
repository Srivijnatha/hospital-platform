import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, User, Briefcase, FileUp, Clock, HelpCircle } from 'lucide-react';

const RegisterDoctor = () => {
  const { registerDoctor } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    dob: '',
    gender: 'Male',
    address: '',
    qualification: '',
    specialization: '',
    registrationNumber: '',
    experience: '',
    consultationFee: '',
    languages: '',
    department: 'General Medicine',
    branch: 'Main City Branch',
    biography: '',
    awards: '',
    certifications: '',
  });

  const [files, setFiles] = useState({
    profilePhoto: null,
    degreeCertificate: null,
    medicalLicense: null,
    governmentId: null,
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const { name, files: selectedFiles } = e.target;
    if (selectedFiles && selectedFiles[0]) {
      setFiles(prev => ({ ...prev, [name]: selectedFiles[0] }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const submissionData = new FormData();
    
    // Append standard fields
    Object.keys(formData).forEach(key => {
      submissionData.append(key, formData[key]);
    });

    // Append files
    Object.keys(files).forEach(key => {
      if (files[key]) {
        submissionData.append(key, files[key]);
      }
    });

    const result = await registerDoctor(submissionData);
    setLoading(false);

    if (result.success) {
      setSuccess('Your application has been submitted successfully! It is currently pending admin review. You will be notified once approved.');
      setTimeout(() => navigate('/login'), 5000);
    } else {
      setError(result.message);
    }
  };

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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-primary-100 via-white to-primary-200 py-12 px-4 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-all duration-300">
      <div className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-2xl border border-primary-100/50 dark:border-slate-800">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-400 hover:text-primary-600 transition-colors">
            <ArrowLeft className="h-4.5 w-4.5" />
            <span>Back to Login</span>
          </Link>
          <span className="text-2xl font-black text-primary-400 tracking-tight">MediLavender</span>
        </div>

        <div className="mb-6">
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 font-sans tracking-wide">
            Doctor Application Portal
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Submit your professional medical profile and credentials. Once approved by the administrator, you will be listed and allowed to receive appointments.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 text-sm font-semibold text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/50 text-center">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 p-5 rounded-2xl bg-teal-50 dark:bg-teal-950/30 text-sm font-semibold text-teal-600 dark:text-teal-400 border border-teal-100 dark:border-teal-900/50 text-center leading-relaxed">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8" encType="multipart/form-data">
          
          {/* Section 1: Personal Details */}
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
              <User className="h-4 w-4 text-primary-400" />
              <span>Personal Information</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Full Name</label>
                <input
                  type="text" required name="name" value={formData.name} onChange={handleChange}
                  placeholder="Dr. John Doe"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Email Address</label>
                <input
                  type="email" required name="email" value={formData.email} onChange={handleChange}
                  placeholder="doctor.doe@medilavender.com"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Password</label>
                <input
                  type="password" required name="password" value={formData.password} onChange={handleChange}
                  placeholder="Min 6 characters"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Phone Number</label>
                <input
                  type="tel" required name="phone" value={formData.phone} onChange={handleChange}
                  placeholder="+1 (555) 123-4567"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Date of Birth</label>
                <input
                  type="date" required name="dob" value={formData.dob} onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Gender</label>
                <select
                  name="gender" value={formData.gender} onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm shadow-inner"
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Clinic / Home Address</label>
                <input
                  type="text" required name="address" value={formData.address} onChange={handleChange}
                  placeholder="Suite 404, Medical Plaza, Manhattan, NY"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm shadow-inner"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Professional Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
              <Briefcase className="h-4 w-4 text-primary-400" />
              <span>Professional Details</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Medical Qualification Degree</label>
                <input
                  type="text" required name="qualification" value={formData.qualification} onChange={handleChange}
                  placeholder="M.D., MBBS, F.A.C.S."
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Area of Specialization</label>
                <input
                  type="text" required name="specialization" value={formData.specialization} onChange={handleChange}
                  placeholder="Cardiovascular Surgeon, Dermatologist"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Medical Registration Number</label>
                <input
                  type="text" required name="registrationNumber" value={formData.registrationNumber} onChange={handleChange}
                  placeholder="MED-99887766"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Years of Experience</label>
                <input
                  type="number" required name="experience" value={formData.experience} onChange={handleChange}
                  placeholder="10"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Consultation Fee ($)</label>
                <input
                  type="number" required name="consultationFee" value={formData.consultationFee} onChange={handleChange}
                  placeholder="150"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Languages Known (comma-separated)</label>
                <input
                  type="text" required name="languages" value={formData.languages} onChange={handleChange}
                  placeholder="English, Spanish, French"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Department</label>
                <select
                  name="department" value={formData.department} onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm shadow-inner"
                >
                  {departments.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Hospital Branch</label>
                <input
                  type="text" required name="branch" value={formData.branch} onChange={handleChange}
                  placeholder="MediLavender Main Center"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm shadow-inner"
                />
              </div>
            </div>

            <div className="space-y-4 mt-2">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Professional Biography</label>
                <textarea
                  name="biography" value={formData.biography} onChange={handleChange}
                  placeholder="Briefly describe your medical journey, philosophies, and clinical goals."
                  rows="3"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm shadow-inner"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Awards (comma-separated)</label>
                  <input
                    type="text" name="awards" value={formData.awards} onChange={handleChange}
                    placeholder="Distinguished Service Award 2024"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm shadow-inner"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Certifications (comma-separated)</label>
                  <input
                    type="text" name="certifications" value={formData.certifications} onChange={handleChange}
                    placeholder="Board Certified in Cardiology"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm shadow-inner"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Upload Documents */}
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
              <FileUp className="h-4 w-4 text-primary-400" />
              <span>Verify Medical Credentials (PDF or Images)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Profile Photo</label>
                <input
                  type="file" required name="profilePhoto" onChange={handleFileChange} accept="image/*"
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-slate-800 dark:file:text-slate-300 border border-dashed border-slate-200 dark:border-slate-700 p-2.5 rounded-2xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Degree Certificate</label>
                <input
                  type="file" required name="degreeCertificate" onChange={handleFileChange} accept=".pdf,image/*"
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-slate-800 dark:file:text-slate-300 border border-dashed border-slate-200 dark:border-slate-700 p-2.5 rounded-2xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Medical Practice License</label>
                <input
                  type="file" required name="medicalLicense" onChange={handleFileChange} accept=".pdf,image/*"
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-slate-800 dark:file:text-slate-300 border border-dashed border-slate-200 dark:border-slate-700 p-2.5 rounded-2xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Government ID (Passport / License)</label>
                <input
                  type="file" required name="governmentId" onChange={handleFileChange} accept=".pdf,image/*"
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-slate-800 dark:file:text-slate-300 border border-dashed border-slate-200 dark:border-slate-700 p-2.5 rounded-2xl"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-slate-950 dark:bg-primary-600 hover:bg-slate-800 dark:hover:bg-primary-700 text-white font-bold rounded-full tracking-wider hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            {loading ? 'SUBMITTING APPLICATION...' : 'SUBMIT APPLICATION'}
          </button>
        </form>

      </div>
    </div>
  );
};

export default RegisterDoctor;
