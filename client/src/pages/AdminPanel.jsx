import { useState, useEffect } from 'react';
import API from '../services/api';
import { 
  ShieldAlert, Users, List, Server, Trash2, ArrowLeft, 
  Settings, Loader2, Calendar, ShieldCheck, CheckSquare, HardDrive
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminPanel() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [sysStats, setSysStats] = useState(null);
  
  const [activeSubTab, setActiveSubTab] = useState('users');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const [roleUpdating, setRoleUpdating] = useState(false);
  
  const [deletingUserId, setDeletingUserId] = useState(null);
  const [roleToggleUserId, setRoleToggleUserId] = useState(null);
  const [adminError, setAdminError] = useState('');

  const fetchUsers = async () => {
    try {
      const response = await API.get('/admin/users');
      if (response.data.success) {
        setUsers(response.data.users);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLogs = async () => {
    try {
      const response = await API.get(`/admin/logs?page=${page}&limit=20`);
      if (response.data.success) {
        setLogs(response.data.logs);
        setTotalPages(response.data.totalPages);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await API.get('/admin/stats');
      if (response.data.success) {
        setSysStats(response.data.stats);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadData = async () => {
    setLoading(true);
    await Promise.all([fetchUsers(), fetchLogs(), fetchStats()]);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [page]);

  const handleUpdateRole = (userId, currentRole) => {
    setRoleToggleUserId(userId);
  };

  const confirmToggleRole = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'recruiter' : 'admin';
    setRoleUpdating(true);
    try {
      const response = await API.put(`/admin/users/${userId}/role`, { role: newRole });
      if (response.data.success) {
        fetchUsers();
        fetchLogs();
      }
    } catch (err) {
      setAdminError(err.response?.data?.message || "Failed to update role");
    } finally {
      setRoleUpdating(false);
      setRoleToggleUserId(null);
    }
  };

  const handleDeleteUser = (userId) => {
    setDeletingUserId(userId);
  };

  const confirmDeleteUser = async (userId) => {
    try {
      const response = await API.delete(`/admin/users/${userId}`);
      if (response.data.success) {
        fetchUsers();
        fetchLogs();
        fetchStats();
      }
    } catch (err) {
      setAdminError(err.response?.data?.message || "Failed to delete user");
    } finally {
      setDeletingUserId(null);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-36 text-center flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-4" />
        <p className="text-slate-400 text-sm">Accessing administrative vault...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-24 text-left">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-12">
        <div>
          <Link 
            to="/dashboard" 
            className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-8 h-8 text-rose-500" />
            <span>Admin Control Panel</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">Manage system configurations, user privileges, and inspect logs</p>
        </div>
      </div>

      {adminError && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 rounded-2xl mb-6 text-sm flex items-center justify-between shadow-sm">
          <span>{adminError}</span>
          <button onClick={() => setAdminError('')} className="text-xs text-rose-500 hover:text-rose-800 font-bold cursor-pointer">Dismiss</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-4 mb-8">
        <button
          onClick={() => setActiveSubTab('users')}
          className={`pb-3 px-6 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'users' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          User Management
        </button>
        <button
          onClick={() => setActiveSubTab('logs')}
          className={`pb-3 px-6 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'logs' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          Activity Logs
        </button>
        <button
          onClick={() => setActiveSubTab('stats')}
          className={`pb-3 px-6 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'stats' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          System Vitals
        </button>
      </div>

      {/* Content panes */}
      {activeSubTab === 'users' && (
        <div className="saas-card rounded-3xl overflow-hidden bg-white border border-slate-200">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600" />
              <span>Registered Recruiting Accounts ({users.length})</span>
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500 text-xs font-semibold uppercase tracking-wider bg-slate-50">
                  <th className="p-4 pl-6">Username</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Created Date</th>
                  <th className="p-4 text-right pr-6">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b border-slate-100 hover:bg-slate-50/30 transition-colors">
                    <td className="p-4 pl-6 font-bold text-slate-800">{u.username}</td>
                    <td className="p-4 text-slate-600 select-all">{u.email}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        u.role === 'admin' ? 'bg-rose-50 text-rose-700 border border-rose-100' : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500 text-xs">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right pr-6 space-x-3">
                      {roleToggleUserId === u._id ? (
                        <div className="inline-flex items-center gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200">
                          <span className="text-[10px] text-slate-500 px-2 font-medium">Toggle Role?</span>
                          <button
                            onClick={() => confirmToggleRole(u._id, u.role)}
                            className="px-2.5 py-1 bg-indigo-600 text-white rounded-lg text-[10px] font-bold hover:bg-indigo-700 transition-colors cursor-pointer"
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => setRoleToggleUserId(null)}
                            className="px-2.5 py-1 bg-white border border-slate-200 text-slate-600 rounded-lg text-[10px] font-bold hover:bg-slate-100 transition-colors cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : deletingUserId === u._id ? (
                        <div className="inline-flex items-center gap-1.5 bg-rose-50 p-1 rounded-xl border border-rose-200">
                          <span className="text-[10px] text-rose-600 px-2 font-semibold">Delete Account?</span>
                          <button
                            onClick={() => confirmDeleteUser(u._id)}
                            className="px-2.5 py-1 bg-rose-600 text-white rounded-lg text-[10px] font-bold hover:bg-rose-700 transition-colors cursor-pointer"
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => setDeletingUserId(null)}
                            className="px-2.5 py-1 bg-white border border-slate-200 text-slate-600 rounded-lg text-[10px] font-bold hover:bg-slate-100 transition-colors cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={() => handleUpdateRole(u._id, u.role)}
                            disabled={roleUpdating}
                            className="text-xs px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors font-semibold text-slate-600 shadow-sm cursor-pointer"
                          >
                            Toggle Role
                          </button>
                          <button
                            onClick={() => handleDeleteUser(u._id)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all inline-block cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === 'logs' && (
        <div className="space-y-6">
          <div className="saas-card rounded-3xl overflow-hidden bg-white border border-slate-200">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <List className="w-4 h-4 text-indigo-600" />
                <span>Security Audit Trail</span>
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider bg-slate-50">
                    <th className="p-4 pl-6">Timestamp</th>
                    <th className="p-4">User</th>
                    <th className="p-4">Action Event</th>
                    <th className="p-4 pr-6">Details Summary</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log._id} className="border-b border-slate-100 hover:bg-slate-50/30 transition-colors">
                      <td className="p-4 pl-6 text-slate-400 font-mono">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="p-4 font-semibold text-slate-800">
                        {log.userId ? log.userId.username : <span className="text-slate-400">Anonymous</span>}
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 bg-slate-50 border border-slate-200 text-slate-600 rounded font-semibold font-mono">
                          {log.action}
                        </span>
                      </td>
                      <td className="p-4 text-slate-500 pr-6 leading-relaxed">
                        {log.details}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 pt-4">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 transition-colors text-slate-700 disabled:opacity-50 text-xs"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-xs text-slate-500 self-center">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 transition-colors text-slate-700 disabled:opacity-50 text-xs"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {activeSubTab === 'stats' && sysStats && (
        <div className="grid md:grid-cols-3 gap-6">
          {/* DB Status */}
          <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200 text-left space-y-4">
            <h4 className="text-xs text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Server className="w-4 h-4 text-indigo-600" />
              <span>Database Connection</span>
            </h4>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-2xl font-black text-slate-800">{sysStats.dbStatus}</span>
            </div>
            <p className="text-xs text-slate-400">Mongoose client connected to local port 27017.</p>
          </div>

          {/* Disk storage */}
          <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200 text-left space-y-4">
            <h4 className="text-xs text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <HardDrive className="w-4 h-4 text-indigo-600" />
              <span>Storage Allocated</span>
            </h4>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-slate-800">{sysStats.uploadsFolderSizeMB} MB</span>
            </div>
            <p className="text-xs text-slate-400">Total size of PDF & DOCX resumes files on local disk.</p>
          </div>

          {/* Collection metrics */}
          <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200 text-left space-y-4">
            <h4 className="text-xs text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <CheckSquare className="w-4 h-4 text-indigo-600" />
              <span>Database Records Count</span>
            </h4>
            <div className="grid grid-cols-2 gap-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Resumes:</span>
                <strong className="text-slate-800">{sysStats.totalResumes}</strong>
              </div>
              <div className="flex justify-between">
                <span>Positions:</span>
                <strong className="text-slate-800">{sysStats.totalJDs}</strong>
              </div>
              <div className="flex justify-between col-span-2 border-t border-slate-100 pt-2">
                <span>Matches Processed:</span>
                <strong className="text-slate-800">{sysStats.totalMatches}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
