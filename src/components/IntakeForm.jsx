import React, { useState, useEffect } from 'react';
import { extractVehicleInfoFromImage, estimateVehiclePrice } from '../lib/geminiClient';

import { ShieldCheck, ShieldAlert, Shield, ArrowLeft, Calculator, Sparkles, CheckCircle, Upload, Loader2 } from 'lucide-react';

export default function IntakeForm({ onAddRecord, setTab, services }) {
  // Customer Info
  const [customerType, setCustomerType] = useState('Cá nhân');
  const [companyName, setCompanyName] = useState('');
  const [taxCode, setTaxCode] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [source, setSource] = useState('Zalo');
  const [assignee, setAssignee] = useState('Định');

  // Vehicle Info
  const [vehicleCount, setVehicleCount] = useState(1);
  const [vehicleType, setVehicleType] = useState('Ô tô');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [plateNumber, setPlateNumber] = useState('');
  const [ownersCount, setOwnersCount] = useState(1);
  const [year, setYear] = useState(2022);
  const [origin, setOrigin] = useState('Việt Nam');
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
  const [docStatus, setDocStatus] = useState('complete');
  const [docType, setDocType] = useState('notarized');
  const [numberMatch, setNumberMatch] = useState('yes');
  const [mortgageStatus, setMortgageStatus] = useState('no');
  const [trafficFineStatus, setTrafficFineStatus] = useState('unchecked');
  const [registrationProvince, setRegistrationProvince] = useState('local');
  const [hasVatInvoice, setHasVatInvoice] = useState('yes');
  const [lostCavetReason, setLostCavetReason] = useState('no_police_report');

  // Tax Fields
  const [newCarReferencePrice, setNewCarReferencePrice] = useState('');
  const [estimatedRegistrationTax, setEstimatedRegistrationTax] = useState(0);
  const [remainingQualityPercent, setRemainingQualityPercent] = useState(0);

  // OCR AI States
  const [isOcrLoading, setIsOcrLoading] = useState(false);
  const [ocrError, setOcrError] = useState('');
  const [isPricingLoading, setIsPricingLoading] = useState(false);
  const [pricingError, setPricingError] = useState('');
  const [vehicleCondition, setVehicleCondition] = useState('Xe cũ');
  const [taxVehicleType, setTaxVehicleType] = useState('oto_duoi_9_cho'); // oto_duoi_9_cho, oto_ban_tai, oto_tai, xe_may // Xe mới, Xe cũ

  // Evaluated Risk
  const [evaluatedRisk, setEvaluatedRisk] = useState('Xanh');
  const [riskReasons, setRiskReasons] = useState([]);

  // Auto fee calculation when selectedServices or vehicleType changes
  useEffect(() => {
    setSelectedServices(prev => 
      prev.map(item => {
        const serviceDef = services.find(s => s.id === item.id);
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

    // 1. Phạt nguội (Always applicable)
    if (trafficFineStatus === 'has_fine') {
      risk = 'Đỏ';
      reasons.push("Xe có phạt nguội chưa nộp, cần thanh toán ngay mới được sang tên");
    } else if (trafficFineStatus === 'unchecked') {
      if (risk !== 'Đỏ') risk = 'Vàng';
      reasons.push("Chưa kiểm tra phạt nguội trên hệ thống CSGT");
    }

    // 2. Tình trạng giấy tờ (Always applicable)
    if (docStatus === 'missing') {
      if (risk !== 'Đỏ') risk = 'Vàng';
      reasons.push("Hồ sơ đang thiếu chứng từ (cà vẹt, HĐMB, hóa đơn...) cần bổ sung");
    } else if (docStatus === 'invalid') {
      risk = 'Đỏ';
      reasons.push("Chứng từ không hợp lệ (sai thông tin, tẩy xóa, giả mạo...)");
    }
    
    // 3. Số khung số máy (Always applicable)
    if (numberMatch === 'mismatch') {
      risk = 'Đỏ';
      reasons.push("Số khung/số máy có dấu hiệu tẩy xóa, không khớp");
    }

    const serviceNames = selectedServices.map(s => s.name.toLowerCase());
    const isSangTen = serviceNames.some(n => n.includes('sang tên') || n.includes('đời chủ'));
    const isXoaTheChap = serviceNames.some(n => n.includes('giải chấp') || n.includes('thế chấp'));
    const isRutHoSo = serviceNames.some(n => n.includes('rút hồ sơ'));
    
    // Sang tên risks
    if (isSangTen) {
      if (docType === 'none') {
        risk = 'Đỏ';
        reasons.push("Không có chứng từ mua bán hợp pháp");
      } else if (docType === 'handwritten') {
        if (risk !== 'Đỏ') risk = 'Vàng';
        reasons.push("Chỉ có giấy tay mua bán không công chứng");
      }

      if (mortgageStatus === 'dispute') {
        risk = 'Đỏ';
        reasons.push("Xe đang vướng tranh chấp dân sự");
      } else if (mortgageStatus === 'mortgaged') {
        if (risk !== 'Đỏ') risk = 'Vàng';
        reasons.push("Xe đang thế chấp ngân hàng cần giải chấp");
      }

      if (ownersCount > 2) {
        if (risk === 'Xanh') risk = 'Vàng';
        reasons.push(`Xe qua nhiều đời chủ (${ownersCount} đời)`);
      }
    }

    // Xóa thế chấp risks
    if (isXoaTheChap) {
      if (mortgageStatus === 'mortgaged') {
        reasons.push("Xe đang thế chấp (Đã ghi nhận, chờ giải chấp)");
      }
    }

    setEvaluatedRisk(risk);
    setRiskReasons(reasons);
  }, [docStatus, docType, numberMatch, mortgageStatus, ownersCount, trafficFineStatus, selectedServices]);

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
    const serviceDef = services.find(s => s.id === id);
    if (serviceDef) {
      const categoryData = serviceDef.categories[vehicleType];
      setSelectedServices(prev => [
        ...prev,
        {
          id: serviceDef.id,
          name: serviceDef.name,
          description: serviceDef.description || '',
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
      description: 'Dịch vụ tùy chỉnh',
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

  const handleUpdateServiceDescription = (id, newDesc) => {
    setSelectedServices(prev => 
      prev.map(s => s.id === id ? { ...s, description: newDesc } : s)
    );
  };

  // Update specific service quantity
  const handleUpdateServiceQuantity = (id, newQty) => {
    setSelectedServices(prev => 
      prev.map(s => s.id === id ? { ...s, quantity: Math.max(1, newQty) } : s)
    );
  };

  // Calculated totals
  
  
  const handleAiPricing = async () => {
    if (!brand || !model || !year) {
      setPricingError('Vui lòng nhập Hãng xe, Dòng xe và Năm SX!');
      return;
    }
    setIsPricingLoading(true);
    setPricingError('');
    try {
      const data = await estimateVehiclePrice(brand, model, year, origin);
      if (data.found && data.price) {
        setNewCarReferencePrice(data.price.toString());
      } else {
        setPricingError('Không tìm thấy dữ liệu giá cho dòng xe này.');
      }
    } catch (err) {
      setPricingError('Lỗi kết nối AI: ' + err.message);
    } finally {
      setIsPricingLoading(false);
    }
  };

  const handleOcrUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setIsOcrLoading(true);
    setOcrError('');
    
    try {
      const data = await extractVehicleInfoFromImage(file);
      
      if (data.customerName) setCustomerName(data.customerName);
      if (data.plateNumber) setPlateNumber(data.plateNumber);
      if (data.brand) setBrand(data.brand);
      if (data.model) setModel(data.model);
      if (data.color) setColor(data.color);
      if (data.frameNo) setFrameNo(data.frameNo);
      if (data.engineNo) setEngineNo(data.engineNo);
      if (data.capacity) setCapacity(data.capacity);
      
    } catch (err) {
      setOcrError('Không thể đọc ảnh. Lỗi: ' + err.message);
    } finally {
      setIsOcrLoading(false);
    }
  };

  const handleCalculateTax = () => {
    const price = parseFloat(newCarReferencePrice) || 0;
    if (price <= 0) {
      alert('Vui lòng nhập giá xe hợp lệ');
      return;
    }

    if (vehicleCondition === 'Xe mới') {
      setRemainingQualityPercent(100);
      let taxRate = 0.10; // Default Ô tô con
      if (taxVehicleType === 'oto_ban_tai') taxRate = 0.06;
      else if (taxVehicleType === 'oto_tai') taxRate = 0.02;
      else if (taxVehicleType === 'xe_may') taxRate = 0.05; // Thành phố 5%, huyện 2%
      
      const taxValue = price * taxRate;
      setEstimatedRegistrationTax(taxValue);
    } else {
      // Xe cũ: Tỷ lệ chất lượng còn lại * Thuế suất xe cũ
      const currentYear = new Date().getFullYear();
      const usedYears = currentYear - parseInt(year) + 1; // Theo luật: Năm sản xuất tính là năm thứ 1
      let qualityPercent = 20;

      if (usedYears <= 1) qualityPercent = 90;
      else if (usedYears <= 3) qualityPercent = 70;
      else if (usedYears <= 6) qualityPercent = 50;
      else if (usedYears <= 10) qualityPercent = 30;

      setRemainingQualityPercent(qualityPercent);
      
      let taxRate = 0.02; // Ô tô cũ 2%
      if (taxVehicleType === 'xe_may') taxRate = 0.01; // Xe máy cũ 1%
      
      const taxValue = (price * (qualityPercent / 100)) * taxRate;
      setEstimatedRegistrationTax(taxValue);
    }
  };

  const handleApplyTaxToStateFee = () => {
    setStateFee(estimatedRegistrationTax);
  };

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
      const serviceDef = services.find(def => def.id === s.id);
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
      customerType,
      companyName,
      taxCode,
      vehicleCount,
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
        origin: origin,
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
        description: s.description,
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

      {/* AI OCR Auto-Fill Section */}
      <div style={{ padding: '0 0 20px 0' }}>
        <div style={{ 
          background: 'linear-gradient(to right, rgba(16, 185, 129, 0.05), rgba(59, 130, 246, 0.05))', 
          border: '1px dashed rgba(16, 185, 129, 0.4)', 
          borderRadius: '12px', 
          padding: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)', margin: '0 0 8px 0', fontSize: '15px' }}>
              <Sparkles size={18} style={{ color: '#10b981' }}/>
              AI Trích Xuất Ảnh Tự Động
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: 0 }}>
              Tải ảnh Cà vẹt xe hoặc CCCD lên đây. AI sẽ tự động đọc chữ và điền sẵn vào các ô bên dưới giúp bạn.
            </p>
            {ocrError && <p style={{ color: 'var(--risk-red)', fontSize: '12px', marginTop: '8px' }}>{ocrError}</p>}
          </div>
          
          <div style={{ position: 'relative' }}>
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleOcrUpload}
              style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                opacity: 0,
                cursor: 'pointer'
              }}
              disabled={isOcrLoading}
            />
            <button className="btn btn-primary" style={{ pointerEvents: 'none', background: '#10b981', borderColor: '#10b981' }}>
              {isOcrLoading ? (
                <>
                  <Loader2 size={16} style={{ animation: 'spin 2s linear infinite' }} />
                  Đang quét ảnh...
                </>
              ) : (
                <>
                  <Upload size={16} />
                  Chọn Ảnh
                </>
              )}
            </button>
          </div>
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
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Loại khách hàng</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" className={`btn ${customerType === 'Cá nhân' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setCustomerType('Cá nhân')}>Cá nhân</button>
                <button type="button" className={`btn ${customerType === 'Doanh nghiệp' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setCustomerType('Doanh nghiệp')}>Doanh nghiệp</button>
              </div>
            </div>
            {customerType === 'Doanh nghiệp' && (
              <>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Tên công ty / Doanh nghiệp *</label>
                  <input type="text" className="form-control" placeholder="Công ty TNHH MTV..." value={companyName} onChange={e => setCompanyName(e.target.value)} required={customerType === 'Doanh nghiệp'} />
                </div>
                <div className="form-group">
                  <label className="form-label">Mã số thuế *</label>
                  <input type="text" className="form-control" placeholder="0312345678" value={taxCode} onChange={e => setTaxCode(e.target.value)} required={customerType === 'Doanh nghiệp'} />
                </div>
              </>
            )}
            <div className="form-group">
              <label className="form-label">{customerType === 'Doanh nghiệp' ? 'Người đại diện *' : 'Tên khách hàng *'}</label>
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
              <label className="form-label">Số lượng xe</label>
              <input type="number" min="1" className="form-control" value={vehicleCount} onChange={e => setVehicleCount(parseInt(e.target.value) || 1)} />
            </div>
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
              <label className="form-label">Nguồn gốc</label>
              <select className="form-control" value={origin} onChange={e => setOrigin(e.target.value)}>
                <option value="Việt Nam">Lắp ráp trong nước</option>
                <option value="Nhập khẩu">Nhập khẩu nguyên chiếc</option>
                <option value="Khác">Khác</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Số đời chủ đã qua</label>
              <input type="number" className="form-control" min={1} value={ownersCount} onChange={e => setOwnersCount(parseInt(e.target.value) || 1)} />
            </div>
          </div>
        </div>

        
        <div className="card">
          <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', background: 'var(--brand-color)', color: '#fff', borderRadius: '50%', fontSize: '12px' }}>2</span>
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
                  const serviceDef = services.find(s => s.id === service.id);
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
                        <input 
                          type="text" 
                          className="form-control" 
                          value={service.description || ''} 
                          onChange={e => handleUpdateServiceDescription(service.id, e.target.value)} 
                          placeholder="Nhập mô tả chi tiết cho khách hàng..."
                          style={{ height: '24px', fontSize: '11px', padding: '0 8px', marginTop: '4px', background: 'var(--bg-primary)' }}
                        />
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
                  {services.filter(s => !selectedServices.some(selected => selected.id === s.id)).map(s => (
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

          
        {/* Step 3: Risk Assessment */}
        <div className="card" style={{ borderLeft: `4px solid ${evaluatedRisk === 'Xanh' ? 'var(--risk-green)' : evaluatedRisk === 'Vàng' ? 'var(--risk-yellow)' : 'var(--risk-red)'}` }}>
          <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', background: 'var(--brand-color)', color: '#fff', borderRadius: '50%', fontSize: '12px' }}>3</span>
            Đánh Giá Pháp Lý & Phân Hạng Rủi Ro
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {/* Questions list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              
              <div className="form-group">
                <label className="form-label">Tình trạng Phạt nguội / Vi phạm giao thông</label>
                <select className="form-control" value={trafficFineStatus} onChange={e => setTrafficFineStatus(e.target.value)}>
                  <option value="unchecked">Chưa kiểm tra phạt nguội</option>
                  <option value="none">Đã kiểm tra - Không có vi phạm</option>
                  <option value="has_fine">Có vi phạm chưa nộp phạt (Chặn sang tên)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Tình trạng Giấy tờ</label>
                <select className="form-control" value={docStatus} onChange={e => setDocStatus(e.target.value)}>
                  <option value="complete">Đầy đủ chứng từ hợp lệ (Cavet, HĐMB, Ủy quyền...)</option>
                  <option value="missing">Thiếu chứng từ (Cần thu thập thêm)</option>
                  <option value="invalid">Chứng từ không hợp lệ / Hết hạn / Tẩy xóa</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Số khung số máy thực tế so với giấy tờ</label>
                <select className="form-control" value={numberMatch} onChange={e => setNumberMatch(e.target.value)}>
                  <option value="yes">Trùng khớp đăng ký & rõ ràng</option>
                  <option value="mismatch">Nghi ngờ đục lại, hư hỏng hoặc lệch số</option>
                </select>
              </div>

              {selectedServices.some(s => s.name.toLowerCase().includes('sang tên') || s.name.toLowerCase().includes('đời chủ')) && (
                <>
                  <div className="form-group">
                    <label className="form-label">Chứng từ mua bán hiện tại</label>
                    <select className="form-control" value={docType} onChange={e => setDocType(e.target.value)}>
                      <option value="notarized">HĐMB công chứng / Quyết định hợp lệ</option>
                      <option value="handwritten">Chỉ có giấy tay (không công chứng)</option>
                      <option value="none">Không có chứng từ mua bán cũ</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Tranh chấp & Thế chấp</label>
                    <select className="form-control" value={mortgageStatus} onChange={e => setMortgageStatus(e.target.value)}>
                      <option value="no">Không tranh chấp, không thế chấp</option>
                      <option value="mortgaged">Đang thế chấp (Chưa giải chấp)</option>
                      <option value="dispute">Đang có tranh chấp / mất cắp</option>
                    </select>
                  </div>
                </>
              )}
            </div>

            {/* Risk result */}
            <div style={{ background: 'var(--bg-secondary)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <ShieldCheck size={32} style={{ color: evaluatedRisk === 'Xanh' ? 'var(--risk-green)' : evaluatedRisk === 'Vàng' ? 'var(--risk-yellow)' : 'var(--risk-red)' }} />
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', fontWeight: '600', textTransform: 'uppercase' }}>Hạng Rủi Ro</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: evaluatedRisk === 'Xanh' ? 'var(--risk-green)' : evaluatedRisk === 'Vàng' ? 'var(--risk-yellow)' : 'var(--risk-red)' }}>
                    Mức độ {evaluatedRisk}
                  </div>
                </div>
              </div>
              
              {riskReasons.length > 0 ? (
                <div>
                  <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>Các vấn đề phát hiện:</div>
                  <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {riskReasons.map((reason, idx) => (
                      <li key={idx} style={{ color: evaluatedRisk === 'Đỏ' && (reason.includes('phạt nguội') || reason.includes('Cà vẹt') || reason.includes('khung') || reason.includes('chứng từ') || reason.includes('tranh chấp')) ? 'var(--risk-red)' : 'inherit' }}>
                        {reason}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div style={{ fontSize: '13px', color: 'var(--risk-green)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle size={16} /> Hồ sơ đầy đủ pháp lý, đủ điều kiện tiếp nhận.
                </div>
              )}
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

            
          {/* Uoc Tinh Thue Truoc Ba */}
          <div style={{ background: 'var(--bg-secondary)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '16px' }}>
            <h4 style={{ fontSize: '14px', margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calculator size={16} style={{ color: 'var(--brand-color)' }} />
              Công Cụ Ước Tính Thuế Trước Bạ
            </h4>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', marginBottom: '12px' }}>
              <div className="form-group" style={{ margin: 0, flex: 1 }}>
                <label className="form-label" style={{ fontSize: '12px' }}>Tình trạng xe</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" className={`btn ${vehicleCondition === 'Xe cũ' ? 'btn-primary' : 'btn-secondary'}`} style={{ flex: 1, padding: '6px' }} onClick={() => setVehicleCondition('Xe cũ')}>Xe Cũ (Sang tên)</button>
                  <button type="button" className={`btn ${vehicleCondition === 'Xe mới' ? 'btn-primary' : 'btn-secondary'}`} style={{ flex: 1, padding: '6px' }} onClick={() => setVehicleCondition('Xe mới')}>Xe Mới (10%)</button>
                </div>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
              <div className="form-group" style={{ margin: 0, flex: 1.5 }}>
                <label className="form-label" style={{ fontSize: '12px' }}>Phân loại phương tiện</label>
                <select className="form-control" value={taxVehicleType} onChange={e => setTaxVehicleType(e.target.value)} style={{ fontSize: '13px' }}>
                  <option value="oto_duoi_9_cho">Ô tô con (Dưới 9 chỗ)</option>
                  <option value="oto_ban_tai">Ô tô bán tải (Pick-up)</option>
                  <option value="oto_tai">Ô tô tải / Sơ mi rơ moóc</option>
                  <option value="xe_may">Xe máy (Mô tô 2 bánh)</option>
                </select>
              </div>
              <div className="form-group" style={{ margin: 0, flex: 1.5 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <label className="form-label" style={{ fontSize: '12px', margin: 0 }}>Giá trị (VNĐ)</label>
                  <button type="button" onClick={handleAiPricing} disabled={isPricingLoading} style={{ background: 'none', border: 'none', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 600, padding: 0 }}>
                    {isPricingLoading ? <span style={{ animation: 'spin 2s linear infinite' }}>⏳</span> : <span>✨</span>}
                    AI Định giá
                  </button>
                </div>
                <input type="number" className="form-control" value={newCarReferencePrice} onChange={e => setNewCarReferencePrice(e.target.value)} placeholder="VD: 500000000" />
                {pricingError && <span style={{ color: 'var(--risk-red)', fontSize: '11px', marginTop: '4px', display: 'block' }}>{pricingError}</span>}
              </div>
              <button type="button" className="btn btn-secondary" onClick={handleCalculateTax}>Tính Toán</button>
            </div>
            
            {estimatedRegistrationTax > 0 && (
              <div style={{ marginTop: '12px', padding: '12px', background: 'var(--bg-primary)', borderRadius: '6px', border: '1px dashed var(--brand-color)', fontSize: '13px' }}>
                {vehicleCondition === 'Xe cũ' ? (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span>Tỷ lệ chất lượng còn lại (Sử dụng {new Date().getFullYear() - parseInt(year) + 1} năm):</span>
                      <strong>{remainingQualityPercent}%</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span>Giá tính thuế:</span>
                      <strong>{((newCarReferencePrice * remainingQualityPercent) / 100).toLocaleString('vi-VN')} đ</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '8px', color: 'var(--brand-color)', fontWeight: 'bold' }}>
                      <span>Thuế trước bạ ({taxVehicleType === 'xe_may' ? '1%' : '2%'}):</span>
                      <span>{estimatedRegistrationTax.toLocaleString('vi-VN')} đ</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span>Giá tính thuế (Theo HĐ VAT):</span>
                      <strong>{parseFloat(newCarReferencePrice).toLocaleString('vi-VN')} đ</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '8px', color: 'var(--brand-color)', fontWeight: 'bold' }}>
                      <span>Thuế trước bạ ({taxVehicleType === 'oto_ban_tai' ? '6%' : taxVehicleType === 'oto_tai' ? '2%' : taxVehicleType === 'xe_may' ? '5%' : '10%'}):</span>
                      <span>{estimatedRegistrationTax.toLocaleString('vi-VN')} đ</span>
                    </div>
                  </>
                )}
                
                <button type="button" onClick={handleApplyTaxToStateFee} style={{ width: '100%', marginTop: '12px', padding: '8px', background: 'var(--brand-color)', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
                  Áp dụng vào Lệ phí nhà nước
                </button>
              </div>
            )}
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
