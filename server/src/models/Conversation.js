import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'assistant'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const conversationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  messages: [messageSchema]
}, {
  timestamps: true
});

// Auto-generate title from first user message
conversationSchema.methods.generateTitle = function() {
  if (this.messages.length > 0) {
    const firstMessage = this.messages.find(msg => msg.role === 'user');
    if (firstMessage) {
      // Take first 50 characters as title
      this.title = firstMessage.content.substring(0, 50) + (firstMessage.content.length > 50 ? '...' : '');
    }
  }
};

const Conversation = mongoose.model('Conversation', conversationSchema);

export default Conversation;

