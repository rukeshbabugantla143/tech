import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCourses, getUserCertificates, getCertificates } from '../services/courseService';
import { getUsers } from '../services/authService';
import { drawCertificate } from '../utils/certificateGenerator';
import { Award, Download, CheckCircle, Search, HelpCircle, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export const Certificates = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [certs, setCerts] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [activeCert, setActiveCert] = useState(null);
  
  // Verification check states
  const [verifySearchInput, setVerifySearchInput] = useState('');
  const [verifiedResult, setVerifiedResult] = useState(null);
  const [verifyError, setVerifyError] = useState('');

  const canvasRef = useRef(null);

  useEffect(() => {
    const loadCertificates = async () => {
      try {
        const courses = await getCourses();
        setAllCourses(courses);
        if (user) {
          const cList = await getUserCertificates(user.id);
          setCerts(cList);
          if (cList.length > 0) {
            setActiveCert(cList[0]);
          }
        }
      } catch (err) {
        console.error("Error loading certificates:", err);
      }
    };
    loadCertificates();
  }, [user]);

  // Redraw certificate canvas whenever active certificate changes
  useEffect(() => {
    const draw = async () => {
      if (activeCert && canvasRef.current && user) {
        try {
          const course = await db.getCourseById(activeCert.course_id);
          if (course) {
            drawCertificate(
              canvasRef.current,
              user.name,
              course.title,
              activeCert.certificate_id,
              activeCert.issued_at
            );
          }
        } catch (err) {
          console.error("Error drawing certificate:", err);
        }
      }
    };
    draw();
  }, [activeCert, user]);

  const handleDownload = () => {
    if (!canvasRef.current || !activeCert) return;
    const url = canvasRef.current.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `TechWorsh-${activeCert.certificate_id}.png`;
    link.href = url;
    link.click();
  };

  const handleVerifySearch = async (e) => {
    e.preventDefault();
    if (!verifySearchInput.trim()) return;

    try {
      // Search certificates by ID
      const certificates = await getCertificates();
      const found = certificates.find(
        c => c.certificate_id.toLowerCase() === verifySearchInput.trim().toLowerCase()
      );

      if (found) {
        const users = await getUsers();
        const owner = users.find(u => u.id === found.user_id);
        
        const courses = await getCourses();
        const course = courses.find(c => c.id === found.course_id);
        
        setVerifiedResult({
          cert: found,
          owner,
          course
        });
        setVerifyError('');
      } else {
        setVerifyError('Certificate ID not found. Ensure key matching format: TW-CERT-XXXXXX');
        setVerifiedResult(null);
      }
    } catch (err) {
      console.error("Verification search failed:", err);
      setVerifyError('An error occurred during verification.');
      setVerifiedResult(null);
    }
  };

  return (
    <div className="space-y-12">
      {/* Header */}
      <div className="space-y-4">
        <h1 className="text-3xl sm:text-5xl font-black font-orbitron text-white tracking-wide">
          CREDENTIAL CABINET
        </h1>
        <p className="text-sm text-gray-400 font-medium max-w-2xl">
          View your earned, cryptographic digital credentials, trigger high-resolution direct downloads, or run instant database checks on verification IDs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: Certificates listing & Canvas drawer */}
        <div className="lg:col-span-2 space-y-6">
          {user ? (
            certs.length > 0 ? (
              <div className="space-y-6">
                
                {/* Canvas Box */}
                <div className="p-4 rounded-2xl glassmorphism border border-white/5 bg-black/60 shadow-2xl space-y-4">
                  
                  {/* Canvas element */}
                  <div className="w-full overflow-x-auto rounded-lg border border-white/10">
                    <canvas 
                      ref={canvasRef} 
                      className="max-w-full w-full block min-w-[640px]" 
                      style={{ height: 'auto' }}
                    ></canvas>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="text-xs text-gray-500 font-mono">
                      Security Status: <span className="text-brand-cyan">VERIFIED CYBER BLOCK</span>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => navigate(`/verify-certificate/${activeCert.certificate_id}`)}
                        className="px-4 py-2 text-xs font-bold font-orbitron rounded bg-white/5 border border-white/10 text-gray-300 hover:text-white cursor-pointer"
                      >
                        Verify Credentials
                      </button>
                      <button 
                        onClick={handleDownload}
                        className="px-4 py-2 text-xs font-bold font-orbitron rounded glow-btn-cyan text-black flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download size={13} /> Download Certificate
                      </button>
                    </div>
                  </div>

                </div>

                {/* Sidebar lists if student has multiple certificates */}
                {certs.length > 1 && (
                  <div className="space-y-2">
                    <span className="text-[10px] text-gray-500 font-bold font-orbitron uppercase">My Earned Credentials:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {certs.map((c) => {
                        const course = allCourses.find(item => item.id === c.course_id);
                        return (
                          <div 
                            key={c.id} 
                            onClick={() => setActiveCert(c)}
                            className={`p-4 rounded-xl border transition-all cursor-pointer ${
                              activeCert.id === c.id 
                                ? 'bg-brand-cyan/10 border-brand-cyan text-brand-cyan' 
                                : 'bg-white/[0.02] border-white/5 text-gray-300 hover:bg-white/5'
                            }`}
                          >
                            <h4 className="text-xs font-bold font-orbitron">{course ? course.title : 'Certificate'}</h4>
                            <span className="text-[10px] font-mono text-gray-500">{c.certificate_id}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

              </div>
            ) : (
              <div className="p-12 text-center rounded-2xl glassmorphism border border-white/5 space-y-4 max-w-xl mx-auto">
                <Award size={48} className="text-gray-600 mx-auto animate-pulse" />
                <h3 className="text-base font-bold font-orbitron text-white">Cabinet is Empty</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Earn digital credentials by achieving 100% completion in our premium bootcamps. Jump start today!
                </p>
                <button 
                  onClick={() => navigate('/courses')}
                  className="px-6 py-2.5 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider glow-btn-cyan text-black cursor-pointer"
                >
                  Start Learning
                </button>
              </div>
            )
          ) : (
            <div className="p-12 text-center rounded-2xl glassmorphism border border-white/5 space-y-4 max-w-xl mx-auto">
              <Award size={48} className="text-gray-600 mx-auto animate-pulse" />
              <h3 className="text-base font-bold font-orbitron text-white">Authentication Required</h3>
              <p className="text-xs text-gray-400">
                Log in with your academic credentials to unlock and view your certificates storage.
              </p>
              <button 
                onClick={() => navigate('/dashboard')}
                className="px-6 py-2.5 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider glow-btn-cyan text-black cursor-pointer"
              >
                Go to login
              </button>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Database search verification check */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-6">
            <div className="space-y-1">
              <h3 className="text-sm font-bold font-orbitron text-white uppercase flex items-center gap-2">
                <ShieldCheck size={18} className="text-brand-cyan" />
                QR Verification
              </h3>
              <p className="text-[10px] text-gray-400 leading-relaxed">
                Enter an official Certificate ID below to query our PostgreSQL ledger and verify details.
              </p>
            </div>

            {/* Search form */}
            <form onSubmit={handleVerifySearch} className="space-y-3">
              <div className="space-y-1">
                <input 
                  type="text"
                  placeholder="Enter e.g. CERT-FRONT-987654"
                  value={verifySearchInput}
                  onChange={(e) => setVerifySearchInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-cyan/50"
                />
              </div>
              <button 
                type="submit"
                className="w-full py-2 rounded bg-white/5 border border-white/10 hover:border-brand-cyan/40 text-xs font-bold font-orbitron uppercase text-gray-300 hover:text-white flex items-center justify-center gap-1 cursor-pointer"
              >
                <Search size={12} /> Check Database
              </button>
            </form>

            {verifyError && (
              <p className="text-[10px] font-bold text-red-400">{verifyError}</p>
            )}

            {/* Verification result preview */}
            {verifiedResult && (
              <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-xs text-gray-300 space-y-3 text-left">
                <div className="flex items-center gap-1.5 text-green-400 font-bold uppercase text-[10px]">
                  <CheckCircle size={12} /> Record Matches
                </div>
                <div className="space-y-2 text-[10px] leading-relaxed">
                  <div>
                    <strong className="text-gray-400">Student:</strong> {verifiedResult.owner?.name}
                  </div>
                  <div>
                    <strong className="text-gray-400">College:</strong> {verifiedResult.owner?.college}
                  </div>
                  <div>
                    <strong className="text-gray-400">Bootcamp:</strong> {verifiedResult.course?.title}
                  </div>
                  <div>
                    <strong className="text-gray-400">Issued On:</strong> {new Date(verifiedResult.cert.issued_at).toLocaleDateString()}
                  </div>
                  <div>
                    <strong className="text-gray-400">Status:</strong> SECURE & VERIFIED
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
};
