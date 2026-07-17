import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import API from '../services/api';
import { 
  FileText, Briefcase, Plus, Search, Trash2, ArrowRight, 
  MapPin, Clock, Calendar, CheckSquare, Sparkles, Loader2, Info, Users, AlertCircle
} from 'lucide-react';

export default function Dashboard() {
  const [jds, setJds] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resumesLoading, setResumesLoading] = useState(true);
  
  // New JD Form States
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [preferredSkills, setPreferredSkills] = useState('');
  const [experienceRequired, setExperienceRequired] = useState(0);
  const [education, setEducation] = useState("Bachelor's Degree");
  const [location, setLocation] = useState('Remote');
  const [keywords, setKeywords] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [rawText, setRawText] = useState('');
  const [error, setError] = useState('');
  const [deletingJdId, setDeletingJdId] = useState(null);
  const [deletingResumeId, setDeletingResumeId] = useState(null);
  const [dashboardError, setDashboardError] = useState('');

  const navigate = useNavigate();

  const fetchJds = async () => {
    try {
      const response = await API.get('/match/job-descriptions');
      if (response.data.success) {
        setJds(response.data.jobDescriptions);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchResumes = async () => {
    setResumesLoading(true);
    try {
      const response = await API.get('/resumes');
      if (response.data.success) {
        setResumes(response.data.resumes);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setResumesLoading(false);
    }
  };

  const loadAllData = async () => {
    setLoading(true);
    await Promise.all([fetchJds(), fetchResumes()]);
    setLoading(false);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleCreateJd = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!title || !rawText) {
      setError('Job Title and Raw Job Description text are required.');
      return;
    }

    setFormLoading(true);

    const reqSkillsArr = requiredSkills.split(',').map(s => s.trim()).filter(s => s.length > 0);
    const prefSkillsArr = preferredSkills.split(',').map(s => s.trim()).filter(s => s.length > 0);
    const kwArr = keywords.split(',').map(s => s.trim()).filter(s => s.length > 0);

    try {
      const response = await API.post('/match/job-description', {
        title,
        requiredSkills: reqSkillsArr,
        preferredSkills: prefSkillsArr,
        experienceRequired: parseFloat(experienceRequired),
        education,
        location,
        keywords: kwArr,
        responsibilities,
        rawText
      });

      if (response.data.success) {
        setTitle('');
        setRequiredSkills('');
        setPreferredSkills('');
        setExperienceRequired(0);
        setKeywords('');
        setResponsibilities('');
        setRawText('');
        setShowForm(false);
        fetchJds();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create Job Description');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteJd = (id, e) => {
    e.stopPropagation();
    setDeletingJdId(id);
  };

  const confirmDeleteJd = async (id, e) => {
    e.stopPropagation();
    try {
      const response = await API.delete(`/match/job-descriptions/${id}`);
      if (response.data.success) {
        fetchJds();
      }
    } catch (err) {
      setDashboardError("Failed to delete job description");
    } finally {
      setDeletingJdId(null);
    }
  };

  const handleDeleteResume = (id, e) => {
    e.stopPropagation();
    setDeletingResumeId(id);
  };

  const confirmDeleteResume = async (id, e) => {
    e.stopPropagation();
    try {
      const response = await API.delete(`/resumes/${id}`);
      if (response.data.success) {
        fetchResumes();
      }
    } catch (err) {
      setDashboardError("Failed to delete candidate resume");
    } finally {
      setDeletingResumeId(null);
    }
  };

  const handleStartVetting = async (id) => {
    try {
      setLoading(true);
      await API.post('/match/process', { jobDescriptionId: id });
      navigate(`/ranking/${id}`);
    } catch (err) {
      setLoading(false);
      setDashboardError(err.response?.data?.message || "Failed to calculate matches. Have you uploaded resumes first?");
    }
  };

  return (
    <div className="container mx-auto px-6 py-24">
      {dashboardError && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 rounded-2xl mb-6 text-sm flex items-center justify-between shadow-sm">
          <span>{dashboardError}</span>
          <button onClick={() => setDashboardError('')} className="text-xs text-rose-500 hover:text-rose-800 font-bold cursor-pointer">Dismiss</button>
        </div>
      )}
      {/* Dashboard Top Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div className="text-left">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Recruiting Hub</h1>
          <p className="text-slate-500 text-sm mt-1">Manage positions, uploaded resume databases, and run similarity scoring models</p>
        </div>
        <div className="flex items-center gap-4">
          <Link 
            to="/upload" 
            className="px-5 py-3 rounded-xl font-bold bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-all text-slate-700 flex items-center gap-2 text-sm shadow-sm"
          >
            <FileText className="w-4 h-4 text-indigo-600" />
            <span>Upload Resumes</span>
          </Link>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-5 py-3 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-all flex items-center gap-2 text-sm cursor-pointer shadow-sm shadow-indigo-600/10"
          >
            <Plus className="w-5 h-5 stroke-[3px]" />
            <span>Create Position</span>
          </button>
        </div>
      </div>

      {/* Grid of Content */}
      <div className="grid lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Columns - JDs List */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Active Job Roles Panel */}
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2 text-left">
              <Briefcase className="w-5 h-5 text-indigo-600" />
              <span>Active Job Openings</span>
            </h2>

            {loading ? (
              <div className="saas-card p-16 rounded-3xl text-center flex flex-col items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-4" />
                <p className="text-slate-400 text-sm">Vetting candidate database matches...</p>
              </div>
            ) : jds.length === 0 ? (
              <div className="saas-card p-16 rounded-3xl text-center">
                <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-slate-800 mb-2">No Active Openings Created</h3>
                <p className="text-slate-500 text-sm max-w-md mx-auto mb-6">
                  Add a job requirement details sheet. Paste requirements to start semantic rankings.
                </p>
                <button
                  onClick={() => setShowForm(true)}
                  className="px-6 py-2.5 rounded-xl font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-all text-sm shadow-sm"
                >
                  Create Position
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {jds.map((jd) => (
                  <motion.div
                    key={jd._id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => handleStartVetting(jd._id)}
                    className="saas-card saas-card-indigo-hover p-6 rounded-2xl text-left cursor-pointer group flex flex-col justify-between min-h-[220px]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <h3 className="font-bold text-base text-slate-800 group-hover:text-indigo-600 transition-colors line-clamp-2">
                          {jd.title}
                        </h3>
                        {deletingJdId === jd._id ? (
                          <div className="flex items-center gap-1.5 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={(e) => confirmDeleteJd(jd._id, e)}
                              className="px-2 py-1 bg-rose-600 text-white rounded text-[10px] font-bold hover:bg-rose-700 transition-colors cursor-pointer"
                            >
                              Yes
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); setDeletingJdId(null); }}
                              className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[10px] font-bold hover:bg-slate-200 transition-colors cursor-pointer"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={(e) => handleDeleteJd(jd._id, e)}
                            className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-50 transition-all flex-shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="space-y-2 mb-6">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>{jd.location}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{jd.experienceRequired} Years Required</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Created: {new Date(jd.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                      <span className="text-xs font-semibold text-indigo-600 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 fill-indigo-100 text-indigo-600" />
                        <span>Start AI Vetting</span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 group-hover:text-indigo-600 transition-all" />
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Manage Resumes Panel (Added Resume Deletion Option) */}
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2 text-left">
              <Users className="w-5 h-5 text-indigo-600" />
              <span>Manage Candidates Resumes</span>
            </h2>

            {resumesLoading ? (
              <div className="saas-card p-12 rounded-3xl text-center flex flex-col items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-600 mb-2" />
                <p className="text-slate-400 text-xs">Loading candidates records...</p>
              </div>
            ) : resumes.length === 0 ? (
              <div className="saas-card p-12 rounded-3xl text-center">
                <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <h3 className="text-sm font-bold text-slate-700 mb-1">No Resumes Uploaded Yet</h3>
                <p className="text-slate-500 text-xs mb-4">Upload candidates resumes first to enable parsing.</p>
                <Link
                  to="/upload"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  Upload Resumes
                </Link>
              </div>
            ) : (
              <div className="saas-card rounded-2xl overflow-hidden border border-slate-200">
                <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
                  {resumes.map((res) => (
                    <div 
                      key={res._id}
                      className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors text-left"
                    >
                      <div className="truncate flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-800 text-sm">{res.candidateInfo?.name || "Candidate"}</span>
                          <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-500 font-medium uppercase">{res.fileType}</span>
                        </div>
                        <p className="text-xs text-slate-400 truncate mt-0.5">{res.originalName}</p>
                        
                        {/* Skills preview */}
                        {res.candidateInfo?.skills && res.candidateInfo.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {res.candidateInfo.skills.slice(0, 4).map((s, i) => (
                              <span key={i} className="text-[9px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded font-semibold">
                                {s}
                              </span>
                            ))}
                            {res.candidateInfo.skills.length > 4 && (
                              <span className="text-[9px] text-slate-400 self-center pl-1">
                                +{res.candidateInfo.skills.length - 4} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      {deletingResumeId === res._id ? (
                        <div className="flex items-center gap-1.5 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={(e) => confirmDeleteResume(res._id, e)}
                            className="px-2.5 py-1 bg-rose-600 text-white rounded-lg text-[10px] font-bold hover:bg-rose-700 transition-colors cursor-pointer"
                          >
                            Yes
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); setDeletingResumeId(null); }}
                            className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-bold hover:bg-slate-200 transition-colors cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={(e) => handleDeleteResume(res._id, e)}
                          className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all flex-shrink-0 cursor-pointer"
                          title="Delete Resume Profile"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Right Column - Form or Details */}
        <div className="lg:col-span-1">
          {showForm ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="saas-card p-6 rounded-3xl text-left border-indigo-200 shadow-lg shadow-indigo-600/5"
            >
              <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-indigo-600" />
                <span>Create Job Role</span>
              </h2>

              {error && (
                <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-600 text-xs rounded-xl mb-6 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleCreateJd} className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-500 mb-1.5 uppercase font-semibold">Job Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Senior Full Stack Engineer"
                    className="w-full px-4 py-2.5 rounded-xl saas-input text-xs"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-500 mb-1.5 uppercase font-semibold">Experience (Yrs)</label>
                    <input
                      type="number"
                      value={experienceRequired}
                      onChange={(e) => setExperienceRequired(e.target.value)}
                      min="0"
                      className="w-full px-4 py-2.5 rounded-xl saas-input text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1.5 uppercase font-semibold">Location</label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Remote, NY"
                      className="w-full px-4 py-2.5 rounded-xl saas-input text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-500 mb-1.5 uppercase font-semibold">Education Required</label>
                  <input
                    type="text"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    placeholder="e.g. Bachelor's in Computer Science"
                    className="w-full px-4 py-2.5 rounded-xl saas-input text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-500 mb-1.5 uppercase font-semibold">Required Skills (Comma separated)</label>
                  <input
                    type="text"
                    value={requiredSkills}
                    onChange={(e) => setRequiredSkills(e.target.value)}
                    placeholder="e.g. React, Node.js, AWS, MongoDB"
                    className="w-full px-4 py-2.5 rounded-xl saas-input text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-500 mb-1.5 uppercase font-semibold">Keywords (Comma separated)</label>
                  <input
                    type="text"
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    placeholder="e.g. Docker, TypeScript, Agile, CI/CD"
                    className="w-full px-4 py-2.5 rounded-xl saas-input text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-500 mb-1.5 uppercase font-semibold">Paste Full Job Description Text</label>
                  <textarea
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    placeholder="Paste the full job posting text here for semantic understanding..."
                    rows={6}
                    className="w-full px-4 py-2.5 rounded-xl saas-input text-xs resize-none"
                    required
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="w-1/2 py-3 rounded-xl font-bold bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors text-slate-700 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formLoading}
                    className="w-1/2 py-3 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-opacity flex items-center justify-center gap-1 text-xs cursor-pointer shadow-sm"
                  >
                    {formLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                    ) : (
                      <span>Save & Match</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          ) : (
            <div className="saas-card p-6 rounded-3xl text-left space-y-6">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-4">
                <Info className="w-5 h-5 text-indigo-600" />
                <span>Vetting Process</span>
              </h2>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckSquare className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">Step 1: Upload Resumes</h4>
                    <p className="text-[11px] text-slate-500 mt-1">Upload multiple candidate records in Word or PDF format inside the uploader workspace.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckSquare className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">Step 2: Add Active Position</h4>
                    <p className="text-[11px] text-slate-500 mt-1">Click "Create Position" to detail skills qualifications and paste full job postings.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckSquare className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">Step 3: Vetting Evaluation</h4>
                    <p className="text-[11px] text-slate-500 mt-1">Select the job opening card to trigger similarity calculations and generate recommendations.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
