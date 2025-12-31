
import { GoogleGenAI } from "@google/genai";
import { WritingModel } from "../types";

export const generateArticle = async (
  topic: string,
  model: WritingModel,
  wordCount: number,
  apiKey: string
): Promise<string> => {
  if (!apiKey) {
    throw new Error("Vui lòng cấu hình Gemini API Key cá nhân trong phần cài đặt.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  // Tối ưu hóa instruction để ép AI viết dài và sâu hơn
  const isLongArticle = wordCount >= 2000;
  
  const systemInstruction = `
    Bạn là một chuyên gia viết lách cao cấp với khả năng triển khai nội dung cực kỳ chi tiết và sâu sắc. 
    Nhiệm vụ của bạn là tạo một bài viết hoàn chỉnh dựa trên hai tài liệu cung cấp:

    TÀI LIỆU (1) - KHUNG VIẾT BÀI CƠ BẢN (Cấu trúc bắt buộc):
    ${model.template}
    
    TÀI LIỆU (2) - BÀI VIẾT MẪU (Văn phong và giọng văn cần mô phỏng):
    ${model.sampleArticle}
    
    CHỈ DẪN HÀNH VI: ${model.instructions}
    
    YÊU CẦU VỀ ĐỘ DÀI VÀ CHI TIẾT:
    - Mục tiêu độ dài: Khoảng ${wordCount} từ. 
    ${isLongArticle ? `
    - LƯU Ý QUAN TRỌNG: Đây là một bài viết chuyên sâu (Long-form content). 
    - Để đạt được độ dài ~${wordCount} từ, bạn TUYỆT ĐỐI KHÔNG được viết tóm tắt. 
    - Với mỗi đề mục trong TÀI LIỆU (1), hãy triển khai thành nhiều đoạn văn (ít nhất 3-5 đoạn cho mỗi mục lớn).
    - Cung cấp thêm các ví dụ thực tế, số liệu giả định (nếu cần), phân tích đa chiều và các luận điểm bổ trợ.
    - Sử dụng ngôn từ phong phú, miêu tả chi tiết và dẫn dắt mạch lạc để đảm bảo nội dung đầy đặn, không bị lặp ý nhưng vẫn cực kỳ chi tiết.` : ''}
    
    QUY TẮC:
    1. Giữ đúng cấu trúc từ Tài liệu (1).
    2. Giữ đúng linh hồn văn phong từ Tài liệu (2).
    3. Không liệt kê đầu dòng quá nhiều, hãy ưu tiên viết thành các đoạn văn nghị luận sâu sắc.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Sử dụng bản Pro để có khả năng tư duy dài tốt hơn
      contents: `Chủ đề bài viết: ${topic}`,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.8, // Tăng nhẹ độ sáng tạo để AI triển khai ý dài hơn
      },
    });

    return response.text || "Lỗi tạo bài viết.";
  } catch (error) {
    console.error("Gemini Error:", error);
    if (error instanceof Error && error.message.includes("API_KEY_INVALID")) {
      throw new Error("API Key không hợp lệ. Vui lòng kiểm tra lại trong phần cài đặt.");
    }
    // Nếu model Pro không khả dụng với key của khách, thử fallback về Flash
    try {
      const responseFallback = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Chủ đề bài viết: ${topic}`,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.8,
        },
      });
      return responseFallback.text || "Lỗi tạo bài viết.";
    } catch (fallbackError) {
      throw new Error("Đã xảy ra lỗi khi gọi API. Vui lòng kiểm tra hạn mức hoặc Key của bạn.");
    }
  }
};
