import React, { useState, useEffect } from 'react';
import { SERVICES } from '../data/mockData';
import { ShieldCheck, ShieldAlert, Shield, ArrowLeft, Calculator, Sparkles, CheckCircle } from 'lucide-react';

export default function IntakeForm({ onAddRecord, setTab }) {
  // Customer Info
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [source, setSource] = useState('Zalo');
  const [assignee, setAssignee] = useState('Định');

  // Vehicle Info
  const [vehicleType, setVehicleType] = useState('Ô tô');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [plateNumber, setPlateNumber] = useState('');
  const [ownersCount, setOwnersCount] = useState(1);
  const [year, setYear] = useState(2022);
  const [capacity, setCapacity] = useState('');
  const [color, setColor] = useState('');
  const [engineNo, setEngineNo] = useState('');
  const [frameNo, setFrameNo] = useState('');

  // Service Selection
  const [selectedServices, setSelectedServices] = useState([]);
  
  // Custom Pricing
  const [stateFee, setStateFee] = useState(0);
  const [penalties, setPenalties] = useState(0);
  const [extraCosts, setExtraCosts] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [notes, setNotes] = useState('');
  
  // Custom Service input states
  const [customServiceName, setCustomServiceName] = useState('');
  const [customServicePrice, setCustomServicePrice] = useState('');

  // Risk Assessment Questions
  const [hasCavet, setHasCavet] = useState('yes'); // yes, no
  const [docType, setDocType] = useState('notarized'); // notarized, handwritten, none
  const [numberMatch, setNumberMatch] = useState('yes'); // yes, mismatch
  const [mortgageStatus, setMortgageStatus] = useState('no'); // no, mortgaged, dispute

  // Evaluated Risk
  const [evaluatedRisk, setEvaluatedRisk] = useState('Xanh');
  const [riskReasons, setRiskReasons] = useState([]);

  // Auto fee calculation when selectedServices or vehicleType changes
  useEffect(() => {
    setSelectedServices(prev => 
      prev.map(item => {
        const serviceDef = SERVICES.find(s => s.id === item.id);
        if (serviceDef) {
          const categoryData = serviceDef.categories[vehicleType];
          return {
            ...item,
            unitPrice: categoryData ? categoryData.serviceFee : 0,
            stateFeeDescription: categoryData ? categoryData.stateFee : 'Chưa hỗ trợ cho loại xe này'
          };
        }
        return item;
      })
    );
  }, [vehicleType]);

  // Risk Auto-evaluation
  useEffect(() => {
    const reasons = [];
    let risk = 'Xanh';

    if (hasCavet === 'no') {
      risk = 'Đỏ';
      reasons.push("Không có Cà vẹt gốc (mất đăng ký)");
    }

    if (docType === 'none') {
      risk = 'Đỏ';
      reasons.push("Không có bất kỳ chứng từ mua bán, ủy quyền hợp pháp nào");
    } else if (docType === 'handwritten') {
      if (risk !== 'Đỏ') risk = 'Vàng';
      reasons.push("Chỉ có giấy tay mua bán không công chứng");
    }

    if (numberMatch === 'mismatch') {
      risk = 'Đỏ';
      reasons.push("Số khung/số máy có dấu hiệu bị tẩy xóa, đục lại hoặc sai lệch so với đăng ký");
    }

    if (mortgageStatus === 'dispute') {
      risk = 'Đỏ';
      reasons.push("Xe đang vướng tranh chấp dân sự hoặc nghi vấn xe mất cắp");
    } else if (mortgageStatus === 'mortgaged') {
      if (risk !== 'Đỏ') risk = 'Vàng';
      reasons.push("Xe đang thế chấp ngân hàng cần giải chấp trước khi giao dịch");
    }

    if (ownersCount > 2) {
      if (risk === 'Xanh') risk = 'Vàng';
      reasons.push(`Xe qua nhiều đời chủ (${ownersCount} đời chủ) cần xác minh nguồn gốc trung gian`);
    }

    // Checking if inspection might be overdue
    const currentDate = new Date("2026-06-09");
    
    setEvaluatedRisk(risk);
    setRiskReasons(reasons);
  }, [hasCavet, docType, numberMatch, mortgageStatus, ownersCount]);

  // Seed default extra costs based on selected services
  useEffect(() => {
    const hasSangTen = selectedServices.some(s => s.id === 'sang_ten_thong_thuong');
    if (hasSangTen) {
      if (extraCosts === 0) setExtraCosts(500000); // 500k for chà số
      if (stateFee === 0) setStateFee(vehicleType === 'Ô tô' ? 200000 : 150000); // default biển số fee
    }
  }, [selectedServices]);

  // Add a new service to selection list
  const handleAddService = (id) => {
    if (!id) return;
    if (selectedServices.some(s => s.id === id)) {
      alert("Dịch vụ này đã được chọn!");
      return;
    }
    const serviceDef = SERVICES.find(s => s.id === id);
    if (serviceDef) {
      const categoryData = serviceDef.categories[vehicleType];
      setSelectedServices(prev => [
        ...prev,
        {
          id: serviceDef.id,
          name: serviceDef.name,
          unitPrice: categoryData ? categoryData.serviceFee : 0,
          quantity: 1,
          stateFeeDescription: categoryData ? categoryData.stateFee : 'Chưa hỗ trợ cho loại xe này'
        }
      ]);
    }
  };

  // Add custom service (custom name + price)
  const handleAddCustomService = () => {
    if (!customServiceName.trim()) {
      alert("Vui lòng nhập tên dịch vụ tùy chỉnh!");
      return;
    }
    const price = parseFloat(customServicePrice) || 0;
    const newCustomService = {
      id: 'custom_' + Date.now(),
      name: customServiceName.trim(),
      unitPrice: price,
      quantity: 1,
      stateFeeDescription: 'Dịch vụ tự chọn'
    };
    setSelectedServices(prev => [...prev, newCustomService]);
    setCustomServiceName('');
    setCustomServicePrice('');
  };

  // Remove service from selection list
  const handleRemoveService = (id) => {
    setSelectedServices(prev => prev.filter(s => s.id !== id));
  };

  // Update specific service unit price (manual override)
  const handleUpdateServicePrice = (id, newPrice) => {
    setSelectedServices(prev => 
      prev.map(s => s.id === id ? { ...s, unitPrice: newPrice } : s)
    );
  };

  // Update specific service quantity
  const handleUpdateServiceQuantity = (id, newQty) => {
    setSelectedServices(prev => 
      prev.map(s => s.id === id ? { ...s, quantity: Math.max(1, newQty) } : s)
    );
  };

  // Calculated totals
  const totalServiceFee = selectedServices.reduce((sum, s) => sum + (s.unitPrice * s.quantity), 0);
  const totalQuote = totalServiceFee + stateFee + penalties + extraCosts - discount;
  const recommendedDeposit = Math.round(totalQuote * 0.5);

  const combinedStateFeeDescription = selectedServices
    .map(s => `${s.name}: ${s.stateFeeDescription}`)
    .filter(desc => desc && !desc.includes('Miễn phí'))
    .join(' | ');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (selectedServices.length === 0) {
      alert("Vui lòng chọn hoặc tự nhập ít nhất một dịch vụ cho hồ sơ!");
      return;
    }

    // Build default checklist combined from all selected services
    const combinedChecklist = [];
    const checklistSet = new Set();
    
    selectedServices.forEach(s => {
      const serviceDef = SERVICES.find(def => def.id === s.id);
      if (serviceDef && serviceDef.checklist) {
        serviceDef.checklist.forEach(item => {
          if (!checklistSet.has(item)) {
            checklistSet.add(item);
            combinedChecklist.push({
              label: item,
              checked: item === "CCCD bên bán & bên mua" || item === "CCCD chủ sở hữu" || item === "Hợp đồng mua bán công chứng" ? true : false
            });
          }
        });
      } else {
        // Default baseline checklist items for custom services
        ["Cà vẹt / Giấy đăng ký xe", "CCCD chủ xe / khách hàng"].forEach(item => {
          if (!checklistSet.has(item)) {
            checklistSet.add(item);
            combinedChecklist.push({
              label: item,
              checked: false
            });
          }
        });
      }
    });

    const combinedServiceId = selectedServices.map(s => s.id).join(', ');
    const combinedServiceName = selectedServices.map(s => `${s.name} (x${s.quantity})`).join(' + ');

    const newRecord = {
      id: `HS-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString().slice(0, 10),
      category: "Xe",
      customerName,
      phone,
      source,
      vehicleType,
      vehicleInfo: {
        brand: brand.toUpperCase(),
        model: model.toUpperCase(),
        plateNumber: plateNumber.toUpperCase(),
        inspectionNo: vehicleType === 'Ô tô' ? '2903S-XXXXX' : 'N/A',
        engineNo: engineNo.toUpperCase() || 'CHƯA CẬP NHẬT',
        frameNo: frameNo.toUpperCase() || 'CHƯA CẬP NHẬT',
        year: parseInt(year),
        origin: vehicleType === 'Ô tô' ? 'Việt Nam' : 'Liên doanh',
        capacity,
        color,
        registeredAt: `${year}-01-01`,
        inspectionExpiry: vehicleType === 'Ô tô' ? '2027-06-09' : 'N/A',
        ownersCount: parseInt(ownersCount),
        isOwner: docType === 'notarized' && ownersCount === 1,
        notes: notes
      },
      serviceId: combinedServiceId,
      serviceName: combinedServiceName,
      priceQuote: totalQuote,
      stateFee,
      serviceFee: totalServiceFee,
      selectedServices: selectedServices.map(s => ({
        serviceId: s.id,
        serviceName: s.name,
        unitPrice: s.unitPrice,
        quantity: s.quantity,
        subtotal: s.unitPrice * s.quantity
      })),
      penalties,
      extraCosts,
      discount,
      paidAmount: parseFloat(paidAmount) || 0,
      status: "Tư vấn báo giá",
      risk: evaluatedRisk,
      riskReasons,
      assignee,
      completedAt: null,
      checklist: combinedChecklist,
      documents: []
    };

    onAddRecord(newRecord);
  };

  return (
    <div className="intake-form-container animated-fade-in" style={{ padding: '24px', maxWidth: '1000px', margin: '0 auto' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
        <button className="btn btn-secondary btn-icon-only" onClick={() => setTab('dashboard')}>
          <ArrowLeft size={16} />
        </button>
        <div>
          <h2 style={{ margin: 0, fontSize: '22px' }}>Tiếp Nhận & Khởi Tạo Hồ Sơ Xe Mới</h2>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>
            Điền thông tin chi tiết và làm bài test rủi ro tự động để nhận đề xuất phí dịch vụ
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Step 1: Customer & Vehicle Basic */}
        <div className="card">
          <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', background: 'var(--brand-color)', color: '#fff', borderRadius: '50%', fontSize: '12px' }}>1</span>
            Thông tin Khách hàng & Tài sản
          </h3>
          
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Tên khách hàng *</label>
              <input type="text" className="form-control" placeholder="Nguyễn Văn A" value={customerName} onChange={e => setCustomerName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Số điện thoại *</label>
              <input type="text" className="form-control" placeholder="090XXXXXXXX" value={phone} onChange={e => setPhone(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Nguồn lead</label>
              <select className="form-control" value={source} onChange={e => setSource(e.target.value)}>
                <option value="Zalo">Zalo</option>
                <option value="Facebook">Facebook</option>
                <option value="Điện thoại">Điện thoại</option>
                <option value="Walk-in">Khách vãng lai (Walk-in)</option>
                <option value="Khách giới thiệu">Khách giới thiệu</option>
              </select>
            </div>
          </div>

          <div className="form-row" style={{ marginTop: '10px' }}>
            <div className="form-group">
              <label className="form-label">Loại xe cơ giới</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" className={`btn ${vehicleType === 'Ô tô' ? 'btn-primary' : 'btn-secondary'}`} style={{ flex: 1 }} onClick={() => setVehicleType('Ô tô')}>
                  Ô tô
                </button>
                <button type="button" className={`btn ${vehicleType === 'Xe máy' ? 'btn-primary' : 'btn-secondary'}`} style={{ flex: 1 }} onClick={() => setVehicleType('Xe máy')}>
                  Xe máy
                </button>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Hãng xe</label>
              <input type="text" className="form-control" placeholder="TOYOTA, HONDA..." value={brand} onChange={e => setBrand(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Dòng xe (Model)</label>
              <input type="text" className="form-control" placeholder="Yaris, Vision..." value={model} onChange={e => setModel(e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Biển số xe</label>
              <input type="text" className="form-control" placeholder="51G-12345" value={plateNumber} onChange={e => setPlateNumber(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Số khung</label>
              <input type="text" className="form-control" placeholder="Số khung chà nét..." value={frameNo} onChange={e => setFrameNo(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Số máy</label>
              <input type="text" className="form-control" placeholder="Số máy chà nét..." value={engineNo} onChange={e => setEngineNo(e.target.value)} />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Màu sơn xe</label>
              <input type="text" className="form-control" placeholder="Trắng, Đen, Đỏ..." value={color} onChange={e => setColor(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Đời xe (Năm sản xuất)</label>
              <input type="number" className="form-control" value={year} onChange={e => setYear(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Số đời chủ đã qua</label>
              <input type="number" className="form-control" min={1} value={ownersCount} onChange={e => setOwnersCount(parseInt(e.target.value) || 1)} />
            </div>
          </div>
        </div>

        {/* Step 2: Risk Assessment */}
        <div className="card" style={{ borderLeft: `4px solid ${evaluatedRisk === 'Xanh' ? 'var(--risk-green)' : evaluatedRisk === 'Vàng' ? 'var(--risk-yellow)' : 'var(--risk-red)'}` }}>
          <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', background: 'var(--brand-color)', color: '#fff', borderRadius: '50%', fontSize: '12px' }}>2</span>
            Đánh Giá Pháp Lý & Phân Hạng Rủi Ro
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {/* Questions list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">1. Cà vẹt xe gốc (Đăng ký xe)</label>
                <select className="form-control" value={hasCavet} onChange={e => setHasCavet(e.target.value)}>
                  <option value="yes">Có cà vẹt xe gốc hợp lệ</option>
                  <option value="no">Bị mất / Rách nát / Không có bản gốc</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">2. Chứng từ mua bán hiện tại</label>
                <select className="form-control" value={docType} onChange={e => setDocType(e.target.value)}>
                  <option value="notarized">Hợp đồng mua bán công chứng / Quyết định thanh lý/thừa kế hợp lệ</option>
                  <option value="handwritten">Chỉ có giấy tay ký kết giữa các bên (không công chứng)</option>
                  <option value="none">Không có chứng từ mua bán cũ (mất liên lạc chủ cũ)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">3. Số khung số máy thực tế</label>
                <select className="form-control" value={numberMatch} onChange={e => setNumberMatch(e.target.value)}>
                  <option value="yes">Trùng khớp đăng ký & rõ ràng</option>
                  <option value="mismatch">Nghi ngờ đục lại, hư hỏng hoặc lệch số</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">4. Tranh chấp & Thế chấp</label>
                <select className="form-control" value={mortgageStatus} onChange={e => setMortgageStatus(e.target.value)}>
                  <option value="no">Không có thế chấp, không tranh chấp</option>
                  <option value="mortgaged">Xe đang thế chấp ngân hàng (chưa xóa thế chấp)</option>
                  <option value="dispute">Đang có tranh chấp chủ sở hữu hoặc bị ngăn chặn do phạt nguội/án hình sự</option>
                </select>
              </div>
            </div>

            {/* Assessment Result Box */}
            <div style={{ 
              background: 'var(--bg-primary)', 
              borderRadius: '8px', 
              border: '1px solid var(--border-color)', 
              padding: '16px',
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'space-between'
            }}>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>KẾT QUẢ PHÂN LOẠI HỒ SƠ</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                  {evaluatedRisk === 'Xanh' && (
                    <>
                      <ShieldCheck size={24} style={{ color: 'var(--risk-green)' }} />
                      <span className="badge badge-risk-green" style={{ fontSize: '13px' }}>Hồ sơ xanh (An toàn)</span>
                    </>
                  )}
                  {evaluatedRisk === 'Vàng' && (
                    <>
                      <Shield size={24} style={{ color: 'var(--risk-yellow)' }} />
                      <span className="badge badge-risk-yellow" style={{ fontSize: '13px' }}>Hồ sơ vàng (Cần duyệt)</span>
                    </>
                  )}
                  {evaluatedRisk === 'Đỏ' && (
                    <>
                      <ShieldAlert size={24} style={{ color: 'var(--risk-red)' }} />
                      <span className="badge badge-risk-red" style={{ fontSize: '13px' }}>Hồ sơ đỏ (Rủi ro cao)</span>
                    </>
                  )}
                </div>

                <div style={{ marginTop: '16px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '500' }}>Cảnh báo chi tiết:</span>
                  {riskReasons.length === 0 ? (
                    <div style={{ color: 'var(--risk-green)', fontSize: '12px', marginTop: '6px' }}>
                      ✓ Hồ sơ đủ điều kiện xử lý nhanh, không phát hiện rủi ro pháp lý.
                    </div>
                  ) : (
                    <ul style={{ paddingLeft: '16px', margin: '6px 0 0 0', fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {riskReasons.map((r, i) => (
                        <li key={i} style={{ color: evaluatedRisk === 'Đỏ' ? '#f87171' : 'var(--risk-yellow)' }}>{r}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div style={{ 
                borderTop: '1px solid var(--border-color)', 
                paddingTop: '12px', 
                marginTop: '12px', 
                fontSize: '11px', 
                color: 'var(--text-tertiary)',
                lineHeight: '1.4'
              }}>
                * Kết quả thẩm định tự động dựa trên quy tắc nghiệp vụ nội bộ 368 Group & quy định Thông tư 79/2024/TT-BCA.
              </div>
            </div>
          </div>
        </div>

        {/* Step 3: Service Selection & Dynamic Calculator */}
        <div className="card">
          <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', background: 'var(--brand-color)', color: '#fff', borderRadius: '50%', fontSize: '12px' }}>3</span>
            Dịch vụ & Tính Toán Báo Giá Tự Động
          </h3>

          <div style={{ marginBottom: '20px' }}>
            <label className="form-label" style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
              Danh sách dịch vụ yêu cầu *
            </label>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
              {selectedServices.length === 0 ? (
                <div style={{ 
                  padding: '24px', 
                  textAlign: 'center', 
                  background: 'var(--bg-secondary)', 
                  border: '1.5px dashed var(--border-color)', 
                  borderRadius: '8px', 
                  color: 'var(--text-tertiary)',
                  fontSize: '13px' 
                }}>
                  Chưa chọn dịch vụ nào. Vui lòng chọn dịch vụ sẵn có bên dưới hoặc tự nhập dịch vụ tùy chỉnh.
                </div>
              ) : (
                selectedServices.map((service) => {
                  const serviceDef = SERVICES.find(s => s.id === service.id);
                  const defaultFee = serviceDef?.categories[vehicleType]?.serviceFee || 0;
                  
                  return (
                    <div 
                      key={service.id} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '16px', 
                        background: 'var(--bg-primary)', 
                        padding: '16px', 
                        borderRadius: '8px', 
                        border: '1px solid var(--border-color)',
                        flexWrap: 'wrap',
                        position: 'relative'
                      }}
                    >
                      {/* Service Name */}
                      <div style={{ flex: '2 1 250px' }}>
                        <div style={{ fontWeight: '600', fontSize: '14px', color: 'var(--text-primary)' }}>{service.name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                          {serviceDef ? serviceDef.description : 'Dịch vụ tự chọn / tùy chỉnh'}
                        </div>
                      </div>

                      {/* Unit Price (Editable) */}
                      <div style={{ flex: '1 1 140px' }}>
                        <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                          Đơn giá dịch vụ (VNĐ)
                        </label>
                        <input 
                          type="number" 
                          className="form-control" 
                          value={service.unitPrice} 
                          onChange={e => handleUpdateServicePrice(service.id, parseFloat(e.target.value) || 0)} 
                          style={{ height: '34px', fontSize: '13px' }}
                        />
                        {serviceDef ? (
                          <span style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>
                            Mặc định: {defaultFee.toLocaleString('vi-VN')} đ
                          </span>
                        ) : (
                          <span style={{ fontSize: '10px', color: 'var(--risk-green)', fontWeight: '500' }}>
                            Dịch vụ tùy chỉnh
                          </span>
                        )}
                      </div>

                      {/* Quantity (Editable) */}
                      <div style={{ width: '90px' }}>
                        <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                          Số lượng xe
                        </label>
                        <input 
                          type="number" 
                          className="form-control" 
                          min={1} 
                          value={service.quantity} 
                          onChange={e => handleUpdateServiceQuantity(service.id, parseInt(e.target.value) || 1)} 
                          style={{ height: '34px', fontSize: '13px', textAlign: 'center' }}
                        />
                      </div>

                      {/* Subtotal */}
                      <div style={{ width: '120px', textAlign: 'right' }}>
                        <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                          Thành tiền
                        </label>
                        <div style={{ fontWeight: '700', fontSize: '14px', color: 'var(--brand-color)', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                          {(service.unitPrice * service.quantity).toLocaleString('vi-VN')} đ
                        </div>
                      </div>

                      {/* Delete button */}
                      <button 
                        type="button" 
                        className="btn btn-secondary" 
                        onClick={() => handleRemoveService(service.id)} 
                        style={{ 
                          height: '34px', 
                          padding: '0 12px', 
                          color: 'var(--risk-red)', 
                          borderColor: 'rgba(239, 68, 68, 0.2)',
                          background: 'rgba(239, 68, 68, 0.05)',
                          alignSelf: 'center',
                          fontSize: '12px'
                        }}
                      >
                        Xóa
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Selection and Custom additions controls */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'stretch', marginTop: '16px' }}>
              {/* Dropdown to add another service */}
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flex: '1 1 300px', background: 'var(--bg-secondary)', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontWeight: '500' }}>
                  Thêm dịch vụ sẵn có:
                </span>
                <select 
                  className="form-control" 
                  value="" 
                  onChange={e => {
                    handleAddService(e.target.value);
                    e.target.value = "";
                  }}
                  style={{ height: '34px', fontSize: '13px', background: 'var(--bg-primary)' }}
                >
                  <option value="">-- Chọn dịch vụ để thêm vào hồ sơ --</option>
                  {SERVICES.filter(s => !selectedServices.some(selected => selected.id === s.id)).map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              {/* Custom service inputs */}
              <div style={{ display: 'flex', gap: '10px', flex: '2 1 400px', background: 'var(--bg-secondary)', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', flexWrap: 'wrap', alignItems: 'center' }}>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Tên dịch vụ tự đặt..." 
                  value={customServiceName} 
                  onChange={e => setCustomServiceName(e.target.value)} 
                  style={{ height: '34px', fontSize: '13px', flex: '2 1 180px', background: 'var(--bg-primary)' }}
                />
                <input 
                  type="number" 
                  className="form-control" 
                  placeholder="Giá tự định (đ)..." 
                  value={customServicePrice} 
                  onChange={e => setCustomServicePrice(e.target.value)} 
                  style={{ height: '34px', fontSize: '13px', flex: '1 1 100px', background: 'var(--bg-primary)' }}
                />
                <button 
                  type="button" 
                  className="btn btn-primary" 
                  onClick={handleAddCustomService}
                  style={{ height: '34px', fontSize: '12px', background: 'var(--brand-color)', border: 'none', whiteSpace: 'nowrap', padding: '0 16px' }}
                >
                  + Thêm tự đặt
                </button>
              </div>
            </div>
          </div>

          <div className="form-row" style={{ marginTop: '16px' }}>
            <div className="form-group">
              <label className="form-label">Nhân sự phụ trách</label>
              <select className="form-control" value={assignee} onChange={e => setAssignee(e.target.value)}>
                <option value="Định">Sài Gòn Motor / Định</option>
                <option value="NV Sale 1">NV Sale 1</option>
                <option value="NV Sale 2">NV Sale 2</option>
                <option value="Cộng tác viên">Cộng tác viên</option>
              </select>
            </div>
          </div>

          <div style={{ background: 'var(--bg-primary)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)', margin: '16px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: 'var(--brand-color)' }}>
              <Calculator size={18} />
              <span style={{ fontWeight: '600', fontSize: '14px' }}>Bảng Dự Tính Chi Phí</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Phí dịch vụ Saigon Motor (VNĐ)</label>
                <input type="number" className="form-control" value={totalServiceFee} disabled style={{ opacity: 0.8, cursor: 'not-allowed', background: 'var(--bg-secondary)' }} />
              </div>

              <div className="form-group">
                <label className="form-label">Lệ phí nhà nước (VNĐ)</label>
                <input type="number" className="form-control" value={stateFee} onChange={e => setStateFee(parseFloat(e.target.value) || 0)} />
                <span style={{ fontSize: '10px', color: 'var(--text-tertiary)', marginTop: '2px', display: 'block', lineHeight: '1.4' }} title={combinedStateFeeDescription}>
                  {combinedStateFeeDescription || 'Tự động tính theo loại xe'}
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">Phạt chậm sang tên (nếu có)</label>
                <input type="number" className="form-control" value={penalties} onChange={e => setPenalties(parseFloat(e.target.value) || 0)} />
                <span style={{ fontSize: '10px', color: 'var(--text-tertiary)', marginTop: '2px', display: 'block', lineHeight: '1.4' }}>
                  Quá 30 ngày phạt hành chính
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">Chi phí chà số/Khác (VNĐ)</label>
                <input type="number" className="form-control" value={extraCosts} onChange={e => setExtraCosts(parseFloat(e.target.value) || 0)} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: '10px' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Chiết khấu/Giảm giá (VNĐ)</label>
                <input type="number" className="form-control" value={discount} onChange={e => setDiscount(parseFloat(e.target.value) || 0)} />
              </div>

              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Khách thanh toán cọc trước (VNĐ)</label>
                <input type="number" className="form-control" value={paidAmount} onChange={e => setPaidAmount(parseFloat(e.target.value) || 0)} />
                <span style={{ fontSize: '10px', color: 'var(--text-tertiary)', marginTop: '2px' }}>
                  Khuyên dùng cọc 50%: {recommendedDeposit.toLocaleString('vi-VN')} VNĐ
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'rgba(249, 115, 22, 0.05)', border: '1px dashed var(--brand-color)', borderRadius: '8px' }}>
            <div>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>TỔNG CỘNG BÁO GIÁ CHO KHÁCH HÀNG</div>
              <div style={{ fontSize: '24px', fontWeight: '800', color: 'var(--brand-color)', marginTop: '4px' }}>
                {totalQuote.toLocaleString('vi-VN')} VNĐ
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Còn lại phải thu sau bàn giao</div>
              <div style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)', marginTop: '4px' }}>
                {(totalQuote - paidAmount).toLocaleString('vi-VN')} VNĐ
              </div>
            </div>
          </div>
          
          <div className="form-group" style={{ marginTop: '16px' }}>
            <label className="form-label">Ghi chú chi tiết cơ cấu giá / quy trình xử lý</label>
            <textarea className="form-control" rows={3} placeholder="Mô tả cơ cấu báo giá, ghi chú hồ sơ..." value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-secondary" onClick={() => setTab('dashboard')}>
            Hủy bỏ
          </button>
          <button type="submit" className="btn btn-primary" style={{ minWidth: '160px' }}>
            <Sparkles size={16} /> Tạo Hồ Sơ & Lưu
          </button>
        </div>

      </form>
    </div>
  );
}
