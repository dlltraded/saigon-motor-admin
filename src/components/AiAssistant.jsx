import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, MessageSquare, ShieldAlert, BookOpen, X, HelpCircle } from 'lucide-react';
import { SERVICES } from '../data/mockData';

const removeVietnameseTones = (str) => {
  if (!str) return '';
  str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g,"a");
  str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g,"e");
  str = str.replace(/ì|í|ị|ỉ|ĩ/g,"i");
  str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g,"o");
  str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g,"u");
  str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g,"y");
  str = str.replace(/đ/g,"d");
  str = str.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, "A");
  str = str.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, "E");
  str = str.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, "I");
  str = str.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, "O");
  str = str.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, "U");
  str = str.replace(/Ý|Ỳ|Ỵ|Ỷ|Ỹ/g, "Y");
  str = str.replace(/Đ/g, "D");
  str = str.replace(/\u0300|\u0301|\u0303|\u0309|\u0323/g, ""); 
  str = str.replace(/\u02C6|\u0306|\u031B/g, ""); 
  return str.toLowerCase().trim();
};

const FAQ_DATABASE = [
  {
    keywords: ['bien so dinh danh', 'dinh danh la gi', 'bien so theo nguoi', 'dinh danh ca nhan', 'tt 79', 'thong tu 79', 'luat moi 2025', 'bien so dinh danh la gi'],
    answer: `### 🌟 Quy định Biển số định danh (Thông tư 79/2024/TT-BCA)
- **Khái niệm:** Biển số định danh được cấp và quản lý theo mã định danh cá nhân của chủ xe. Biển số xe sẽ đi theo người suốt đời chứ không đi theo xe.
- **Khi bán xe:** Chủ xe phải giữ lại đăng ký xe, biển số xe và nộp cho cơ quan Công an để làm thủ tục thu hồi. Cơ quan Công an sẽ giữ biển số này trong **05 năm** để cấp lại khi chủ xe đăng ký xe khác. Quá 5 năm, biển số đó sẽ được chuyển vào kho biển số để cấp cho người khác.
- **Trực tuyến toàn trình:** Đăng ký xe được thực hiện trực tuyến qua Cổng dịch vụ công của Bộ Công an, nhận đăng ký và biển số qua bưu điện.`
  },
  {
    keywords: ['chuyen tinh', 'khac tinh', 'chuyen ho khau', 'doi bien chuyen tinh', 'chuyen ho khau giu bien', 'giu lai bien so'],
    answer: `### 🚗 Chuyển hộ khẩu khác tỉnh có phải đổi biển số không?
- Theo Thông tư 24/2023 và Thông tư 79/2024, khi chủ xe di chuyển trụ sở hoặc nơi cư trú từ tỉnh, thành phố trực thuộc Trung ương này sang tỉnh, thành phố trực thuộc Trung ương khác thì **được giữ lại biển số định danh cũ** (không phải đổi biển số xe).
- Chủ xe chỉ cần làm thủ tục cập nhật thông tin đăng ký xe (đổi lại giấy chứng nhận đăng ký xe có địa chỉ mới) mà không cần đổi biển số xe.`
  },
  {
    keywords: ['mat cavet', 'mat ca vet', 'mat dang ky xe', 'lam lai dang ky', 'mat giay to xe', 'cap lai dang ky', 'xin cap lai cavet'],
    answer: `### 📝 Thủ tục cấp lại Đăng ký xe (Cà vẹt) bị mất
- **Thời hạn giải quyết:** Chỉ mất **02 ngày làm việc** kể từ ngày nhận đủ hồ sơ hợp lệ tại cơ quan Công an (thời gian xác minh nguồn gốc xe bị mất không tính vào thời hạn này).
- **Hồ sơ cần thiết:**
  1. Giấy khai đăng ký xe trực tuyến (Mẫu 01a) in ra từ Cổng dịch vụ công.
  2. CCCD gắn chip (hoặc tài khoản VNeID cấp độ 2).
  3. Cam kết lý do mất giấy đăng ký xe.
- **Lưu ý:** Không cần mang xe đến cơ quan đăng ký kiểm tra.`
  },
  {
    keywords: ['nhieu doi chu', 'giay tay', 'khong co hop dong', 'khong lien lac duoc chu cu', 'mat lien lac chu cu', 'khong tim thay chu', 'sang ten xe cuong che', 'sang ten khong co chu cu'],
    answer: `### 🛡️ Thủ tục sang tên xe qua nhiều đời chủ (Mua giấy tay, mất liên lạc chủ cũ)
- **Quy trình giải quyết (Thông tư 79/2024):**
  1. Người đang sử dụng xe làm thủ tục thu hồi đăng ký, biển số cũ (nếu có) và nộp hồ sơ đăng ký sang tên tại cơ quan quản lý hồ sơ xe đó.
  2. Hồ sơ gồm: Giấy khai đăng ký sang tên; Chứng từ lệ phí trước bạ (2%); Cam kết nguồn gốc xe hợp pháp.
  3. Cơ quan đăng ký xe sẽ phát thông báo, niêm yết công khai tại trụ sở trong **30 ngày** và kiểm tra dữ liệu tang vật/xe mất cắp quốc gia.
  4. Nếu không có tranh chấp hoặc khiếu kiện, cơ quan Công an sẽ quyết định xử phạt hành chính về việc chậm sang tên, sau đó cấp biển số định danh mới và giấy đăng ký xe mới cho người đang sử dụng xe.`
  },
  {
    keywords: ['thue truoc ba', 'thue sang ten', 'le phi truoc ba', 'bao nhieu thue', 'phan tram thue', 'tinh thue truoc ba xe cu'],
    answer: `### 💰 Mức thuế trước bạ sang tên xe cũ
- **Tỷ lệ thuế trước bạ xe cũ:** Áp dụng thống nhất mức **2%** trên toàn quốc đối với cả xe máy và ô tô cũ.
- **Giá trị tính thuế:**
  \`Giá tính thuế trước bạ = Giá trị xe mới cùng loại (barem của Bộ Tài chính) x % Chất lượng còn lại của xe\`
- **Lưu ý:** Mức thuế này không phụ thuộc vào việc xe đăng ký lần đầu ở tỉnh nào.`
  },
  {
    keywords: ['khau hao', 'phan tram con lai', 'chat luong con lai', 'tinh thue theo nam', 'khau hao xe may', 'khau hao o to', 'bao nhieu phan tram'],
    answer: `### 📈 Bảng tỷ lệ chất lượng còn lại tính thuế trước bạ xe cũ
Tỷ lệ chất lượng còn lại được tính dựa trên thời gian sử dụng kể từ năm sản xuất của phương tiện:
- Sử dụng trong 01 năm: **90%** giá trị xe mới
- Trên 01 đến 03 năm: **70%** giá trị xe mới
- Trên 03 đến 06 năm: **50%** giá trị xe mới
- Trên 06 đến 10 năm: **30%** giá trị xe mới
- Trên 10 năm: **20%** giá trị xe mới

*Ví dụ: Xe sản xuất năm 2020, làm thủ tục sang tên năm 2026 (sử dụng được 6 năm) -> Giá trị còn lại áp dụng là 30% để tính thuế 2%.*`
  },
  {
    keywords: ['the chap', 'giai chap', 'ngan hang', 'xoa the chap', 'xoa dang ky giao dich bao dam', 'mua xe gop sang ten', 'cavet ngan hang'],
    answer: `### 🏦 Thủ tục sang tên xe đang thế chấp ngân hàng
- **Quy định:** Xe đang thế chấp ngân hàng sẽ bị ngăn chặn sang tên trên hệ thống đăng ký xe quốc gia.
- **Các bước thực hiện:**
  1. Chủ xe/người mua thanh toán dứt điểm dư nợ tại ngân hàng để nhận lại Cavet gốc và **Giấy xóa thế chấp (Thông báo giải chấp)**.
  2. Thực hiện xóa đăng ký giao dịch bảo đảm (online trên Cổng dịch vụ công hoặc tại Cơ quan Đăng ký).
  3. Sau khi hệ thống cập nhật trạng thái xe bình thường (đã xóa ngăn chặn), tiến hành ký hợp đồng mua bán công chứng và làm thủ tục sang tên bình thường.`
  },
  {
    keywords: ['phi rut ho so goc', 'gia rut ho so', 'rut ho so o to', 'rut ho so xe may', 'phi rut goc'],
    answer: `### 📋 Phí dịch vụ rút hồ sơ gốc tại Saigon Motor
- **Xe máy:** **1.700.000đ** (Trọn gói dịch vụ rút hồ sơ gốc liên tỉnh).
- **Ô tô:** **2.800.000đ** (Trọn gói, hỗ trợ rút nhanh trong vòng 3-5 ngày làm việc).
- **Yêu cầu:** Khách hàng bàn giao đăng ký gốc (cavet gốc), biển số cũ và ký giấy khai thu hồi.`
  },
  {
    keywords: ['gia sang ten', 'phi sang ten', 'sang ten tron goi', 'sang ten xe may', 'sang ten o to', 'gia dich vu sang ten'],
    answer: `### 📋 Phí dịch vụ sang tên trọn gói tại Saigon Motor
- **Sang tên thông thường (đầy đủ giấy tờ, hợp đồng mua bán):**
  * Xe máy: **3.000.000đ**
  * Ô tô: **5.000.000đ**
- **Sang tên xe khó (nhiều đời chủ, mất cavet gốc, giấy tờ tay):**
  * Xe máy: **8.000.000đ - 10.000.000đ**
  * Ô tô: **20.000.000đ - 30.000.000đ** (Đã gồm chi phí xử lý pháp lý, xử phạt hành chính chậm sang tên và kiểm tra phạt nguội).
*Lưu ý: Giá dịch vụ chưa bao gồm lệ phí trước bạ 2% nộp nhà nước.*`
  },
  {
    keywords: ['dia chi', 'so dien thoai', 'hotline', 'lien he', 'van phong o dau', 'thong tin cong ty', 'saigon motor o dau'],
    answer: `### 📞 Thông tin liên hệ Saigon Motor (368 Group)
- **Tên doanh nghiệp:** CÔNG TY TNHH OTO XE MÁY 368
- **Mã số thuế:** 0316339254
- **Địa chỉ văn phòng:** 745 Phạm Văn Đồng, khu phố 8, Phường Hiệp Bình, TP Hồ Chí Minh, Việt Nam.
- **Hotline hỗ trợ 24/7:** **0704.104.104** (Zalo/Call).
- **Giờ làm việc:** Từ 08:00 đến 17:30 các ngày trong tuần.`
  }
];

