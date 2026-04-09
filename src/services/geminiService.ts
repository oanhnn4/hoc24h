import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export const extractQuestionsFromText = async (text: string) => {
  const prompt = `
    Bạn là một chuyên gia giáo dục môn Tin học. 
    Hãy trích xuất các câu hỏi trắc nghiệm từ nội dung sau đây.
    Nội dung có thể chứa 2 loại câu hỏi:
    1. D1: Trắc nghiệm nhiều phương án lựa chọn (chọn 1 trong 4).
    2. D2: Trắc nghiệm đúng-sai (mỗi câu có nhiều mệnh đề, mỗi mệnh đề là đúng hoặc sai).

    Yêu cầu:
    - Trích xuất trung thành với nội dung gốc, không tự ý thay đổi câu hỏi.
    - Phân loại rõ type: "multiple_choice" hoặc "true_false".
    - Với multiple_choice: trả về options (mảng 4 chuỗi) và correctAnswer (index từ 0-3).
    - Với true_false: trả về options (mảng các mệnh đề) và correctAnswer (object map index mệnh đề sang boolean true/false).
    - Trả về kết quả dưới dạng JSON mảng các đối tượng câu hỏi.

    Nội dung:
    ${text}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING, enum: ["multiple_choice", "true_false"] },
            content: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctAnswer: { type: Type.OBJECT },
            explanation: { type: Type.STRING },
            topic: { type: Type.STRING },
            difficulty: { type: Type.STRING, enum: ["easy", "medium", "hard"] }
          },
          required: ["type", "content", "options", "correctAnswer"]
        }
      }
    }
  });

  return JSON.parse(response.text || "[]");
};

export const getAIFeedback = async (quizResult: any, questions: any[]) => {
  const prompt = `
    Bạn là một gia sư AI môn Tin học thân thiện dành cho học sinh cấp 3.
    Dựa trên kết quả làm bài sau đây, hãy:
    1. Chữa chi tiết các câu sai (giải thích tại sao sai, kiến thức đúng là gì).
    2. Phân tích lỗ hổng kiến thức của học sinh.
    3. Đưa ra lời khuyên cụ thể để học sinh tiến bộ.
    
    Ngôn ngữ: Gần gũi, súc tích, dễ hiểu.
    
    Kết quả làm bài:
    ${JSON.stringify(quizResult)}
    
    Danh sách câu hỏi:
    ${JSON.stringify(questions)}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt
  });

  return response.text;
};
