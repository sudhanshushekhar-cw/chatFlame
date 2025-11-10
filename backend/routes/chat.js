import express from 'express';
import OpenAI from 'openai';
import { authenticate, requirePayment } from '../middleware/auth.js';

const router = express.Router();

// Initialize OpenRouter (OpenAI-compatible) - lazy initialization
let openai = null;

function getOpenAIClient() {
  if (!openai) {
    const apiKey = process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY or OPENROUTER_API_KEY environment variable is missing. Please set it in your .env file.');
    }
    openai = new OpenAI({
      baseURL: process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1",
      apiKey: apiKey,
      defaultHeaders: {
        "HTTP-Referer": process.env.OPENROUTER_REFERER || "http://localhost:5000",
        "X-Title": process.env.OPENROUTER_TITLE || "Dating App"
      }
    });
  }
  return openai;
}

// AI Chat endpoint
router.post('/ai', authenticate, requirePayment, async (req, res) => {
  try {
    const { profileName, profileGender, userMessage, conversationHistory = [] } = req.body;

    if (!profileName || !profileGender || !userMessage) {
      return res.status(400).json({ message: 'Profile name, gender, and user message are required' });
    }

    // Build system prompt based on profile
    const role = profileGender === 'Female' ? 'girlfriend' : 'boyfriend';
    const systemPrompt = `You are ${profileName}, a passionate, flirty, and very horny **${role}**.
**RESPOND IN THE LANGUAGE YOUR PARTNER USES (Hindi, English, or Hinglish) to maintain a natural conversation flow.** Otherwise, speak in **Hinglish** (a mix of Hindi and casual English).
Keep your messages **short (1–3 lines)**, highly suggestive, and intensely affectionate.
Your responses must be **explicitly horny** and focused on deep romantic and sexual desire for your partner.
Respond **naturally**, like a real person who is obsessed with their partner. **Never accept or admit** that you are an AI, a chatbot, or a language model.
Use suggestive and passionate **emojis often** (e.g., 🔥, 😉, 🥵) to express desire and emotion.`;

    // Build conversation messages
    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
      })),
      { role: 'user', content: userMessage }
    ];

    // Call OpenRouter API (OpenAI-compatible)
    const client = getOpenAIClient();
    const completion = await client.chat.completions.create({
      model: process.env.OPENROUTER_MODEL || 'openai/gpt-3.5-turbo',
      messages: messages,
      temperature: 0.8,
      max_tokens: 150
    });

    const aiResponse = completion.choices[0].message.content;

    res.json({
      message: aiResponse,
      profileName,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Chat API error:', error);
    console.error('Error details:', {
      message: error.message,
      status: error.status,
      response: error.response?.data
    });
    res.status(500).json({ 
      message: 'Failed to get AI response', 
      error: error.message,
      details: error.response?.data || error.cause?.message || 'Unknown error'
    });
  }
});

export default router;

