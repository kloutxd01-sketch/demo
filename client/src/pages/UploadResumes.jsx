import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import API from '../services/api';
import { 
  UploadCloud, FileText, CheckCircle2, AlertCircle, X, 
  ArrowLeft, File, Sparkles, Loader2, List
} from 'lucide-react';

export default function UploadResumes() {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResults, setUploadResults] = useState(null);
  const [error, setError] = useState('');
  
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const files = Array.from(e.dataTransfer.files);
      validateAndAddFiles(files);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const files = Array.from(e.target.files);
      validateAndAddFiles(files);
    }
  };

  const validateAndAddFiles = (files) => {
    const validFiles = files.filter(file => {
      const ext = file.name.split('.').pop().toLowerCase();
      return ext === 'pdf' || ext === 'docx';
    });

    if (validFiles.length !== files.length) {
      setError('Only PDF and DOCX files are allowed.');
    } else {
      setError('');
    }

    setSelectedFiles(prev => {
      const existingNames = new Set(prev.map(f => f.name));
      const newFiles = validFiles.filter(f => !existingNames.has(f.name));
      return [...prev, ...newFiles];
    });
  };

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    setSelectedFiles([]);
    setUploadResults(null);
    setUploadProgress(0);
    setError('');
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;
    
    setUploading(true);
    setError('');
    setUploadProgress(10);

    const formData = new FormData();
    selectedFiles.forEach(file => {
      formData.append('resumes', file);
    });

    try {
      const response = await API.post('/resumes/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(Math.min(95, percentCompleted));
        }
      });

      if (response.data.success) {
        setUploadProgress(100);
        setUploadResults(response.data);
        setSelectedFiles([]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload resumes');
      setUploadProgress(0);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="container mx-auto px-6 py-24 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-12">
        <Link 
          to="/dashboard" 
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
        <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <UploadCloud className="w-5 h-5 text-indigo-600" />
          <span>Upload Vetting Resumes</span>
        </h1>
      </div>

      {/* Main Drag-Drop Workspace */}
      {!uploadResults ? (
        <div className="space-y-8">
          <div 
            onDragEnter={handleDrag} 
            onDragOver={handleDrag} 
            onDragLeave={handleDrag} 
            onDrop={handleDrop}
            onClick={() => fileInputRef.current.click()}
            className={`saas-card p-16 rounded-3xl text-center border-dashed cursor-pointer bg-white transition-all duration-300 relative ${
              dragActive ? 'border-indigo-500 bg-indigo-50/20 scale-[0.99]' : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <input 
              ref={fileInputRef}
              type="file" 
              multiple 
              onChange={handleFileChange}
              accept=".pdf,.docx"
              className="hidden" 
            />
            
            <div className="flex flex-col items-center justify-center">
              <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 mb-6 transition-transform">
                <UploadCloud className="w-10 h-10 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Drag & Drop Resumes Here</h3>
              <p className="text-slate-500 text-sm max-w-sm mx-auto mb-4">
                Support PDF and DOCX formats. Select multiple files to upload up to 50 resumes at once.
              </p>
              <span className="text-xs px-3 py-1 bg-slate-50 border border-slate-200 rounded-full text-slate-600 font-semibold">
                Or browse files from local disk
              </span>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-4 bg-rose-50 border border-rose-100 text-rose-600 text-sm rounded-2xl">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Selected Files List */}
          {selectedFiles.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="saas-card p-6 rounded-3xl bg-white border border-slate-200"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                <h4 className="font-bold text-slate-800 flex items-center gap-2">
                  <List className="w-4 h-4 text-indigo-600" />
                  <span>Files Selected ({selectedFiles.length})</span>
                </h4>
                <button 
                  onClick={clearAll}
                  className="text-xs text-slate-400 hover:text-slate-800 transition-colors"
                >
                  Clear All
                </button>
              </div>

              <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
                <AnimatePresence>
                  {selectedFiles.map((file, idx) => (
                    <motion.div 
                      key={file.name + idx}
                      exit={{ opacity: 0, x: -15 }}
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 text-left text-sm"
                    >
                      <div className="flex items-center gap-3 truncate">
                        <File className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                        <span className="truncate text-slate-700 font-medium">{file.name}</span>
                        <span className="text-xs text-slate-400 flex-shrink-0">
                          ({(file.size / 1024).toFixed(1)} KB)
                        </span>
                      </div>
                      <button 
                        onClick={() => removeFile(idx)}
                        className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-800 transition-all"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Progress and Upload Actions */}
              <div className="mt-8 border-t border-slate-100 pt-6 space-y-4">
                {uploading && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-slate-500 font-semibold">
                      <span>{uploadProgress < 95 ? 'Uploading...' : 'AI Vetting & Entity Indexing (spaCy NLP)...'}</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200">
                      <div 
                        className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                <button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-sm"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin text-white" />
                      <span>Processing Resumes...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 fill-white text-indigo-600" />
                      <span>Start Upload & NLP Parsing</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </div>
      ) : (
        /* Upload Report Screen */
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="saas-card p-8 rounded-3xl text-left bg-white space-y-6"
        >
          <div className="text-center pb-6 border-b border-slate-100">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-slate-800">Batch Vetting Completed</h3>
            <p className="text-slate-500 text-sm mt-2">{uploadResults.message}</p>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-sm text-slate-700">Processing Summary</h4>
            <div className="max-h-80 overflow-y-auto space-y-2 pr-2">
              {uploadResults.results.map((res, idx) => (
                <div 
                  key={idx} 
                  className={`p-4 rounded-xl border flex items-center justify-between gap-4 text-xs ${
                    res.success 
                      ? 'bg-emerald-50 border-emerald-100 text-emerald-800' 
                      : 'bg-rose-50 border-rose-100 text-rose-800'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <FileText className="w-4 h-4 flex-shrink-0" />
                    <span className="font-medium truncate">{res.originalName}</span>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {res.success ? (
                      <>
                        <span className="font-semibold text-slate-600">Parsed: {res.candidateName}</span>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      </>
                    ) : (
                      <>
                        <span className="font-semibold text-rose-700">{res.error}</span>
                        <AlertCircle className="w-4 h-4 text-rose-600" />
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-4 pt-6">
            <button
              onClick={clearAll}
              className="w-1/2 py-3.5 rounded-xl font-bold bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-all text-slate-700 text-sm shadow-sm"
            >
              Upload More Files
            </button>
            <Link
              to="/dashboard"
              className="w-1/2 py-3.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-all text-center flex items-center justify-center gap-2 text-sm shadow-sm shadow-indigo-600/10"
            >
              <span>Go to Vetting</span>
              <FileText className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      )}
    </div>
  );
}
