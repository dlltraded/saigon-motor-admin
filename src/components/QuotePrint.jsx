import React from 'react';
import { ArrowLeft, Printer, AlertTriangle } from 'lucide-react';

export default function QuotePrint({ record, onClose }) {
  const handlePrintAction = () => {
    window.print();
  };

  const balance = record.priceQuote - record.paidAmount;

  return (
    <div className="quote-print-wrapper animated-fade-in" style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
      
      {/* Control panel (hidden on print) */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', background: 'var(--bg-secondary)', padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
        <button className="btn btn-secondary" onClick={onClose}>
          <ArrowLeft size={16} /> Quay lại chi tiết
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
          <AlertTriangle size={16} style={{ color: 'var(--risk-yellow)' }} />
          <span>Nhấn nút In để lưu thành file PDF hoặc xuất bản giấy.</span>
        </div>
        <button className="btn btn-primary" onClick={handlePrintAction}>
          <Printer size={16} /> In Báo Giá (PDF)
        </button>
      </div>

      {/* The Printable Page Container */}
      <div className="print-container" style={{
        background: '#ffffff',
        color: '#1c1917',
        padding: '40px',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        fontFamily: "'Times New Roman', Times, serif",
        lineHeight: '1.4'
      }}>
        
        {/* State and Brand Header (Decree 30 Standardized format) */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', borderBottom: '2px solid #1c1917', paddingBottom: '16px' }}>
          <div style={{ textAlign: 'center', width: '45%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <img src="/logo.png" alt="368 Group Logo" style={{ height: '48px', marginBottom: '6px', objectFit: 'contain', background: '#fff' }} />
            <div style={{ fontWeight: 'bold', fontSize: '11px', textTransform: 'uppercase', lineHeight: '1.2' }}>CÔNG TY TNHH OTO XE MÁY 368</div>
            <div style={{ fontSize: '10px', color: '#3f3f46', marginTop: '2px' }}>MST: 0316339254</div>
            <div style={{ fontSize: '9px', color: '#71717a', lineHeight: '1.2', maxWidth: '200px', margin: '2px 0 0 0' }}>745 Phạm Văn Đồng, KP 8, P. Hiệp Bình, TP. HCM</div>
            <div style={{ fontSize: '10px', fontStyle: 'italic', marginTop: '6px', borderTop: '1px dashed #ccc', width: '100%', paddingTop: '4px' }}>Số: {record.id}/BG-SM</div>
          </div>
          
          <div style={{ textAlign: 'center', width: '50%' }}>
            <div style={{ fontWeight: 'bold', fontSize: '14px', textTransform: 'uppercase' }}>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
            <div style={{ fontWeight: 'bold', fontSize: '13px', textTransform: 'uppercase', textDecoration: 'underline' }}>Độc lập - Tự do - Hạnh phúc</div>
            <div style={{ fontSize: '11px', fontStyle: 'italic', marginTop: '6px' }}>Đồng Nai, ngày {new Date(record.createdAt).getDate()} tháng {new Date(record.createdAt).getMonth() + 1} năm {new Date(record.createdAt).getFullYear()}</div>
          </div>
        </div>

        {/* Title */}
        <div style={{ textAlign: 'center', margin: '24px 0' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', textTransform: 'uppercase', margin: 0, fontFamily: 'inherit', color: '#000' }}>
            BẢN BÁO GIÁ CHI PHÍ DỊCH VỤ SANG TÊN XE
          </h2>
          <div style={{ fontSize: '13px', fontStyle: 'italic', marginTop: '4px' }}>
            (Áp dụng theo quy chuẩn định danh xe Thông tư 79/2024/TT-BCA)
          </div>
        </div>

        {/* Info Blocks */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px', marginBottom: '20px' }}>
          {record.customerType === 'Doanh nghiệp' ? (
            <>
              <div style={{ textTransform: 'uppercase', fontWeight: 'bold' }}>Kính gửi: {record.companyName}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                <div><strong>Đại diện:</strong> {record.customerName}</div>
                <div><strong>Mã số thuế:</strong> {record.taxCode}</div>
                <div><strong>Số điện thoại:</strong> {record.phone}</div>
                <div><strong>Ngày lập báo giá:</strong> {record.createdAt}</div>
              </div>
            </>
          ) : (
            <>
              <div><strong>Kính gửi Khách hàng:</strong> {record.customerName}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                <div><strong>Số điện thoại:</strong> {record.phone}</div>
                <div><strong>Ngày lập báo giá:</strong> {record.createdAt}</div>
              </div>
            </>
          )}
        </div>

        {/* Vehicle description table */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '6px', textTransform: 'uppercase', borderBottom: '1px solid #ccc', paddingBottom: '4px' }}>
            I. THÔNG TIN PHƯƠNG TIỆN CƠ GIỚI
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <tbody>
              <tr>
                <td style={{ padding: '6px', border: '1px solid #ccc', width: '25%' }}><strong>Loại xe (SL):</strong></td>
                <td style={{ padding: '6px', border: '1px solid #ccc', width: '25%' }}>{record.vehicleType} {record.vehicleCount > 1 ? `(x${record.vehicleCount} xe)` : ''}</td>
                <td style={{ padding: '6px', border: '1px solid #ccc', width: '25%' }}><strong>Nhãn hiệu / Dòng xe:</strong></td>
                <td style={{ padding: '6px', border: '1px solid #ccc', width: '25%' }}>{record.vehicleInfo?.brand} {record.vehicleInfo?.model}</td>
              </tr>
              <tr>
                <td style={{ padding: '6px', border: '1px solid #ccc' }}><strong>Biển số kiểm soát:</strong></td>
                <td style={{ padding: '6px', border: '1px solid #ccc', fontWeight: 'bold' }}>{record.vehicleInfo?.plateNumber || 'Chưa bấm biển'}</td>
                <td style={{ padding: '6px', border: '1px solid #ccc' }}><strong>Năm sản xuất / Xuất xứ:</strong></td>
                <td style={{ padding: '6px', border: '1px solid #ccc' }}>{record.vehicleInfo?.year} / {record.vehicleInfo?.origin}</td>
              </tr>
              <tr>
                <td style={{ padding: '6px', border: '1px solid #ccc' }}><strong>Số khung:</strong></td>
                <td style={{ padding: '6px', border: '1px solid #ccc', fontFamily: 'monospace' }}>{record.vehicleInfo?.frameNo}</td>
                <td style={{ padding: '6px', border: '1px solid #ccc' }}><strong>Số máy:</strong></td>
                <td style={{ padding: '6px', border: '1px solid #ccc', fontFamily: 'monospace' }}>{record.vehicleInfo?.engineNo}</td>
              </tr>
              <tr>
                <td style={{ padding: '6px', border: '1px solid #ccc' }}><strong>Màu sơn:</strong></td>
                <td style={{ padding: '6px', border: '1px solid #ccc' }}>{record.vehicleInfo?.color}</td>
                <td style={{ padding: '6px', border: '1px solid #ccc' }}><strong>Dung tích xy lanh:</strong></td>
                <td style={{ padding: '6px', border: '1px solid #ccc' }}>{record.vehicleInfo?.capacity || 'N/A'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Pricing detailed table */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '6px', textTransform: 'uppercase', borderBottom: '1px solid #ccc', paddingBottom: '4px' }}>
            II. CHI TIẾT BÁO GIÁ DỊCH VỤ & LỆ PHÍ
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: '#f2f2f2' }}>
                <th style={{ padding: '8px 6px', border: '1px solid #ccc', textAlign: 'center', width: '8%' }}>STT</th>
                <th style={{ padding: '8px 6px', border: '1px solid #ccc', textAlign: 'left', width: '55%' }}>Khoản mục chi phí</th>
                <th style={{ padding: '8px 6px', border: '1px solid #ccc', textAlign: 'right', width: '37%' }}>Thành tiền (VNĐ)</th>
              </tr>
            </thead>
            <tbody>
              {record.selectedServices && record.selectedServices.length > 0 ? (
                record.selectedServices.map((item, idx) => (
                  <tr key={item.serviceId || idx}>
                    <td style={{ padding: '6px', border: '1px solid #ccc', textAlign: 'center' }}>1.{idx + 1}</td>
                    <td style={{ padding: '6px', border: '1px solid #ccc' }}>
                      <strong>{item.serviceName}</strong>
                      {item.description && <div style={{ fontSize: '11px', color: '#444', fontStyle: 'italic', marginTop: '2px' }}>{item.description}</div>}
                      <div style={{ fontSize: '11px', color: '#666', marginTop: '2px' }}>
                        Đơn giá: {item.unitPrice.toLocaleString('vi-VN')} đ x Số lượng: {item.quantity} xe
                      </div>
                    </td>
                    <td style={{ padding: '6px', border: '1px solid #ccc', textAlign: 'right' }}>{item.subtotal.toLocaleString('vi-VN')} đ</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td style={{ padding: '6px', border: '1px solid #ccc', textAlign: 'center' }}>1</td>
                  <td style={{ padding: '6px', border: '1px solid #ccc' }}>
                    <strong>Phí dịch vụ trọn gói Saigon Motor</strong>
                    <div style={{ fontSize: '11px', color: '#666', marginTop: '2px' }}>{record.serviceName}</div>
                  </td>
                  <td style={{ padding: '6px', border: '1px solid #ccc', textAlign: 'right' }}>{record.serviceFee.toLocaleString('vi-VN')} đ</td>
                </tr>
              )}
              <tr>
                <td style={{ padding: '6px', border: '1px solid #ccc', textAlign: 'center' }}>2</td>
                <td style={{ padding: '6px', border: '1px solid #ccc' }}>
                  <strong>Lệ phí đăng ký nhà nước (tạm tính)</strong>
                  <div style={{ fontSize: '11px', color: '#666', marginTop: '2px' }}>Phí biển số mới, chứng nhận đăng ký</div>
                </td>
                <td style={{ padding: '6px', border: '1px solid #ccc', textAlign: 'right' }}>{record.stateFee.toLocaleString('vi-VN')} đ</td>
              </tr>
              {record.penalties > 0 && (
                <tr>
                  <td style={{ padding: '6px', border: '1px solid #ccc', textAlign: 'center' }}>3</td>
                  <td style={{ padding: '6px', border: '1px solid #ccc', color: '#b91c1c' }}>
                    <strong>Phạt chậm đăng ký & Hỗ trợ phạt nhanh</strong>
                    <div style={{ fontSize: '11px', color: '#666', marginTop: '2px' }}>Quá hạn quy định 30 ngày theo Nghị định xử phạt</div>
                  </td>
                  <td style={{ padding: '6px', border: '1px solid #ccc', textAlign: 'right', color: '#b91c1c' }}>{record.penalties.toLocaleString('vi-VN')} đ</td>
                </tr>
              )}
              {record.extraCosts > 0 && (
                <tr>
                  <td style={{ padding: '6px', border: '1px solid #ccc', textAlign: 'center' }}>{record.penalties > 0 ? 4 : 3}</td>
                  <td style={{ padding: '6px', border: '1px solid #ccc' }}>
                    <strong>Chi phí phát sinh khác</strong>
                    <div style={{ fontSize: '11px', color: '#666', marginTop: '2px' }}>Chà số khung số máy tận nơi, di chuyển rút hồ sơ ngoại tỉnh</div>
                  </td>
                  <td style={{ padding: '6px', border: '1px solid #ccc', textAlign: 'right' }}>{record.extraCosts.toLocaleString('vi-VN')} đ</td>
                </tr>
              )}
              {record.discount > 0 && (
                <tr>
                  <td style={{ padding: '6px', border: '1px solid #ccc', textAlign: 'center' }}>-</td>
                  <td style={{ padding: '6px', border: '1px solid #ccc', color: '#15803d' }}>
                    <strong>Chiết khấu / Giảm giá trực tiếp</strong>
                  </td>
                  <td style={{ padding: '6px', border: '1px solid #ccc', textAlign: 'right', color: '#15803d' }}>-{record.discount.toLocaleString('vi-VN')} đ</td>
                </tr>
              )}
              <tr style={{ background: '#f9f9f9', fontWeight: 'bold' }}>
                <td colSpan={2} style={{ padding: '8px 6px', border: '1px solid #ccc', textAlign: 'right' }}>TỔNG CHI PHÍ TRỌN GÓI:</td>
                <td style={{ padding: '8px 6px', border: '1px solid #ccc', textAlign: 'right', color: '#ea580c', fontSize: '14px' }}>
                  {record.priceQuote.toLocaleString('vi-VN')} đ
                </td>
              </tr>
              <tr style={{ fontWeight: 'bold' }}>
                <td colSpan={2} style={{ padding: '8px 6px', border: '1px solid #ccc', textAlign: 'right' }}>Số tiền đã cọc thanh toán:</td>
                <td style={{ padding: '8px 6px', border: '1px solid #ccc', textAlign: 'right', color: '#15803d' }}>
                  {record.paidAmount.toLocaleString('vi-VN')} đ
                </td>
              </tr>
              <tr style={{ background: '#f2f2f2', fontWeight: 'bold' }}>
                <td colSpan={2} style={{ padding: '8px 6px', border: '1px solid #ccc', textAlign: 'right' }}>CÒN LẠI CẦN THANH TOÁN (KHI BÀN GIAO):</td>
                <td style={{ padding: '8px 6px', border: '1px solid #ccc', textAlign: 'right', color: '#000', fontSize: '14px' }}>
                  {balance.toLocaleString('vi-VN')} đ
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Legal Disclaimer / Rules */}
        <div style={{ fontSize: '12px', border: '1px dashed #999', padding: '12px', borderRadius: '4px', marginBottom: '30px', background: '#fafafa' }}>
          <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>* LƯU Ý & ĐIỀU KHOẢN DỊCH VỤ SAIGON MOTOR:</div>
          <ol style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <li>Mọi thủ tục biển số xe được định danh trực tiếp theo mã định danh cá nhân của người mua theo quy định **Thông tư 79/2024/TT-BCA**.</li>
            <li>Thời hạn bàn giao giấy tờ phụ thuộc vào quá trình xác minh nguồn gốc gốc của cơ quan Công an và không bao gồm ngày nghỉ, lễ.</li>
            <li>Khách hàng chịu trách nhiệm trước pháp luật về tính hợp pháp của phương tiện và thông tin cung cấp.</li>
            <li>Báo giá này có giá trị hiệu lực thẩm định chi phí trong vòng **15 ngày** kể từ ngày lập.</li>
          </ol>
        </div>

        {/* Signatures */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px', fontSize: '14px' }}>
          <div style={{ textAlign: 'center', width: '45%' }}>
            <div style={{ fontWeight: 'bold' }}>ĐẠI DIỆN CÔNG TY OTO XE MÁY 368</div>
            <div style={{ fontSize: '11px', fontStyle: 'italic', marginBottom: '60px' }}>(Ký, đóng dấu bản quyền)</div>
            <div style={{ fontWeight: 'bold', color: '#ea580c' }}>Phạm Xuân Định</div>
          </div>
        </div>

      </div>
    </div>
  );
}
