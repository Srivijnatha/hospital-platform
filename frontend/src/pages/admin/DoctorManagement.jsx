import React, { useState, useEffect } from 'react';
import { ShieldAlert, ShieldCheck, Search, Users } from 'lucide-react';
import api from '../../utils/api';

const DoctorManagement = () => {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/applications');
      // Show doctors that are approved or suspended
      setDoctors(res.data.filter(doc => ['approved', 'suspended'].includes(doc.status)));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const toggleSuspension = async (doc) => {
    setActionLoading(true);
    const endpoint = doc.status === 'suspended' ? 'reactivate' : 'suspend';
    try {
      await api.put(`/admin/doctors/${doc._id}/${endpoint}`);
      fetchDoctors();
    } catch (err) {
      alert('Failed to update doctor status.');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredDoctors = doctors.filter(doc => 
    doc.name.toLowerCase().includes(search.toLowerCase()) ||
    doc.specialization.toLowerCase().includes(search.toLowerCase()) ||
    doc.department.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-400 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Manage Doctors</h1>
          <p className="text-xs text-slate-400 mt-1">Suspend active doctors or reactivate accounts to restore patient search listings.</p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4.5 w-4.5" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, spec, or dept..."
            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 rounded-xl focus:outline-none focus:ring-1 focus:ring-primary-400 text-sm shadow-sm"
          />
        </div>
      </div>

      {filteredDoctors.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-12 rounded-[28px] text-center text-slate-400">
          <Users className="h-10 w-10 mx-auto text-slate-300 mb-3" />
          <h3 className="font-bold text-slate-700 dark:text-slate-300 text-lg">No Doctors Found</h3>
          <p className="text-sm text-slate-400 mt-1">There are no approved or active doctors matching your search.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-100/50 dark:border-slate-800 rounded-[28px] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-400 uppercase font-extrabold text-[10px] tracking-wider border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-4">Doctor Name</th>
                  <th className="px-6 py-4">Specialization</th>
                  <th className="px-6 py-4">Registration</th>
                  <th className="px-6 py-4">Branch / Dept</th>
                  <th className="px-6 py-4">Rating</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredDoctors.map((doc) => (
                  <tr key={doc._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/35 transition-colors">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full overflow-hidden shrink-0 bg-slate-100">
                        {doc.profilePhoto ? (
                          <img src={`http://localhost:5000${doc.profilePhoto}`} alt={doc.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center font-bold text-slate-400 uppercase">{doc.name.charAt(0)}</div>
                        )}
                      </div>
                      <span className="font-semibold text-slate-850 dark:text-slate-200">{doc.name}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{doc.specialization}</td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">{doc.registrationNumber}</td>
                    <td className="px-6 py-4 text-xs text-slate-650 dark:text-slate-350">
                      <div>{doc.department}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{doc.branch}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <span className="text-amber-500 font-bold">★</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{doc.rating || '0.0'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold
                        ${doc.status === 'approved' 
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400' 
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400'}
                      `}>
                        <span className={`h-1.5 w-1.5 rounded-full ${doc.status === 'approved' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                        <span>{doc.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        disabled={actionLoading}
                        onClick={() => toggleSuspension(doc)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-sm
                          ${doc.status === 'suspended'
                            ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/10'
                            : 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/10'}
                        `}
                      >
                        {doc.status === 'suspended' ? (
                          <>
                            <ShieldCheck className="h-4 w-4" />
                            <span>ACTIVATE</span>
                          </>
                        ) : (
                          <>
                            <ShieldAlert className="h-4 w-4" />
                            <span>SUSPEND</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorManagement;
