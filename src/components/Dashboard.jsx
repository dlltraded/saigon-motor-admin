import React from 'react';
import { ShieldCheck, ShieldAlert, Shield, FileText, CheckCircle, Clock, AlertTriangle, ArrowRight, DollarSign, Wallet, Percent, Calendar } from 'lucide-react';

export default function Dashboard({ records, onSelectRecord, setTab }) {
  // Compute metrics
  const totalRecords = records.length;
  const greenRecords = records.filter(r => r.risk === 'Xanh').length;
  const yellowRecords = records.filter(r => r.risk === 'Vàng').length;
  const redRecords = records.filter(r => r.risk === 'Đỏ').length;
  
  // Status breakdown
  const statusCounts = {
    'Tư vấn báo giá': 0,
    'Tiếp nhận xử lý': 0,
    'Chờ cơ quan Công an': 0,
    'Hoàn thành': 0
  };
  records.forEach(r => {
    if (statusCounts[r.status] !== undefined) {
      statusCounts[r.status]++;
    }
  });

  // Financial metrics
  let totalRevenue = 0;
  let totalPaid = 0;
  let totalActualRevenue = 0;
  let totalActualCost = 0;
  let totalActualProfit = 0;

  records.forEach(r => {
    totalRevenue += r.priceQuote || 0;
    totalPaid += r.paidAmount || 0;

    if (r.status === 'Hoàn thành') {
      totalActualRevenue += r.actualRevenue !== undefined ? r.actualRevenue : (r.paidAmount || r.priceQuote || 0);
      totalActualCost += r.actualCost !== undefined ? r.actualCost : ((r.stateFee || 0) + (r.extraCosts || 0));
      totalActualProfit += r.actualProfit !== undefined ? r.actualProfit : (
        (r.actualRevenue !== undefined ? r.actualRevenue : (r.paidAmount || r.priceQuote || 0)) -
        (r.actualCost !== undefined ? r.actualCost : ((r.stateFee || 0) + (r.extraCosts || 0)))
      );
    }
  });

  const totalBalance = totalRevenue - totalPaid;
  const collectionRate = totalRevenue > 0 ? Math.round((totalPaid / totalRevenue) * 100) : 0;

  // Group by completed month
  const monthlyStats = {};
  records.forEach(r => {
    if (r.status === 'Hoàn thành' && r.completedAt) {
      const parts = r.completedAt.split('-');
      if (parts.length >= 2) {
        const monthLabel = `Tháng ${parts[1]}/${parts[0]}`;
        if (!monthlyStats[monthLabel]) {
          monthlyStats[monthLabel] = {
            revenue: 0,
            cost: 0,
            profit: 0,
            count: 0
          };
        }
        const actualRev = r.actualRevenue !== undefined ? r.actualRevenue : (r.paidAmount || r.priceQuote || 0);
        const actualCost = r.actualCost !== undefined ? r.actualCost : ((r.stateFee || 0) + (r.extraCosts || 0));
        const actualProfit = r.actualProfit !== undefined ? r.actualProfit : (actualRev - actualCost);

        monthlyStats[monthLabel].revenue += actualRev;
        monthlyStats[monthLabel].cost += actualCost;
        monthlyStats[monthLabel].profit += actualProfit;
        monthlyStats[monthLabel].count += 1;
      }
    }
  });

  const sortedMonths = Object.keys(monthlyStats).sort((a, b) => {
    const aParts = a.replace('Tháng ', '').split('/');
    const bParts = b.replace('Tháng ', '').split('/');
    const yearCompare = bParts[1].localeCompare(aParts[1]);
    if (yearCompare !== 0) return yearCompare;
    return bParts[0].localeCompare(aParts[0]);
  });

  // Generate alerts
  const alerts = [];
  const currentDateStr = "2026-06-09";
  records.forEach(r => {
    // Check if inspection is expired or about to expire
    if (r.vehicleInfo && r.vehicleInfo.inspectionExpiry && r.vehicleInfo.inspectionExpiry !== 'N/A') {
      const expiry = r.vehicleInfo.inspectionExpiry;
      if (expiry === currentDateStr) {
        alerts.push({
          type: 'danger',
          message: `Hồ sơ ${r.id} (${r.customerName}): Đăng kiểm hết hạn hôm nay! (${expiry})`,
          record: r
        });
      } else if (new Date(expiry) < new Date(currentDateStr)) {
        alerts.push({
          type: 'danger',
          message: `Hồ sơ ${r.id} (${r.customerName}): Đăng kiểm ĐÃ HẾT HẠN! (${expiry})`,
          record: r
        });
      }
    }
    // Check if red risk has unpaid balance
    if (r.risk === 'Đỏ' && r.priceQuote - r.paidAmount > 0 && r.status !== 'Hoàn thành') {
      alerts.push({
        type: 'warning',
        message: `Hồ sơ đỏ ${r.id} (${r.customerName}): Còn nợ ${ (r.priceQuote - r.paidAmount).toLocaleString('vi-VN') }đ chưa thu đủ 50% cọc hoặc hoàn tất.`,
        record: r
      });
    }
  });

  // SVG chart parameters
  const chartData = [
    { label: 'Tư vấn báo giá', count: statusCounts['Tư vấn báo giá'], color: '#f59e0b' },
    { label: 'Tiếp nhận xử lý', count: statusCounts['Tiếp nhận xử lý'], color: '#3b82f6' },
    { label: 'Chờ Công an', count: statusCounts['Chờ cơ quan Công an'], color: '#a855f7' },
    { label: 'Hoàn thành', count: statusCounts['Hoàn thành'], color: '#10b981' }
  ].filter(d => d.count > 0);

  // Calculate donut slices
  let cumulativePercent = 0;
  const slices = chartData.map(slice => {
    const percent = slice.count / totalRecords;
    const startPercent = cumulativePercent;
    cumulativePercent += percent;

    // Convert percent to coordinates
    const getCoordinatesForPercent = (percent) => {
      const x = Math.cos(2 * Math.PI * percent);
      const y = Math.sin(2 * Math.PI * percent);
      return [x, y];
    };

    const [startX, startY] = getCoordinatesForPercent(startPercent);
    const [endX, endY] = getCoordinatesForPercent(cumulativePercent);
    const largeArcFlag = percent > 0.5 ? 1 : 0;
    
    // SVG path definition
    const pathData = [
      `M ${startX} ${startY}`,
      `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`,
      `L 0 0`
    ].join(' ');

    return {
      ...slice,
      pathData,
      percent: Math.round(percent * 100)
    };
  });

  return (
    <div className="dashboard-container animated-fade-in" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Page Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '28px', fontFamily: 'var(--font-heading)' }}>Bảng Điều Khiển Tổng Quan</h1>
          <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: 'var(--text-secondary)' }}>
            Hệ thống quản lý tiến độ hồ sơ & dòng tiền - Saigon Motor
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setTab('create')}>
          + Tiếp Nhận Xe Mới
        </button>
      </div>

      {/* KPI Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(249, 115, 22, 0.1)', color: 'var(--brand-color)' }}>
            <FileText size={24} />
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Tổng số hồ sơ</div>
            <div style={{ fontSize: '24px', fontWeight: '700' }}>{totalRecords}</div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '4px solid var(--risk-green)' }}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'var(--risk-green-bg)', color: 'var(--risk-green)' }}>
            <ShieldCheck size={24} />
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Hồ sơ xanh (An toàn)</div>
            <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--risk-green)' }}>{greenRecords}</div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '4px solid var(--risk-yellow)' }}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'var(--risk-yellow-bg)', color: 'var(--risk-yellow)' }}>
            <Shield size={24} />
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Hồ sơ vàng (Cần duyệt)</div>
            <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--risk-yellow)' }}>{yellowRecords}</div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '4px solid var(--risk-red)' }}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'var(--risk-red-bg)', color: 'var(--risk-red)' }}>
            <ShieldAlert size={24} />
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Hồ sơ đỏ (Rủi ro cao)</div>
            <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--risk-red)' }}>{redRecords}</div>
          </div>
        </div>
      </div>

      {/* Main Stats Block */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', alignItems: 'stretch' }}>
        
        {/* Left Column: Financials & Alerts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Financials Box */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <DollarSign size={18} style={{ color: 'var(--brand-color)' }} />
              Quản Trị Doanh Thu & Dòng Tiền
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <div style={{ background: 'var(--bg-primary)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>TỔNG DOANH THU DỰ KIẾN</span>
                <div style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-primary)', marginTop: '4px' }}>
                  {totalRevenue.toLocaleString('vi-VN')} VNĐ
                </div>
              </div>
              <div style={{ background: 'var(--bg-primary)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>ĐÃ THU (CỌC/THANH TOÁN)</span>
                <div style={{ fontSize: '20px', fontWeight: '700', color: 'var(--risk-green)', marginTop: '4px' }}>
                  {totalPaid.toLocaleString('vi-VN')} VNĐ
                </div>
              </div>
              <div style={{ background: 'var(--bg-primary)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>CÒN PHẢI THU</span>
                <div style={{ fontSize: '20px', fontWeight: '700', color: 'var(--brand-color)', marginTop: '4px' }}>
                  {totalBalance.toLocaleString('vi-VN')} VNĐ
                </div>
              </div>
            </div>

            {/* Collection Progress Bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Tỷ lệ thu hồi công nợ</span>
                <span style={{ fontWeight: '600', color: 'var(--risk-green)' }}>{collectionRate}%</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'var(--bg-primary)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${collectionRate}%`, height: '100%', background: 'var(--risk-green)', borderRadius: '4px', transition: 'width 0.5s ease' }}></div>
              </div>
            </div>

            {/* Divider */}
            <div style={{ borderTop: '1px dashed var(--border-color)', margin: '4px 0' }}></div>

            <h3 style={{ margin: 0, fontSize: '15px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Wallet size={18} style={{ color: 'var(--risk-green)' }} />
              Kế Toán Thực Tế (Doanh Thu & Lợi Nhuận Thực)
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <div style={{ background: 'var(--bg-primary)', padding: '14px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>TỔNG THU THỰC TẾ</span>
                <div style={{ fontSize: '18px', fontWeight: '700', color: 'var(--risk-green)', marginTop: '4px' }}>
                  {totalActualRevenue.toLocaleString('vi-VN')} VNĐ
                </div>
              </div>
              <div style={{ background: 'var(--bg-primary)', padding: '14px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>TỔNG CHI THỰC TẾ</span>
                <div style={{ fontSize: '18px', fontWeight: '700', color: 'var(--risk-red)', marginTop: '4px' }}>
                  {totalActualCost.toLocaleString('vi-VN')} VNĐ
                </div>
              </div>
              <div style={{ background: 'var(--bg-primary)', padding: '14px', borderRadius: '8px', border: '1px solid var(--border-color)', borderLeft: '3px solid var(--risk-green)' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>LỢI NHUẬN RÒNG THỰC TẾ</span>
                <div style={{ fontSize: '18px', fontWeight: '700', color: 'var(--risk-green)', marginTop: '4px' }}>
                  {totalActualProfit.toLocaleString('vi-VN')} VNĐ
                </div>
              </div>
            </div>

          </div>

          {/* Monthly Accounting Stats Card */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '15px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={18} style={{ color: 'var(--brand-color)' }} />
              Thống Kê Doanh Thu & Lợi Nhuận Thực Theo Tháng
            </h3>

            {sortedMonths.length === 0 ? (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: '13px' }}>
                Chưa có hồ sơ hoàn thành nào được ghi nhận ngày hoàn thành.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.2fr 1.2fr 1.2fr 0.8fr', gap: '10px', fontSize: '11px', fontWeight: '600', color: 'var(--text-tertiary)', paddingBottom: '6px', borderBottom: '1px solid var(--border-color)' }}>
                  <span>THÁNG</span>
                  <span style={{ textAlign: 'right' }}>THỰC THU</span>
                  <span style={{ textAlign: 'right' }}>THỰC CHI</span>
                  <span style={{ textAlign: 'right' }}>LỢI NHUẬN</span>
                  <span style={{ textAlign: 'center' }}>SỐ HỒ SƠ</span>
                </div>
                {sortedMonths.map(month => {
                  const data = monthlyStats[month];
                  return (
                    <div key={month} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.2fr 1.2fr 1.2fr 0.8fr', gap: '10px', fontSize: '13px', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--border-color)' }}>
                      <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{month}</span>
                      <span style={{ textAlign: 'right', fontWeight: '600', color: 'var(--risk-green)' }}>{data.revenue.toLocaleString('vi-VN')} đ</span>
                      <span style={{ textAlign: 'right', color: 'var(--risk-red)' }}>{data.cost.toLocaleString('vi-VN')} đ</span>
                      <span style={{ textAlign: 'right', fontWeight: '600', color: 'var(--risk-green)' }}>{data.profit.toLocaleString('vi-VN')} đ</span>
                      <span style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>{data.count}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* System Alerts Feed */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px', flexGrow: 1 }}>
            <h3 style={{ margin: 0, fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
              <AlertTriangle size={18} style={{ color: 'var(--risk-yellow)' }} />
              Cảnh Báo Vận Hành Quan Trọng ({alerts.length})
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '200px', overflowY: 'auto' }}>
              {alerts.length === 0 ? (
                <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: '13px' }}>
                  Không có cảnh báo đặc biệt nào. Hệ thống vận hành bình thường!
                </div>
              ) : (
                alerts.map((a, i) => (
                  <div 
                    key={i} 
                    onClick={() => onSelectRecord(a.record)}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between', 
                      padding: '12px', 
                      borderRadius: '6px', 
                      background: a.type === 'danger' ? 'rgba(239, 68, 68, 0.05)' : 'rgba(245, 158, 11, 0.05)',
                      border: `1px solid ${a.type === 'danger' ? 'var(--risk-red-border)' : 'var(--risk-yellow-border)'}`,
                      cursor: 'pointer',
                      fontSize: '13px'
                    }}
                    className="card-interactive"
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ color: a.type === 'danger' ? 'var(--risk-red)' : 'var(--risk-yellow)' }}>
                        <AlertTriangle size={16} />
                      </div>
                      <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{a.message}</span>
                    </div>
                    <ArrowRight size={14} style={{ color: 'var(--text-tertiary)' }} />
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Right Column: Donut Chart Status */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center', justifyContent: 'center' }}>
          <h3 style={{ margin: 0, fontSize: '15px', color: 'var(--text-primary)', width: '100%', textAlign: 'left' }}>
            Trạng Thái Xử Lý Hồ Sơ
          </h3>

          <div style={{ position: 'relative', width: '150px', height: '150px', margin: '10px 0' }}>
            {/* Custom SVG Donut Chart */}
            <svg viewBox="-1.2 -1.2 2.4 2.4" style={{ transform: 'rotate(-90deg)', width: '100%', height: '100%' }}>
              {slices.map((slice, i) => (
                <path
                  key={i}
                  d={slice.pathData}
                  fill={slice.color}
                  stroke="var(--bg-secondary)"
                  strokeWidth="0.04"
                />
              ))}
              {/* Inner cutout for donut effect */}
              <circle r="0.6" fill="var(--bg-secondary)" />
            </svg>
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '24px', fontWeight: '800' }}>{totalRecords}</div>
              <div style={{ fontSize: '10px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Hồ sơ</div>
            </div>
          </div>

          {/* Chart Legend */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
            {chartData.map((d, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: d.color }} />
                  <span style={{ color: 'var(--text-secondary)' }}>{d.label}</span>
                </div>
                <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                  {d.count} ({Math.round((d.count / totalRecords) * 100)}%)
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Bottom Section: Recent records needing attention */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: '16px' }}>Hồ Sơ Cần Xử Lý Gần Đây</h3>
          <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => setTab('list')}>
            Xem tất cả
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                <th style={{ padding: '12px 8px', color: 'var(--text-tertiary)' }}>Mã hồ sơ</th>
                <th style={{ padding: '12px 8px', color: 'var(--text-tertiary)' }}>Khách hàng</th>
                <th style={{ padding: '12px 8px', color: 'var(--text-tertiary)' }}>Loại xe / Biển số</th>
                <th style={{ padding: '12px 8px', color: 'var(--text-tertiary)' }}>Dịch vụ</th>
                <th style={{ padding: '12px 8px', color: 'var(--text-tertiary)' }}>Rủi ro</th>
                <th style={{ padding: '12px 8px', color: 'var(--text-tertiary)' }}>Trạng thái</th>
                <th style={{ padding: '12px 8px', color: 'var(--text-tertiary)' }}>Phụ trách</th>
              </tr>
            </thead>
            <tbody>
              {records.slice(0, 4).map((r) => {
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
                    <td style={{ padding: '12px 8px', fontFamily: 'var(--font-mono)', fontWeight: '500' }}>{r.id}</td>
                    <td style={{ padding: '12px 8px' }}>
                      <div style={{ fontWeight: '500' }}>{r.customerName}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>{r.phone}</div>
                    </td>
                    <td style={{ padding: '12px 8px' }}>
                      <div>{r.vehicleType} {r.vehicleInfo?.brand}</div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-secondary)' }}>
                        {r.vehicleInfo?.plateNumber || 'Chưa có biển'}
                      </div>
                    </td>
                    <td style={{ padding: '12px 8px', color: 'var(--text-secondary)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {r.serviceName}
                    </td>
                    <td style={{ padding: '12px 8px' }}>
                      <span className={`badge ${riskBadge}`}>{r.risk}</span>
                    </td>
                    <td style={{ padding: '12px 8px' }}>
                      <span className={`badge ${r.status === 'Hoàn thành' ? 'badge-status-completed' : 'badge-status-active'}`}>
                        {r.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 8px', color: 'var(--text-secondary)' }}>{r.assignee}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
