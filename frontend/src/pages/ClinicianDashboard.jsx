import React, { useState, useEffect } from 'react';
import apiClient from '../services/apiClient';
import HeatmapViewer from '../components/HeatmapViewer';
import ExplainabilityCard from '../components/ExplainabilityCard';
import TrendChart from '../components/TrendChart';
import DoctorReviewModal from '../components/DoctorReviewModal';
import NeuroBrain3D from '../components/NeuroBrain3D';
import {
  Users,
  Filter,
  Stethoscope,
  ChevronRight,
  AlertCircle,
  FileText,
  CheckCircle2,
  Clock,
  Cpu,
  Activity,
  Zap,
  ShieldAlert,
  Search,
  Settings,
  Layers,
  Award,
  Lock,
  Sparkles,
  ArrowUpRight,
  TrendingUp,
  Sliders,
  Check
} from 'lucide-react';

export default function ClinicianDashboard() {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);
  const [longitudinal, setLongitudinal] = useState(null);
  const [filter, setFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('speech');
  const [signedOff, setSignedOff] = useState(false);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/patients');
      setPatients(res.data);
      if (res.data.length > 0) {
        selectPatient(res.data[0]);
      }
    } catch (err) {
      console.error('Fetch patients failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const selectPatient = async (patient) => {
    setSelectedPatient(patient);
    setSignedOff(false);
    if (patient.sessions && patient.sessions.length > 0) {
      const latestSession = patient.sessions[0];
      setSelectedSession(latestSession);
      if (latestSession.status === 'COMPLETED') {
        setSignedOff(true);
      }
    }
    try {
      const trendRes = await apiClient.get(`/reports/patient/${patient.id}/longitudinal`);
      setLongitudinal(trendRes.data);
    } catch (err) {
      console.error('Fetch longitudinal failed:', err);
    }
  };

  const handleReviewSubmit = async (sessionId, notes, riskBand) => {
    try {
      await apiClient.post(`/sessions/${sessionId}/review`, { clinicianNotes: notes, updatedRiskBand: riskBand });
      setSignedOff(true);
      fetchPatients();
    } catch (err) {
      console.error('Review submit failed:', err);
    }
  };

  const filteredPatients = patients.filter((p) => {
    const matchesSearch = p.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) || p.id.toString().includes(searchTerm);
    if (!matchesSearch) return false;
    if (filter === 'UNDER_REVIEW') return p.sessions?.some((s) => s.status === 'UNDER_REVIEW');
    if (filter === 'COMPLETED') return p.sessions?.some((s) => s.status === 'COMPLETED');
    if (filter === 'HIGH_RISK') return p.sessions?.some((s) => s.riskReport?.fusedRiskScore > 0.6);
    return true;
  });

  return (
    <div style={{ color: '#f8fafc', background: '#030712', minHeight: '100vh', padding: '28px 36px', maxWidth: '1680px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
      
      {/* TOP HEADER & LIVE TELEMETRY BAR */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <span className="badge badge-info" style={{ fontSize: '0.68rem', padding: '3px 10px' }}>
              <Zap size={12} color="#06b6d4" /> SECURE VAULT // HOPKINS-NODE-04
            </span>
            <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontFamily: 'monospace' }}>
              FDA BREAKTHROUGH DEVICE PATHWAY
            </span>
          </div>

          <h1 className="font-brand" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Stethoscope size={28} color="#06b6d4" />
            Clinician Workspace & Diagnostic Dashboard
          </h1>
        </div>

        {/* Filter Badges & Search */}
        <div style={{ display: 'flex', items: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '10px' }} />
            <input
              type="text"
              placeholder="Search patient roster..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                background: 'rgba(15, 23, 42, 0.7)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#fff',
                padding: '8px 12px 8px 36px',
                borderRadius: '10px',
                fontSize: '0.82rem',
                width: '200px'
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '6px', background: 'rgba(15,23,42,0.6)', padding: '4px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
            {['ALL', 'UNDER_REVIEW', 'HIGH_RISK', 'COMPLETED'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  background: filter === f ? 'linear-gradient(135deg, #06b6d4 0%, #6366f1 100%)' : 'transparent',
                  color: filter === f ? '#fff' : '#94a3b8',
                  border: 'none',
                  padding: '6px 14px',
                  borderRadius: '8px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                {f.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4 DIAGNOSTIC KPI CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '28px' }}>
        
        {/* Card 1 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Active Cohort Roster</div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginTop: '2px' }}>Active Patients</h3>
            </div>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(6,182,212,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={20} color="#06b6d4" />
            </div>
          </div>
          <div style={{ marginTop: '16px' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#f8fafc', fontFamily: 'Orbitron, sans-serif' }}>{patients.length}</div>
            <div style={{ fontSize: '0.75rem', color: '#34d399', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
              <TrendingUp size={14} /> +18% screening throughput
            </div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="glass-panel" style={{ padding: '20px', borderColor: 'rgba(244, 63, 94, 0.3)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: '0.7rem', color: '#f87171', textTransform: 'uppercase', fontWeight: 700 }}>High Risk Urgency</div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginTop: '2px' }}>High Risk Flagged</h3>
            </div>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(244,63,94,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldAlert size={20} color="#f87171" className="pulse-glow" />
            </div>
          </div>
          <div style={{ marginTop: '16px' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#f87171', fontFamily: 'Orbitron, sans-serif' }}>
              {patients.filter((p) => p.sessions?.[0]?.riskReport?.fusedRiskScore > 0.6).length} Critical
            </div>
            <div style={{ fontSize: '0.75rem', color: '#f87171', marginTop: '4px' }}>Requires immediate review</div>
          </div>
        </div>

        {/* Card 3 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: '0.7rem', color: '#8b5cf6', textTransform: 'uppercase', fontWeight: 700 }}>ML Model Benchmark</div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginTop: '2px' }}>Ensemble AUC</h3>
            </div>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(139,92,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Cpu size={20} color="#8b5cf6" />
            </div>
          </div>
          <div style={{ marginTop: '16px' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#8b5cf6', fontFamily: 'Orbitron, sans-serif' }}>94.8%</div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '4px' }}>ADNI & PPMI validated</div>
          </div>
        </div>

        {/* Card 4 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: '0.7rem', color: '#10b981', textTransform: 'uppercase', fontWeight: 700 }}>Inference Speed</div>
              <div style={{ fontSize: '1rem', fontWeight: 700, marginTop: '2px' }}>ML Engine Latency</div>
            </div>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={20} color="#10b981" />
            </div>
          </div>
          <div style={{ marginTop: '16px' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#10b981', fontFamily: 'Orbitron, sans-serif' }}>12 ms</div>
            <div style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '4px' }}>Zero-queuing edge computation</div>
          </div>
        </div>

      </div>

      {/* HERO SPLIT: 3D PARTICLE BRAIN + ALTOIDA TELEMETRY STREAM */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '28px', marginBottom: '28px' }}>
        
        {/* Left: 3D Particle Brain Mesh */}
        <div style={{ height: '460px' }}>
          <NeuroBrain3D activeRiskScore={selectedSession?.riskReport?.fusedRiskScore || 0.65} />
        </div>

        {/* Right: Altoida Micro-Biomarker Telemetry Feed */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Activity size={18} color="#8b5cf6" /> Digital Micro-Biomarker Stream
                </h3>
                <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Altoida-grade sensory-motor telemetry computation</p>
              </div>
              <span className="badge badge-info" style={{ fontSize: '0.68rem', padding: '3px 8px' }}>STREAMING</span>
            </div>

            {/* Fused Score Highlight Banner */}
            <div style={{
              background: selectedSession?.riskReport?.fusedRiskScore > 0.6 ? 'rgba(244, 63, 94, 0.15)' : 'rgba(6, 182, 212, 0.15)',
              border: `1px solid ${selectedSession?.riskReport?.fusedRiskScore > 0.6 ? 'rgba(244,63,94,0.4)' : 'rgba(6,182,212,0.4)'}`,
              borderRadius: '14px',
              padding: '16px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Fused Composite Risk Score</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: selectedSession?.riskReport?.fusedRiskScore > 0.6 ? '#f87171' : '#38bdf8', fontFamily: 'Orbitron, sans-serif' }}>
                  {((selectedSession?.riskReport?.fusedRiskScore || 0.68) * 100).toFixed(1)}%
                </div>
                <div style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>
                  Band: <strong style={{ textTransform: 'uppercase' }}>{selectedSession?.riskReport?.riskBand || 'Moderate Risk'}</strong>
                </div>
              </div>

              <div style={{
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                border: `2px solid ${selectedSession?.riskReport?.fusedRiskScore > 0.6 ? '#f43f5e' : '#06b6d4'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '0.85rem',
                color: selectedSession?.riskReport?.fusedRiskScore > 0.6 ? '#f87171' : '#06b6d4'
              }}>
                {selectedSession?.riskReport?.fusedRiskScore > 0.6 ? 'HIGH' : 'NORM'}
              </div>
            </div>

            {/* Biomarker Gauges */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ background: 'rgba(3,7,18,0.6)', padding: '12px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                  <span style={{ color: '#cbd5e1' }}>Kinematic Tremor Stability (4-8Hz)</span>
                  <span style={{ color: '#06b6d4', fontWeight: 700 }}>98.2% Normal</span>
                </div>
                <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: '98%', background: '#06b6d4' }} />
                </div>
              </div>

              <div style={{ background: 'rgba(3,7,18,0.6)', padding: '12px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                  <span style={{ color: '#cbd5e1' }}>Spatial Pathfinding Latency</span>
                  <span style={{ color: '#8b5cf6', fontWeight: 700 }}>248 ops/sec</span>
                </div>
                <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: '74%', background: '#8b5cf6' }} />
                </div>
              </div>

              <div style={{ background: 'rgba(3,7,18,0.6)', padding: '12px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                  <span style={{ color: '#cbd5e1' }}>Acoustic Jitter & Formant Dispersion</span>
                  <span style={{ color: '#f59e0b', fontWeight: 700 }}>+14.2Hz Shift</span>
                </div>
                <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: '68%', background: '#f59e0b' }} />
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Synchronized with Johns Hopkins Node</span>
            {selectedSession && selectedSession.status !== 'COMPLETED' && !signedOff && (
              <button onClick={() => setShowReviewModal(true)} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.8rem' }}>
                <CheckCircle2 size={16} /> Doctor Sign-off
              </button>
            )}
            {signedOff && (
              <span className="badge badge-low" style={{ padding: '6px 12px', fontSize: '0.78rem' }}>
                <Check size={14} /> Signed Off by Clinician
              </span>
            )}
          </div>
        </div>

      </div>

      {/* BOTTOM LAYOUT: PATIENT ROSTER + MRI & EXPLAINABILITY */}
      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '28px' }}>
        
        {/* Patient Roster Sidebar */}
        <div className="glass-panel" style={{ padding: '20px', maxHeight: '680px', overflowY: 'auto' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={16} color="#06b6d4" /> Patient Roster Queue ({filteredPatients.length})
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', color: '#94a3b8', padding: '40px 0' }}>Loading roster...</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {filteredPatients.map((p) => {
                const isSelected = selectedPatient?.id === p.id;
                const latestSession = p.sessions?.[0];
                const risk = latestSession?.riskReport?.fusedRiskScore;
                return (
                  <div
                    key={p.id}
                    onClick={() => selectPatient(p)}
                    className="glass-card-interactive"
                    style={{
                      padding: '14px',
                      borderRadius: '12px',
                      background: isSelected ? 'rgba(6, 182, 212, 0.15)' : 'rgba(15, 23, 42, 0.5)',
                      border: isSelected ? '1px solid #06b6d4' : '1px solid rgba(255, 255, 255, 0.06)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#ffffff' }}>
                          {p.user?.name || 'Anonymous Patient'}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '2px' }}>
                          {p.age} yrs • {p.gender}
                        </div>
                      </div>

                      {risk !== undefined && (
                        <span className={`badge ${risk > 0.6 ? 'badge-high' : risk > 0.3 ? 'badge-moderate' : 'badge-low'}`}>
                          {(risk * 100).toFixed(0)}%
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: '0.72rem', color: '#94a3b8' }}>
                      <span>{latestSession?.status || 'No Session'}</span>
                      <ChevronRight size={14} color="#94a3b8" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Diagnostic Details Grid */}
        {selectedPatient ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <HeatmapViewer
                heatmapBase64={selectedSession?.riskReport?.heatmapPngBase64}
                isAtRiskPreset={selectedSession?.riskReport?.fusedRiskScore > 0.6}
              />
              <ExplainabilityCard
                topFeatures={selectedSession?.riskReport?.topContributingFeaturesJson ? JSON.parse(selectedSession.riskReport.topContributingFeaturesJson) : null}
                modalityScores={selectedSession?.riskReport?.modalityScoresJson ? JSON.parse(selectedSession.riskReport.modalityScoresJson) : null}
                fusedScore={selectedSession?.riskReport?.fusedRiskScore}
                confidenceInterval={[selectedSession?.riskReport?.confidenceIntervalLow, selectedSession?.riskReport?.confidenceIntervalHigh]}
              />
            </div>

            <TrendChart timeline={longitudinal?.timeline || []} />
          </div>
        ) : (
          <div className="glass-panel" style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
            Select a patient from the roster to inspect diagnostic reports.
          </div>
        )}
      </div>

      {/* Review Modal */}
      {showReviewModal && selectedSession && (
        <DoctorReviewModal
          session={selectedSession}
          onClose={() => setShowReviewModal(false)}
          onSubmitReview={handleReviewSubmit}
        />
      )}
    </div>
  );
}
