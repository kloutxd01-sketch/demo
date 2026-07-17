import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { 
  ArrowLeft, FileText, Phone, Mail, MapPin, Github, Linkedin, 
  ExternalLink, CheckCircle2, AlertTriangle, Sparkles, Award, 
  BookOpen, HelpCircle, Briefcase, GraduationCap, Code, Loader2 
} from 'lucide-react';

export default function ResumeViewer() {
  const { resumeId } = useParams();
  const [searchParams] = useSearchParams();
  const jdId = searchParams.get('jd');
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [resume, setResume] = useState(null);
  const [matchResult, setMatchResult] = useState(null);
  const [activeTab, setActiveTab] = useState('nlp');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resResponse = await API.get(`/resumes/${resumeId}`);
        if (resResponse.data.success) {
          setResume(resResponse.data.resume);
        }

        if (jdId) {
          const matchResponse = await API.get(`/match/results/${jdId}`);
          if (matchResponse.data.success) {
            const match = matchResponse.data.results.find(r => r.resumeId?._id === resumeId || r.resumeId === resumeId);
            if (match) {
              setMatchResult(match);
            }
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [resumeId, jdId]);

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-36 text-center flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-4" />
        <p className="text-slate-400 text-sm">Rendering candidate analysis profile...</p>
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="container mx-auto px-6 py-24 text-center">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-slate-800 mb-2">Resume Not Found</h3>
        <button onClick={() => navigate(-1)} className="text-indigo-600 underline text-sm">Go Back</button>
      </div>
    );
  }

  const info = resume.candidateInfo || {};
  const rec = matchResult?.aiRecommendation || {};

  return (
    <div className="container mx-auto px-6 py-24 text-left">
      {/* Back Header */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200">
        <button 
          onClick={() => navigate(jdId ? `/ranking/${jdId}` : '/dashboard')} 
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Vetting Rankings</span>
        </button>
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-indigo-600" />
          <h2 className="font-bold text-slate-800 text-lg">{info.name || 'Candidate Profile'}</h2>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-8 items-start">
        
        {/* Left Side: Extracted NLP Profile Details */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Candidate Card Header */}
          <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200">
            <h1 className="text-2xl font-extrabold text-slate-900 mb-1">{info.name}</h1>
            <p className="text-xs text-indigo-600 font-semibold flex items-center gap-1.5 mb-6">
              <Sparkles className="w-3.5 h-3.5 fill-indigo-50 text-indigo-600" />
              <span>Extracted by spaCy NLP parser</span>
            </p>

            <div className="grid sm:grid-cols-2 gap-y-3 gap-x-6 text-sm text-slate-600">
              {info.email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <a href={`mailto:${info.email}`} className="hover:text-indigo-600 hover:underline truncate">{info.email}</a>
                </div>
              )}
              {info.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span>{info.phone}</span>
                </div>
              )}
              {info.location && (
                <div className="flex items-center gap-2 col-span-2">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span>{info.location}</span>
                </div>
              )}
            </div>

            {/* Links row */}
            <div className="flex flex-wrap gap-4 mt-6 pt-6 border-t border-slate-100">
              {info.github && (
                <a href={info.github} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 transition-colors bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                  <Github className="w-3.5 h-3.5" />
                  <span>GitHub</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              )}
              {info.linkedin && (
                <a href={info.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 transition-colors bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                  <Linkedin className="w-3.5 h-3.5" />
                  <span>LinkedIn</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              )}
              {info.portfolio && (
                <a href={info.portfolio} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 transition-colors bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Portfolio</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              )}
            </div>
          </div>

          {/* Toggle Tab Row */}
          <div className="flex border-b border-slate-200">
            <button
              onClick={() => setActiveTab('nlp')}
              className={`pb-3 px-6 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'nlp' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              NLP Extracted Profile
            </button>
            <button
              onClick={() => setActiveTab('text')}
              className={`pb-3 px-6 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'text' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              Raw Document Text
            </button>
          </div>

          {/* Tab 1: NLP Profile Details */}
          {activeTab === 'nlp' ? (
            <div className="space-y-6">
              
              {/* Skills */}
              <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Code className="w-4 h-4 text-indigo-600" />
                  <span>Key Skills ({info.skills?.length || 0})</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {info.skills && info.skills.map((skill, idx) => (
                    <span 
                      key={idx} 
                      className={`px-3 py-1 rounded-xl text-xs font-semibold border ${
                        matchResult?.matchedSkills?.map(s => s.toLowerCase()).includes(skill.toLowerCase())
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Experience */}
              <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200">
                <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-indigo-600" />
                  <span>Work Experience</span>
                </h3>
                {info.experience && info.experience.length > 0 && info.experience[0].role !== 'Not Specified' ? (
                  <div className="space-y-6 relative border-l border-slate-100 pl-6 ml-3 text-left">
                    {info.experience.map((exp, idx) => (
                      <div key={idx} className="relative space-y-1.5">
                        <div className="absolute -left-[31px] top-1.5 w-2 h-2 rounded-full bg-indigo-500 ring-4 ring-indigo-100" />
                        
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <h4 className="font-bold text-slate-800 text-sm">{exp.role}</h4>
                          <span className="text-[10px] text-indigo-700 font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-100 w-fit">
                            {exp.duration}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-slate-500">{exp.company}</p>
                        <p className="text-xs text-slate-500 leading-relaxed pt-2">{exp.description}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">No work experience detailed.</p>
                )}
              </div>

              {/* Education */}
              <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200">
                <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-indigo-600" />
                  <span>Education Qualifications</span>
                </h3>
                {info.education && info.education.length > 0 && info.education[0].school !== 'Not Specified' ? (
                  <div className="space-y-6 text-left">
                    {info.education.map((edu, idx) => (
                      <div key={idx} className="flex gap-4">
                        <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 h-fit">
                          <GraduationCap className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-bold text-slate-800 text-sm">{edu.degree}</h4>
                          <p className="text-xs text-slate-500">{edu.school}</p>
                          {edu.year && <p className="text-[10px] text-slate-400 font-semibold">Graduated: {edu.year}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">No education qualifications detailed.</p>
                )}
              </div>

              {/* Projects */}
              {info.projects && info.projects.length > 0 && (
                <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    <span>Projects</span>
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {info.projects.map((proj, idx) => (
                      <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col justify-between">
                        <div>
                          <h4 className="font-bold text-slate-800 text-sm mb-2">{proj.title}</h4>
                          <p className="text-xs text-slate-500 leading-relaxed mb-4">{proj.description}</p>
                        </div>
                        {proj.technologies && proj.technologies.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {proj.technologies.map((t, i) => (
                              <span key={i} className="text-[9px] bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-600 font-medium">{t}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Certifications & Languages Grid */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200 text-left">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Award className="w-4 h-4 text-indigo-600" />
                    <span>Certifications</span>
                  </h3>
                  {info.certifications && info.certifications.length > 0 ? (
                    <ul className="space-y-2">
                      {info.certifications.map((c, i) => (
                        <li key={i} className="text-xs text-slate-600 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-400">No certifications specified.</p>
                  )}
                </div>

                <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200 text-left">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                    <span>Languages</span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {info.languages && info.languages.map((l, i) => (
                      <span key={i} className="px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 font-medium">
                        {l}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200 relative">
              <pre className="text-xs text-slate-600 whitespace-pre-wrap font-mono leading-relaxed max-h-[600px] overflow-y-auto text-left select-text bg-slate-50 p-4 rounded-xl border border-slate-200">
                {resume.parsedText}
              </pre>
            </div>
          )}

        </div>

        {/* Right Side: AI Vetting Evaluation */}
        <div className="lg:col-span-2 space-y-6">
          
          {matchResult ? (
            <>
              {/* Match ring Card */}
              <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200 text-center space-y-4">
                <h3 className="font-bold text-slate-800 text-sm">Overall Matching Grade</h3>
                
                <div className="flex justify-center py-4">
                  <div className="relative w-36 h-36 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="72" cy="72" r="64" className="stroke-slate-100 stroke-[8px] fill-transparent" />
                      <circle 
                        cx="72" 
                        cy="72" 
                        r="64" 
                        className={`stroke-[8px] fill-transparent transition-all duration-700 ${
                          matchResult.overallMatch >= 75 ? 'stroke-emerald-500' : (matchResult.overallMatch >= 55 ? 'stroke-amber-500' : 'stroke-rose-500')
                        }`}
                        strokeDasharray={402}
                        strokeDashoffset={402 - (402 * matchResult.overallMatch) / 100}
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <span className="text-3xl font-black text-slate-800">{matchResult.overallMatch}%</span>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">Match Grade</span>
                    </div>
                  </div>
                </div>

                <div className={`p-3.5 border rounded-2xl text-xs font-bold uppercase tracking-wider text-center ${
                  rec.suitability === 'Highly Suitable' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 
                  (rec.suitability === 'Suitable' ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-rose-50 border-rose-200 text-rose-700')
                }`}>
                  Suitability: <span>{rec.suitability}</span>
                </div>
              </div>

              {/* AI Vetting Summary */}
              <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200 text-left space-y-3">
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600 fill-indigo-50" />
                  <span>AI Vetting Summary</span>
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {rec.summary}
                </p>
              </div>

              {/* Traits */}
              <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200 text-left space-y-4">
                <h3 className="font-bold text-slate-800 text-sm">Key Evaluation Traits</h3>
                
                <div className="space-y-4">
                  {/* Strengths */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-emerald-600 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Strengths</span>
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-500 list-disc pl-5">
                      {matchResult.strengths?.map((str, i) => (
                        <li key={i}>{str}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Weaknesses */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <h4 className="text-xs font-bold text-rose-600 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                      <span>Weaknesses / Gaps</span>
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-500 list-disc pl-5">
                      {matchResult.weaknesses?.map((weak, i) => (
                        <li key={i}>{weak}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Interview Questions */}
              <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200 text-left space-y-4">
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-indigo-600" />
                  <span>Custom Interview Questions</span>
                </h3>
                <div className="space-y-3">
                  {rec.interviewQuestions?.map((q, idx) => (
                    <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-600 leading-relaxed">
                      <strong className="text-indigo-600 block mb-1">Question {idx + 1}</strong>
                      {q}
                    </div>
                  ))}
                </div>
              </div>

              {/* Hiring Recommendations */}
              <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200 text-left space-y-4">
                <h3 className="font-bold text-slate-800 text-sm">Hiring Recommendations</h3>
                
                <div className="space-y-3 text-xs">
                  <div>
                    <h5 className="font-bold text-slate-400 uppercase tracking-wider mb-1 text-[10px]">Action Recommended</h5>
                    <p className="text-slate-700 font-semibold">{rec.hiringRecommendation}</p>
                  </div>
                  <div className="border-t border-slate-100 pt-3">
                    <h5 className="font-bold text-slate-400 uppercase tracking-wider mb-1 text-[10px]">Training / Onboarding Advice</h5>
                    <p className="text-slate-500 leading-relaxed">{rec.trainingRecommendation}</p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="saas-card p-12 rounded-3xl bg-white border border-slate-200 text-center">
              <Sparkles className="w-8 h-8 text-slate-300 mx-auto mb-4" />
              <h3 className="text-sm font-bold text-slate-800 mb-2">No Matching Context</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Open this profile from a Job Vetting rankings dashboard to see scores and custom recommendations.
              </p>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
