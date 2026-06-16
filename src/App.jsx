import React, { useState, useEffect } from 'react';
import { INITIAL_RECORDS, SERVICES as INITIAL_SERVICES } from './data/mockData';
import { supabase } from './lib/supabaseClient';
import Dashboard from './components/Dashboard';
import IntakeForm from './components/IntakeForm';
import RecordsList from './components/RecordsList';
import RecordDetail from './components/RecordDetail';
import AiAssistant from './components/AiAssistant';
import QuotePrint from './components/QuotePrint';
import IntroPortal from './components/IntroPortal';
import ServiceManager from './components/ServiceManager';
import PwaInstallPrompt from './components/PwaInstallPrompt';
import { LayoutDashboard, FileText, ClipboardPlus, Sparkles, Shield, Menu, LogOut, Settings } from 'lucide-react';



const mapDbToRecord = (dbRow) => {
  return {
    ...dbRow,
    id: dbRow.record_id,
    vehicleInfo: dbRow.vehicle_info || {},
    selectedServices: dbRow.selected_services || [],
    serviceFee: Number(dbRow.service_fee),
    stateFee: Number(dbRow.state_fee),
    paidAmount: Number(dbRow.paid_amount),
    priceQuote: Number(dbRow.price_quote),
    customerName: dbRow.customer_name,
    customerType: dbRow.customer_type,
    companyName: dbRow.company_name,
    taxCode: dbRow.tax_code,
    vehicleType: dbRow.vehicle_type,
    vehicleCount: dbRow.vehicle_count,
    riskLevel: dbRow.risk_level,
    createdAt: dbRow.created_at ? new Date(dbRow.created_at).toLocaleDateString('vi-VN') : '',
    checklist: dbRow.checklist || [],
    documents: dbRow.documents || []
  };
};

const mapRecordToDb = (rec) => {
  return {
    record_id: rec.id,
    customer_type: rec.customerType || 'Cá nhân',
    customer_name: rec.customerName,
    phone: rec.phone,
    company_name: rec.companyName,
    tax_code: rec.taxCode,
    vehicle_type: rec.vehicleType,
    vehicle_count: rec.vehicleCount || 1,
    vehicle_info: rec.vehicleInfo || {},
    selected_services: rec.selectedServices || [],
    service_fee: rec.serviceFee || 0,
    state_fee: rec.stateFee || 0,
    paid_amount: rec.paidAmount || 0,
    price_quote: rec.priceQuote || 0,
    checklist: rec.checklist || [],
    documents: rec.documents || [],
    status: rec.status || 'Chờ xử lý',
    risk_level: rec.riskLevel || 'Xanh'
  };
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard, list, create, detail, print, services
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('saigon_motor_auth'));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [records, setRecords] = useState([]);
  const [isLoadingRecords, setIsLoadingRecords] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      fetchRecords();
      fetchServices();
    }
  }, [isAuthenticated]);

  const fetchRecords = async () => {
    setIsLoadingRecords(true);
    try {
      const { data, error } = await supabase
        .from('intake_records')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (error) {
        console.error('Error fetching records:', error);
        setRecords(INITIAL_RECORDS); // Fallback to mock if db fails
      } else {
        setRecords(data.map(mapDbToRecord));
      }
    } catch (e) {
      console.error(e);
      setRecords(INITIAL_RECORDS);
    } finally {
      setIsLoadingRecords(false);
    }
  };

  const [services, setServices] = useState([]);
  const [isLoadingServices, setIsLoadingServices] = useState(true);

  const fetchServices = async () => {
    setIsLoadingServices(true);
    try {
      const { data, error } = await supabase
        .from('services_catalog')
        .select('*')
        .order('created_at', { ascending: true });
        
      if (error) {
        console.error('Error fetching services:', error);
        setServices(INITIAL_SERVICES);
      } else {
        setServices(data);
      }
    } catch (e) {
      console.error(e);
      setServices(INITIAL_SERVICES);
    } finally {
      setIsLoadingServices(false);
    }
  };

  const handleAddService = async (newService) => {
    setServices([...services, newService]);
    const { error } = await supabase.from('services_catalog').insert(newService);
    if (error) alert("Lỗi khi lưu Dịch vụ lên DB: " + error.message);
  };

  const handleUpdateService = async (updatedService) => {
    setServices(services.map(s => s.id === updatedService.id ? updatedService : s));
    const { error } = await supabase.from('services_catalog').update(updatedService).eq('id', updatedService.id);
    if (error) alert("Lỗi khi cập nhật Dịch vụ lên DB: " + error.message);
  };

  const handleDeleteService = async (serviceId) => {
    setServices(services.filter(s => s.id !== serviceId));
    const { error } = await supabase.from('services_catalog').delete().eq('id', serviceId);
    if (error) alert("Lỗi khi xóa Dịch vụ trên DB: " + error.message);
  };
  const handleAddRecord = async (newRecord) => {
    setRecords([newRecord, ...records]);
    setSelectedRecord(newRecord);
    setActiveTab('detail');

    const { error } = await supabase.from('intake_records').insert(mapRecordToDb(newRecord));
    if (error) {
      alert("Lỗi lưu DB: " + error.message);
    }
  };

  // Update existing record
  const handleUpdateRecord = async (updatedRecord) => {
    const updatedList = records.map(r => r.id === updatedRecord.id ? updatedRecord : r);
    setRecords(updatedList);
    setSelectedRecord(updatedRecord);

    const { error } = await supabase.from('intake_records').update(mapRecordToDb(updatedRecord)).eq('record_id', updatedRecord.id);
    if (error) {
      alert("Lỗi cập nhật DB: " + error.message);
    }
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

        {/* PWA Install Prompt (only shows if installable and not installed) */}
        <PwaInstallPrompt />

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
