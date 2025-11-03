import express from 'express';
import Conversation from '../models/Conversation.js';
import GeminiService from '../services/gemini.service.js';
import { authenticateToken } from '../middleware/auth.js';
import { messageValidation, validateRequest } from '../middleware/validator.js';

const router = express.Router();

// Lazy initialization - only create when first used
let geminiService = null;
const getGeminiService = () => {
  if (!geminiService) {
    geminiService = new GeminiService();
  }
  return geminiService;
};

// Send message
router.post('/message', authenticateToken, messageValidation, validateRequest, async (req, res, next) => {
  try {
    const { message, conversationId } = req.body;
    const userId = req.user._id;

    let conversation;

    // If conversationId provided, find existing conversation
    if (conversationId) {
      conversation = await Conversation.findOne({
        _id: conversationId,
        userId: userId
      });

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found'
        });
      }
    } else {
      // Create new conversation
      conversation = new Conversation({
        userId: userId,
        title: 'New Conversation',
        messages: []
      });
    }

    // Add user message
    conversation.messages.push({
      role: 'user',
      content: message,
      timestamp: new Date()
    });

    // Generate title if first message
    if (conversation.messages.length === 1) {
      conversation.generateTitle();
    }

    // Get AI response
    const conversationHistory = conversation.messages.slice(0, -1); // Exclude current message
    const aiResponse = await getGeminiService().generateResponse(message, conversationHistory);

    // Add AI response
    conversation.messages.push({
      role: 'assistant',
      content: aiResponse,
      timestamp: new Date()
    });

    // Save conversation
    await conversation.save();

    res.json({
      success: true,
      conversationId: conversation._id,
      response: aiResponse,
      title: conversation.title
    });

  } catch (error) {
    console.error('Chat error:', error);
    
    // Handle Gemini API errors
    if (error.message?.includes('API key')) {
      return res.status(503).json({
        success: false,
        message: 'AI service temporarily unavailable. Please try again later.'
      });
    }

    next(error);
  }
});

// Get all conversations
router.get('/conversations', authenticateToken, async (req, res, next) => {
  try {
    const conversations = await Conversation.find({ userId: req.user._id })
      .select('_id title updatedAt messages')
      .sort({ updatedAt: -1 })
      .limit(50);

    // Add message count to each conversation
    const conversationsWithCount = conversations.map(conv => ({
      _id: conv._id,
      title: conv.title,
      updatedAt: conv.updatedAt,
      messageCount: conv.messages.length
    }));

    res.json({
      success: true,
      conversations: conversationsWithCount
    });

  } catch (error) {
    next(error);
  }
});

// Get conversation by ID
router.get('/conversations/:id', authenticateToken, async (req, res, next) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found'
      });
    }

    res.json({
      success: true,
      conversation
    });

  } catch (error) {
    next(error);
  }
});

// Delete conversation
router.delete('/conversations/:id', authenticateToken, async (req, res, next) => {
  try {
    const conversation = await Conversation.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found'
      });
    }

    res.json({
      success: true,
      message: 'Conversation deleted successfully'
    });

  } catch (error) {
    next(error);
  }
});

// Get API key stats (for debugging)
router.get('/api-stats', authenticateToken, async (req, res) => {
  try {
    const stats = getGeminiService().getApiKeyStats();
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get stats'
    });
  }
});

export default router;

