import { useState, useCallback } from 'react';
import { chatAPI } from '../services/api';

export const useChat = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentConversationId, setCurrentConversationId] = useState(null);

  const sendMessage = useCallback(async (message) => {
    setLoading(true);
    setError(null);

    // Add user message immediately
    const userMessage = {
      role: 'user',
      content: message,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);

    try {
      const response = await chatAPI.sendMessage({
        message,
        conversationId: currentConversationId,
      });

      const { response: aiResponse, conversationId } = response.data;

      // Update conversation ID if new conversation
      if (!currentConversationId) {
        setCurrentConversationId(conversationId);
      }

      // Add AI response
      const assistantMessage = {
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);

      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to send message';
      setError(errorMessage);
      
      // Remove user message on error
      setMessages((prev) => prev.slice(0, -1));
      
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [currentConversationId]);

  const loadConversation = useCallback(async (conversationId) => {
    setLoading(true);
    setError(null);

    try {
      const response = await chatAPI.getConversation(conversationId);
      const { conversation } = response.data;

      setMessages(conversation.messages);
      setCurrentConversationId(conversationId);

      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to load conversation';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  const startNewConversation = useCallback(() => {
    setMessages([]);
    setCurrentConversationId(null);
    setError(null);
  }, []);

  return {
    messages,
    loading,
    error,
    currentConversationId,
    sendMessage,
    loadConversation,
    startNewConversation,
  };
};

