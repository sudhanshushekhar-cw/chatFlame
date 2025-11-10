# Architecture Overview

## System Design

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   React     │  HTTP   │   Express   │  HTTP   │  MongoDB   │
│  Frontend   │◄───────►│   Backend   │◄───────►│  Database  │
│  (Vite)     │         │   (Node.js) │         │            │
└─────────────┘         └─────────────┘         └─────────────┘
                              │
                              │ API Calls
                              ▼
                    ┌─────────────────┐
                    │  External APIs  │
                    ├─────────────────┤
                    │  Razorpay API   │
                    │  OpenAI API     │
                    └─────────────────┘
```

## Data Flow

### 1. Authentication Flow
```
User → Signup/Login → Backend → MongoDB (verify/create) → JWT Token → Frontend (store in localStorage)
```

### 2. Payment Flow
```
User → Payment Page → Backend (create Razorpay order) → Razorpay Checkout → 
Payment Success → Backend (verify signature) → Update MongoDB (paid: true) → Dashboard
```

### 3. Chat Flow
```
User → Select Profile → ChatWindow → User Message → Backend (/chat/ai) → 
OpenAI API → AI Response → Frontend (display in chat)
```

## Component Hierarchy

```
App
├── Signup
├── Login
├── Payment
├── Dashboard
│   └── ProfileCard (×N)
└── ChatWindow
    ├── MessageList
    └── MessageInput
```

## State Management

- **Frontend**: React useState hooks (no external state management)
- **Backend**: Stateless API (JWT for auth)
- **Database**: Only user data (no chat storage)

## Security Layers

1. **Password Hashing**: bcrypt (10 rounds)
2. **JWT Tokens**: 7-day expiration
3. **Payment Verification**: Server-side signature verification
4. **API Protection**: Middleware authentication + payment check

## API Request Flow

```
Frontend Request
    ↓
Auth Middleware (verify JWT)
    ↓
Payment Middleware (if required)
    ↓
Route Handler
    ↓
External API (if needed)
    ↓
Response to Frontend
```

## File Structure Details

### Backend
- `server.js`: Entry point, middleware setup, route mounting
- `models/User.js`: Mongoose schema with password hashing
- `routes/`: API endpoint handlers
- `middleware/auth.js`: JWT verification and payment checks
- `data/profiles.json`: Static profile data

### Frontend
- `App.jsx`: Router configuration and auth state
- `components/`: UI components
- `utils/auth.js`: API helpers and token management

## Environment Variables

### Backend
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Secret for signing tokens
- `RAZORPAY_KEY_ID`: Razorpay public key
- `RAZORPAY_KEY_SECRET`: Razorpay private key
- `OPENAI_API_KEY`: OpenAI API key
- `PORT`: Server port (default: 5000)

### Frontend
- No environment variables needed (uses proxy in dev, direct API calls in prod)

## Deployment Architecture

### Development
```
localhost:3000 (Frontend) → Proxy → localhost:5000 (Backend) → MongoDB (local/Atlas)
```

### Production
```
Frontend (Vercel/Netlify) → Backend (Heroku/Railway) → MongoDB Atlas
                              ↓
                         Razorpay API
                         OpenAI API
```

## Performance Considerations

- **No database chat storage**: Reduces DB load
- **Stateless backend**: Easy to scale horizontally
- **JWT tokens**: No server-side session storage
- **Static profiles**: Loaded from JSON file (can be cached)

## Future Enhancements

- Redis for rate limiting
- WebSocket for real-time updates (optional)
- CDN for static assets
- Image optimization
- Caching layer for profiles

