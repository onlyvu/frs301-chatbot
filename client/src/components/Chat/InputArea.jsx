import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Loader } from 'lucide-react';

const InputArea = ({ onSendMessage, loading }) => {
  const [message, setMessage] = useState('');
  const textareaRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
    }
  }, [message]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() && !loading) {
      onSendMessage(message);
      setMessage('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="border-t border-white/10 p-4 bg-cardBg/50 backdrop-blur-lg">
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
        <div className="flex gap-3 items-end">
          <div className="flex-1 glass rounded-2xl p-3 focus-within:ring-2 focus-within:ring-primary/50 transition-all">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Đặt câu hỏi về điều tra Windows... (Shift + Enter để xuống dòng)"
              className="w-full bg-transparent text-white placeholder-gray-500 resize-none focus:outline-none max-h-[200px] custom-scrollbar"
              rows={1}
              disabled={loading}
            />
          </div>
          
          <motion.button
            type="submit"
            disabled={loading || !message.trim()}
            className={`px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all ${
              loading || !message.trim()
                ? 'bg-gray-600 cursor-not-allowed opacity-50'
                : 'bg-gradient-to-r from-primary to-secondary hover:shadow-lg hover:shadow-primary/50'
            }`}
            whileHover={loading || !message.trim() ? {} : { scale: 1.05 }}
            whileTap={loading || !message.trim() ? {} : { scale: 0.95 }}
          >
            {loading ? (
              <>
                <Loader size={20} className="animate-spin" />
                <span className="hidden sm:inline">Đang gửi...</span>
              </>
            ) : (
              <>
                <Send size={20} />
                <span className="hidden sm:inline">Gửi</span>
              </>
            )}
          </motion.button>
        </div>
        
        <p className="text-xs text-gray-500 mt-2 text-center">
          Forensics Chatbot có thể mắc sai lầm. Hãy kiểm tra thông tin quan trọng.
        </p>
      </form>
    </div>
  );
};

export default InputArea;

