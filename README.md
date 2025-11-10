# Dating App - AI-Powered Chat Platform

A lightweight, production-ready web application featuring AI-powered chat conversations. Users register, make a payment, and chat with AI personas that behave as opposite-gender matches.

## 🏗️ Architecture Overview

### Tech Stack
- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Node.js + Express + MongoDB
- **Authentication**: JWT tokens + bcrypt password hashing
- **Payment**: Razorpay integration
- **AI**: OpenAI GPT-3.5-turbo for chat responses

### Key Features
- User registration and authentication
- Payment gateway integration (₹10 one-time payment)
- Gender-based profile filtering
- Real-time AI chat (no database storage)
- Responsive UI with modern design

## 📁 Project Structure

```
dating-app/
├── backend/
│   ├── models/
│   │   └── User.js              # MongoDB user schema
│   ├── routes/
│   │   ├── auth.js              # Register/Login endpoints
│   │   ├── payment.js           # Razorpay integration
│   │   ├── chat.js              # OpenAI chat API
│   │   └── profiles.js          # Profile listing
│   ├── middleware/
│   │   └── auth.js              # JWT authentication middleware
│   ├── data/
│   │   └── profiles.json        # Static profile data
│   ├── server.js                # Express server entry point
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Signup.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Payment.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ProfileCard.jsx
│   │   │   └── ChatWindow.jsx
│   │   ├── utils/
│   │   │   └── auth.js          # Auth utilities & API helpers
│   │   ├── App.jsx               # Main app router
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
└── README.md
```

## 🗄️ Database Schema

### User Model
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed with bcrypt),
  gender: String (required, enum: ['Male', 'Female']),
  paid: Boolean (default: false),
  createdAt: Date
}
```

**Note**: No chat messages are stored in the database. All conversations are temporary and exist only in the frontend state during the session.

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
  - Body: `{ name, email, password, gender }`
  - Returns: `{ token, user }`

- `POST /api/auth/login` - Login user
  - Body: `{ email, password }`
  - Returns: `{ token, user }`

### Payment
- `POST /api/payment/create-order` - Create Razorpay order
  - Headers: `Authorization: Bearer <token>`
  - Returns: `{ orderId, amount, currency, keyId }`

- `POST /api/payment/verify` - Verify payment signature
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }`
  - Returns: `{ message, paid }`

- `GET /api/payment/status` - Check payment status
  - Headers: `Authorization: Bearer <token>`
  - Returns: `{ paid }`

### Profiles
- `GET /api/profiles` - Get filtered profiles
  - Headers: `Authorization: Bearer <token>`
  - Returns: `{ profiles: [...] }` (filtered by opposite gender)

### Chat
- `POST /api/chat/ai` - Get AI chat response
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ profileName, profileGender, userMessage, conversationHistory }`
  - Returns: `{ message, profileName, timestamp }`

## 🤖 AI System Prompt

The AI uses a dynamic system prompt based on the selected profile:

```
You are {{profileName}}, a friendly and caring {{role}}.
Speak in Hindi mixed with casual English. Keep messages short (2–3 lines), sweet, and respectful.
Avoid explicit or adult content. Stay friendly and natural.
Respond as if you're having a casual conversation with someone you're interested in.
```

Where `role` = "girlfriend" if `profileGender === "Female"`, else "boyfriend".

## 🚀 Local Development Setup

### Prerequisites
- Node.js 18+ and npm
- MongoDB (local or MongoDB Atlas)
- Razorpay account (test mode)
- OpenAI API key

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create `.env` file:**
   ```bash
   # On Windows PowerShell:
   Copy-Item env.example .env
   
   # On Linux/Mac:
   cp env.example .env
   ```

4. **Configure environment variables:**
   ```env
   MONGO_URI=mongodb://localhost:27017/dating-app
   JWT_SECRET=your-super-secret-jwt-key
   RAZORPAY_KEY_ID=your-razorpay-key-id
   RAZORPAY_KEY_SECRET=your-razorpay-key-secret
   
   # OpenRouter API (recommended)
   OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
   OPENROUTER_API_KEY=sk-or-v1-your-api-key
   OPENROUTER_MODEL=openai/gpt-3.5-turbo
   
   # OR use OpenAI directly
   OPENAI_API_KEY=your-openai-api-key
   
   PORT=5000
   ```

5. **Start MongoDB** (if using local):
   ```bash
   mongod
   ```

6. **Run the server:**
   ```bash
   npm run dev
   ```

   Server will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

   Frontend will run on `http://localhost:3000`

### Testing the Application

