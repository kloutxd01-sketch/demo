import { Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth, AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import UploadResumes from './pages/UploadResumes';
import RankingDashboard from './pages/RankingDashboard';
import ResumeViewer from './pages/ResumeViewer';
import CandidateComparison from './pages/CandidateComparison';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import AdminPanel from './pages/AdminPanel';
import { 
  Sparkles, Briefcase, FileText, BarChart3, ShieldCheck, 
  LogOut, LogIn, UserPlus, Menu, X, Loader2 
} from 'lucide-react';
import { useState } from 'react';

// Route Guard for Recruiter access
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

// Route Guard for Admin-only access
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
};

const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
    <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
  </div>
);

function Navigation() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 py-4 px-6 select-none">
      <div className="container mx-auto flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="p-2 bg-indigo-600 rounded-xl text-white">
            <Sparkles className="w-5 h-5 fill-white" />
          </div>
          <span className="font-extrabold text-[#0f172a] tracking-tight text-lg group-hover:text-indigo-600 transition-colors">
            Search Engine
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-6 text-sm font-semibold">
          {user ? (
            <>
              <Link to="/dashboard" className="text-slate-600 hover:text-indigo-600 transition-colors flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-indigo-600" />
                <span>Dashboard</span>
              </Link>
              <Link to="/upload" className="text-slate-600 hover:text-indigo-600 transition-colors flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span>Uploader</span>
              </Link>
              <Link to="/analytics" className="text-slate-600 hover:text-indigo-600 transition-colors flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-indigo-600" />
                <span>Analytics</span>
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="text-slate-600 hover:text-indigo-600 transition-colors flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  <span>Admin</span>
                </Link>
              )}
            </>
          ) : (
            <>
              <Link to="/" className="text-slate-600 hover:text-[#0f172a] transition-colors">Home</Link>
              <a href="#features" className="text-slate-600 hover:text-[#0f172a] transition-colors">Features</a>
              <a href="#pricing" className="text-slate-600 hover:text-[#0f172a] transition-colors">Pricing</a>
            </>
          )}
        </div>

        {/* Desktop Auth Buttons */}
        <div className="hidden md:flex items-center gap-4 text-sm font-semibold">
          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex flex-col text-right">
                <span className="text-[#0f172a] text-xs font-bold">{user.username}</span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">{user.role}</span>
              </div>
              <button
                onClick={handleLogout}
                className="p-2.5 bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded-xl text-slate-500 hover:text-rose-600 transition-all flex items-center gap-1 cursor-pointer"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" className="px-4 py-2 text-slate-600 hover:text-indigo-600 transition-colors flex items-center gap-1.5">
                <LogIn className="w-4 h-4" />
                <span>Sign In</span>
              </Link>
              <Link 
                to="/register" 
                className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-all flex items-center gap-1 shadow-sm shadow-indigo-600/10"
              >
                <UserPlus className="w-4 h-4 fill-white" />
                <span>Register</span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button 
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-all"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

      </div>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-white border-b border-slate-200 p-6 space-y-6 flex flex-col items-center shadow-lg">
          {user ? (
            <>
              <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="text-slate-600 hover:text-indigo-600 transition-colors py-1 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-indigo-600" />
                <span>Dashboard</span>
              </Link>
              <Link to="/upload" onClick={() => setMobileOpen(false)} className="text-slate-600 hover:text-indigo-600 transition-colors py-1 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span>Uploader</span>
              </Link>
              <Link to="/analytics" onClick={() => setMobileOpen(false)} className="text-slate-600 hover:text-indigo-600 transition-colors py-1 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-600" />
                <span>Analytics</span>
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" onClick={() => setMobileOpen(false)} className="text-slate-600 hover:text-indigo-600 transition-colors py-1 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  <span>Admin</span>
                </Link>
              )}
              <div className="w-full border-t border-slate-100 pt-4 flex flex-col items-center gap-4">
                <div className="text-center">
                  <p className="text-[#0f172a] text-sm font-bold">{user.username}</p>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase">{user.role}</p>
                </div>
                <button
                  onClick={() => { handleLogout(); setMobileOpen(false); }}
                  className="w-full py-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-sm font-bold flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/" onClick={() => setMobileOpen(false)} className="text-slate-600 hover:text-[#0f172a] py-1">Home</Link>
              <Link to="/login" onClick={() => setMobileOpen(false)} className="text-slate-600 hover:text-[#0f172a] py-1 flex items-center gap-2">
                <LogIn className="w-4 h-4" />
                <span>Sign In</span>
              </Link>
              <Link 
                to="/register" 
                onClick={() => setMobileOpen(false)}
                className="w-full py-3 rounded-xl bg-indigo-600 text-white font-bold text-center block"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

export default function App() {
  return (
    <AuthProvider>
      {/* Background patterns layer */}
      <div className="bg-corporate-pattern" />

      <Navigation />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Protected Vetting workspaces */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/upload" element={<ProtectedRoute><UploadResumes /></ProtectedRoute>} />
        <Route path="/ranking/:jobDescriptionId" element={<ProtectedRoute><RankingDashboard /></ProtectedRoute>} />
        <Route path="/resume-view/:resumeId" element={<ProtectedRoute><ResumeViewer /></ProtectedRoute>} />
        <Route path="/compare" element={<ProtectedRoute><CandidateComparison /></ProtectedRoute>} />
        <Route path="/analytics" element={<ProtectedRoute><AnalyticsDashboard /></ProtectedRoute>} />
        
        {/* Admin Vault */}
        <Route path="/admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