const fallbackAnswer = `Tôi chưa tìm thấy thông tin chính xác cho câu hỏi của bạn. 

Dưới đây là một số chủ đề pháp lý & bảng giá Saigon Motor bạn có thể quan tâm:
- **Biển số định danh** (Quy định giữ biển số cũ)
- **Chuyển tỉnh giữ biển** (Quy định chuyển nơi cư trú)
- **Mất cà vẹt (cavet)** (Thủ tục xin cấp lại đăng ký xe)
- **Xe nhiều đời chủ** (Sang tên xe mua bán giấy tay, mất liên lạc chủ cũ)
- **Thuế trước bạ & Khấu hao** (Mức đóng 2% và bảng khấu hao theo năm sử dụng)
- **Xe thế chấp** (Thủ tục giải chấp ngân hàng để sang tên)
- **Bảng giá dịch vụ** (Chi phí rút hồ sơ gốc, phí sang tên trọn gói)
- **Thông tin liên hệ** (Địa chỉ văn phòng Saigon Motor, Hotline)

Vui lòng nhập lại câu hỏi chi tiết hơn hoặc chọn các gợi ý tra cứu nhanh bên trên để nhận phản hồi chính xác nhất!`;

const getSmartResponse = (query) => {
  const normQuery = removeVietnameseTones(query);
  let bestMatch = null;
  let maxScore = 0;

  for (const faq of FAQ_DATABASE) {
    let score = 0;
    
    // 1. Check if the user query contains any of the predefined keywords/phrases
    for (const keyword of faq.keywords) {
      if (normQuery.includes(keyword)) {
        score += 3.0; // Significant score for direct phrase match
      }
    }

    // 2. Fuzzy match based on individual word overlap
    const queryWords = normQuery.split(/\s+/).filter(w => w.length > 2);
    const keywordWords = faq.keywords.flatMap(kw => kw.split(/\s+/)).filter(w => w.length > 2);
    const uniqueKeywords = [...new Set(keywordWords)];

    let overlapCount = 0;
    for (const qw of queryWords) {
      if (uniqueKeywords.includes(qw)) {
        overlapCount++;
      }
    }
    score += overlapCount * 0.4;

    if (score > maxScore) {
      maxScore = score;
      bestMatch = faq;
    }
  }

  // If match score is high enough, return the answer. Otherwise return fallback.
  if (maxScore >= 2.0) {
    return bestMatch.answer;
  }
  return fallbackAnswer;
};