1. **Register a new account** at `/signup`
2. **Complete payment** (use Razorpay test cards)
3. **View profiles** on dashboard
4. **Start chatting** with any profile

## ☁️ Deployment Guide

### Backend Deployment (Heroku/Railway/Render)

1. **Create account** on your preferred platform

2. **Connect your repository** or deploy via CLI

3. **Set environment variables:**
   - `MONGO_URI` (MongoDB Atlas connection string)
   - `JWT_SECRET` (strong random string)
   - `RAZORPAY_KEY_ID` (production key)
   - `RAZORPAY_KEY_SECRET` (production secret)
   - `OPENROUTER_API_KEY` (OpenRouter API key) OR `OPENAI_API_KEY` (OpenAI key)
   - `PORT` (usually auto-set by platform)

4. **Deploy:**
   ```bash
   git push heroku main  # or your platform's command
   ```

5. **Update frontend API base URL** to your backend URL

### Frontend Deployment (Vercel/Netlify)

1. **Build the project:**
   ```bash
   cd frontend
   npm run build
   ```

2. **Update API proxy** in `vite.config.js`:
   ```javascript
   proxy: {
     '/api': {
       target: 'https://your-backend-url.com',
       changeOrigin: true
     }
   }
   ```

3. **Deploy:**
   - **Vercel**: `vercel --prod`
   - **Netlify**: Drag & drop `dist` folder or connect repo

4. **Set environment variables** if needed (for build-time config)

### MongoDB Atlas Setup

1. **Create account** at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)

2. **Create a cluster** (free tier available)

3. **Get connection string:**
   - Click "Connect" → "Connect your application"
   - Copy connection string
   - Replace `<password>` with your database password

4. **Update `MONGO_URI`** in backend `.env`:
   ```
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/dating-app
   ```

### Razorpay Setup

1. **Create account** at [razorpay.com](https://razorpay.com)

2. **Get API keys:**
   - Dashboard → Settings → API Keys
   - Generate test keys for development
   - Use live keys for production

3. **Update environment variables:**
   ```
   RAZORPAY_KEY_ID=rzp_test_xxxxx
   RAZORPAY_KEY_SECRET=xxxxx
   ```

### OpenAI Setup

1. **Create account** at [platform.openai.com](https://platform.openai.com)

2. **Generate API key:**
   - API Keys section
   - Create new secret key

3. **Add billing** (required for API usage)

4. **Update environment variable:**
   ```
   OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_API_KEY=sk-or-v1-xxxxx
OPENROUTER_MODEL=openai/gpt-3.5-turbo
# OR
OPENAI_API_KEY=sk-xxxxx
   ```

## 🔒 Security Notes

- Never commit `.env` files
- Use strong `JWT_SECRET` in production
- Enable HTTPS in production
- Validate all inputs on backend
- Use Razorpay webhook for additional payment verification (optional)

## 📝 Key Code Snippets

### Register Endpoint (Backend)
```javascript
router.post('/register', async (req, res) => {
  const { name, email, password, gender } = req.body;
  const user = new User({ name, email, password, gender });
  await user.save();
  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET);
  res.json({ token, user });
});
```

### Payment Verification (Backend)
```javascript
const text = `${razorpay_order_id}|${razorpay_payment_id}`;
const generated_signature = crypto
  .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
  .update(text)
  .digest('hex');
```

### AI Chat Endpoint (Backend)
```javascript
const systemPrompt = `You are ${profileName}, a friendly and caring ${role}...`;
const completion = await openai.chat.completions.create({
  model: 'gpt-3.5-turbo',
  messages: [{ role: 'system', content: systemPrompt }, ...conversationHistory]
});
```

### ChatWindow Component (Frontend)
```javascript
const handleSend = async () => {
  setTyping(true);
  const response = await apiCall('/chat/ai', {
    method: 'POST',
    body: JSON.stringify({ profileName, profileGender, userMessage })
  });
  setMessages([...messages, response]);
  setTyping(false);
};
```

## 🐛 Troubleshooting

- **MongoDB connection error**: Check `MONGO_URI` and ensure MongoDB is running
- **Payment not working**: Verify Razorpay keys and test mode settings
- **AI not responding**: Check OpenAI API key and billing status
- **CORS errors**: Ensure backend CORS is configured correctly
- **Token expired**: Re-login to get new token

## 📄 License

ISC

## 👤 Author

Built as a production-ready dating chat platform with AI integration.

---

**Note**: This is a minimal implementation. For production, consider adding:
- Rate limiting
- Input sanitization
- Error logging
- Payment webhooks
- Session management improvements
- Profile image uploads

