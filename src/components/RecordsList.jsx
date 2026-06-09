import React, { useState } from 'react';
import { Search, Filter, ShieldAlert, Shield, ShieldCheck, FileText, ChevronRight, Eye } from 'lucide-react';

export default function RecordsList({ records, onSelectRecord, setTab }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  // Filter records
  const filteredRecords = records.filter(r => {
    const matchesSearch = 
      r.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.phone.includes(searchTerm) ||
      (r.vehicleInfo && r.vehicleInfo.plateNumber && r.vehicleInfo.plateNumber.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    const matchesRisk = riskFilter === 'All' || r.risk === riskFilter;
    const matchesType = typeFilter === 'All' || r.vehicleType === typeFilter;

    return matchesSearch && matchesStatus && matchesRisk && matchesType;
  });

  return (
    <div className="records-list-container animated-fade-in" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Header section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '24px' }}>Danh Sách Hồ Sơ Xe</h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
            Quản trị và tìm kiếm chi tiết danh mục hồ sơ đang xử lý
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setTab('create')}>
          + Tạo hồ sơ mới
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', padding: '16px' }}>
        
        {/* Search Input */}
        <div style={{ position: 'relative', flexGrow: 1, minWidth: '240px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
          <input 
            type="text" 
            className="form-control" 
            placeholder="Tìm theo tên KH, SĐT, biển số xe, mã hồ sơ..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '36px' }}
          />
        </div>

        {/* Status Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Trạng thái:</span>
          <select className="form-control" style={{ width: '160px', padding: '8px 12px' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="All">Tất cả trạng thái</option>
            <option value="Tư vấn báo giá">Tư vấn báo giá</option>
            <option value="Tiếp nhận xử lý">Tiếp nhận xử lý</option>
            <option value="Chờ cơ quan Công an">Chờ cơ quan Công an</option>
            <option value="Hoàn thành">Hoàn thành</option>
          </select>
        </div>

        {/* Risk Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Rủi ro:</span>
          <select className="form-control" style={{ width: '140px', padding: '8px 12px' }} value={riskFilter} onChange={e => setRiskFilter(e.target.value)}>
            <option value="All">Tất cả độ rủi ro</option>
            <option value="Xanh">Xanh (An toàn)</option>
            <option value="Vàng">Vàng (Cần duyệt)</option>
            <option value="Đỏ">Đỏ (Rủi ro cao)</option>
          </select>
        </div>

        {/* Vehicle Type Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Loại xe:</span>
          <select className="form-control" style={{ width: '120px', padding: '8px 12px' }} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            <option value="All">Tất cả xe</option>
            <option value="Ô tô">Ô tô</option>
            <option value="Xe máy">Xe máy</option>
          </select>
        </div>
      </div>

      {/* Records Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {filteredRecords.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
            Không tìm thấy hồ sơ nào khớp với điều kiện tìm kiếm.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                  <th style={{ padding: '16px 12px', color: 'var(--text-tertiary)' }}>Mã hồ sơ</th>
                  <th style={{ padding: '16px 12px', color: 'var(--text-tertiary)' }}>Khách hàng</th>
                  <th style={{ padding: '16px 12px', color: 'var(--text-tertiary)' }}>Loại xe & Biển số</th>
                  <th style={{ padding: '16px 12px', color: 'var(--text-tertiary)' }}>Dịch vụ yêu cầu</th>
                  <th style={{ padding: '16px 12px', color: 'var(--text-tertiary)' }}>Thẩm định rủi ro</th>
                  <th style={{ padding: '16px 12px', color: 'var(--text-tertiary)' }}>Doanh thu</th>
                  <th style={{ padding: '16px 12px', color: 'var(--text-tertiary)' }}>Trạng thái</th>
                  <th style={{ padding: '16px 12px', color: 'var(--text-tertiary)', textAlign: 'center' }}>Chi tiết</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((r) => {
                  let riskBadge = 'badge-risk-green';
                  if (r.risk === 'Vàng') riskBadge = 'badge-risk-yellow';
                  if (r.risk === 'Đỏ') riskBadge = 'badge-risk-red';

                  return (
                    <tr 
                      key={r.id} 
                      onClick={() => onSelectRecord(r)}
                      style={{ borderBottom: '1px solid var(--border-color)', cursor: 'pointer' }}
                      className="card-interactive"
                    >
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontFamily: 'var(--font-mono)', fontWeight: '500', fontSize: '13px' }}>{r.id}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginTop: '2px' }}>Nhập: {r.createdAt || 'N/A'}</div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontWeight: '600' }}>{r.customerName}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>{r.phone}</div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontWeight: '500' }}>{r.vehicleType} {r.vehicleInfo?.brand}</div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)' }}>
                          {r.vehicleInfo?.plateNumber || 'Chưa có biển'}
                        </div>
                      </td>
                      <td style={{ padding: '14px 12px', color: 'var(--text-secondary)', maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {r.serviceName}
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <span className={`badge ${riskBadge}`}>{r.risk}</span>
                      </td>
                      <td style={{ padding: '14px 12px', fontWeight: '600' }}>
                        {r.priceQuote.toLocaleString('vi-VN')} đ
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <span className={`badge ${r.status === 'Hoàn thành' ? 'badge-status-completed' : 'badge-status-active'}`}>
                          {r.status}
                        </span>
                        {r.completedAt && (
                          <div style={{ fontSize: '11px', color: 'var(--risk-green)', marginTop: '2px', fontWeight: '500' }}>
                            Xong: {r.completedAt}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '14px 12px', textAlign: 'center' }}>
                        <button className="btn btn-secondary btn-icon-only" style={{ borderRadius: '50%' }}>
                          <Eye size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
