import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import AltoidaLanding from './components/AltoidaLanding';
import PatientFlow from './pages/PatientFlow';
import ClinicianDashboard from './pages/ClinicianDashboard';
import AuthPage from './pages/AuthPage';
import NeuralParticleBackground from './components/NeuralParticleBackground';
import OrbitDeliveryHero from './components/ui/orbit-delivery-hero';
import { Brain, Heart, Shield, Activity, Sparkles, Terminal } from 'lucide-react';

function MainLayout() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState(() => {
    const token = localStorage.getItem('token');
    return token ? 'home' : 'auth';
  });

  // Auto-redirect logged-in users from Auth view to appropriate workspace
  React.useEffect(() => {
    if (user && activeTab === 'auth') {
      setActiveTab(user.role === 'CLINICIAN' ? 'clinician' : 'patient');
    }
  }, [user, activeTab]);

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#030712',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#06b6d4',
        fontFamily: 'Inter, sans-serif'
      }}>
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '16px',
          background: 'linear-gradient(135deg, #06b6d4 0%, #6366f1 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 30px rgba(6, 182, 212, 0.5)',
          marginBottom: '20px'
        }}>
          <Brain color="white" size={30} className="pulse-glow" />
        </div>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f8fafc', marginBottom: '8px' }}>
          NEUROEARLY AI
        </h3>
        <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
          Initializing Neural Engine & Multimodal Biometrics...
        </p>
      </div>
    );
  }

  // Handle Tab Switching with Auth Guard fallback if needed
  const renderContent = () => {
    switch (activeTab) {
      case 'patient':
        return user ? (
          <PatientFlow />
        ) : (
          <div style={{ padding: '40px 20px' }}>
            <div className="glass-panel" style={{ maxWidth: '540px', margin: '40px auto', padding: '36px', textAlign: 'center', borderRadius: '20px' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '14px', background: 'rgba(6, 182, 212, 0.15)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <Brain color="#06b6d4" size={26} />
              </div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', marginBottom: '10px' }}>
                Authentication Required
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '24px', lineHeight: '1.6' }}>
                To launch the 4-modality patient screening assessment, please log in or create a patient account.
              </p>
              <button
                onClick={() => setActiveTab('auth')}
                className="btn-primary"
                style={{ margin: '0 auto' }}
              >
                Sign In to Start Assessment
              </button>
            </div>
          </div>
        );

      case 'clinician':
        return user ? (
          <ClinicianDashboard />
        ) : (
          <div style={{ padding: '40px 20px' }}>
            <div className="glass-panel" style={{ maxWidth: '540px', margin: '40px auto', padding: '36px', textAlign: 'center', borderRadius: '20px' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '14px', background: 'rgba(139, 92, 246, 0.15)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <Brain color="#8b5cf6" size={26} />
              </div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', marginBottom: '10px' }}>
                Clinician Workspace Vault
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '24px', lineHeight: '1.6' }}>
                Access to clinician dashboard, SHAP explainability cards, MRI heatmaps, and longitudinal reports requires authenticated practitioner credentials.
              </p>
              <button
                onClick={() => setActiveTab('auth')}
                className="btn-primary"
                style={{ margin: '0 auto', background: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)' }}
              >
                Authenticate as Clinician
              </button>
            </div>
          </div>
        );

      case 'auth':
        return <AuthPage onSuccess={() => setActiveTab(user?.role === 'CLINICIAN' ? 'clinician' : 'patient')} />;

      case 'home':
      default:
        return (
          <>
            <AltoidaLanding
              onStartAssessment={() => setActiveTab(user ? 'patient' : 'auth')}
              onOpenClinician={() => setActiveTab(user ? 'clinician' : 'auth')}
            />
            {/* Embedded Orbit Delivery Hero Section */}
            <div style={{ maxWidth: '1440px', margin: '0 auto 60px', padding: '0 24px' }}>
              <OrbitDeliveryHero />
            </div>
          </>
        );
    }
  };

  return (
    <div style={{ background: '#030712', minHeight: '100vh', display: 'flex', flexDirection: 'column', color: '#f8fafc', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <NeuralParticleBackground />
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main style={{ flex: 1, position: 'relative', zIndex: 1 }}>
        {renderContent()}
      </main>

      {/* FOOTER */}
      <footer style={{
        background: 'rgba(3, 7, 18, 0.95)',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '32px 24px',
        position: 'relative',
        zIndex: 10
      }}>
        <div style={{ maxWidth: '1440px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <Brain color="#06b6d4" size={20} />
              <span style={{ fontWeight: 800, fontSize: '1.1rem', letterSpacing: '0.02em', color: '#fff' }}>
                NEUROEARLY <span style={{ color: '#06b6d4' }}>AI</span>
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
              Multimodal Early Neurological Risk Screening & Decision Support System.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '24px', fontSize: '0.82rem', color: '#94a3b8' }}>
            <span style={{ cursor: 'pointer', color: '#38bdf8' }} onClick={() => setActiveTab('home')}>Platform Overview</span>
            <span style={{ cursor: 'pointer', color: '#38bdf8' }} onClick={() => setActiveTab('patient')}>Patient Screening</span>
            <span style={{ cursor: 'pointer', color: '#38bdf8' }} onClick={() => setActiveTab('clinician')}>Clinician Dashboard</span>
            <span style={{ cursor: 'pointer', color: '#38bdf8' }} onClick={() => setActiveTab('auth')}>Biometric Auth</span>
          </div>

          <div style={{ fontSize: '0.78rem', color: '#475569', textAlign: 'right' }}>
            <div>© {new Date().getFullYear()} NeuroEarly AI. Research & Clinical Prototype.</div>
            <div style={{ fontFamily: 'monospace', color: '#34d399', marginTop: '2px' }}>● React 19 + Vite + Express + ML Engine</div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainLayout />
    </AuthProvider>
  );
}


