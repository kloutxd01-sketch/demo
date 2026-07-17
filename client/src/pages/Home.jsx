import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FileText, Shield, Award, BarChart3, Users, Sparkles, 
  ChevronDown, ArrowRight, Zap, Target, Search
} from 'lucide-react';
import { useState } from 'react';

export default function Home() {
  const [activeFaq, setActiveFaq] = useState(null);

  const features = [
    {
      icon: <Sparkles className="w-6 h-6 text-indigo-600" />,
      title: "Contextual Vetting Engine",
      description: "Evaluate candidate suitability based on semantic NLP matching models rather than simple keyword overlays."
    },
    {
      icon: <FileText className="w-6 h-6 text-indigo-600" />,
      title: "Structure Entity Indexer",
      description: "Extract name, location, contact details, experiences, and languages instantly using spaCy pipeline models."
    },
    {
      icon: <Target className="w-6 h-6 text-indigo-600" />,
      title: "Weighted Similarity Score",
      description: "Align weights on multiple layers: Skills (40%), Experience (25%), Education (15%), etc."
    },
    {
      icon: <BarChart3 className="w-6 h-6 text-indigo-600" />,
      title: "Analytics Intelligence",
      description: "Understand aggregate statistics of skills, degrees, and candidate demographics inside active databases."
    },
    {
      icon: <Users className="w-6 h-6 text-indigo-600" />,
      title: "Side-by-Side Comparison",
      description: "Evaluate matching records in an aligned interface to remove subjective biases in screening."
    },
    {
      icon: <Shield className="w-6 h-6 text-indigo-600" />,
      title: "Enterprise Auditing & Roles",
      description: "Admin logs tracking, user access management, database vitals monitoring, and storage logs."
    }
  ];

  const faqs = [
    {
      q: "What file formats does the platform support?",
      a: "The application fully supports PDF and DOCX files. Files can be uploaded singly or in batches of up to 50 at a time."
    },
    {
      q: "How does the AI scoring model work?",
      a: "Our algorithm uses Sentence-Transformers (all-MiniLM-L6-v2) to generate sentence embeddings. We calculate cosine similarity across five dimensions with customized weights: Skills (40%), Experience (25%), Education (15%), Keywords (10%), and Projects (10%)."
    },
    {
      q: "Can I manage multiple job roles at once?",
      a: "Yes! Recruiters can create multiple Job Descriptions in the system and match the uploaded resume database against any select job requirement."
    },
    {
      q: "Is there user management for HR teams?",
      a: "Definitely. Admin users have a dedicated panel to manage recruiter accounts, inspect activity logs, and review system storage metrics."
    }
  ];

  return (
    <div className="relative min-h-screen pt-20">
      {/* Hero Section */}
      <section className="container mx-auto px-6 py-12 md:py-24 text-center relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold mb-6">
            <Zap className="w-3.5 h-3.5 fill-indigo-600 text-indigo-600" />
            <span>Next-Gen Vetting Powered by NLP & Embeddings</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-8 leading-tight text-slate-900">
            Streamline Vetting with <br />
            <span className="text-brand-gradient">AI Candidate Matching</span>
          </h1>
          <p className="text-base md:text-lg text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Upload resumes, input job requirements, and instantly screen applications using advanced Sentence Transformers and automated spaCy parsers.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link 
              to="/register" 
              className="px-8 py-4 rounded-xl font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 group shadow-sm shadow-indigo-600/15"
            >
              <span>Initialize Free Workspace</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link 
              to="/login" 
              className="px-8 py-4 rounded-xl font-bold bg-white border border-slate-200 hover:bg-slate-50 transition-all text-slate-700 flex items-center justify-center"
            >
              Recruiter Sign In
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Feature Cards Grid */}
      <section className="container mx-auto px-6 py-16" id="features">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Granular Screening Capabilities</h2>
          <p className="text-slate-500">Standardizing candidate evaluation with modern NLP architectures</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="saas-card saas-card-hover p-8 rounded-2xl text-left"
            >
              <div className="p-3 bg-indigo-50/50 w-fit rounded-xl mb-6 border border-indigo-100">
                {f.icon}
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-3">{f.title}</h3>
              <p className="text-slate-500 text-xs leading-relaxed">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Recruiter Workflow */}
      <section className="container mx-auto px-6 py-16 border-y border-slate-200 bg-white/40">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Structured Workflow</h2>
          <p className="text-slate-500">Automating high volume candidate review in four simple steps</p>
        </div>
        <div className="grid md:grid-cols-4 gap-8 relative">
          {[
            { step: "01", title: "Upload Resumes", desc: "Drag & drop PDF/DOCX files. Single or multiple batch uploads supported." },
            { step: "02", title: "Configure Job Opening", desc: "Create a Job Description with skills, years of experience, and keywords." },
            { step: "03", title: "NLP parsing", desc: "spaCy extracts details, sentence-transformers calculate cosine similarity scores." },
            { step: "04", title: "Rank & Compare", desc: "Review matched percentages, compare profiles, and export top talent." }
          ].map((w, idx) => (
            <div key={idx} className="saas-card p-6 rounded-2xl relative text-left bg-white">
              <span className="text-5xl font-black text-slate-100 absolute right-4 top-4">{w.step}</span>
              <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold mb-4 border border-indigo-100 text-xs">
                {idx + 1}
              </div>
              <h3 className="text-sm font-bold text-slate-800 mb-2">{w.title}</h3>
              <p className="text-slate-500 text-[11px] leading-relaxed">{w.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="container mx-auto px-6 py-16">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Recruitment Reviews</h2>
          <p className="text-slate-500">What acquisition leads are saying about the Search Engine</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { quote: "This tool cut down our initial resume screening process by 80%. The semantic matching is incredibly accurate.", author: "Sarah Jenkins", role: "Talent Acquisition, TechCorp" },
            { quote: "The side-by-side candidate comparison and the automatically generated interview questions are absolute game changers.", author: "Mark R.", role: "Director of HR, Global Fin" },
            { quote: "Highly recommend for high-volume hiring. Running this locally is fast, private, and extremely efficient.", author: "Aisha Patel", role: "Founder, Recruitment Pro" }
          ].map((t, idx) => (
            <div key={idx} className="saas-card p-8 rounded-2xl italic relative text-left bg-white">
              <p className="text-slate-600 text-xs mb-6 leading-relaxed">"{t.quote}"</p>
              <div>
                <h4 className="text-xs font-bold not-italic text-slate-800">{t.author}</h4>
                <p className="text-[10px] not-italic text-indigo-600">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="container mx-auto px-6 py-16 border-t border-slate-200" id="pricing">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Pricing Models</h2>
          <p className="text-slate-500">Simple plans to match your organization size</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {[
            { plan: "Workspace Lite", price: "$0", desc: "Perfect for single recruiters testing the waters.", features: ["Up to 100 resumes total", "Base keyword matching", "Single resume upload", "CSV candidate export"] },
            { plan: "Recruiter Pro", price: "$49", desc: "Best for growing startups and active HR teams.", features: ["Unlimited resume uploads", "Advanced AI Semantic matching", "Batch upload (up to 50 at once)", "Candidate comparison (up to 3)", "Analytics dashboards", "PDF / Excel exports"], featured: true },
            { plan: "Enterprise", price: "Custom", desc: "For large recruiting agencies requiring custom SLA.", features: ["Unlimited everything", "Dedicated API endpoint", "Custom weights configuration", "Activity auditing logs", "24/7 Priority support"] }
          ].map((p, idx) => (
            <div key={idx} className={`saas-card p-8 rounded-2xl text-left flex flex-col justify-between bg-white ${p.featured ? 'border-indigo-500 shadow-md' : ''}`}>
              <div>
                {p.featured && <span className="px-3 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 font-semibold text-[10px] rounded-full uppercase tracking-wider mb-4 inline-block">Best Value</span>}
                <h3 className="text-lg font-bold text-slate-800 mb-1">{p.plan}</h3>
                <p className="text-slate-400 text-[11px] mb-6">{p.desc}</p>
                <div className="flex items-baseline mb-6">
                  <span className="text-3xl font-black text-slate-900">{p.price}</span>
                  {p.price !== 'Custom' && <span className="text-slate-400 text-xs ml-2">/ month</span>}
                </div>
                <ul className="space-y-3 mb-8">
                  {p.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs text-slate-600">
                      <Target className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link 
                to="/register" 
                className={`w-full py-2.5 rounded-xl font-bold text-center block text-xs ${p.featured ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm' : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'}`}
              >
                Choose Plan
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="container mx-auto px-6 py-16 max-w-4xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Vetting FAQs</h2>
          <p className="text-slate-500">Common questions about parsing models and security</p>
        </div>
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div key={idx} className="saas-card rounded-2xl overflow-hidden text-left bg-white">
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full px-6 py-4 flex items-center justify-between text-left font-bold text-slate-800 hover:bg-slate-50 transition-all text-sm"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`w-4 h-4 text-indigo-600 transition-transform duration-200 ${activeFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {activeFaq === idx && (
                <div className="px-6 pb-4 text-slate-500 text-xs leading-relaxed border-t border-slate-100 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-12 mt-16 text-center text-slate-400 text-xs bg-white">
        <div className="container mx-auto px-6">
          <p>© 2026 Search Engine. Built for recruiters and HR professionals.</p>
        </div>
      </footer>
    </div>
  );
}
