import { useState } from 'react';
import { motion } from 'framer-motion';
import { Menu, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../hooks/useChat';
import { useNavigate } from 'react-router-dom';
import MessageList from './MessageList';
import InputArea from './InputArea';
import Sidebar from './Sidebar';

const ChatContainer = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { messages, loading, sendMessage, loadConversation, startNewConversation, currentConversationId } = useChat();
  const navigate = useNavigate();

  const handleSendMessage = async (message) => {
    await sendMessage(message);
  };

  const handleSelectConversation = async (conversationId) => {
    await loadConversation(conversationId);
  };

  const handleNewChat = () => {
    startNewConversation();
  };

  const handleLogout = () => {
    if (confirm('Bạn có chắc muốn đăng xuất?')) {
      logout();
      navigate('/login');
    }
  };

  return (
    <div className="h-screen flex flex-col bg-darkBg">
      {/* Navbar */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="glass-strong border-b border-white/10 px-4 py-3 flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors"
          >
            <Menu size={24} />
          </button>
          
          <motion.div 
            className="flex items-center gap-3"
            whileHover={{ scale: 1.02 }}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
              <Shield size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gradient">Forensics Chatbot</h1>
              <p className="text-xs text-gray-400">Windows Investigation Expert</p>
            </div>
          </motion.div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 glass px-4 py-2 rounded-lg">
            <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
            <span className="text-sm text-white">{user?.username}</span>
          </div>
          
          <motion.button
            onClick={handleLogout}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-2 hover:bg-danger/20 rounded-lg transition-colors text-danger"
            title="Đăng xuất"
          >
            <LogOut size={20} />
          </motion.button>
        </div>
      </motion.nav>

      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        currentConversationId={currentConversationId}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <MessageList messages={messages} loading={loading} />
        <InputArea onSendMessage={handleSendMessage} loading={loading} />
      </div>
    </div>
  );
};

export default ChatContainer;