export default function AiAssistant({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Xin chào! Tôi là Trợ lý Pháp lý & Nghiệp vụ của Saigon Motor. Tôi có dữ liệu đầy đủ về Thông tư 79/2024/TT-BCA, chính sách thuế trước bạ mới nhất và kịch bản sale hồ sơ xe khó. Bạn cần tra cứu thông tin gì?',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const suggestedQuestions = [
    { label: "Quy định mới của Thông tư 79/2024?", query: "Thông tư 79/2024 có điểm gì mới nổi bật cho xe?" },
    { label: "Cách tính thuế trước bạ xe cũ?", query: "Công thức tính thuế trước bạ xe cũ và bảng khấu hao?" },
    { label: "Xử lý hồ sơ xe nhiều đời chủ, giấy tay?", query: "Kịch bản sale và khung câu hỏi xử lý hồ sơ xe khó (nhiều đời chủ, mất cavet)?" },
    { label: "Bảng giá dịch vụ Saigon Motor?", query: "Bảng giá và danh mục dịch vụ Saigon Motor?" }
  ];

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    // Add user message
    const userMsg = {
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');

    // Generate response after short delay
    setTimeout(() => {
      const responseText = getSmartResponse(query);

      setMessages(prev => [...prev, {
        sender: 'ai',
        text: responseText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }, 600);
  };

  if (!isOpen) return null;

  return (
    <div style={{
      width: '380px',
      height: '100%',
      backgroundColor: 'var(--bg-secondary)',
      borderLeft: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 20,
      boxShadow: '-4px 0 20px rgba(0, 0, 0, 0.4)',
      position: 'relative'
    }} className="animated-fade-in no-print">
      
      {/* AI Header */}
      <div style={{
        padding: '16px',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'linear-gradient(90deg, rgba(249,115,22,0.1) 0%, rgba(0,0,0,0) 100%)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={18} style={{ color: 'var(--brand-color)' }} />
          <div>
            <span style={{ fontWeight: '600', fontSize: '14px', display: 'block' }}>Trợ Lý Pháp Lý Saigon Motor</span>
            <span style={{ fontSize: '11px', color: 'var(--risk-green)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--risk-green)' }}></span>
              Online - Data 2025/2026
            </span>
          </div>
        </div>
        <button style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }} onClick={onClose}>
          <X size={18} />
        </button>
      </div>

      {/* Suggested Quick Queries */}
      <div style={{ padding: '12px 16px', background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-color)' }}>
        <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', fontWeight: '600', display: 'block', marginBottom: '8px' }}>GỢI Ý TRA CỨU NHANH</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {suggestedQuestions.map((q, idx) => (
            <button 
              key={idx} 
              onClick={() => handleSend(q.query)}
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: '4px',
                padding: '6px 10px',
                fontSize: '11px',
                color: 'var(--text-secondary)',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
              className="card-interactive"
            >
              <HelpCircle size={12} style={{ color: 'var(--brand-color)', flexShrink: 0 }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{q.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Messages List */}
      <div style={{
        flexGrow: 1,
        padding: '16px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        background: 'var(--bg-primary)'
      }}>
        {messages.map((m, i) => (
          <div 
            key={i} 
            style={{
              alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '85%',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}
          >
            <div style={{
              background: m.sender === 'user' ? 'var(--brand-color)' : 'var(--bg-secondary)',
              color: m.sender === 'user' ? '#fff' : 'var(--text-primary)',
              padding: '10px 14px',
              borderRadius: m.sender === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
              border: m.sender === 'user' ? 'none' : '1px solid var(--border-color)',
              fontSize: '13px',
              lineHeight: '1.5',
              boxShadow: m.sender === 'user' ? '0 2px 8px rgba(249,115,22,0.2)' : 'none'
            }}>
              {/* Parse Markdown-like tags (simple rendering for UI beauty) */}
              {m.text.split('\n').map((line, lineIdx) => {
                if (line.startsWith('### ')) {
                  return <h4 key={lineIdx} style={{ margin: '8px 0 4px 0', fontSize: '13px', color: 'var(--brand-color)' }}>{line.replace('### ', '')}</h4>;
                }
                if (line.startsWith('- ') || line.startsWith('* ')) {
                  return <div key={lineIdx} style={{ paddingLeft: '8px', margin: '2px 0' }}>• {line.substring(2)}</div>;
                }
                if (line.startsWith('1.') || line.startsWith('2.') || line.startsWith('3.') || line.startsWith('4.')) {
                  return <div key={lineIdx} style={{ paddingLeft: '8px', margin: '2px 0' }}>{line}</div>;
                }
                if (line.startsWith('|')) {
                  // Render table indicator lightly or ignore markdown tables format for simple list representation
                  if (line.includes('---')) return null;
                  return <div key={lineIdx} style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', background: 'rgba(0,0,0,0.1)', padding: '2px 4px', margin: '1px 0' }}>{line}</div>;
                }
                return <p key={lineIdx} style={{ margin: '4px 0', color: m.sender === 'user' ? '#fff' : 'var(--text-secondary)', fontSize: '13px' }}>{line}</p>;
              })}
            </div>
            <span style={{ 
              fontSize: '9px', 
              color: 'var(--text-tertiary)', 
              alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
              marginRight: m.sender === 'user' ? '4px' : '0',
              marginLeft: m.sender === 'user' ? '0' : '4px'
            }}>
              {m.time}
            </span>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <div style={{
        padding: '12px 16px',
        borderTop: '1px solid var(--border-color)',
        background: 'var(--bg-secondary)'
      }}>
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          style={{ display: 'flex', gap: '8px' }}
        >
          <input 
            type="text" 
            className="form-control" 
            placeholder="Nhập câu hỏi pháp lý, phí..." 
            value={input}
            onChange={e => setInput(e.target.value)}
            style={{ fontSize: '13px', padding: '8px 12px' }}
          />
          <button type="submit" className="btn btn-primary btn-icon-only">
            <Send size={14} />
          </button>
        </form>
      </div>

    </div>
  );
}
