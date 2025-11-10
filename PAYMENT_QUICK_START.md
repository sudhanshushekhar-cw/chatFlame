# Payment Setup - Quick Start

## 🚀 Quick Setup (5 minutes)

### 1. Get Razorpay Test Keys

1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com)
2. Sign up / Login
3. Go to **Settings** → **API Keys**
4. Ensure you're in **Test Mode** (toggle top right)
5. Copy **Key ID** and **Key Secret**

### 2. Configure Backend

Edit `backend/.env`:

```env
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxx
PAYMENT_AMOUNT=1000
PAYMENT_CURRENCY=INR
```

### 3. Restart Server

```bash
cd backend
npm run dev
```

### 4. Test Payment

Use test card: `4111 1111 1111 1111`

---

## 📝 Production Setup

### 1. Complete KYC
- Go to Razorpay Dashboard → Settings → Account
- Complete all required documents

### 2. Get Live Keys
- Switch to **Live Mode**
- Go to Settings → API Keys
- Generate Live Keys

### 3. Update .env

```env
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxx
NODE_ENV=production
```

### 4. Setup Webhook (Recommended)

1. Go to Settings → Webhooks
2. Add webhook URL: `https://yourdomain.com/api/payment/webhook`
3. Select event: `payment.captured`
4. Copy webhook secret
5. Add to .env:

```env
RAZORPAY_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
```

---

## ✅ Features

- ✅ Payment order creation
- ✅ Signature verification
- ✅ Webhook support
- ✅ Transaction logging
- ✅ Payment history
- ✅ Idempotency (prevents duplicate orders)
- ✅ Production-ready error handling

---

## 🧪 Test Cards

| Card | Result |
|------|--------|
| `4111 1111 1111 1111` | Success |
| `4000 0000 0000 0002` | Failure |

CVV: Any 3 digits  
Expiry: Any future date

---

## 📚 Full Documentation

See [RAZORPAY_SETUP_GUIDE.md](./RAZORPAY_SETUP_GUIDE.md) for complete guide.

