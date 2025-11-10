# Key Code Snippets

## Backend

### 1. User Registration (routes/auth.js)

```javascript
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, gender } = req.body;

    // Validation
    if (!name || !email || !password || !gender) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user (password auto-hashed by pre-save hook)
    const user = new User({ name, email, password, gender });
    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        gender: user.gender,
        paid: user.paid
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
```

### 2. Payment Verification (routes/payment.js)

```javascript
router.post('/verify', authenticate, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // Create signature for verification
    const text = `${razorpay_order_id}|${razorpay_payment_id}`;
    const generated_signature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(text)
      .digest('hex');

    // Verify signature
    if (generated_signature !== razorpay_signature) {
      return res.status(400).json({ message: 'Invalid payment signature' });
    }

    // Update user payment status
    await User.findByIdAndUpdate(req.user._id, { paid: true });

    res.json({
      message: 'Payment verified successfully',
      paid: true
    });
  } catch (error) {
    res.status(500).json({ message: 'Payment verification failed' });
  }
});
```

### 3. AI Chat Endpoint (routes/chat.js)

```javascript
router.post('/ai', authenticate, requirePayment, async (req, res) => {
  try {
    const { profileName, profileGender, userMessage, conversationHistory = [] } = req.body;

    // Build dynamic system prompt
    const role = profileGender === 'Female' ? 'girlfriend' : 'boyfriend';
    const systemPrompt = `You are ${profileName}, a friendly and caring ${role}.
Speak in Hindi mixed with casual English. Keep messages short (2–3 lines), sweet, and respectful.
Avoid explicit or adult content. Stay friendly and natural.
Respond as if you're having a casual conversation with someone you're interested in.`;

    // Build conversation messages
    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
      })),
      { role: 'user', content: userMessage }
    ];

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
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
    res.status(500).json({ message: 'Failed to get AI response' });
  }
});
```

### 4. Authentication Middleware (middleware/auth.js)

```javascript
export const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

export const requirePayment = async (req, res, next) => {
  if (!req.user.paid) {
    return res.status(403).json({ message: 'Payment required' });
  }
  next();
};
```

### 5. User Model with Password Hashing (models/User.js)

```javascript
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true, minlength: 6 },
  gender: { type: String, required: true, enum: ['Male', 'Female'] },
  paid: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};
```

## Frontend

### 1. ChatWindow Component (components/ChatWindow.jsx)

```javascript
function ChatWindow({ user }) {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [typing, setTyping] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || loading) return;

    // Add user message immediately
    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: inputMessage.trim(),
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setTyping(true);

    try {
      // Build conversation history (last 10 messages)
      const conversationHistory = messages.slice(-10).map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      // Call AI API
      const response = await apiCall('/chat/ai', {
        method: 'POST',
        body: JSON.stringify({
          profileName: profile.name,
          profileGender: profile.gender,
          userMessage: userMessage.content,
          conversationHistory
        })
      });

      // Add AI response
      const aiMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: response.message,
        timestamp: response.timestamp
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (err) {
      // Handle error
      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        {messages.map((message) => (
          <div key={message.id} className={message.role === 'user' ? 'justify-end' : 'justify-start'}>
            <div className={message.role === 'user' ? 'bg-purple-600 text-white' : 'bg-white'}>
              {message.content}
            </div>
          </div>
        ))}
        
        {/* Typing indicator */}
        {typing && (
          <div className="flex justify-start">
            <div className="bg-white px-4 py-2 rounded-lg">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSend}>
        <input
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder="Type a message..."
        />
        <button type="submit" disabled={loading || !inputMessage.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}
```

### 2. Payment Component with Razorpay (components/Payment.jsx)

```javascript
const handlePayment = async () => {
  try {
    // Load Razorpay script
    const razorpayLoaded = await loadRazorpayScript();
    if (!razorpayLoaded) {
      throw new Error('Failed to load Razorpay SDK');
    }

    // Create order
    const orderData = await apiCall('/payment/create-order', {
      method: 'POST'
    });

    const options = {
      key: orderData.keyId,
      amount: orderData.amount,
      currency: orderData.currency,
      name: 'Dating App',
      description: 'Access to AI Chat Platform',
      order_id: orderData.orderId,
      handler: async function (response) {
        // Verify payment
        const verifyResponse = await apiCall('/payment/verify', {
          method: 'POST',
          body: JSON.stringify({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature
          })
        });

        if (verifyResponse.paid) {
          // Update user and redirect
          const updatedUser = { ...user, paid: true };
          setUser(updatedUser, localStorage.getItem('token'));
          navigate('/dashboard');
        }
      },
      theme: { color: '#9333ea' }
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();
  } catch (err) {
    setError(err.message);
  }
};
```

### 3. API Helper (utils/auth.js)

```javascript
export const apiCall = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`/api${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
};
```

### 4. Profile Filtering (routes/profiles.js)

```javascript
router.get('/', authenticate, requirePayment, (req, res) => {
  try {
    const profilesData = readFileSync(join(__dirname, '../data/profiles.json'), 'utf8');
    const allProfiles = JSON.parse(profilesData);
    
    // Filter by opposite gender
    const oppositeGender = req.user.gender === 'Male' ? 'Female' : 'Male';
    const filteredProfiles = allProfiles.filter(
      profile => profile.gender === oppositeGender
    );
    
    res.json({ profiles: filteredProfiles });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load profiles' });
  }
});
```

## Example System Prompt

The AI system prompt is dynamically generated based on the selected profile:

```javascript
const role = profileGender === 'Female' ? 'girlfriend' : 'boyfriend';
const systemPrompt = `You are ${profileName}, a friendly and caring ${role}.
Speak in Hindi mixed with casual English. Keep messages short (2–3 lines), sweet, and respectful.
Avoid explicit or adult content. Stay friendly and natural.
Respond as if you're having a casual conversation with someone you're interested in.`;
```

This prompt ensures:
- Personalized responses based on profile name
- Gender-appropriate role (girlfriend/boyfriend)
- Hindi-English mix for natural conversation
- Short, respectful messages
- Friendly, non-explicit content

