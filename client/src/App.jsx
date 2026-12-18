import React from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Logo from './components/Logo';
import DashboardPage from './pages/DashboardPage';
import TemplatesPage from './pages/TemplatesPage';
import RequestsPage from './pages/RequestsPage';
import RequestDetailPage from './pages/RequestDetailPage';
import NewRequestPage from './pages/NewRequestPage';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{
        style: { background: '#1a1a2e', color: '#f1f5f9', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', fontSize: '0.875rem' },
      }} />
      <nav className="navbar">
        <div className="flex-gap">
          <Logo size={34} />
          <div>
            <div className="brand">FlowForge</div>
            <div style={{ fontSize: '0.6rem', color: 'rgba(148,163,184,0.6)', letterSpacing: '1.5px', textTransform: 'uppercase', marginTop: '-2px' }}>Approval Engine</div>
          </div>
        </div>
        <div className="nav-links">
          <NavLink to="/" end>🏠 Dashboard</NavLink>
          <NavLink to="/templates">📋 Templates</NavLink>
          <NavLink to="/requests">📬 Requests</NavLink>
        </div>
      </nav>
      <main className="container">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/requests" element={<RequestsPage />} />
          <Route path="/requests/new" element={<NewRequestPage />} />
          <Route path="/requests/:id" element={<RequestDetailPage />} />
        </Routes>
      </main>
      <footer style={{ textAlign: 'center', padding: '1.5rem', color: 'rgba(148,163,184,0.4)', fontSize: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.05)', marginTop: '3rem' }}>
        ⚡ FlowForge — Approval Workflow & State-Machine Engine
      </footer>
    </BrowserRouter>
  );
}
