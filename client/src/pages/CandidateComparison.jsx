import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import { 
  ArrowLeft, Users, FileText, CheckCircle2, AlertTriangle, 
  MapPin, Award, GraduationCap, Code, Sparkles, Loader2 
} from 'lucide-react';

export default function CandidateComparison() {
  const [searchParams] = useSearchParams();
  const ids = searchParams.get('ids')?.split(',') || [];
  const jdId = searchParams.get('jd');
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [candidates, setCandidates] = useState([]);
  const [matchResults, setMatchResults] = useState([]);
  const [jd, setJd] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (jdId) {
          const matchResponse = await API.get(`/match/results/${jdId}`);
          if (matchResponse.data.success) {
            setJd(matchResponse.data.jobDescription);
            
            const filteredMatches = matchResponse.data.results.filter(r => 
              ids.includes(r.resumeId?._id) || ids.includes(r.resumeId)
            );
            setMatchResults(filteredMatches);
            
            const resumesData = [];
            for (const id of ids) {
              const res = await API.get(`/resumes/${id}`);
              if (res.data.success) {
                resumesData.push(res.data.resume);
              }
            }
            setCandidates(resumesData);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (ids.length > 0) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [searchParams, jdId]);

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-36 text-center flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-4" />
        <p className="text-slate-400 text-sm">Compiling comparative intelligence matrix...</p>
      </div>
    );
  }

  if (candidates.length === 0) {
    return (
      <div className="container mx-auto px-6 py-24 text-center">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-slate-800 mb-2">No Candidates Selected</h3>
        <button onClick={() => navigate(-1)} className="text-indigo-600 underline text-sm">Go Back</button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-24 text-left">
      {/* Back Header */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200">
        <button 
          onClick={() => navigate(jdId ? `/ranking/${jdId}` : '/dashboard')} 
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Rankings</span>
        </button>
        <div className="flex items-center gap-2 text-slate-800">
          <Users className="w-5 h-5 text-indigo-600" />
          <h2 className="font-bold text-lg">Candidate Comparison</h2>
        </div>
      </div>

      {jd && (
        <div className="mb-8 p-4 bg-white border border-slate-200 rounded-2xl">
          <p className="text-xs text-slate-400">Comparing candidates matching specifications for role:</p>
          <h3 className="font-bold text-slate-800 text-base mt-1">{jd.title}</h3>
        </div>
      )}

      {/* Comparison Grid */}
      <div className="grid md:grid-cols-3 gap-6 items-start">
        {candidates.map((cand) => {
          const match = matchResults.find(r => r.resumeId?._id === cand._id || r.resumeId === cand._id) || {};
          const info = cand.candidateInfo || {};
          const rec = match.aiRecommendation || {};

          return (
            <motion.div
              key={cand._id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="saas-card p-6 rounded-3xl bg-white border border-slate-200 space-y-6 relative overflow-hidden flex flex-col justify-between"
            >
              {/* Card Header */}
              <div className="border-b border-slate-100 pb-4 text-center">
                <h3 className="font-bold text-lg text-slate-800 mb-2">{info.name}</h3>
                <span className="text-[10px] text-slate-400 font-semibold truncate block max-w-full">
                  File: {cand.originalName}
                </span>

                <div className="flex justify-center my-4">
                  <div className="relative w-20 h-20 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="40" cy="40" r="34" className="stroke-slate-100 stroke-[4px] fill-transparent" />
                      <circle 
                        cx="40" 
                        cy="40" 
                        r="34" 
                        className={`stroke-[4px] fill-transparent transition-all duration-500 ${
                          match.overallMatch >= 75 ? 'stroke-emerald-500' : (match.overallMatch >= 55 ? 'stroke-amber-500' : 'stroke-rose-500')
                        }`}
                        strokeDasharray={213}
                        strokeDashoffset={213 - (213 * (match.overallMatch || 0)) / 100}
                      />
                    </svg>
                    <span className="absolute text-sm font-black text-slate-800">{match.overallMatch || 0}%</span>
                  </div>
                </div>

                <div className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                  rec.suitability === 'Highly Suitable' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                  (rec.suitability === 'Suitable' ? 'bg-amber-50 text-amber-700 border border-amber-100' : 'bg-rose-50 text-rose-700 border border-rose-100')
                }`}>
                  {rec.suitability || 'Not Evaluated'}
                </div>
              </div>

              {/* Location and Contact */}
              <div className="space-y-2 text-xs border-b border-slate-100 pb-4 text-left text-slate-600">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span className="truncate">{info.location || 'Remote'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500 select-all truncate">
                  <span>Email:</span>
                  <span className="text-slate-700 truncate">{info.email || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500 truncate">
                  <span>Phone:</span>
                  <span className="text-slate-700">{info.phone || 'N/A'}</span>
                </div>
              </div>

              {/* Experience and Education */}
              <div className="space-y-4 border-b border-slate-100 pb-4 text-left">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Award className="w-3 h-3 text-indigo-500" />
                    <span>Experience Summary</span>
                  </h4>
                  <p className="text-xs text-slate-800 font-semibold">
                    {info.experience ? info.experience.length * 1.5 : 0} Years Relevant Experience
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">
                    Latest role: {info.experience?.[0]?.role || 'Not Specified'} at {info.experience?.[0]?.company || 'Not Specified'}
                  </p>
                </div>

                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <GraduationCap className="w-3 h-3 text-indigo-500" />
                    <span>Education</span>
                  </h4>
                  <p className="text-xs text-slate-800 font-semibold line-clamp-1">
                    {info.education?.[0]?.degree || 'Degree not specified'}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                    {info.education?.[0]?.school || 'N/A'}
                  </p>
                </div>
              </div>

              {/* Core Skills Match */}
              <div className="space-y-2 border-b border-slate-100 pb-4 text-left">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Code className="w-3 h-3 text-indigo-500" />
                  <span>Matching Skills</span>
                </h4>
                <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1">
                  {match.matchedSkills && match.matchedSkills.map((skill, i) => (
                    <span key={i} className="px-2 py-0.5 bg-emerald-50 border border-emerald-100 rounded-md text-[9px] text-emerald-700 font-medium">
                      {skill}
                    </span>
                  ))}
                  {(!match.matchedSkills || match.matchedSkills.length === 0) && (
                    <span className="text-[10px] text-slate-400 italic">No direct matching skills.</span>
                  )}
                </div>
              </div>

              {/* Strengths / Weaknesses */}
              <div className="space-y-4 text-left border-b border-slate-100 pb-4">
                <div>
                  <h4 className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Core Strength</span>
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{match.strengths?.[0] || 'Good all-round candidate.'}</p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-rose-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                    <span>Primary Gap</span>
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{match.weaknesses?.[0] || 'Lacks a few advanced tools.'}</p>
                </div>
              </div>

              {/* Recommendation */}
              <div className="space-y-2 text-left pt-2">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-600 fill-indigo-50" />
                  <span>Recruiter recommendation</span>
                </h4>
                <p className="text-xs text-slate-700 font-semibold leading-relaxed">
                  {rec.hiringRecommendation || 'N/A'}
                </p>
                <div className="pt-4">
                  <Link
                    to={`/resume-view/${cand._id}?jd=${jdId}`}
                    className="w-full py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-center block text-xs font-bold text-slate-700 transition-colors"
                  >
                    View Analysis Profile
                  </Link>
                </div>
              </div>

            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
