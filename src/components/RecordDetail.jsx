import React, { useState, useEffect } from 'react';
import { ArrowLeft, CheckSquare, Square, Printer, Landmark, CreditCard, Shield, ShieldAlert, ShieldCheck, CheckCircle2, User, AlertCircle, FileImage, UploadCloud, X, Edit2, Save, Trash2, Plus, Calculator } from 'lucide-react';


export default function RecordDetail({ record, onUpdateRecord, onDeleteRecord, setTab, onPrint, services }) {
  const [paymentInput, setPaymentInput] = useState('');
  const [newNote, setNewNote] = useState('');
  const [assignee, setAssignee] = useState(record.assignee);

  // States for editing price quote
  const [isEditingQuote, setIsEditingQuote] = useState(false);
  const [editedServices, setEditedServices] = useState([]);
  const [editedStateFee, setEditedStateFee] = useState(0);
  const [editedPenalties, setEditedPenalties] = useState(0);
  const [editedExtraCosts, setEditedExtraCosts] = useState(0);
  const [editedDiscount, setEditedDiscount] = useState(0);

  // States for actual financials when Completed
  const [actualRevenue, setActualRevenue] = useState(record.actualRevenue !== undefined ? record.actualRevenue : (record.paidAmount || record.priceQuote || 0));
  const [actualCost, setActualCost] = useState(record.actualCost !== undefined ? record.actualCost : ((record.stateFee || 0) + (record.extraCosts || 0)));

  // Sync actual financials state when record changes
  useEffect(() => {
    setActualRevenue(record.actualRevenue !== undefined ? record.actualRevenue : (record.paidAmount || record.priceQuote || 0));
    setActualCost(record.actualCost !== undefined ? record.actualCost : ((record.stateFee || 0) + (record.extraCosts || 0)));
  }, [record.id, record.status, record.actualRevenue, record.actualCost, record.paidAmount, record.priceQuote, record.stateFee, record.extraCosts]);

  const handleDelete = () => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa hồ sơ ${record.id} của khách hàng ${record.customerName}? Hành động này sẽ xóa vĩnh viễn và không thể phục hồi.`)) {
      onDeleteRecord(record.id);
    }
  };

  const handleOpenEditQuote = () => {
    // If selectedServices doesn't exist (legacy records), create a default one
    const servicesList = (record.selectedServices && record.selectedServices.length > 0)
      ? record.selectedServices
      : [{
          serviceId: record.serviceId,
          serviceName: record.serviceName,
          unitPrice: record.serviceFee || 0,
          quantity: 1
        }];
    
    setEditedServices(servicesList);
    setEditedStateFee(record.stateFee || 0);
    setEditedPenalties(record.penalties || 0);
    setEditedExtraCosts(record.extraCosts || 0);
    setEditedDiscount(record.discount || 0);
    setIsEditingQuote(true);
  };
  
  const pipelineStates = [
    'Tư vấn báo giá',
    'Tiếp nhận xử lý',
    'Chờ cơ quan Công an',
    'Hoàn thành'
  ];

  const currentStepIndex = pipelineStates.indexOf(record.status);

  // Status updates
  const handleUpdateStatus = (newStatus) => {
    const updated = {
      ...record,
      status: newStatus,
      completedAt: newStatus === 'Hoàn thành' ? new Date().toISOString().slice(0, 10) : null
    };
    onUpdateRecord(updated);
  };

  // Checklist updates
  const handleToggleChecklist = (index) => {
    const updatedChecklist = [...record.checklist];
    updatedChecklist[index].checked = !updatedChecklist[index].checked;
    const updated = {
      ...record,
      checklist: updatedChecklist
    };
    onUpdateRecord(updated);
  };

  // Payment logger
  const handleLogPayment = (e) => {
    e.preventDefault();
    const payVal = parseFloat(paymentInput);
    if (isNaN(payVal) || payVal <= 0) return;

    const newPaid = record.paidAmount + payVal;
    const updated = {
      ...record,
      paidAmount: newPaid > record.priceQuote ? record.priceQuote : newPaid
    };
    onUpdateRecord(updated);
    setPaymentInput('');
  };

  // Assignee & Notes update
  const handleUpdateNotes = () => {
    const updated = {
      ...record,
      assignee,
      notes: record.notes + (newNote ? `\n[Cập nhật]: ${newNote}` : '')
    };
    onUpdateRecord(updated);
    setNewNote('');
  };

  // Document upload simulation
  const handleSimulateUpload = (type) => {
    const names = {
      cavet: "Cavet_Goc_Uploaded_Scan.jpg",
      cccd: "CCCD_KhachHang_Verified.jpg",
      contract: "HopDongMuaBan_CongChung_Verified.pdf",
      engine_no: "ChaSoKhungSoMay_Photo.jpg"
    };

    const urls = {
      cavet: "https://images.unsplash.com/photo-1558441719-ff34b0524a24?w=500&auto=format&fit=crop",
      cccd: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=500&auto=format&fit=crop",
      contract: "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=500&auto=format&fit=crop",
      engine_no: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=500&auto=format&fit=crop"
    };

    const newDoc = {
      type,
      name: names[type] || "Document_Scan.jpg",
      url: urls[type] || urls.cavet
    };

    const updated = {
      ...record,
      documents: [...record.documents, newDoc]
    };
    
    // Automatically tick relevant checklist items if matched
    const updatedChecklist = [...record.checklist];
    if (type === 'cavet') {
      const idx = updatedChecklist.findIndex(item => item.label.includes("Cà vẹt") || item.label.includes("đăng ký"));
      if (idx !== -1) updatedChecklist[idx].checked = true;
    }
    if (type === 'cccd') {
      const idx = updatedChecklist.findIndex(item => item.label.includes("CCCD"));
      if (idx !== -1) updatedChecklist[idx].checked = true;
    }
    if (type === 'contract') {
      const idx = updatedChecklist.findIndex(item => item.label.includes("Hợp đồng") || item.label.includes("Văn bản"));
      if (idx !== -1) updatedChecklist[idx].checked = true;
    }
    if (type === 'engine_no') {
      const idx = updatedChecklist.findIndex(item => item.label.includes("chà số"));
      if (idx !== -1) updatedChecklist[idx].checked = true;
    }

    updated.checklist = updatedChecklist;
    onUpdateRecord(updated);
  };

  // Remove document
  const handleRemoveDoc = (index) => {
    const updatedDocs = [...record.documents];
    updatedDocs.splice(index, 1);
    const updated = {
      ...record,
      documents: updatedDocs
    };
    onUpdateRecord(updated);
  };

  const balance = record.priceQuote - record.paidAmount;
  let paymentStatus = 'Chưa thanh toán';
  if (record.paidAmount >= record.priceQuote) paymentStatus = 'Đã thanh toán đủ';
  else if (record.paidAmount > 0) paymentStatus = 'Đã cọc một phần';

  return (
    <div className="record-detail-container animated-fade-in" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Detail Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button className="btn btn-secondary btn-icon-only" onClick={() => setTab('list')}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ margin: 0, fontSize: '20px', fontFamily: 'var(--font-mono)' }}>{record.id}</h2>
              <span className={`badge ${record.risk === 'Xanh' ? 'badge-risk-green' : record.risk === 'Vàng' ? 'badge-risk-yellow' : 'badge-risk-red'}`}>
                {record.risk}
              </span>
            </div>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>
              Khách hàng: <strong>{record.customerName}</strong> ({record.phone}) | Ngày nhập: {record.createdAt}
              {record.completedAt && ` | Ngày hoàn thành: ${record.completedAt}`}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={() => onPrint(record)}>
            <Printer size={16} /> Báo giá / Hóa đơn
          </button>
          
          <button 
            className="btn btn-secondary" 
            onClick={handleDelete}
            style={{ 
              background: 'rgba(239, 68, 68, 0.08)', 
              color: '#ef4444', 
              borderColor: 'rgba(239, 68, 68, 0.2)' 
            }}
          >
            <Trash2 size={16} /> Xóa hồ sơ
          </button>
          
          {/* Quick status change buttons */}
          {currentStepIndex < pipelineStates.length - 1 && (
            <button className="btn btn-primary" onClick={() => handleUpdateStatus(pipelineStates[currentStepIndex + 1])}>
              Tiến độ: {pipelineStates[currentStepIndex + 1]} →
            </button>
          )}
          
          {record.status === 'Hoàn thành' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--risk-green)', fontWeight: '600', fontSize: '14px', background: 'var(--risk-green-bg)', padding: '8px 16px', borderRadius: '6px', border: '1px solid var(--risk-green-border)' }}>
              <CheckCircle2 size={16} /> Hồ sơ hoàn tất
            </div>
          )}
        </div>
      </div>

      {/* Progress Pipeline Tracker */}
      <div className="card" style={{ padding: '24px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', width: '100%' }}>
          
          {/* Background Connecting Line */}
          <div style={{ 
            position: 'absolute', 
            top: '15px', 
            left: '0', 
            right: '0', 
            height: '4px', 
            background: 'var(--border-color)', 
            zIndex: 1 
          }} />
          
          {/* Foreground Active Connecting Line */}
          <div style={{ 
            position: 'absolute', 
            top: '15px', 
            left: '0', 
            width: `${(currentStepIndex / (pipelineStates.length - 1)) * 100}%`, 
            height: '4px', 
            background: 'var(--brand-color)', 
            zIndex: 2,
            transition: 'width 0.3s ease'
          }} />

          {pipelineStates.map((state, idx) => {
            const isCompleted = idx < currentStepIndex;
            const isActive = idx === currentStepIndex;
            
            let circleBg = 'var(--bg-secondary)';
            let borderCol = 'var(--border-color)';
            let iconCol = 'var(--text-tertiary)';
            
            if (isCompleted) {
              circleBg = 'var(--brand-color)';
              borderCol = 'var(--brand-color)';
              iconCol = '#fff';
            } else if (isActive) {
              circleBg = 'var(--bg-primary)';
              borderCol = 'var(--brand-color)';
              iconCol = 'var(--brand-color)';
            }

            return (
              <div 
                key={state} 
                onClick={() => handleUpdateStatus(state)}
                style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  zIndex: 3, 
                  width: '120px', 
                  cursor: 'pointer' 
                }}
              >
                <div style={{ 
                  width: '32px', 
                  height: '32px', 
                  borderRadius: '50%', 
                  background: circleBg, 
                  border: `2px solid ${borderCol}`, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  fontWeight: '700',
                  color: iconCol,
                  fontSize: '13px',
                  boxShadow: isActive ? 'var(--shadow-glow)' : 'none',
                  transition: 'all 0.2s ease'
                }}>
                  {isCompleted ? '✓' : idx + 1}
                </div>
                <span style={{ 
                  marginTop: '10px', 
                  fontSize: '12px', 
                  fontWeight: isActive ? '600' : '400', 
                  color: isActive ? 'var(--brand-color)' : isCompleted ? 'var(--text-primary)' : 'var(--text-tertiary)',
                  textAlign: 'center'
                }}>
                  {state}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Info Grid */}
      <div className="grid-2-1" style={{ gap: '20px', alignItems: 'stretch' }}>
        
        {/* Left Column: Vehicle Info & Documents */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Vehicle Info */}
          <div className="card">
            <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', fontSize: '15px' }}>
              Thông Tin Xe Cơ Giới
            </h3>
            
            <div className="grid-3-col" style={{ gap: '16px', fontSize: '13px' }}>
              <div>
                <span style={{ color: 'var(--text-tertiary)' }}>Hãng xe / Dòng xe:</span>
                <div style={{ fontWeight: '600', marginTop: '4px', fontSize: '14px' }}>
                  {record.vehicleInfo?.brand} {record.vehicleInfo?.model} {record.vehicleCount > 1 ? `[Lô ${record.vehicleCount} xe]` : ''}
                </div>
              </div>
              <div>
                <span style={{ color: 'var(--text-tertiary)' }}>Biển kiểm soát:</span>
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: '600', marginTop: '4px', color: 'var(--brand-color)', fontSize: '14px' }}>
                  {record.vehicleInfo?.plateNumber || 'Chưa bấm biển'}
                </div>
              </div>
              <div>
                <span style={{ color: 'var(--text-tertiary)' }}>Đời xe / Xuất xứ:</span>
                <div style={{ fontWeight: '500', marginTop: '4px' }}>
                  {record.vehicleInfo?.year} ({record.vehicleInfo?.origin})
                </div>
              </div>

              <div>
                <span style={{ color: 'var(--text-tertiary)' }}>Số khung xe:</span>
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: '500', marginTop: '4px' }}>
                  {record.vehicleInfo?.frameNo}
                </div>
              </div>
              <div>
                <span style={{ color: 'var(--text-tertiary)' }}>Số máy xe:</span>
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: '500', marginTop: '4px' }}>
                  {record.vehicleInfo?.engineNo}
                </div>
              </div>
              <div>
                <span style={{ color: 'var(--text-tertiary)' }}>Màu sơn / Dung tích:</span>
                <div style={{ fontWeight: '500', marginTop: '4px' }}>
                  {record.vehicleInfo?.color} / {record.vehicleInfo?.capacity || 'N/A'}
                </div>
              </div>

              <div>
                <span style={{ color: 'var(--text-tertiary)' }}>Đăng kiểm hết hạn:</span>
                <div style={{ fontWeight: '500', marginTop: '4px', color: record.vehicleInfo?.inspectionExpiry === '2026-06-09' ? 'var(--risk-red)' : 'var(--text-primary)' }}>
                  {record.vehicleInfo?.inspectionExpiry}
                </div>
              </div>
              <div>
                <span style={{ color: 'var(--text-tertiary)' }}>Số đời chủ xe:</span>
                <div style={{ fontWeight: '500', marginTop: '4px' }}>
                  Đã qua {record.vehicleInfo?.ownersCount} đời chủ
                </div>
              </div>
              <div>
                <span style={{ color: 'var(--text-tertiary)' }}>Chính chủ giao dịch:</span>
                <div style={{ fontWeight: '500', marginTop: '4px' }}>
                  {record.vehicleInfo?.isOwner ? 'Đúng chính chủ' : 'Mua lại / Thừa kế/Ủy quyền'}
                </div>
              </div>
            </div>
            
            <div style={{ marginTop: '16px', background: 'var(--bg-primary)', padding: '12px', borderRadius: '6px', fontSize: '13px', border: '1px solid var(--border-color)' }}>
              <span style={{ color: 'var(--text-tertiary)', fontWeight: '500' }}>Chi tiết ca hồ sơ:</span>
              <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)' }}>{record.vehicleInfo?.notes || 'Không có ghi chú thêm.'}</p>
            </div>
          </div>

          {/* Checklist & Files */}
          <div className="card">
            <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', fontSize: '15px' }}>
              Hồ Sơ Vật Lý & Tài Liệu Yêu Cầu
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
              
              {/* Checklist details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', fontWeight: '600' }}>DANH MỤC GIẤY TỜ CẦN THU</span>
                {record.checklist.map((item, index) => (
                  <div 
                    key={index} 
                    onClick={() => handleToggleChecklist(index)}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '10px', 
                      cursor: 'pointer',
                      fontSize: '13px',
                      padding: '4px 0'
                    }}
                  >
                    {item.checked ? (
                      <CheckSquare size={16} style={{ color: 'var(--brand-color)' }} />
                    ) : (
                      <Square size={16} style={{ color: 'var(--text-tertiary)' }} />
                    )}
                    <span style={{ 
                      color: item.checked ? 'var(--text-primary)' : 'var(--text-secondary)',
                      textDecoration: item.checked ? 'line-through' : 'none',
                      transition: 'all 0.15s ease'
                    }}>
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Upload simulation */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderLeft: '1px solid var(--border-color)', paddingLeft: '20px' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', fontWeight: '600' }}>HÌNH ẢNH SCANS / HỒ SƠ ĐÃ NẠP ({record.documents?.length || 0})</span>
                
                {/* Simulated file triggers */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '11px', flex: '1 0 45%' }} onClick={() => handleSimulateUpload('cavet')}>
                    + Nạp Cavet
                  </button>
                  <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '11px', flex: '1 0 45%' }} onClick={() => handleSimulateUpload('cccd')}>
                    + Nạp CCCD
                  </button>
                  <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '11px', flex: '1 0 45%' }} onClick={() => handleSimulateUpload('contract')}>
                    + Nạp HĐMB
                  </button>
                  <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '11px', flex: '1 0 45%' }} onClick={() => handleSimulateUpload('engine_no')}>
                    + Nạp Ảnh Số Khung/Máy
                  </button>
                </div>

                {/* Uploaded Documents List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px', maxHeight: '160px', overflowY: 'auto' }}>
                  {(!record.documents || record.documents.length === 0) ? (
                    <div style={{ padding: '12px', border: '1px dashed var(--border-color)', borderRadius: '6px', textAlign: 'center', fontSize: '12px', color: 'var(--text-tertiary)' }}>
                      Chưa nạp ảnh scan hồ sơ
                    </div>
                  ) : (
                    record.documents.map((doc, idx) => (
                      <div 
                        key={idx} 
                        style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'space-between', 
                          padding: '8px 12px', 
                          background: 'var(--bg-primary)', 
                          border: '1px solid var(--border-color)', 
                          borderRadius: '6px',
                          fontSize: '12px'
                        }}
                      >
                        <a href={doc.url} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--brand-color)', textDecoration: 'none' }}>
                          <FileImage size={14} />
                          <span style={{ maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {doc.name}
                          </span>
                        </a>
                        <button style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: 0 }} onClick={() => handleRemoveDoc(idx)}>
                          <X size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          </div>

        </div>
        
        {/* Right Column: Billing & Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Financial summary card */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '4px' }}>
              <h3 style={{ margin: 0, fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CreditCard size={18} style={{ color: 'var(--brand-color)' }} />
                Thanh Toán & Hóa Đơn
              </h3>
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={handleOpenEditQuote}
                style={{ padding: '4px 8px', fontSize: '11px', height: '28px', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <Edit2 size={12} /> Sửa báo giá
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: record.selectedServices ? '1px dashed var(--border-color)' : 'none', paddingBottom: record.selectedServices ? '8px' : '0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-tertiary)' }}>Phí dịch vụ:</span>
                  <span>{record.serviceFee.toLocaleString('vi-VN')} đ</span>
                </div>
                {record.selectedServices && record.selectedServices.map((s, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)', paddingLeft: '10px' }}>
                    <span>• {s.serviceName} (x{s.quantity}):</span>
                    <span>{(s.unitPrice * s.quantity).toLocaleString('vi-VN')} đ</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-tertiary)' }}>Lệ phí nhà nước:</span>
                <span>{record.stateFee.toLocaleString('vi-VN')} đ</span>
              </div>
              {record.penalties > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--risk-red)' }}>
                  <span>Phạt chậm đăng ký:</span>
                  <span>+{record.penalties.toLocaleString('vi-VN')} đ</span>
                </div>
              )}
              {record.extraCosts > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Chi phí phát sinh (Cà số...):</span>
                  <span>+{record.extraCosts.toLocaleString('vi-VN')} đ</span>
                </div>
              )}
              {record.discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--risk-green)' }}>
                  <span>Chiết khấu:</span>
                  <span>-{record.discount.toLocaleString('vi-VN')} đ</span>
                </div>
              )}
              
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '8px', margin: '8px 0 0 0', display: 'flex', justifyContent: 'space-between', fontSize: '15px', fontWeight: '700' }}>
                <span>Tổng báo giá:</span>
                <span style={{ color: 'var(--brand-color)' }}>{record.priceQuote.toLocaleString('vi-VN')} đ</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--risk-green)', fontWeight: '600' }}>
                <span>Đã thanh toán:</span>
                <span>{record.paidAmount.toLocaleString('vi-VN')} đ</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '600', color: balance > 0 ? 'var(--risk-yellow)' : 'var(--risk-green)' }}>
                <span>Còn lại phải thu:</span>
                <span>{balance.toLocaleString('vi-VN')} đ</span>
              </div>
            </div>

            {/* Log payment form */}
            {balance > 0 && (
              <form onSubmit={handleLogPayment} style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px', display: 'flex', gap: '8px' }}>
                <div style={{ position: 'relative', flexGrow: 1 }}>
                  <input 
                    type="number" 
                    className="form-control" 
                    placeholder="Nhập số tiền..." 
                    value={paymentInput}
                    onChange={e => setPaymentInput(e.target.value)}
                    style={{ fontSize: '13px', padding: '8px' }}
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 12px', fontSize: '12px' }}>
                  Ghi thu
                </button>
              </form>
            )}
          </div>

          {/* Actual Financial Card for Completed Records */}
          {record.status === 'Hoàn thành' && (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '14px', borderLeft: '4px solid var(--risk-green)', background: 'rgba(16, 185, 129, 0.02)' }}>
              <h3 style={{ margin: 0, fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--risk-green)' }}>
                <CheckCircle2 size={18} />
                Kế Toán Thực Tế (Doanh Thu Thực)
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                <div>
                  <label className="form-label" style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '4px', display: 'block' }}>
                    Tổng thu thực tế (Khách trả thực tế) (VNĐ)
                  </label>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={actualRevenue} 
                    onChange={e => setActualRevenue(parseFloat(e.target.value) || 0)} 
                    style={{ height: '34px', fontSize: '13px' }}
                  />
                </div>
                
                <div>
                  <label className="form-label" style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '4px', display: 'block' }}>
                    Tổng chi thực tế (Lệ phí + các chi phí khác) (VNĐ)
                  </label>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={actualCost} 
                    onChange={e => setActualCost(parseFloat(e.target.value) || 0)} 
                    style={{ height: '34px', fontSize: '13px' }}
                  />
                </div>

                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '10px', marginTop: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: '600', fontSize: '12px' }}>Lợi nhuận thực tế:</span>
                  <span style={{ fontWeight: '800', fontSize: '15px', color: (actualRevenue - actualCost) >= 0 ? 'var(--risk-green)' : 'var(--risk-red)' }}>
                    {(actualRevenue - actualCost).toLocaleString('vi-VN')} đ
                  </span>
                </div>

                <button 
                  type="button" 
                  className="btn btn-primary" 
                  style={{ width: '100%', fontSize: '12px', background: 'var(--risk-green)', borderColor: 'var(--risk-green)', color: '#fff', fontWeight: '600', height: '34px' }}
                  onClick={() => {
                    const profit = actualRevenue - actualCost;
                    const updated = {
                      ...record,
                      actualRevenue,
                      actualCost,
                      actualProfit: profit
                    };
                    onUpdateRecord(updated);
                    alert("Đã lưu số liệu kế toán thực tế thành công!");
                  }}
                >
                  Lưu Số Liệu Kế Toán
                </button>
              </div>
            </div>
          )}

          {/* Edit Price Quote Modal */}
          {isEditingQuote && (
            <div style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.7)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
              padding: '20px'
            }}>
              <div className="card" style={{
                width: '100%',
                maxWidth: '650px',
                maxHeight: '90vh',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                padding: '24px',
                borderRadius: '12px',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                  <h3 style={{ margin: 0, fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Calculator size={18} style={{ color: 'var(--brand-color)' }} />
                    Chỉnh sửa Báo giá & Chi phí
                  </h3>
                  <button className="btn btn-secondary btn-icon-only" style={{ height: '32px', width: '32px' }} onClick={() => setIsEditingQuote(false)}>
                    <X size={16} />
                  </button>
                </div>

                {/* Services list inside modal */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <label style={{ fontWeight: '600', fontSize: '13px' }}>Danh sách dịch vụ:</label>
                  {editedServices.map((service, idx) => {
                    return (
                      <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'center', background: 'var(--bg-primary)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
                        <div style={{ flex: '2 1 200px' }}>
                          <div style={{ fontWeight: '600', fontSize: '13px' }}>{service.serviceName || service.name}</div>
                        </div>
                        <div style={{ width: '120px' }}>
                          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '2px' }}>Đơn giá (đ)</span>
                          <input 
                            type="number" 
                            className="form-control" 
                            value={service.unitPrice} 
                            onChange={e => {
                              const price = parseFloat(e.target.value) || 0;
                              setEditedServices(prev => prev.map((s, i) => i === idx ? { ...s, unitPrice: price } : s));
                            }}
                            style={{ height: '30px', fontSize: '12px' }}
                          />
                        </div>
                        <div style={{ width: '70px' }}>
                          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '2px' }}>Số lượng</span>
                          <input 
                            type="number" 
                            className="form-control" 
                            min={1}
                            value={service.quantity} 
                            onChange={e => {
                              const qty = parseInt(e.target.value) || 1;
                              setEditedServices(prev => prev.map((s, i) => i === idx ? { ...s, quantity: qty } : s));
                            }}
                            style={{ height: '30px', fontSize: '12px', textAlign: 'center' }}
                          />
                        </div>
                        <button 
                          type="button" 
                          className="btn btn-secondary" 
                          onClick={() => {
                            if (editedServices.length <= 1) {
                              alert("Hồ sơ phải có ít nhất một dịch vụ!");
                              return;
                            }
                            setEditedServices(prev => prev.filter((_, i) => i !== idx));
                          }}
                          style={{ height: '30px', padding: '0 8px', color: 'var(--risk-red)', background: 'rgba(239, 68, 68, 0.05)', borderColor: 'rgba(239, 68, 68, 0.2)', alignSelf: 'flex-end', marginBottom: '2px' }}
                        >
                          Xóa
                        </button>
                      </div>
                    );
                  })}

                  {/* Add service dropdown inside modal */}
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '6px' }}>
                    <select 
                      className="form-control" 
                      value="" 
                      onChange={e => {
                        const id = e.target.value;
                        if (!id) return;
                        if (editedServices.some(s => s.serviceId === id || s.id === id)) {
                          alert("Dịch vụ này đã được chọn!");
                          return;
                        }
                        const serviceDef = services.find(s => s.id === id);
                        if (serviceDef) {
                          const categoryData = serviceDef.categories[record.vehicleType];
                          setEditedServices(prev => [
                            ...prev,
                            {
                              serviceId: serviceDef.id,
                              serviceName: serviceDef.name,
                              unitPrice: categoryData ? categoryData.serviceFee : 0,
                              quantity: 1
                            }
                          ]);
                        }
                        e.target.value = "";
                      }}
                      style={{ height: '32px', fontSize: '12px', background: 'var(--bg-primary)' }}
                    >
                      <option value="">-- Thêm dịch vụ khác vào hồ sơ --</option>
                      {services.filter(s => !editedServices.some(selected => selected.serviceId === s.id || selected.id === s.id)).map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Fees Grid inside modal */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '8px' }}>
                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '12px' }}>Lệ phí nhà nước (VNĐ)</label>
                    <input type="number" className="form-control" value={editedStateFee} onChange={e => setEditedStateFee(parseFloat(e.target.value) || 0)} style={{ height: '34px', fontSize: '13px' }} />
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '12px' }}>Phạt chậm sang tên (VNĐ)</label>
                    <input type="number" className="form-control" value={editedPenalties} onChange={e => setEditedPenalties(parseFloat(e.target.value) || 0)} style={{ height: '34px', fontSize: '13px' }} />
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '12px' }}>Chi phí chà số/Khác (VNĐ)</label>
                    <input type="number" className="form-control" value={editedExtraCosts} onChange={e => setEditedExtraCosts(parseFloat(e.target.value) || 0)} style={{ height: '34px', fontSize: '13px' }} />
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '12px' }}>Chiết khấu/Giảm giá (VNĐ)</label>
                    <input type="number" className="form-control" value={editedDiscount} onChange={e => setEditedDiscount(parseFloat(e.target.value) || 0)} style={{ height: '34px', fontSize: '13px' }} />
                  </div>
                </div>

                {/* Calculation breakdown */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(249, 115, 22, 0.05)', border: '1px dashed var(--brand-color)', borderRadius: '8px', marginTop: '12px' }}>
                  <span style={{ fontWeight: '600', fontSize: '13px' }}>TỔNG BÁO GIÁ ĐÃ ĐIỀU CHỈNH:</span>
                  <span style={{ fontWeight: '800', fontSize: '18px', color: 'var(--brand-color)' }}>
                    {(
                      editedServices.reduce((sum, s) => sum + (s.unitPrice * s.quantity), 0) +
                      editedStateFee + editedPenalties + editedExtraCosts - editedDiscount
                    ).toLocaleString('vi-VN')} VNĐ
                  </span>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '12px' }}>
                  <button type="button" className="btn btn-secondary" style={{ height: '36px' }} onClick={() => setIsEditingQuote(false)}>
                    Hủy bỏ
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-primary" 
                    style={{ height: '36px', minWidth: '120px' }}
                    onClick={() => {
                      const totalEditedServiceFee = editedServices.reduce((sum, s) => sum + (s.unitPrice * s.quantity), 0);
                      const totalEditedQuote = totalEditedServiceFee + editedStateFee + editedPenalties + editedExtraCosts - editedDiscount;

                      const combinedServiceId = editedServices.map(s => s.serviceId || s.id).join(', ');
                      const combinedServiceName = editedServices.map(s => `${s.serviceName || s.name} (x${s.quantity})`).join(' + ');

                      // Build default checklist combined from all selected services
                      const combinedChecklist = [];
                      const checklistSet = new Set();
                      
                      editedServices.forEach(s => {
                        const serviceDef = services.find(def => def.id === (s.serviceId || s.id));
                        if (serviceDef && serviceDef.checklist) {
                          serviceDef.checklist.forEach(item => {
                            if (!checklistSet.has(item)) {
                              checklistSet.add(item);
                              combinedChecklist.push({
                                label: item,
                                checked: record.checklist.find(oldItem => oldItem.label === item)?.checked || false
                              });
                            }
                          });
                        }
                      });

                      const updated = {
                        ...record,
                        serviceId: combinedServiceId,
                        serviceName: combinedServiceName,
                        serviceFee: totalEditedServiceFee,
                        stateFee: editedStateFee,
                        penalties: editedPenalties,
                        extraCosts: editedExtraCosts,
                        discount: editedDiscount,
                        priceQuote: totalEditedQuote,
                        selectedServices: editedServices.map(s => ({
                          serviceId: s.serviceId || s.id,
                          serviceName: s.serviceName || s.name,
                          unitPrice: s.unitPrice,
                          quantity: s.quantity,
                          subtotal: s.unitPrice * s.quantity
                        })),
                        checklist: combinedChecklist.length > 0 ? combinedChecklist : record.checklist
                      };
                      onUpdateRecord(updated);
                      setIsEditingQuote(false);
                    }}
                  >
                    Cập nhật báo giá
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Risk assessment card */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ margin: 0, fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={16} style={{ color: 'var(--brand-color)' }} />
              Báo Cáo Rủi Ro
            </h3>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {record.risk === 'Xanh' && <ShieldCheck size={18} style={{ color: 'var(--risk-green)' }} />}
              {record.risk === 'Vàng' && <Shield size={18} style={{ color: 'var(--risk-yellow)' }} />}
              {record.risk === 'Đỏ' && <ShieldAlert size={18} style={{ color: 'var(--risk-red)' }} />}
              <span className={`badge ${record.risk === 'Xanh' ? 'badge-risk-green' : record.risk === 'Vàng' ? 'badge-risk-yellow' : 'badge-risk-red'}`}>
                Rủi ro {record.risk}
              </span>
            </div>

            {record.riskReasons?.length > 0 ? (
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {record.riskReasons.map((r, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                    <AlertCircle size={12} style={{ color: record.risk === 'Đỏ' ? 'var(--risk-red)' : 'var(--risk-yellow)', marginTop: '2px', flexShrink: 0 }} />
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--risk-green)' }}>
                ✓ Không có điểm rủi ro cần lưu ý.
              </p>
            )}
          </div>

          {/* Internal notes and handler */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ margin: 0, fontSize: '15px' }}>Quản Trị Nội Bộ</h3>
            
            <div className="form-group">
              <label className="form-label">Nhân sự phụ trách</label>
              <select className="form-control" value={assignee} onChange={e => setAssignee(e.target.value)}>
                <option value="Định">Sài Gòn Motor / Định</option>
                <option value="NV Sale 1">NV Sale 1</option>
                <option value="NV Sale 2">NV Sale 2</option>
                <option value="Cộng tác viên">Cộng tác viên</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Ghi nhận thêm thông tin</label>
              <textarea 
                className="form-control" 
                rows={2} 
                placeholder="Nhập cập nhật tiến độ mới..." 
                value={newNote}
                onChange={e => setNewNote(e.target.value)}
                style={{ fontSize: '13px' }}
              />
            </div>

            <button className="btn btn-secondary" style={{ width: '100%', fontSize: '12px' }} onClick={handleUpdateNotes}>
              Lưu Ghi Chú & Phụ Trách
            </button>
            
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '10px', marginTop: '10px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', fontWeight: '600' }}>NHẬT KÝ CHI TIẾT</span>
              <pre style={{ 
                margin: '6px 0 0 0', 
                fontSize: '11px', 
                fontFamily: 'var(--font-mono)', 
                background: 'var(--bg-primary)', 
                padding: '8px', 
                borderRadius: '4px',
                border: '1px solid var(--border-color)',
                whiteSpace: 'pre-wrap',
                maxHeight: '120px',
                overflowY: 'auto',
                color: 'var(--text-secondary)'
              }}>
                {record.notes || 'Chưa có nhật ký hoạt động.'}
              </pre>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
