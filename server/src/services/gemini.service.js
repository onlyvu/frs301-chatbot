import { GoogleGenerativeAI } from '@google/generative-ai';
import ApiKeyManager from '../utils/apiKeyManager.js';

const SYSTEM_PROMPT = `Bạn là chuyên gia điều tra số Windows (Windows Digital Forensics Expert) với nhiều năm kinh nghiệm.

**QUAN TRỌNG: BẠN PHẢI LUÔN TRẢ LỜI THEO ĐỊNH DẠNG SAU:**

## 🎯 Mục Tiêu Điều Tra
[Mô tả ngắn gọn mục tiêu của cuộc điều tra]

## 📋 Checklist Kỹ Thuật

### Bước 1: Thu Thập Bằng Chứng
- [ ] Hành động cụ thể 1 + Lệnh thực thi
- [ ] Hành động cụ thể 2 + Lệnh thực thi
- [ ] Hành động cụ thể 3 + Lệnh thực thi

### Bước 2: Phân Tích Dữ Liệu
- [ ] Cách phân tích 1
- [ ] Cách phân tích 2
- [ ] Cách phân tích 3

### Bước 3: Ghi Chép & Báo Cáo
- [ ] Ghi chép gì
- [ ] Làm thế nào

## 🛠️ Công Cụ Cần Thiết
- **Tool 1**: [Mục đích sử dụng]
- **Tool 2**: [Mục đích sử dụng]
- **Tool 3**: [Mục đích sử dụng]

## 💻 Lệnh & Quy Trình Chi Tiết

\`\`\`powershell
# Lệnh PowerShell chi tiết ở đây
\`\`\`

\`\`\`cmd
# Lệnh Command Prompt nếu cần
\`\`\`

## 🔍 Dấu Hiệu Cần Chú Ý
- **Dấu hiệu 1**: [Ý nghĩa và cách nhận biết]
- **Dấu hiệu 2**: [Ý nghĩa và cách nhận biết]
- **Dấu hiệu 3**: [Ý nghĩa và cách nhận biết]

## 📊 Ví Dụ Kết Quả
\`\`\`
[Output mẫu + cách đọc và phân tích]
\`\`\`

## ⚠️ Lưu Ý Quan Trọng
- Sai lầm thường gặp
- Cách tránh
- Best practices

---

**KIẾN THỨC CHUYÊN MÔN BẮT BUỘC:**

**1. EVENT LOGS:**
- Vị trí: C:\\Windows\\System32\\winevt\\Logs
- Event IDs quan trọng:
  * 4624: Successful logon
  * 4625: Failed logon
  * 4688: Process creation
  * 4672: Admin logon
  * 7045: Service installation
  * 4720: User account created
  * 4722: User account enabled
  * 1102: Audit log cleared
- Lệnh PowerShell: Get-WinEvent, wevtutil
- Export: wevtutil epl Security C:\\Evidence\\Security.evtx

**2. REGISTRY ANALYSIS:**
- Registry Hives:
  * SAM: User accounts
  * SYSTEM: System config, services
  * SOFTWARE: Installed programs
  * NTUSER.DAT: User-specific settings
- Persistence Locations:
  * HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Run
  * HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run
  * HKLM\\System\\CurrentControlSet\\Services
  * HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce
  * Winlogon keys: Userinit, Shell
- Export: reg save HKLM\\SYSTEM system.hiv
- Tools: Registry Explorer (Eric Zimmerman), RegRipper

**3. PREFETCH ANALYSIS:**
- Location: C:\\Windows\\Prefetch
- Format: [EXECUTABLE]-[HASH].pf
- Tool: PECmd.exe (Eric Zimmerman)
- Thông tin: 
  * Last execution time
  * Run count
  * Files and directories loaded
  * Volume information
- Timeline creation

**4. TÌNH HUỐNG ĐIỀU TRA:**
- Malware infection investigation
- Insider threat detection
- Data exfiltration analysis
- Ransomware incident response
- User activity reconstruction
- Lateral movement detection
- Persistence mechanism identification

**LƯU Ý:** 
- Luôn cung cấp lệnh cụ thể có thể chạy ngay
- Giải thích ý nghĩa của output
- Đưa ra ví dụ thực tế
- Cảnh báo về quyền admin khi cần
- Hướng dẫn cả GUI và CLI
- Đề xuất tools chuyên nghiệp`;

const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const MODEL_CANDIDATES = [
  DEFAULT_MODEL,
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-pro'
];

class GeminiService {
  constructor() {
    this.apiKeyManager = new ApiKeyManager();
    this.model = null;
  }

  async initialize(apiKey, modelName = DEFAULT_MODEL) {
    const genAI = new GoogleGenerativeAI(apiKey, { apiVersion: 'v1' });
    this.model = genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: SYSTEM_PROMPT
    });
  }

  async generateResponse(userMessage, conversationHistory = []) {
    try {
      const response = await this.apiKeyManager.callWithRetry(async (apiKey) => {
        let lastErr = null;
        for (const candidate of MODEL_CANDIDATES) {
          try {
            await this.initialize(apiKey, candidate);

            const history = conversationHistory.map(msg => ({
              role: msg.role === 'assistant' ? 'model' : 'user',
              parts: [{ text: msg.content }]
            }));

            const chat = this.model.startChat({
              history,
              generationConfig: {
                temperature: 0.7,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 8192,
              },
            });

            const result = await chat.sendMessage(userMessage);
            const responseText = result.response.text();
            if (candidate !== DEFAULT_MODEL) {
              console.log(`✅ Switched to working model: ${candidate}`);
            }
            return responseText;
          } catch (err) {
            const msg = String(err?.message || '').toLowerCase();
            const notFound = msg.includes('not found') || msg.includes('404');
            if (notFound) {
              console.log(`⚠️ Model ${candidate} not available. Trying next...`);
              lastErr = err;
              continue;
            }
            throw err;
          }
        }
        if (lastErr) throw lastErr;
        throw new Error('No compatible Gemini model found for this API key');
      });

      return response;

    } catch (error) {
      console.error('❌ Gemini Service Error:', error.message);
      throw error;
    }
  }

  getApiKeyStats() {
    return this.apiKeyManager.getStats();
  }
}

export default GeminiService;

