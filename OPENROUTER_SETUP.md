# OpenRouter API Setup Guide

## ✅ Fixed Issues

OpenRouter API के साथ काम करने के लिए निम्नलिखित changes किए गए हैं:

### 1. Required Headers Added

OpenRouter को `HTTP-Referer` और `X-Title` headers की आवश्यकता होती है। ये headers code में add कर दिए गए हैं:

```javascript
const openai = new OpenAI({
  baseURL: process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY,
  defaultHeaders: {
    "HTTP-Referer": process.env.OPENROUTER_REFERER || "http://localhost:5000",
    "X-Title": process.env.OPENROUTER_TITLE || "Dating App"
  }
});
```

### 2. Environment Variables

अपने `.env` file में ये variables add करें:

```env
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_API_KEY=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
OPENROUTER_MODEL=openai/gpt-3.5-turbo
OPENROUTER_REFERER=http://localhost:5000
OPENROUTER_TITLE=Dating App
```

## 🔍 Common Errors & Solutions

### Error 1: "Invalid API Key"
**Solution:**
- OpenRouter dashboard में जाकर API key verify करें
- सुनिश्चित करें कि API key सही format में है: `sk-or-v1-...`

### Error 2: "Model not found" or "Provider not allowed"
**Solution:**
1. OpenRouter dashboard → Settings → API Keys
2. अपनी API key select करें
3. "Edit" पर click करें
4. "Allowed Providers" section में **OpenAI** को enable करें
5. "Allow Free Models" और "Allow Paid Models" enable करें (अगर credits हैं)
6. Changes save करें

### Error 3: "Insufficient credits"
**Solution:**
- OpenRouter dashboard में credits check करें
- अगर credits नहीं हैं, तो add करें

### Error 4: Model name format
**Important:** OpenRouter में model name के साथ provider prefix जरूरी है:
- ✅ Correct: `openai/gpt-3.5-turbo`
- ❌ Wrong: `gpt-3.5-turbo`

## 📝 Complete .env Example

```env
# MongoDB
MONGO_URI=mongodb://localhost:27017/dating-app

# JWT
JWT_SECRET=your-super-secret-jwt-key

# Razorpay
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret

# OpenRouter API
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_API_KEY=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
OPENROUTER_MODEL=openai/gpt-3.5-turbo
OPENROUTER_REFERER=http://localhost:5000
OPENROUTER_TITLE=Dating App

# Server
PORT=5000
```

## 🚀 Testing

1. Backend start करें:
   ```bash
   cd backend
   npm run dev
   ```

2. Test API call करें (Postman या curl):
   ```bash
   curl -X POST http://localhost:5000/api/chat/ai \
     -H "Authorization: Bearer YOUR_JWT_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "profileName": "Riya",
       "profileGender": "Female",
       "userMessage": "Hello!"
     }'
   ```

3. Console में error check करें - अगर कोई error है, तो details दिखेंगे

## 🔧 Troubleshooting

### Check API Key Permissions
1. OpenRouter dashboard में login करें
2. Settings → API Keys
3. अपनी key पर click करें
4. "Allowed Providers" में OpenAI enabled होना चाहिए

### Verify Model Name
- Model name format: `provider/model-name`
- Examples:
  - `openai/gpt-3.5-turbo` ✅
  - `openai/gpt-4` ✅
  - `anthropic/claude-3-opus` ✅

### Check Credits
- Dashboard में credits balance check करें
- Free tier में limited credits होते हैं

## 📚 Additional Resources

- [OpenRouter Documentation](https://openrouter.ai/docs)
- [OpenRouter Models](https://openrouter.ai/models)
- [OpenRouter API Reference](https://openrouter.ai/docs/api-reference)

## ✅ Verification Checklist

- [ ] API key correctly formatted (`sk-or-v1-...`)
- [ ] OpenAI provider enabled in API key settings
- [ ] Credits available in OpenRouter account
- [ ] Model name includes provider prefix (`openai/gpt-3.5-turbo`)
- [ ] Headers configured in code
- [ ] Environment variables set in `.env` file
- [ ] Backend server restarted after changes

---

**Note:** अगर अभी भी error आ रहा है, तो backend console में detailed error message check करें। Error handling में improvements किए गए हैं जो अब detailed error information दिखाएंगे।

