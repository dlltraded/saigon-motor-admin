import React, { useState } from 'react';
import { Settings, Plus, Edit2, Trash2, X, Save, AlertCircle } from 'lucide-react';

export default function ServiceManager({ services, onAddService, onUpdateService, onDeleteService }) {
  const [isEditing, setIsEditing] = useState(false);
  const [currentService, setCurrentService] = useState(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [motoFee, setMotoFee] = useState(0);
  const [motoStateFee, setMotoStateFee] = useState('');
  const [autoFee, setAutoFee] = useState(0);
  const [autoStateFee, setAutoStateFee] = useState('');
  const [checklistText, setChecklistText] = useState(''); // Comma separated

  const handleOpenForm = (service = null) => {
    if (service) {
      setCurrentService(service);
      setFormName(service.name);
      setFormDesc(service.description);
      setMotoFee(service.categories?.['Xe máy']?.serviceFee || 0);
      setMotoStateFee(service.categories?.['Xe máy']?.stateFee || '');
      setAutoFee(service.categories?.['Ô tô']?.serviceFee || 0);
      setAutoStateFee(service.categories?.['Ô tô']?.stateFee || '');
      setChecklistText(service.checklist ? service.checklist.join('\n') : '');
    } else {
      setCurrentService(null);
      setFormName('');
      setFormDesc('');
      setMotoFee(0);
      setMotoStateFee('');
      setAutoFee(0);
      setAutoStateFee('');
      setChecklistText('');
    }
    setIsEditing(true);
  };

  const handleCloseForm = () => {
    setIsEditing(false);
    setCurrentService(null);
  };

  const handleSave = () => {
    if (!formName.trim()) {
      alert("Vui lòng nhập tên dịch vụ!");
      return;
    }

    const newService = {
      id: currentService ? currentService.id : `service_${Date.now()}`,
      name: formName,
      description: formDesc,
      categories: {
        "Xe máy": {
          serviceFee: Number(motoFee),
          stateFee: motoStateFee
        },
        "Ô tô": {
          serviceFee: Number(autoFee),
          stateFee: autoStateFee
        }
      },
      checklist: checklistText.split('\n').map(item => item.trim()).filter(item => item !== '')
    };

    if (currentService) {
      onUpdateService(newService);
    } else {
      onAddService(newService);
    }
    handleCloseForm();
  };

  const handleDelete = (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa dịch vụ này? Hành động này không thể hoàn tác.")) {
      onDeleteService(id);
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Settings size={22} style={{ color: 'var(--brand-color)' }} />
          Quản Lý Danh Mục Dịch Vụ
        </h2>
        <button 
          className="btn btn-primary" 
          onClick={() => handleOpenForm()}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--brand-color)', border: 'none' }}
        >
          <Plus size={16} /> Thêm Dịch Vụ Mới
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {services.map(service => (
          <div key={service.id} style={{ 
            background: 'var(--bg-secondary)', 
            border: '1px solid var(--border-color)', 
            borderRadius: '8px', 
            padding: '20px',
            position: 'relative'
          }}>
            <div style={{ position: 'absolute', top: '20px', right: '20px', display: 'flex', gap: '8px' }}>
              <button 
                onClick={() => handleOpenForm(service)}
                style={{ background: 'transparent', border: '1px solid var(--border-color)', padding: '6px', borderRadius: '4px', cursor: 'pointer', color: 'var(--text-secondary)' }}
                title="Sửa dịch vụ"
              >
                <Edit2 size={16} />
              </button>
              <button 
                onClick={() => handleDelete(service.id)}
                style={{ background: 'transparent', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '6px', borderRadius: '4px', cursor: 'pointer', color: 'var(--risk-red)' }}
                title="Xóa dịch vụ"
              >
                <Trash2 size={16} />
              </button>
            </div>

            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '4px', color: 'var(--text-primary)', paddingRight: '80px' }}>
              {service.name}
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '16px' }}>
              {service.description || 'Chưa có mô tả'}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
              {/* Ô tô pricing */}
              <div style={{ background: 'var(--bg-primary)', padding: '12px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '8px' }}>Dành cho Ô tô</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                  <span style={{ color: 'var(--text-tertiary)' }}>Phí dịch vụ:</span>
                  <span style={{ fontWeight: '600', color: 'var(--brand-color)' }}>
                    {service.categories?.['Ô tô']?.serviceFee?.toLocaleString('vi-VN')} đ
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: 'var(--text-tertiary)' }}>Lệ phí nhà nước:</span>
                  <span style={{ fontWeight: '500', textAlign: 'right', maxWidth: '60%' }}>
                    {service.categories?.['Ô tô']?.stateFee || 'N/A'}
                  </span>
                </div>
              </div>

              {/* Xe máy pricing */}
              <div style={{ background: 'var(--bg-primary)', padding: '12px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '8px' }}>Dành cho Xe máy</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                  <span style={{ color: 'var(--text-tertiary)' }}>Phí dịch vụ:</span>
                  <span style={{ fontWeight: '600', color: 'var(--brand-color)' }}>
                    {service.categories?.['Xe máy']?.serviceFee?.toLocaleString('vi-VN')} đ
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: 'var(--text-tertiary)' }}>Lệ phí nhà nước:</span>
                  <span style={{ fontWeight: '500', textAlign: 'right', maxWidth: '60%' }}>
                    {service.categories?.['Xe máy']?.stateFee || 'N/A'}
                  </span>
                </div>
              </div>
            </div>
            
            {service.checklist && service.checklist.length > 0 && (
              <div style={{ marginTop: '16px', fontSize: '12px' }}>
                <span style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>Checklist hồ sơ mẫu: </span>
                <span style={{ color: 'var(--text-tertiary)' }}>{service.checklist.join(', ')}</span>
              </div>
            )}
          </div>
        ))}

        {services.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', background: 'var(--bg-secondary)', borderRadius: '8px', border: '1px dashed var(--border-color)', color: 'var(--text-tertiary)' }}>
            Chưa có dịch vụ nào trong hệ thống. Vui lòng thêm dịch vụ.
          </div>
        )}
      </div>

      {/* Form Modal */}
      {isEditing && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: 'var(--bg-primary)',
            width: '100%',
            maxWidth: '600px',
            maxHeight: '90vh',
            borderRadius: '12px',
            overflowY: 'auto',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, background: 'var(--bg-primary)', zIndex: 10 }}>
              <h3 style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>
                {currentService ? 'Sửa thông tin dịch vụ' : 'Thêm dịch vụ mới'}
              </h3>
              <button onClick={handleCloseForm} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Tên dịch vụ *</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formName} 
                  onChange={e => setFormName(e.target.value)}
                  placeholder="VD: Sang tên đổi chủ ô tô..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">Mô tả chi tiết</label>
                <textarea 
                  className="form-control" 
                  value={formDesc} 
                  onChange={e => setFormDesc(e.target.value)}
                  placeholder="Mô tả hoàn cảnh sử dụng dịch vụ này..."
                  rows={2}
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', background: 'var(--bg-secondary)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ gridColumn: '1 / -1', margin: 0, fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Biểu giá Ô tô</h4>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '11px' }}>Phí dịch vụ (VNĐ)</label>
                  <input type="number" className="form-control" value={autoFee} onChange={e => setAutoFee(e.target.value)} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '11px' }}>Lệ phí nhà nước (Ghi chú)</label>
                  <input type="text" className="form-control" value={autoStateFee} onChange={e => setAutoStateFee(e.target.value)} placeholder="VD: 2% trước bạ..." />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', background: 'var(--bg-secondary)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <h4 style={{ gridColumn: '1 / -1', margin: 0, fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Biểu giá Xe máy</h4>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '11px' }}>Phí dịch vụ (VNĐ)</label>
                  <input type="number" className="form-control" value={motoFee} onChange={e => setMotoFee(e.target.value)} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '11px' }}>Lệ phí nhà nước (Ghi chú)</label>
                  <input type="text" className="form-control" value={motoStateFee} onChange={e => setMotoStateFee(e.target.value)} placeholder="VD: 1% trước bạ..." />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Checklist hồ sơ mặc định (Mỗi dòng 1 mục)</label>
                <textarea 
                  className="form-control" 
                  value={checklistText} 
                  onChange={e => setChecklistText(e.target.value)}
                  placeholder="CCCD bên bán&#10;Hợp đồng mua bán&#10;Đăng ký xe gốc..."
                  rows={4}
                  style={{ resize: 'vertical', lineHeight: '1.5' }}
                />
              </div>
            </div>

            <div style={{ padding: '20px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end', gap: '12px', position: 'sticky', bottom: 0, background: 'var(--bg-primary)', borderRadius: '0 0 12px 12px' }}>
              <button className="btn btn-secondary" onClick={handleCloseForm}>Hủy bỏ</button>
              <button className="btn btn-primary" onClick={handleSave} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--brand-color)', border: 'none' }}>
                <Save size={16} /> Lưu Dịch Vụ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
