import React, { useState, useEffect } from 'react';
import { 
  Calendar, Check, X, Clock, FileText, Download, Plus, Trash, AlertCircle
} from 'lucide-react';
import api from '../../utils/api';

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('today');

  // Reschedule form states
  const [reschedulingApp, setReschedulingApp] = useState(null);
  const [rescheduleData, setRescheduleData] = useState({ date: '', timeSlot: '' });

  // Prescription writer states
  const [prescribingApp, setPrescribingApp] = useState(null);
  const [prescriptionForm, setPrescriptionForm] = useState({
    diagnosis: '',
    medicines: [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }],
    labTests: ['']
  });

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const res = await api.get('/doctor/appointments');
      setAppointments(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleUpdateStatus = async (id, status, extra = {}) => {
    try {
      await api.put(`/doctor/appointments/${id}/status`, { status, ...extra });
      fetchAppointments();
    } catch (err) {
      alert('Error updating status');
    }
  };

  // Reschedule submission
  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!rescheduleData.date || !rescheduleData.timeSlot) return;

    try {
      await api.put(`/doctor/appointments/${reschedulingApp._id}/status`, {
        date: rescheduleData.date,
        timeSlot: rescheduleData.timeSlot,
      });
      setReschedulingApp(null);
      setRescheduleData({ date: '', timeSlot: '' });
      fetchAppointments();
    } catch (err) {
      alert('Failed to reschedule.');
    }
  };

  // Prescription Form Actions
  const addMedicineRow = () => {
    setPrescriptionForm(prev => ({
      ...prev,
      medicines: [...prev.medicines, { name: '', dosage: '', frequency: '', duration: '', instructions: '' }]
    }));
  };

  const removeMedicineRow = (idx) => {
    setPrescriptionForm(prev => ({
      ...prev,
      medicines: prev.medicines.filter((_, i) => i !== idx)
    }));
  };

  const handleMedicineChange = (idx, field, val) => {
    setPrescriptionForm(prev => {
      const updated = [...prev.medicines];
      updated[idx] = { ...updated[idx], [field]: val };
      return { ...prev, medicines: updated };
    });
  };

  const handleAddLabTest = () => {
    setPrescriptionForm(prev => ({ ...prev, labTests: [...prev.labTests, ''] }));
  };

  const handleRemoveLabTest = (idx) => {
    setPrescriptionForm(prev => ({ ...prev, labTests: prev.labTests.filter((_, i) => i !== idx) }));
  };

  const handleLabTestChange = (idx, val) => {
    setPrescriptionForm(prev => {
      const updated = [...prev.labTests];
      updated[idx] = val;
      return { ...prev, labTests: updated };
    });
  };

  const handlePrescriptionSubmit = async (e) => {
    e.preventDefault();
    if (!prescriptionForm.diagnosis) {
      alert('Please specify a diagnosis.');
      return;
    }

    try {
      // Send prescription creation
      await api.post(`/doctor/appointments/${prescribingApp._id}/prescription`, {
        diagnosis: prescriptionForm.diagnosis,
        medicines: prescriptionForm.medicines.filter(m => m.name),
        labTests: prescriptionForm.labTests.filter(t => t),
      });
      setPrescribingApp(null);
      setPrescriptionForm({
        diagnosis: '',
        medicines: [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }],
        labTests: ['']
      });
      fetchAppointments();
    } catch (err) {
      alert(err.response?.data?.message || 'Error submitting prescription.');
    }
  };

  // Filter logic
  const getFilteredAppointments = () => {
    const todayStr = new Date().toDateString();
    
    if (activeTab === 'today') {
      return appointments.filter(a => 
        new Date(a.date).toDateString() === todayStr &&
        ['pending', 'confirmed'].includes(a.status)
      );
    } else if (activeTab === 'upcoming') {
      return appointments.filter(a => 
        new Date(a.date).toDateString() !== todayStr &&
        new Date(a.date) > new Date() &&
        ['pending', 'confirmed'].includes(a.status)
      );
    } else {
      // completed, cancelled, rejected, noshow
      return appointments.filter(a => 
        ['completed', 'cancelled', 'rejected', 'noshow'].includes(a.status)
      );
    }
  };

  const filteredApps = getFilteredAppointments();

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Appointment Schedules</h1>
        <p className="text-xs text-slate-400 mt-1">Accept booking requests, reschedule appointments, and write prescriptions.</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100 dark:border-slate-850">
        {['today', 'upcoming', 'history'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-4 font-bold text-sm tracking-wide capitalize border-b-2 transition-all
              ${activeTab === tab 
                ? 'border-primary-400 text-primary-600' 
                : 'border-transparent text-slate-400 hover:text-slate-650'}
            `}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex h-60 items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-400 border-t-transparent"></div>
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-12 rounded-[28px] text-center text-slate-400">
          <AlertCircle className="h-10 w-10 mx-auto text-slate-300 mb-3" />
          <h3 className="font-bold text-slate-700 dark:text-slate-300 text-lg">No appointments here</h3>
          <p className="text-sm text-slate-400 mt-1">There are no records listed under this tab.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredApps.map((app) => (
            <div key={app._id} className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 p-6 rounded-[28px] shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-200 text-lg">{app.patientId.name}</h3>
                    <p className="text-xs text-slate-400">DOB: {new Date(app.patientId.dob).toLocaleDateString()} ({app.patientId.gender})</p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase
                    ${app.status === 'confirmed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}
                  `}>
                    {app.status}
                  </span>
                </div>

                <div className="space-y-2.5 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-50 dark:border-slate-800 pt-4 mb-6">
                  <div className="flex justify-between"><span className="font-bold">Scheduled Date:</span> <span>{new Date(app.date).toLocaleDateString()}</span></div>
                  <div className="flex justify-between"><span className="font-bold">Time Slot:</span> <span>{app.timeSlot}</span></div>
                  <div className="flex justify-between"><span className="font-bold">Blood Group:</span> <span>{app.patientId.bloodGroup}</span></div>
                  {app.patientId.allergies && app.patientId.allergies.length > 0 && (
                    <div className="flex justify-between text-rose-500"><span className="font-bold">Allergies:</span> <span>{app.patientId.allergies.join(', ')}</span></div>
                  )}
                  {app.patientId.medicalConditions && app.patientId.medicalConditions.length > 0 && (
                    <div className="flex justify-between text-amber-600"><span className="font-bold">Conditions:</span> <span>{app.patientId.medicalConditions.join(', ')}</span></div>
                  )}
                </div>
              </div>

              {/* Actions depending on Tab/Status */}
              <div className="flex flex-wrap gap-2 border-t border-slate-50 dark:border-slate-800 pt-4">
                {app.status === 'pending' && (
                  <>
                    <button
                      onClick={() => handleUpdateStatus(app._id, 'confirmed')}
                      className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 transition-colors shadow-sm shadow-emerald-500/10"
                    >
                      <Check className="h-4 w-4" />
                      <span>ACCEPT</span>
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(app._id, 'rejected')}
                      className="flex-1 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 transition-colors shadow-sm shadow-rose-500/10"
                    >
                      <X className="h-4 w-4" />
                      <span>REJECT</span>
                    </button>
                  </>
                )}

                {app.status === 'confirmed' && (
                  <>
                    <button
                      onClick={() => setPrescribingApp(app)}
                      className="flex-1 py-2.5 bg-primary-400 hover:bg-primary-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 transition-all"
                    >
                      <FileText className="h-4 w-4" />
                      <span>PRESCRIBE</span>
                    </button>
                    <button
                      onClick={() => setReschedulingApp(app)}
                      className="flex-1 py-2.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs flex items-center justify-center gap-1 transition-colors"
                    >
                      <Calendar className="h-4 w-4" />
                      <span>RESCHEDULE</span>
                    </button>
                  </>
                )}

                {app.status === 'completed' && app.prescriptionId && (
                  <a
                    href={`http://localhost:5000/api/prescriptions/${app.prescriptionId._id}/pdf`}
                    target="_blank" rel="noreferrer"
                    className="w-full py-2.5 bg-primary-50 hover:bg-primary-100 text-primary-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors border border-primary-100/50"
                  >
                    <Download className="h-4 w-4" />
                    <span>DOWNLOAD PRESCRIPTION PDF</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reschedule Modal */}
      {reschedulingApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-[32px] overflow-hidden shadow-2xl p-6 border border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-lg">Reschedule Appointment</h3>
              <button onClick={() => setReschedulingApp(null)} className="text-slate-400 hover:text-slate-600 font-bold text-xl">&times;</button>
            </div>
            
            <form onSubmit={handleRescheduleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">New Date</label>
                <input
                  type="date" required
                  value={rescheduleData.date}
                  onChange={(e) => setRescheduleData(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">New Timeslot</label>
                <input
                  type="text" required
                  value={rescheduleData.timeSlot}
                  onChange={(e) => setRescheduleData(prev => ({ ...prev, timeSlot: e.target.value }))}
                  placeholder="e.g. 10:30 AM - 11:00 AM"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-primary-400 hover:bg-primary-500 text-white font-bold rounded-xl text-xs tracking-wider transition-colors"
              >
                CONFIRM RESCHEDULE
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Prescription Writer Modal */}
      {prescribingApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-[32px] overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800 animate-scale-in max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="px-8 py-6 bg-slate-50 dark:bg-slate-950 flex justify-between items-center border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Write Prescription</h2>
                <p className="text-xs text-slate-400">Prescribing medicines and lab requests for {prescribingApp.patientId.name}</p>
              </div>
              <button onClick={() => setPrescribingApp(null)} className="text-slate-400 hover:text-slate-600 font-bold text-2xl">&times;</button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handlePrescriptionSubmit} className="flex-1 overflow-y-auto p-8 space-y-6 text-sm">
              
              {/* Diagnosis Field */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Diagnosis / Clinical Notes</label>
                <textarea
                  required rows="3"
                  value={prescriptionForm.diagnosis}
                  onChange={(e) => setPrescriptionForm(prev => ({ ...prev, diagnosis: e.target.value }))}
                  placeholder="e.g. Acute bronchitis, showing symptoms of fever and nasal congestion."
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-150 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-1 focus:ring-primary-400"
                />
              </div>

              {/* Medicines Table Form */}
              <div className="space-y-3">
                <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                  <h4 className="font-bold text-slate-700 dark:text-slate-350">Medications List</h4>
                  <button
                    type="button" onClick={addMedicineRow}
                    className="px-3 py-1.5 bg-primary-50 hover:bg-primary-100 text-primary-700 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>ADD DRUG</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {prescriptionForm.medicines.map((med, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-5 gap-3 p-4 bg-slate-50 dark:bg-slate-850 border border-slate-100/50 rounded-2xl relative items-end">
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Medicine Name</label>
                        <input
                          type="text" required placeholder="Amoxicillin 500mg"
                          value={med.name} onChange={(e) => handleMedicineChange(idx, 'name', e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-800 text-xs border rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Dosage</label>
                        <input
                          type="text" placeholder="1 tab"
                          value={med.dosage} onChange={(e) => handleMedicineChange(idx, 'dosage', e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-800 text-xs border rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Frequency</label>
                        <input
                          type="text" placeholder="Twice daily"
                          value={med.frequency} onChange={(e) => handleMedicineChange(idx, 'frequency', e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-800 text-xs border rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Duration</label>
                        <input
                          type="text" placeholder="5 days"
                          value={med.duration} onChange={(e) => handleMedicineChange(idx, 'duration', e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-800 text-xs border rounded-xl"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Instructions</label>
                        <input
                          type="text" placeholder="After food, take with plenty of water"
                          value={med.instructions} onChange={(e) => handleMedicineChange(idx, 'instructions', e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-800 text-xs border rounded-xl"
                        />
                      </div>
                      <div className="flex justify-end">
                        {prescriptionForm.medicines.length > 1 && (
                          <button
                            type="button" onClick={() => removeMedicineRow(idx)}
                            className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl"
                          >
                            <Trash className="h-4.5 w-4.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Lab Tests Form Section */}
              <div className="space-y-3 border-t border-slate-100 dark:border-slate-850 pt-4">
                <div className="flex justify-between items-center pb-2">
                  <h4 className="font-bold text-slate-700 dark:text-slate-350">Requested Lab Tests</h4>
                  <button
                    type="button" onClick={handleAddLabTest}
                    className="px-3 py-1.5 bg-primary-50 hover:bg-primary-100 text-primary-700 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>ADD TEST</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {prescriptionForm.labTests.map((test, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input
                        type="text" placeholder="e.g. Complete Blood Count (CBC)"
                        value={test} onChange={(e) => handleLabTestChange(idx, e.target.value)}
                        className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl text-xs"
                      />
                      {prescriptionForm.labTests.length > 1 && (
                        <button
                          type="button" onClick={() => handleRemoveLabTest(idx)}
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl shrink-0"
                        >
                          <Trash className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer Submit */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-6 flex justify-end gap-3">
                <button
                  type="button" onClick={() => setPrescribingApp(null)}
                  className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-750 dark:text-slate-200 font-bold rounded-xl text-xs transition-colors"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs transition-colors shadow-md shadow-emerald-500/10"
                >
                  COMPLETE & SUBMIT PRESCRIPTION
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default DoctorAppointments;
