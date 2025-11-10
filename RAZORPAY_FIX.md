# Razorpay Error Fix Guide

## ✅ Error Fixed

**Error:** `key_id or oauthToken is mandatory`

**Solution:** Code में proper validation add कर दी गई है। अब अगर Razorpay keys missing होंगी, तो clear error message दिखेगा।

## 🔧 Setup Instructions

### Step 1: Razorpay Account Setup

1. **Create account** at [razorpay.com](https://razorpay.com)
2. **Login** to dashboard
3. **Settings** → **API Keys**
4. **Generate Test Keys** (development के लिए)
   - Key ID: `rzp_test_xxxxx`
   - Key Secret: `xxxxx`

### Step 2: Add to .env File

अपने `backend/.env` file में ये add करें:

```env
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your-secret-key-here
```

**Example:**
```env
RAZORPAY_KEY_ID=rzp_test_1DP5mmOlF5F5F5
RAZORPAY_KEY_SECRET=abcd1234efgh5678ijkl9012mnop3456
```

### Step 3: Restart Backend

```bash
cd backend
npm run dev
```

अब console में ये message दिखना चाहिए:
```
✅ Razorpay initialized successfully
```

## 🧪 Test Payment

### Test Cards (Razorpay Test Mode)

- **Card Number:** `4111 1111 1111 1111`
- **CVV:** Any 3 digits (e.g., `123`)
- **Expiry:** Any future date (e.g., `12/25`)
- **Name:** Any name

### Test Flow

1. Register/Login करें
2. Payment page पर जाएं
3. "Pay ₹10 with Razorpay" button click करें
4. Test card details enter करें
5. Payment complete करें

## ❌ Common Errors

### Error 1: "Payment service not configured"
**Solution:** 
- Check `.env` file में `RAZORPAY_KEY_ID` और `RAZORPAY_KEY_SECRET` set हैं
- Backend restart करें

### Error 2: "Invalid API Key"
**Solution:**
- Razorpay dashboard में keys verify करें
- Test mode में test keys use करें
- Production में live keys use करें

### Error 3: "Order creation failed"
**Solution:**
- Razorpay account में credits/balance check करें
- API keys correct format में हैं या नहीं check करें
- Network connection check करें

## 📝 Complete .env Example

```env
# MongoDB
MONGO_URI=mongodb://localhost:27017/dating-app

# JWT
JWT_SECRET=your-super-secret-jwt-key

# Razorpay (REQUIRED for payment)
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your-secret-key-here

# OpenRouter API
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_API_KEY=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
OPENROUTER_MODEL=openai/gpt-3.5-turbo

# Server
PORT=5000
```

## ✅ Verification

Backend start करने के बाद, console में check करें:

**Success:**
```
✅ Razorpay initialized successfully
```

**Error (if keys missing):**
```
⚠️  Razorpay keys not found in environment variables. Payment features will not work.
Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in your .env file
```

## 🚀 Production Setup

Production में:
1. Razorpay dashboard में **Live Mode** switch करें
2. **Live Keys** generate करें
3. `.env` file में live keys update करें:
   ```env
   RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=your-live-secret-key
   ```

---

**Note:** अब code में proper error handling है। अगर keys missing होंगी, तो clear error message दिखेगा और server crash नहीं होगा।

