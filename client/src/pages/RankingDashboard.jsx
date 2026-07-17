import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import API from '../services/api';
import { 
  ArrowLeft, Search, SlidersHorizontal, ArrowUpDown, Download, 
  ExternalLink, FileText, CheckCircle2, AlertTriangle, Sparkles, 
  MapPin, Award, Check, RefreshCw, Loader2, Users, DownloadCloud, Mail
} from 'lucide-react';

export default function RankingDashboard() {
  const { jobDescriptionId } = useParams();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [jd, setJd] = useState(null);
  const [results, setResults] = useState([]);
  
  // Search, Sort, Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [minScore, setMinScore] = useState(0);
  const [filterExp, setFilterExp] = useState('all');
  const [filterEdu, setFilterEdu] = useState('all');
  const [sortBy, setSortBy] = useState('overallMatch');
  const [sortOrder, setSortOrder] = useState('desc');
  
  // Selection for comparison
  const [selectedCandidates, setSelectedCandidates] = useState([]);
  const [emailing, setEmailing] = useState(false);
  const [emailThreshold, setEmailThreshold] = useState(75);
  const [emailStatus, setEmailStatus] = useState(null);
  const [emailStatusType, setEmailStatusType] = useState('success');
  
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const response = await API.get(`/match/results/${jobDescriptionId}`);
      if (response.data.success) {
        setJd(response.data.jobDescription);
        setResults(response.data.results);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [jobDescriptionId]);

  const handleEmailShortlisted = async () => {
    const candidatesToEmail = results.filter(r => r.overallMatch >= emailThreshold && !r.emailSent);
    if (candidatesToEmail.length === 0) {
      setEmailStatusType('error');
      setEmailStatus(`No new candidates matching >= ${emailThreshold}% to email.`);
      return;
    }

    setEmailing(true);
    setEmailStatus(null);
    try {
      const response = await API.post('/match/email-shortlisted', { 
        jobDescriptionId,
        minScore: emailThreshold
      });
      if (response.data.success) {
        setEmailStatusType('success');
        setEmailStatus(response.data.message);
        fetchData();
        // Clear status after 8 seconds
        setTimeout(() => setEmailStatus(null), 8000);
      }
    } catch (err) {
      setEmailStatusType('error');
      setEmailStatus(err.response?.data?.message || "Failed to send invitation emails.");
    } finally {
      setEmailing(false);
    }
  };


  const handleRefreshMatches = async () => {
    setRefreshing(true);
    try {
      await API.post('/match/process', { jobDescriptionId });
      await fetchData();
    } catch (err) {
      alert("Failed to refresh matching calculations");
    } finally {
      setRefreshing(false);
    }
  };

  const handleDownload = async (resumeId, filename, e) => {
    e.stopPropagation();
    try {
      const response = await API.get(`/resumes/${resumeId}/download`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      alert("Failed to download file");
    }
  };

  const handleSelectCandidate = (id, e) => {
    e.stopPropagation();
    setSelectedCandidates(prev => {
      if (prev.includes(id)) {
        return prev.filter(item => item !== id);
      }
      if (prev.length >= 3) {
        alert("You can select up to 3 candidates for side-by-side comparison.");
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleExportCSV = () => {
    if (filteredResults.length === 0) return;
    
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Candidate Name,Email,Phone,Location,Overall Match %,Skill Match %,Experience Match %,Education Match %,Hiring Suitability,Recommendation\n";
    
    filteredResults.forEach(r => {
      const info = r.resumeId.candidateInfo;
      const rec = r.aiRecommendation || {};
      
      const row = [
        `"${info.name || 'Candidate'}"`,
        `"${info.email || 'N/A'}"`,
        `"${info.phone || 'N/A'}"`,
        `"${info.location || 'N/A'}"`,
        `${r.overallMatch}%`,
        `${r.skillMatch}%`,
        `${r.experienceMatch}%`,
        `${r.educationMatch}%`,
        `"${rec.suitability || 'N/A'}"`,
        `"${rec.hiringRecommendation?.replace(/"/g, '""') || 'N/A'}"`
      ].join(",");
      
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${jd.title.replace(/\s+/g, '_')}_Shortlisted_Candidates.csv`);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
  };

  const filteredResults = results.filter(r => {
    const candidate = r.resumeId;
    if (!candidate) return false;
    
    const info = candidate.candidateInfo || {};
    const name = (info.name || '').toLowerCase();
    const skills = (info.skills || []).join(' ').toLowerCase();
    const location = (info.location || '').toLowerCase();
    const query = searchQuery.toLowerCase();
    
    const matchesQuery = name.includes(query) || skills.includes(query) || location.includes(query);
    const matchesScore = r.overallMatch >= minScore;
    
    let matchesExp = true;
    const expLength = info.experience ? info.experience.length * 1.5 : 0;
    if (filterExp === 'junior') matchesExp = expLength <= 2;
    else if (filterExp === 'mid') matchesExp = expLength > 2 && expLength <= 5;
    else if (filterExp === 'senior') matchesExp = expLength > 5;
    
    let matchesEdu = true;
    if (filterEdu !== 'all') {
      const degrees = (info.education || []).map(e => (e.degree || '').toLowerCase());
      const hasDegree = degrees.some(d => d.includes(filterEdu));
      matchesEdu = hasDegree;
    }

    return matchesQuery && matchesScore && matchesExp && matchesEdu;
  }).sort((a, b) => {
    let fieldA = a[sortBy];
    let fieldB = b[sortBy];

    if (sortBy === 'name') {
      fieldA = a.resumeId?.candidateInfo?.name || '';
      fieldB = b.resumeId?.candidateInfo?.name || '';
    } else if (sortBy === 'experience') {
      fieldA = a.resumeId?.candidateInfo?.experience?.length || 0;
      fieldB = b.resumeId?.candidateInfo?.experience?.length || 0;
    }

    if (fieldA < fieldB) return sortOrder === 'asc' ? -1 : 1;
    if (fieldA > fieldB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const getScoreColor = (score) => {
    if (score >= 75) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 55) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  const getRingColor = (score) => {
    if (score >= 75) return 'stroke-emerald-500';
    if (score >= 55) return 'stroke-amber-500';
    return 'stroke-rose-500';
  };

  return (
    <div className="container mx-auto px-6 py-24">
      {/* Top Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div className="text-left">
          <Link 
            to="/dashboard" 
            className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <span>AI Vetting Rankings</span>
            {jd && (
              <span className="text-xs px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-indigo-700 font-semibold flex items-center gap-1.5 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 fill-indigo-100 text-indigo-600" />
                <span>Weighted Score Engine</span>
              </span>
            )}
          </h1>
          {jd && <p className="text-slate-500 text-sm mt-1">Role: <strong className="text-slate-800">{jd.title}</strong></p>}
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={handleRefreshMatches}
            disabled={refreshing || loading}
            className="p-3 bg-white border border-slate-200 hover:bg-slate-50 transition-all rounded-xl text-slate-700 flex items-center gap-2 text-sm disabled:opacity-50 cursor-pointer shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Recalculate Matches</span>
          </button>
          <button
            onClick={handleExportCSV}
            disabled={filteredResults.length === 0}
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all flex items-center gap-2 text-sm disabled:opacity-50 cursor-pointer shadow-sm shadow-indigo-600/10"
          >
            <DownloadCloud className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Main Grid Vetting Area */}
      {loading ? (
        <div className="saas-card p-24 rounded-3xl text-center flex flex-col items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-4" />
          <p className="text-slate-400 text-sm">Compiling semantic ranking matrix...</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-4 gap-8 items-start">
          
          {/* Left Panel Column (Smart Filters + Email Automation) */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Smart Filters Panel */}
            <div className="saas-card p-6 rounded-3xl text-left space-y-6 bg-white border border-slate-200">
            <h3 className="font-bold text-base text-slate-800 flex items-center gap-2 pb-4 border-b border-slate-100">
              <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
              <span>Smart Filters</span>
            </h3>

            {/* Minimum Match Slider */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Minimum Match: {minScore}%
              </label>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={minScore} 
                onChange={(e) => setMinScore(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            {/* Experience Filter */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Experience Level
              </label>
              <select
                value={filterExp}
                onChange={(e) => setFilterExp(e.target.value)}
                className="w-full p-2.5 rounded-xl text-slate-800 saas-input text-xs"
              >
                <option value="all">All Experience Levels</option>
                <option value="junior">Junior (0-2 Yrs)</option>
                <option value="mid">Mid-Level (3-5 Yrs)</option>
                <option value="senior">Senior (5+ Yrs)</option>
              </select>
            </div>

            {/* Education Degree */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Education Degree
              </label>
              <select
                value={filterEdu}
                onChange={(e) => setFilterEdu(e.target.value)}
                className="w-full p-2.5 rounded-xl text-slate-800 saas-input text-xs"
              >
                <option value="all">All Degrees</option>
                <option value="bachelor">Bachelor's Degree</option>
                <option value="master">Master's Degree</option>
                <option value="phd">PhD</option>
              </select>
            </div>

            {/* Sorting controls */}
            <div className="border-t border-slate-100 pt-4">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Sort Candidates
              </label>
              <div className="flex gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-2/3 p-2.5 rounded-xl text-slate-800 saas-input text-xs"
                >
                  <option value="overallMatch">Overall Match %</option>
                  <option value="name">Candidate Name</option>
                  <option value="experience">Experience Count</option>
                  <option value="skillMatch">Skill Match %</option>
                </select>
                <button
                  onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                  className="w-1/3 p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors flex items-center justify-center text-slate-700"
                >
                  <ArrowUpDown className="w-4 h-4" />
                </button>
              </div>
            </div>
            </div>
            
            {/* Email Automation Feature Box */}
            <div className="saas-card p-6 rounded-3xl text-left space-y-4 bg-white border border-slate-200 shadow-sm">
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-100">
                <Mail className="w-4.5 h-4.5 text-indigo-600" />
                <span>Email Vetting Invites</span>
              </h3>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                Send professional interview invitation emails directly to candidates matching your target compatibility parameters.
              </p>
              
              {/* Match Threshold Control */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                  <span>Target Match Cutoff:</span>
                  <span className="text-indigo-600 font-bold">{emailThreshold}% or higher</span>
                </div>
                <input 
                  type="range" 
                  min="50" 
                  max="95" 
                  step="5"
                  value={emailThreshold} 
                  onChange={(e) => {
                    setEmailThreshold(parseInt(e.target.value));
                    setEmailStatus(null);
                  }}
                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>

              {/* Info Count */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-600">
                Candidates found: <strong className="text-slate-800 font-bold">{results.filter(r => r.overallMatch >= emailThreshold && !r.emailSent).length}</strong> pending invites
              </div>

              {/* Status Alert Banner */}
              {emailStatus && (
                <div className={`p-3 rounded-xl text-[11px] leading-relaxed border ${
                  emailStatusType === 'success' 
                    ? 'bg-emerald-50 border-emerald-100 text-emerald-800' 
                    : 'bg-rose-50 border-rose-100 text-rose-800'
                }`}>
                  {emailStatus}
                </div>
              )}

              {/* Email Send Action Button */}
              <button
                onClick={handleEmailShortlisted}
                disabled={emailing || results.filter(r => r.overallMatch >= emailThreshold && !r.emailSent).length === 0}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-sm"
              >
                {emailing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                    <span>Emailing Candidates...</span>
                  </>
                ) : (
                  <>
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email Candidates</span>
                  </>
                )}
              </button>
            </div>

          </div>

          {/* Candidates Vetting Table */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Search Input bar */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 pointer-events-none">
                <Search className="w-5 h-5" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search candidate profiles by name, skills (e.g. React), or location..."
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl text-slate-800 saas-input text-sm shadow-sm"
              />
            </div>

            {/* Candidates grid */}
            {filteredResults.length === 0 ? (
              <div className="saas-card p-16 rounded-3xl text-center">
                <SlidersHorizontal className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-slate-800 mb-2">No Candidates Match Filters</h3>
                <p className="text-slate-500 text-sm">Try relaxing your scores thresholds or search parameters.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredResults.map((result) => {
                  const candidate = result.resumeId;
                  if (!candidate) return null; // Skip orphaned records
                  const info = candidate.candidateInfo || {};
                  const isChecked = selectedCandidates.includes(candidate._id);

                  return (
                    <motion.div
                      key={result._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={(e) => handleSelectCandidate(candidate._id, e)}
                      className={`saas-card p-6 rounded-3xl text-left hover:border-indigo-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 cursor-pointer relative overflow-hidden group ${
                        isChecked ? 'border-indigo-400 bg-indigo-50/20' : ''
                      }`}
                    >
                      {/* Left Block - Avatar / Profile / Skills */}
                      <div className="flex-1 flex items-start gap-4">
                        {/* Comparison Checkbox */}
                        <div className="pt-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={(e) => handleSelectCandidate(candidate._id, e)}
                            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                              isChecked 
                                ? 'bg-indigo-600 border-indigo-600 text-white' 
                                : 'border-slate-300 bg-white hover:border-slate-400'
                            }`}
                          >
                            {isChecked && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
                          </button>
                        </div>

                        <div className="space-y-1.5 truncate">
                          <div className="flex items-center gap-3">
                            <h3 className="font-bold text-base text-slate-800 group-hover:text-indigo-600 transition-colors">
                              {info.name}
                            </h3>
                            {result.emailSent && (
                              <span className="text-[9px] text-emerald-600 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-semibold flex items-center gap-0.5" title="Invitation email sent">
                                <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                                <span>Emailed</span>
                              </span>
                            )}
                            <span className="text-[11px] text-slate-400 truncate">({candidate.originalName})</span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                              <span>{info.location || 'Remote'}</span>
                            </span>
                            <span className="flex items-center gap-1">
                              <Award className="w-3.5 h-3.5 text-indigo-500" />
                              <span>{info.experience ? info.experience.length * 1.5 : 0} Years Exp</span>
                            </span>
                            <span className="truncate">
                              {info.email || 'No email specified'}
                            </span>
                          </div>

                          {/* Skills badges */}
                          <div className="flex flex-wrap gap-1.5 pt-2">
                            {info.skills && info.skills.slice(0, 5).map((skill, i) => (
                              <span key={i} className="px-2.5 py-0.5 bg-slate-50 border border-slate-200 rounded-md text-[10px] text-slate-600 font-medium">
                                {skill}
                              </span>
                            ))}
                            {info.skills && info.skills.length > 5 && (
                              <span className="text-[10px] text-slate-400 font-semibold px-1">
                                +{info.skills.length - 5} more
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right Block - Scores Vitals */}
                      <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 border-slate-100 pt-4 md:pt-0">
                        {/* Nested Mini-Scores */}
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[10px] text-slate-500 font-medium">
                          <div className="flex justify-between gap-2">
                            <span>Skills:</span>
                            <span className="text-slate-800 font-bold">{result.skillMatch}%</span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span>Keywords:</span>
                            <span className="text-slate-800 font-bold">{result.keywordMatch}%</span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span>Exp:</span>
                            <span className="text-slate-800 font-bold">{result.experienceMatch}%</span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span>Edu:</span>
                            <span className="text-slate-800 font-bold">{result.educationMatch}%</span>
                          </div>
                        </div>

                        {/* Radial Progress Match Score */}
                        <div className="relative w-16 h-16 flex items-center justify-center flex-shrink-0">
                          <svg className="w-full h-full transform -rotate-90">
                            <circle cx="32" cy="32" r="28" className="stroke-slate-100 stroke-[4px] fill-transparent" />
                            <circle 
                              cx="32" 
                              cy="32" 
                              r="28" 
                              className={`stroke-[4px] fill-transparent transition-all duration-500 ${getRingColor(result.overallMatch)}`}
                              strokeDasharray={175}
                              strokeDashoffset={175 - (175 * result.overallMatch) / 100}
                            />
                          </svg>
                          <span className="absolute text-xs font-black text-slate-800">{result.overallMatch}%</span>
                        </div>

                        {/* View Analysis button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/resume-view/${candidate._id}?jd=${jobDescriptionId}`);
                          }}
                          className="px-3.5 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition-colors border border-indigo-100 rounded-xl text-xs font-bold flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
                          title="View Candidate Analysis"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>View Analysis</span>
                        </button>

                        {/* Download Action button */}
                        <button
                          onClick={(e) => handleDownload(candidate._id, candidate.originalName, e)}
                          className="p-3 bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-200 rounded-xl text-slate-400 hover:text-slate-700 flex-shrink-0 cursor-pointer"
                          title="Download Original Document"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>

                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      )}

      {/* Floating Candidate Comparison Action Bar */}
      <AnimatePresence>
        {selectedCandidates.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-white border border-slate-200 px-8 py-4 rounded-2xl flex items-center gap-6 shadow-xl z-50 max-w-lg w-full justify-between"
          >
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-indigo-600" />
              <div className="text-left">
                <h4 className="text-sm font-bold text-slate-800">Compare Candidates</h4>
                <p className="text-xs text-slate-500">Selected {selectedCandidates.length} of 3 profiles</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setSelectedCandidates([])}
                className="text-xs text-slate-400 hover:text-slate-700 transition-colors"
              >
                Clear
              </button>
              <button
                onClick={() => navigate(`/compare?ids=${selectedCandidates.join(',')}&jd=${jobDescriptionId}`)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm shadow-indigo-600/10"
              >
                <span>Compare Now</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
