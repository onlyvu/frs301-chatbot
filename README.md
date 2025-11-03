## 🔍 Forensics Chatbot – Windows Investigation Expert

Trợ lý điều tra số Windows chuyên nghiệp: cung cấp checklist kỹ thuật, lệnh PowerShell/CMD thực thi ngay, gợi ý công cụ, và lưu lịch sử hội thoại. Xây dựng trên Node.js + React với UI hiện đại (glassmorphism, animations) và tích hợp Google Gemini (multi‑API key rotation, fallback model).

---

## ⭐ Tính năng chính

- **AI Forensics Expert**: System prompt bắt buộc định dạng checklist, lệnh thực tế, công cụ, dấu hiệu, ví dụ, lưu ý.
- **Windows DFIR Focus**: Event Logs (4624/4625/4688/7045/1102…), Registry (Run/Services/Winlogon), Prefetch (PECmd), timeline.
- **Multi‑Key Rotation**: Tự động chuyển API key khi rate limit/429, retry mượt, log key đang dùng.
- **Model Fallback**: Tự động thử nhiều model Gemini (ưu tiên `gemini-2.5-flash`) và fallback nếu không khả dụng theo region/API.
- **Auth an toàn**: JWT (7 ngày), bcrypt hash (12 rounds), input validation.
- **UI/UX hiện đại**: Glassmorphism, particles, Framer Motion, markdown + syntax highlighting + copy button.
- **History**: Lưu và quản lý hội thoại, sidebar với danh sách, xem/khôi phục/xoá.

---

## 🧱 Kiến trúc & Tech Stack

- **Backend**: Node.js, Express.js, MongoDB (Mongoose), JWT, bcryptjs, express‑validator, @google/generative‑ai
- **Frontend**: React 18, Vite, Tailwind CSS, Framer Motion, React Markdown, React Syntax Highlighter, Axios, React Router

```
forensics-chatbot/
├─ server/                # Backend (Express + MongoDB + Gemini)
│  └─ src/
│     ├─ config/         # database.js
│     ├─ middleware/     # auth, validator, errorHandler
│     ├─ models/         # User, Conversation
│     ├─ routes/         # auth.routes, chat.routes
│     ├─ services/       # gemini.service (rotation + fallback)
│     └─ utils/          # apiKeyManager (multi‑key)
└─ client/                # Frontend (React + Vite + Tailwind)
   └─ src/
      ├─ components/     # Auth, Chat, Common
      ├─ context/        # AuthContext
      ├─ hooks/          # useChat
      └─ services/       # axios api service
```

---

## 📦 Yêu cầu hệ thống

- Node.js 18+ (khuyến nghị LTS)
- MongoDB 6+ (Local hoặc MongoDB Atlas)
- Google Gemini API Keys (3–5 keys)

---

## 🔐 Biến môi trường

### Backend (`server/.env`)
```
# MongoDB
MONGODB_URI=mongodb://localhost:27017/forensics-chatbot

# JWT
JWT_SECRET=your-super-strong-random-secret

# Server
PORT=5000
CLIENT_URL=http://localhost:5173

# Gemini API Keys (ít nhất 1, khuyên 3–5)
GEMINI_API_KEY_1=AIzaSy...
GEMINI_API_KEY_2=AIzaSy...
GEMINI_API_KEY_3=AIzaSy...

# Tuỳ chọn: cố định model muốn dùng
# Nếu bỏ trống, service sẽ tự thử theo danh sách fallback
GEMINI_MODEL=gemini-2.5-flash
```

### Frontend (`client/.env`)
```
VITE_API_URL=http://localhost:5000/api
```

> Lưu ý: nếu đổi `PORT` backend, cập nhật `VITE_API_URL` tương ứng (ví dụ: `http://localhost:7878/api`).

---

## ⚙️ Cài đặt & Chạy dự án (Dev)

### 1) Backend
```
cd forensics-chatbot/server
npm install
```

Tạo file `.env` (theo mẫu phía trên), sau đó:
```
npm run dev
```

Bạn sẽ thấy:
```
✅ MongoDB Connected: localhost
🚀 Server is running on port 5000
🔐 CORS enabled for: http://localhost:5173
✅ Loaded X Gemini API key(s)
```

### 2) Frontend
```
cd ../client
npm install

# Tạo client/.env nếu chưa có
echo VITE_API_URL=http://localhost:5000/api > .env

npm run dev
```

