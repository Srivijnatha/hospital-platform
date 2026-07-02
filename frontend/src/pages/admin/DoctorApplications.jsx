import React, { useState, useEffect } from 'react';
import { FileText, Eye, CheckCircle, XCircle, Mail, Phone, Calendar, AlertCircle } from 'lucide-react';
import api from '../../utils/api';

const DoctorApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [note, setNote] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/applications');
      // Show pending applications
      setApplications(res.data.filter(doc => doc.status === 'pending'));
    } catch (err) {
      setError('Error loading applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleAction = async (id, status) => {
    setActionLoading(true);
    try {
      await api.put(`/admin/applications/${id}/status`, { status, note });
      setSelectedApp(null);
      setNote('');
      fetchApplications();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update application status.');
    } finally {
      setActionLoading(false);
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
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Review Doctor Applications</h1>
        <p className="text-xs text-slate-400 mt-1">Approve, reject, or request additional information for submitted credentials.</p>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl text-sm font-semibold">{error}</div>
      )}

      {applications.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-12 rounded-[28px] text-center text-slate-400">
          <AlertCircle className="h-10 w-10 mx-auto text-slate-300 mb-3" />
          <h3 className="font-bold text-slate-700 dark:text-slate-300 text-lg">No Applications Pending</h3>
          <p className="text-sm text-slate-400 mt-1">All doctor applications have been processed.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {applications.map((app) => (
            <div key={app._id} className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 p-6 rounded-[28px] shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                {/* Header info */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-14 w-14 rounded-full bg-[#f0efff] overflow-hidden shrink-0">
                    {app.profilePhoto ? (
                      <img src={`http://localhost:5000${app.profilePhoto}`} alt={app.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center font-bold text-xl text-primary-400 uppercase">{app.name.charAt(0)}</div>
                    )}
                  </div>
                  <div className="truncate">
                    <h3 className="font-bold text-slate-800 dark:text-slate-200 text-lg truncate">{app.name}</h3>
                    <span className="text-xs text-primary-500 font-semibold">{app.specialization}</span>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-50 dark:border-slate-800 pt-4">
                  <div className="flex justify-between"><span className="font-bold">Degree:</span> <span>{app.qualification}</span></div>
                  <div className="flex justify-between"><span className="font-bold">Reg Number:</span> <span>{app.registrationNumber}</span></div>
                  <div className="flex justify-between"><span className="font-bold">Experience:</span> <span>{app.experience} years</span></div>
                  <div className="flex justify-between"><span className="font-bold">Consultation Fee:</span> <span>${app.consultationFee}</span></div>
                  <div className="flex justify-between"><span className="font-bold">Department:</span> <span>{app.department}</span></div>
                </div>
              </div>

              <button
                onClick={() => setSelectedApp(app)}
                className="mt-6 w-full py-3 bg-[#f0efff] hover:bg-primary-100 text-primary-700 font-bold rounded-2xl text-xs tracking-wider transition-colors flex items-center justify-center gap-1.5"
              >
                <Eye className="h-4 w-4" />
                <span>REVIEW APPLICATION</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[32px] overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800 animate-scale-in max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="px-8 py-6 bg-slate-50 dark:bg-slate-950 flex justify-between items-center border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Reviewing Dr. {selectedApp.name}</h2>
                <span className="text-xs text-primary-500 font-semibold">{selectedApp.qualification} - {selectedApp.specialization}</span>
              </div>
              <button onClick={() => setSelectedApp(null)} className="text-slate-400 hover:text-slate-600 font-bold text-2xl">&times;</button>
            </div>

            {/* Modal Body */}
            <div className="p-8 overflow-y-auto space-y-6 flex-1 text-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Personal Details */}
                <div className="space-y-3">
                  <h4 className="font-extrabold uppercase text-xs text-slate-400 tracking-wider">Contact & Personal Details</h4>
                  <div className="space-y-2 text-slate-600 dark:text-slate-300">
                    <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-slate-400" /> {selectedApp.email}</p>
                    <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-400" /> {selectedApp.phone}</p>
                    <p className="flex items-center gap-2"><Calendar className="h-4 w-4 text-slate-400" /> DOB: {new Date(selectedApp.dob).toLocaleDateString()}</p>
                    <p>Gender: {selectedApp.gender}</p>
                    <p>Address: {selectedApp.address}</p>
                  </div>
                </div>

                {/* Professional Details */}
                <div className="space-y-3">
                  <h4 className="font-extrabold uppercase text-xs text-slate-400 tracking-wider">Clinic Details</h4>
                  <div className="space-y-2 text-slate-600 dark:text-slate-300">
                    <p>Department: {selectedApp.department}</p>
                    <p>Hospital Branch: {selectedApp.branch}</p>
                    <p>Languages: {selectedApp.languages.join(', ')}</p>
                    <p>Biography: {selectedApp.biography || 'No biography written.'}</p>
                  </div>
                </div>
              </div>

              {/* Uploaded Documents List */}
              <div className="space-y-3">
                <h4 className="font-extrabold uppercase text-xs text-slate-400 tracking-wider">Verification Documents</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {selectedApp.degreeCertificate && (
                    <a
                      href={`http://localhost:5000${selectedApp.degreeCertificate}`}
                      target="_blank" rel="noreferrer"
                      className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-750 transition-colors text-slate-700 dark:text-slate-200"
                    >
                      <FileText className="h-5 w-5 text-[#7b66ff]" />
                      <div className="text-[11px] truncate">
                        <span className="block font-bold">Degree</span>
                        <span className="text-[9px] text-slate-400">View Certificate</span>
                      </div>
                    </a>
                  )}

                  {selectedApp.medicalLicense && (
                    <a
                      href={`http://localhost:5000${selectedApp.medicalLicense}`}
                      target="_blank" rel="noreferrer"
                      className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-750 transition-colors text-slate-700 dark:text-slate-200"
                    >
                      <FileText className="h-5 w-5 text-[#7b66ff]" />
                      <div className="text-[11px] truncate">
                        <span className="block font-bold">License</span>
                        <span className="text-[9px] text-slate-400">View Medical License</span>
                      </div>
                    </a>
                  )}

                  {selectedApp.governmentId && (
                    <a
                      href={`http://localhost:5000${selectedApp.governmentId}`}
                      target="_blank" rel="noreferrer"
                      className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-750 transition-colors text-slate-700 dark:text-slate-200"
                    >
                      <FileText className="h-5 w-5 text-[#7b66ff]" />
                      <div className="text-[11px] truncate">
                        <span className="block font-bold">Gov ID</span>
                        <span className="text-[9px] text-slate-400">View Passport / ID</span>
                      </div>
                    </a>
                  )}
                </div>
              </div>

              {/* Request Info Note form */}
              <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Note (For rejection or requesting information)</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Please re-upload degree certificate with higher resolution."
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-1 focus:ring-primary-400 text-xs"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="px-8 py-5 bg-slate-50 dark:bg-slate-950 flex flex-wrap justify-between items-center gap-3 border-t border-slate-100 dark:border-slate-800">
              <button
                disabled={actionLoading}
                onClick={() => handleAction(selectedApp._id, 'pending')}
                className="px-5 py-2.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs transition-all"
              >
                REQUEST INFO
              </button>

              <div className="flex gap-2">
                <button
                  disabled={actionLoading}
                  onClick={() => handleAction(selectedApp._id, 'rejected')}
                  className="px-5 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-rose-500/10"
                >
                  <XCircle className="h-4.5 w-4.5" />
                  <span>REJECT</span>
                </button>

                <button
                  disabled={actionLoading}
                  onClick={() => handleAction(selectedApp._id, 'approved')}
                  className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-emerald-500/10"
                >
                  <CheckCircle className="h-4.5 w-4.5" />
                  <span>APPROVE APPLICATION</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default DoctorApplications;
