import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Message from './Message';
import TypingIndicator from './TypingIndicator';

const MessageList = ({ messages, loading }) => {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar px-4 py-6">
      {messages.length === 0 && !loading ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="h-full flex flex-col items-center justify-center text-center px-4"
        >
          <motion.div
            animate={{ 
              scale: [1, 1.05, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{ 
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="w-24 h-24 mb-6 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-2xl shadow-primary/50"
          >
            <span className="text-5xl">🔍</span>
          </motion.div>
          <h2 className="text-3xl font-bold text-gradient mb-4">
            Chào mừng đến với Forensics Chatbot
          </h2>
          <p className="text-gray-400 max-w-md mb-6">
            Tôi là chuyên gia điều tra Windows, sẵn sàng hỗ trợ bạn với:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
            {[
              { icon: '📋', title: 'Checklist điều tra', desc: 'Hướng dẫn từng bước chi tiết' },
              { icon: '🗂️', title: 'Event Logs', desc: 'Cách thu thập và phân tích logs' },
              { icon: '🔑', title: 'Registry Analysis', desc: 'Kiểm tra persistence và malware' },
              { icon: '⚡', title: 'Prefetch Analysis', desc: 'Phân tích execution history' },
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05 }}
                className="glass p-4 rounded-xl text-left"
              >
                <div className="text-3xl mb-2">{item.icon}</div>
                <h3 className="font-semibold text-white mb-1">{item.title}</h3>
                <p className="text-sm text-gray-400">{item.desc}</p>
              </motion.div>
            ))}
          </div>
          <p className="text-gray-500 mt-8">
            Hãy đặt câu hỏi để bắt đầu! 👇
          </p>
        </motion.div>
      ) : (
        <>
          {messages.map((message, index) => (
            <Message key={index} message={message} index={index} />
          ))}
          {loading && <TypingIndicator />}
        </>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;