Mở trình duyệt: `http://localhost:5173`

---

## 🌐 API Endpoints (tóm tắt)

### Auth
- `POST /api/auth/register` – Body: `{ email, username, password }`
- `POST /api/auth/login` – Body: `{ email, password }`
  - Response: `{ token, user: { id, email, username } }`

### Chat (Yêu cầu header `Authorization: Bearer <token>`)
- `POST /api/chat/message` – Body: `{ message, conversationId? }`
- `GET /api/chat/conversations`
- `GET /api/chat/conversations/:id`
- `DELETE /api/chat/conversations/:id`
- `GET /api/chat/api-stats` – Thống kê rotation keys (debug)

---

## 🗄️ Database Schema

### User
```
email: String (unique, required)
username: String (required)
password: String (hashed, required)
timestamps: true
```

### Conversation
```
userId: ObjectId (ref User)
title: String (auto từ first message)
messages: [ { role: 'user'|'assistant', content: String, timestamp: Date } ]
timestamps: true
```

---

## 🤖 Gemini Integration

- SDK: `@google/generative-ai` (>= `^0.27.0`) với `apiVersion: 'v1'`
- Multi‑key rotation: thử lần lượt keys, tự switch khi 429/rate limit
- Model fallback thứ tự (ưu tiên tốc độ/chất lượng & tính khả dụng theo region):
  - `gemini-2.5-flash` (mặc định)
  - `gemini-2.0-flash`
  - `gemini-1.5-flash`
  - `gemini-1.5-pro`
  - `gemini-pro`
- Có thể set cứng model qua `GEMINI_MODEL`, ví dụ `gemini-2.5-flash`

---

## 🔒 Bảo mật

- API keys chỉ tồn tại ở server (.env), không expose ra client
- Password hashing: bcrypt (12 rounds)
- JWT expiry: 7 ngày
- Input validation: express‑validator
- CORS: chỉ cho phép `CLIENT_URL`
- Không log dữ liệu nhạy cảm

---

## 🧪 Kịch bản test gợi ý

1) Malware Investigation
> "Máy tính bị nhiễm malware, hướng dẫn điều tra"
- Response phải có checklist thu thập → phân tích → ghi chép, lệnh PS/CMD, tools, event IDs, registry, prefetch, ví dụ output.

2) Event Logs Collection
> "Hướng dẫn lấy Event Logs"
- Chứa `wevtutil`, `Get-WinEvent`, đường dẫn logs, event IDs quan trọng, cách export GUI/CLI.

3) Registry Persistence
> "Kiểm tra registry xem có persistence không?"
- Run/RunOnce, Services, Winlogon; `reg save`, `reg query`; gợi ý Registry Explorer/RegRipper.

4) Prefetch Analysis
> "Phân tích Prefetch files"
- `C:\\Windows\\Prefetch`, PECmd.exe, thông tin `.pf`, tạo timeline, cách đọc kết quả.

---

## 🛠️ Troubleshooting nhanh

- `EADDRINUSE :5000` – Port bận
  - `taskkill /IM node.exe /F` và chạy lại; hoặc đổi `PORT` và cập nhật `VITE_API_URL`.
- `MongoNetworkError` – MongoDB chưa chạy/URI sai
  - Local: start service; Atlas: kiểm tra connection string & whitelist IP.
- `401 Unauthorized` – Token hết hạn/thiếu header
  - Login lại; đảm bảo Axios gửi `Authorization: Bearer <token>`.
- `404 Not Found (model)` – Model không khả dụng theo region/API
  - Đã có fallback tự động; nếu vẫn lỗi, tạo API key mới và/hoặc set `GEMINI_MODEL=gemini-2.5-flash`.

---

## 🏗️ Build & Deploy (tóm tắt)

### Frontend
```
cd client
npm run build
```
Serve thư mục `client/dist` bằng Nginx/Netlify/Vercel…

### Backend
```
cd server
npm start
```
Khuyến nghị dùng PM2 + Nginx reverse proxy + HTTPS (Let's Encrypt), đặt biến môi trường trên máy chủ, không commit `.env`.

---

## 🤝 Đóng góp

Pull Requests chào mừng! Vui lòng tạo branch mới, viết rõ mô tả thay đổi, và đảm bảo không commit secrets.

---

## 📄 License

MIT License.


