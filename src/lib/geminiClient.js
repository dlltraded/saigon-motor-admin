import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
export const genAI = new GoogleGenerativeAI(apiKey);

// Hàm convert file ảnh tải lên thành format Base64 để truyền vào Gemini
export async function fileToGenerativePart(file) {
  const base64EncodedDataPromise = new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result.split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
}

export async function extractVehicleInfoFromImage(file) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
    const imagePart = await fileToGenerativePart(file);

    const prompt = `Đây là hình ảnh của Giấy Đăng ký xe (Cà vẹt) hoặc Căn Cước Công Dân (CCCD) tại Việt Nam.
Hãy đọc các thông tin trên thẻ và trích xuất thành một định dạng JSON. Chỉ trả về duy nhất một object JSON, không có code block markdown hay chữ giải thích nào khác.
Cấu trúc JSON cần trả về chính xác như sau (nếu không thấy trường nào thì để trống chuỗi ""):
{
  "customerName": "Tên chủ xe/người trên thẻ",
  "plateNumber": "Biển số đăng ký (nếu có)",
  "brand": "Nhãn hiệu (VD: HONDA, YAMAHA, TOYOTA)",
  "model": "Số loại / Model xe",
  "color": "Màu sơn",
  "frameNo": "Số khung",
  "engineNo": "Số máy",
  "capacity": "Dung tích xi lanh"
}`;

    const result = await model.generateContent([prompt, imagePart]);
    const response = await result.response;
    const text = response.text();
    
    // Xử lý text trả về, có thể có markdown code block bao quanh ```json ... ```
    let jsonStr = text.trim();
    if (jsonStr.startsWith('\`\`\`json')) {
      jsonStr = jsonStr.substring(7);
    }
    if (jsonStr.startsWith('\`\`\`')) {
      jsonStr = jsonStr.substring(3);
    }
    if (jsonStr.endsWith('\`\`\`')) {
      jsonStr = jsonStr.substring(0, jsonStr.length - 3);
    }

    return JSON.parse(jsonStr.trim());
  } catch (error) {
    console.error("Lỗi khi xử lý ảnh qua Gemini:", error);
    throw error;
  }
}

export async function estimateVehiclePrice(brand, model, year, origin) {
  try {
    const genModel = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
    const prompt = `Bạn là chuyên gia định giá ô tô, xe máy tại Việt Nam.

Cần tìm giá niêm yết (giá lúc mua mới) của chiếc xe sau:
- Hãng xe: ${brand}
- Dòng xe: ${model}
- Năm sản xuất: ${year}
- Nguồn gốc: ${origin}

Hãy ước lượng giá niêm yết (hoặc giá bareme tính thuế) của chiếc xe này trên thị trường Việt Nam vào thời điểm ra mắt.

Trả về DUY NHẤT một object JSON với định dạng sau (không giải thích thêm):
{
  "found": true hoặc false,
  "price": 500000000 (số tiền VNĐ ước tính, viết liền không dấu phẩy),
  "reasoning": "Dựa theo giá niêm yết của bản tiêu chuẩn..."
}
`;

    const result = await genModel.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    let jsonStr = text.trim();
    if (jsonStr.startsWith('```json')) jsonStr = jsonStr.substring(7);
    if (jsonStr.startsWith('```')) jsonStr = jsonStr.substring(3);
    if (jsonStr.endsWith('```')) jsonStr = jsonStr.substring(0, jsonStr.length - 3);

    return JSON.parse(jsonStr.trim());
  } catch (error) {
    console.error("Lỗi khi định giá xe qua Gemini:", error);
    throw error;
  }
}
