import { useState, useEffect } from 'react';
import API from '../services/api';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { 
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, 
  Title, Tooltip, Legend, ArcElement, PointElement, LineElement 
} from 'chart.js';
import { 
  BarChart3, FileText, Briefcase, Award, TrendingUp, 
  Sparkles, Loader2, ArrowLeft 
} from 'lucide-react';
import { Link } from 'react-router-dom';

// Register ChartJS modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

export default function AnalyticsDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await API.get('/analytics');
        if (response.data.success) {
          setStats(response.data.data);
        }
      } catch (err) {
        console.error("Failed to load analytics", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-36 text-center flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-4" />
        <p className="text-slate-400 text-sm">Compiling recruiting telemetry...</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="container mx-auto px-6 py-24 text-center">
        <p className="text-slate-500 mb-4">No analytics data available. Upload resumes first to generate insights.</p>
        <Link to="/upload" className="px-6 py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm shadow-sm">
          Upload Resumes
        </Link>
      </div>
    );
  }

  // Chart 1: Top Skills (Bar Chart)
  const skillsChartData = {
    labels: stats.topSkills.map(s => s.name),
    datasets: [
      {
        label: 'Candidate Occurrences',
        data: stats.topSkills.map(s => s.value),
        backgroundColor: 'rgba(99, 102, 241, 0.6)',
        borderColor: '#6366f1',
        borderWidth: 1.5,
        borderRadius: 6,
      }
    ]
  };

  // Chart 2: Education distribution (Doughnut Chart)
  const eduChartData = {
    labels: stats.educationDistribution.map(e => e.name),
    datasets: [
      {
        data: stats.educationDistribution.map(e => e.value),
        backgroundColor: [
          'rgba(99, 102, 241, 0.6)',
          'rgba(59, 130, 246, 0.6)',
          'rgba(244, 63, 94, 0.6)',
          'rgba(241, 245, 249, 1)',
        ],
        borderColor: [
          '#6366f1',
          '#3b82f6',
          '#f43f5e',
          '#cbd5e1',
        ],
        borderWidth: 1.5,
      }
    ]
  };

  // Chart 3: Experience distribution (Line/Bar Chart)
  const expChartData = {
    labels: stats.experienceDistribution.map(e => e.name),
    datasets: [
      {
        label: 'Candidates count',
        data: stats.experienceDistribution.map(e => e.value),
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        borderColor: '#6366f1',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#4f46e5',
      }
    ]
  };

  // Chart options config for light theme
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#ffffff',
        titleColor: '#0f172a',
        bodyColor: '#4f46e5',
        borderColor: '#e2e8f0',
        borderWidth: 1,
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#64748b', font: { size: 10 } }
      },
      y: {
        grid: { color: '#f1f5f9' },
        ticks: { color: '#64748b', font: { size: 10 }, stepSize: 1 }
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#64748b',
          font: { size: 10 },
          padding: 15,
        }
      },
      tooltip: {
        backgroundColor: '#ffffff',
        titleColor: '#0f172a',
        bodyColor: '#4f46e5',
        borderColor: '#e2e8f0',
        borderWidth: 1,
      }
    }
  };

  return (
    <div className="container mx-auto px-6 py-24">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-12">
        <div className="text-left">
          <Link 
            to="/dashboard" 
            className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-indigo-600" />
            <span>Analytics Dashboard</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">Aggregated statistics and intelligence on candidates' profiles database</p>
        </div>
      </div>

      {/* Numerical Metrics row */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {/* Metric 1 */}
        <div className="saas-card p-6 rounded-2xl flex items-center gap-4 text-left relative overflow-hidden bg-white border border-slate-200">
          <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-100">
            <FileText className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h4 className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Resumes</h4>
            <span className="text-2xl font-black text-slate-800">{stats.totalResumes}</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="saas-card p-6 rounded-2xl flex items-center gap-4 text-left relative overflow-hidden bg-white border border-slate-200">
          <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-100">
            <Briefcase className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h4 className="text-xs text-slate-400 font-bold uppercase tracking-wider">Active Openings</h4>
            <span className="text-2xl font-black text-slate-800">{stats.totalJDs}</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="saas-card p-6 rounded-2xl flex items-center gap-4 text-left relative overflow-hidden bg-white border border-slate-200">
          <div className="p-3 bg-rose-50 rounded-xl border border-rose-100">
            <TrendingUp className="w-5 h-5 text-rose-600" />
          </div>
          <div>
            <h4 className="text-xs text-slate-400 font-bold uppercase tracking-wider">Average Match</h4>
            <span className="text-2xl font-black text-slate-800">{stats.avgMatchScore}%</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="saas-card p-6 rounded-2xl flex items-center gap-4 text-left relative overflow-hidden bg-white border border-slate-200">
          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
            <Sparkles className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h4 className="text-xs text-slate-400 font-bold uppercase tracking-wider">Highly Suitable</h4>
            <span className="text-2xl font-black text-slate-800">{stats.funnel.highlySuitable}</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-8">
        
        {/* Chart 1: Top Skills */}
        <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200 text-left">
          <h3 className="font-bold text-slate-800 text-base mb-6">Top Extracted Skills</h3>
          <div className="h-80 relative">
            <Bar data={skillsChartData} options={chartOptions} />
          </div>
        </div>

        {/* Chart 2: Education distribution */}
        <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200 text-left">
          <h3 className="font-bold text-slate-800 text-base mb-6">Education Breakdown</h3>
          <div className="h-80 relative">
            <Doughnut data={eduChartData} options={doughnutOptions} />
          </div>
        </div>

        {/* Chart 3: Experience Curve */}
        <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200 text-left">
          <h3 className="font-bold text-slate-800 text-base mb-6">Experience Curve (Years)</h3>
          <div className="h-80 relative">
            <Line data={expChartData} options={chartOptions} />
          </div>
        </div>

        {/* Funnel Distribution Stats */}
        <div className="saas-card p-6 rounded-3xl bg-white border border-slate-200 text-left flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 text-base mb-6">Hiring Suitability Funnel</h3>
            <p className="text-xs text-slate-500 mb-6">Distribution of candidates based on weighted suitability calculations.</p>
          </div>

          <div className="space-y-4">
            {/* Highly Suitable */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1 text-emerald-600">
                <span>Highly Suitable (Score &gt;= 75%)</span>
                <span>{stats.funnel.highlySuitable} candidates</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full rounded-full" 
                  style={{ width: `${stats.totalResumes > 0 ? (stats.funnel.highlySuitable / stats.totalResumes) * 100 : 0}%` }}
                />
              </div>
            </div>

            {/* Suitable */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1 text-amber-600">
                <span>Suitable (Score 55% - 74%)</span>
                <span>{stats.funnel.suitable} candidates</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-amber-500 h-full rounded-full" 
                  style={{ width: `${stats.totalResumes > 0 ? (stats.funnel.suitable / stats.totalResumes) * 100 : 0}%` }}
                />
              </div>
            </div>

            {/* Low Suitability */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1 text-rose-600">
                <span>Low Suitability (Score &lt; 55%)</span>
                <span>{stats.funnel.lowSuitability} candidates</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-rose-500 h-full rounded-full" 
                  style={{ width: `${stats.totalResumes > 0 ? (stats.funnel.lowSuitability / stats.totalResumes) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
          <div className="pt-6 text-[10px] text-slate-400 border-t border-slate-100 mt-6 italic">
            Telemetry compiled dynamically across active parsed candidate resume indexing database.
          </div>
        </div>

      </div>

    </div>
  );
}
