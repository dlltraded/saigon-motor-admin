import React, { useState, useEffect } from 'react';
import { INITIAL_RECORDS, SERVICES as INITIAL_SERVICES } from './data/mockData';
import Dashboard from './components/Dashboard';
import IntakeForm from './components/IntakeForm';
import RecordsList from './components/RecordsList';
import RecordDetail from './components/RecordDetail';
import AiAssistant from './components/AiAssistant';
import QuotePrint from './components/QuotePrint';
import IntroPortal from './components/IntroPortal';
import ServiceManager from './components/ServiceManager';
import { LayoutDashboard, FileText, ClipboardPlus, Sparkles, Shield, Menu, LogOut, Settings } from 'lucide-react';

export default function App() {
  const [records, setRecords] = useState(INITIAL_RECORDS);
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard, list, create, detail, print, services
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('saigon_motor_auth'));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [services, setServices] = useState(() => {
    const saved = localStorage.getItem('saigon_motor_services');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_SERVICES;
      }
    }
    return INITIAL_SERVICES;
  });

  useEffect(() => {
    localStorage.setItem('saigon_motor_services', JSON.stringify(services));
  }, [services]);

  const handleAddService = (newService) => {
    setServices([...services, newService]);
  };

  const handleUpdateService = (updatedService) => {
    setServices(services.map(s => s.id === updatedService.id ? updatedService : s));
  };

  const handleDeleteService = (serviceId) => {
    setServices(services.filter(s => s.id !== serviceId));
  };
  const handleAddRecord = (newRecord) => {
    setRecords([newRecord, ...records]);
    setSelectedRecord(newRecord);
    setActiveTab('detail');
  };

  // Update existing record
  const handleUpdateRecord = (updatedRecord) => {
    const updatedList = records.map(r => r.id === updatedRecord.id ? updatedRecord : r);
    setRecords(updatedList);
    setSelectedRecord(updatedRecord);
  };

  // Delete record
  const handleDeleteRecord = (recordId) => {
    const updatedList = records.filter(r => r.id !== recordId);
    setRecords(updatedList);
    setSelectedRecord(null);
    setActiveTab('list');
  };

  // Select record for detail view
  const handleSelectRecord = (record) => {
    setSelectedRecord(record);
    setActiveTab('detail');
  };

  // Handle invoice printing navigation
  const handlePrintRecord = (record) => {
    setSelectedRecord(record);
    setActiveTab('print');
  };

  const handleUnlock = () => {
    localStorage.setItem('saigon_motor_auth', 'true');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('saigon_motor_auth');
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <IntroPortal onUnlock={handleUnlock} />;
  }
  return (
    <div className="app-wrapper">
      {/* Mobile Sidebar Overlay */}
      <div 
        className={`sidebar-overlay ${mobileMenuOpen ? 'active' : ''}`} 
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* Sidebar Navigation */}
      <aside className={`sidebar no-print ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        {/* Brand Logo Section */}
        <div style={{ 
          padding: '16px 20px', 
          borderBottom: '1px solid var(--border-color)', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '12px',
          background: 'linear-gradient(180deg, rgba(249,115,22,0.05) 0%, rgba(0,0,0,0) 100%)'
        }}>
          <img src="/logo.png" alt="368 Group Logo" style={{
            width: '40px',
            height: '40px',
            objectFit: 'contain',
            borderRadius: '4px',
            background: '#ffffff',
            padding: '2px'
          }} />
          <div>
            <span style={{ fontWeight: '700', fontSize: '14px', display: 'block', color: 'var(--text-primary)', letterSpacing: '0.03em', lineHeight: '1.2' }}>368 GROUP</span>
            <span style={{ fontSize: '11px', color: 'var(--brand-color)', fontWeight: '600' }}>SAIGON MOTOR</span>
          </div>
        </div>

        {/* Sidebar Menu Items */}
        <nav style={{ padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 }}>
          <button 
            className={`btn ${activeTab === 'dashboard' ? 'btn-primary' : 'btn-secondary'}`} 
            style={{ justifyContent: 'flex-start', border: 'none', background: activeTab === 'dashboard' ? 'var(--brand-color)' : 'transparent', color: activeTab === 'dashboard' ? '#fff' : 'var(--text-secondary)' }}
            onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard Tổng Quan</span>
          </button>

          <button 
            className={`btn ${activeTab === 'list' || activeTab === 'detail' ? 'btn-primary' : 'btn-secondary'}`} 
            style={{ justifyContent: 'flex-start', border: 'none', background: (activeTab === 'list' || activeTab === 'detail') ? 'var(--brand-color)' : 'transparent', color: (activeTab === 'list' || activeTab === 'detail') ? '#fff' : 'var(--text-secondary)' }}
            onClick={() => { setActiveTab('list'); setMobileMenuOpen(false); }}
          >
            <FileText size={18} />
            <span>Danh Sách Hồ Sơ</span>
          </button>

          <button 
            className={`btn ${activeTab === 'create' ? 'btn-primary' : 'btn-secondary'}`} 
            style={{ justifyContent: 'flex-start', border: 'none', background: activeTab === 'create' ? 'var(--brand-color)' : 'transparent', color: activeTab === 'create' ? '#fff' : 'var(--text-secondary)' }}
            onClick={() => { setActiveTab('create'); setMobileMenuOpen(false); }}
          >
            <ClipboardPlus size={18} />
            <span>Tiếp Nhận Xe Mới</span>
          </button>

          <button 
            className={`btn ${activeTab === 'services' ? 'btn-primary' : 'btn-secondary'}`} 
            style={{ justifyContent: 'flex-start', border: 'none', background: activeTab === 'services' ? 'var(--brand-color)' : 'transparent', color: activeTab === 'services' ? '#fff' : 'var(--text-secondary)' }}
            onClick={() => { setActiveTab('services'); setMobileMenuOpen(false); }}
          >
            <Settings size={18} />
            <span>Quản lý Dịch vụ</span>
          </button>

          <button 
            className="btn btn-secondary" 
            style={{ 
              justifyContent: 'flex-start', 
              border: 'none', 
              background: 'transparent', 
              color: 'var(--text-tertiary)',
              marginTop: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}
            onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
          >
            <LogOut size={18} style={{ color: 'var(--risk-red)' }} />
            <span>Đăng Xuất (Khóa App)</span>
          </button>
        </nav>

        {/* Sidebar Footer Info */}
        <div style={{ 
          padding: '16px', 
          borderTop: '1px solid var(--border-color)', 
          background: 'var(--bg-primary)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          fontSize: '11px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
            <Shield size={14} style={{ color: 'var(--risk-green)' }} />
            <span style={{ fontWeight: '600' }}>CÔNG TY TNHH OTO XE MÁY 368</span>
          </div>
          <div style={{ color: 'var(--text-tertiary)', lineHeight: '1.4' }}>
            <div>MST: 0316339254</div>
            <div>Địa chỉ: 745 Phạm Văn Đồng, Hiệp Bình, TP. HCM</div>
          </div>
        </div>
      </aside>

      {/* Main Panel Viewport */}
      <main className="main-content">
        
        {/* Top Navbar Header (hidden on print) */}
        <header className="no-print" style={{ 
          height: '64px', 
          borderBottom: '1px solid var(--border-color)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          padding: '0 24px', 
          background: 'var(--bg-secondary)',
          flexShrink: 0
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Hamburger button visible only on mobile */}
            <button 
              className="btn btn-secondary mobile-menu-toggle" 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{ padding: '8px', border: 'none', background: 'transparent' }}
            >
              <Menu size={20} />
            </button>
            <span className="header-title" style={{ fontSize: '13px', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
              MÔI TRƯỜNG VẬN HÀNH NỘI BỘ
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            {/* Interactive spark glow AI button */}
            <button 
              className="btn btn-primary"
              onClick={() => setAiOpen(!aiOpen)}
              style={{
                background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                boxShadow: '0 0 12px rgba(249, 115, 22, 0.4)',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                position: 'relative'
              }}
            >
              <Sparkles size={16} />
              <span className="ai-btn-text">Trợ lý Pháp lý AI</span>
              {/* Pulse notification dot */}
              <span style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                width: '10px',
                height: '10px',
                background: '#10b981',
                borderRadius: '50%',
                border: '2px solid var(--bg-secondary)'
              }}></span>
            </button>
          </div>
        </header>

        <div style={{ flexGrow: 1, overflowY: 'auto' }}>
          {activeTab === 'dashboard' && (
            <Dashboard 
              records={records} 
              onSelectRecord={handleSelectRecord} 
              setTab={setActiveTab} 
            />
          )}

          {activeTab === 'list' && (
            <RecordsList 
              records={records} 
              onSelectRecord={handleSelectRecord} 
              setTab={setActiveTab} 
            />
          )}

          {activeTab === 'create' && (
            <IntakeForm 
              onAddRecord={handleAddRecord} 
              setTab={setActiveTab}
              services={services} 
            />
          )}

          {activeTab === 'detail' && selectedRecord && (
            <RecordDetail 
              record={selectedRecord} 
              onUpdateRecord={handleUpdateRecord} 
              onDeleteRecord={handleDeleteRecord}
              setTab={setActiveTab} 
              onPrint={handlePrintRecord}
              services={services}
            />
          )}

          {activeTab === 'services' && (
            <ServiceManager 
              services={services}
              onAddService={handleAddService}
              onUpdateService={handleUpdateService}
              onDeleteService={handleDeleteService}
            />
          )}

          {activeTab === 'print' && selectedRecord && (
            <QuotePrint 
              record={selectedRecord} 
              onClose={() => setActiveTab('detail')} 
            />
          )}
        </div>
      </main>

      {/* AI Assistant drawer aligned right (hidden on print) */}
      <AiAssistant isOpen={aiOpen} onClose={() => setAiOpen(false)} services={services} />

    </div>
  );
}
