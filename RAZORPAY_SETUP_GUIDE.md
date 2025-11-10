# Razorpay Payment Setup Guide

Complete guide to configure Razorpay payment gateway for production use.

## 📋 Table of Contents
1. [Getting Started](#getting-started)
2. [Test Mode Setup](#test-mode-setup)
3. [Production Setup](#production-setup)
4. [Webhook Configuration](#webhook-configuration)
5. [Security Best Practices](#security-best-practices)
6. [Testing](#testing)
7. [Troubleshooting](#troubleshooting)

---

## 🚀 Getting Started

### Step 1: Create Razorpay Account

1. Go to [https://razorpay.com](https://razorpay.com)
2. Click **"Sign Up"** and create your account
3. Complete the KYC (Know Your Customer) process for production use
4. Verify your email and phone number

### Step 2: Access Dashboard

1. Login to [Razorpay Dashboard](https://dashboard.razorpay.com)
2. Navigate to **Settings** → **API Keys**

---

## 🧪 Test Mode Setup

### Step 1: Get Test API Keys

1. In Razorpay Dashboard, ensure you're in **Test Mode** (toggle in top right)
2. Go to **Settings** → **API Keys**
3. Click **"Generate Test Key"** if you don't have one
4. Copy the **Key ID** (starts with `rzp_test_`)
5. Copy the **Key Secret** (click "Reveal" to see it)

### Step 2: Configure Environment Variables

1. Open your `.env` file in the `backend` directory
2. Add your test keys:

```env
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxx
```

3. Restart your backend server

### Step 3: Test Payment Flow

1. Use Razorpay test cards:
   - **Success**: `4111 1111 1111 1111`
   - **Failure**: `4000 0000 0000 0002`
   - **CVV**: Any 3 digits
   - **Expiry**: Any future date
   - **Name**: Any name

2. Test the payment flow in your application

---

## 🏭 Production Setup

### Step 1: Complete KYC

1. Go to **Settings** → **Account & Settings**
2. Complete all required KYC documents:
   - Business details
   - Bank account details
   - Identity verification
   - Address proof

### Step 2: Get Live API Keys

1. Switch to **Live Mode** in Razorpay Dashboard (toggle in top right)
2. Go to **Settings** → **API Keys**
3. Click **"Generate Live Key"**
4. Copy the **Key ID** (starts with `rzp_live_`)
5. Copy the **Key Secret** (click "Reveal" to see it)

⚠️ **IMPORTANT**: Never share your live keys publicly!

### Step 3: Update Environment Variables

```env
# Production Keys
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxx

# Set production mode
NODE_ENV=production
```

### Step 4: Update Frontend

Make sure your frontend uses the live key ID (it's safe to expose in frontend code).

---

## 🔔 Webhook Configuration

Webhooks provide more reliable payment verification than frontend callbacks.

### Step 1: Generate Webhook Secret

1. Go to **Settings** → **Webhooks** in Razorpay Dashboard
2. Click **"Add New Webhook"**
3. Enter your webhook URL:
   ```
   https://yourdomain.com/api/payment/webhook
   ```
   For local testing with ngrok:
   ```
   https://your-ngrok-url.ngrok.io/api/payment/webhook
   ```
4. Select events to listen for:
   - ✅ `payment.captured`
   - ✅ `payment.failed` (optional)
   - ✅ `order.paid` (optional)
5. Click **"Create Webhook"**
6. Copy the **Webhook Secret** (shown only once!)

### Step 2: Configure Webhook Secret

Add to your `.env` file:

```env
RAZORPAY_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
```

### Step 3: Test Webhook Locally (Optional)

1. Install ngrok: `npm install -g ngrok`
2. Start your backend: `npm run dev`
3. Start ngrok: `ngrok http 5000`
4. Copy the ngrok URL and use it in Razorpay webhook settings
5. Test a payment to verify webhook is received

---

## 🔒 Security Best Practices

### 1. Environment Variables

✅ **DO:**
- Store keys in `.env` file
- Add `.env` to `.gitignore`
- Use different keys for test and production
- Rotate keys periodically

❌ **DON'T:**
- Commit `.env` to git
- Share keys in chat/email
- Use production keys in development

### 2. Server-Side Verification

✅ **ALWAYS verify payments on the server:**
- Signature verification is implemented
- Webhook verification is implemented
- Payment status is checked with Razorpay API

### 3. HTTPS in Production

✅ **ALWAYS use HTTPS in production:**
- Razorpay requires HTTPS for webhooks
- Use SSL certificates (Let's Encrypt is free)

### 4. Error Handling

✅ **Proper error handling:**
- Log all payment errors
- Don't expose sensitive information in error messages
- Handle network failures gracefully

### 5. Payment Amount Validation

✅ **Validate payment amounts:**
- Amount is configured via `PAYMENT_AMOUNT` env variable
- Server validates amount matches order

---

## 🧪 Testing

### Test Cards

| Card Number | Scenario | CVV | Expiry |
|------------|----------|-----|--------|
| `4111 1111 1111 1111` | Success | Any | Future |
| `4000 0000 0000 0002` | Failure | Any | Future |
| `4000 0000 0000 0069` | Authentication Required | Any | Future |

### Test Payment Flow

1. **Create Order**: Should return order ID
2. **Make Payment**: Use test card
3. **Verify Payment**: Check signature verification
4. **Check User Status**: User should be marked as paid
5. **Check Database**: Payment record should exist

### Test Webhook (Optional)

1. Use Razorpay's webhook testing tool
2. Or use ngrok to test locally
3. Verify webhook signature
4. Check payment is marked as verified

---

## 🔧 Configuration Options

### Payment Amount

Set in `.env`:

```env
PAYMENT_AMOUNT=1000  # ₹10 (amount in paise)
PAYMENT_CURRENCY=INR
```

### Payment Flow

The system supports two verification methods:

1. **Frontend Verification** (default):
   - Payment verified immediately after user completes payment
   - Uses signature verification

2. **Webhook Verification** (recommended for production):
   - More reliable
   - Handles edge cases better
   - Works even if user closes browser

Both methods are implemented and work together.

---

## 🐛 Troubleshooting

### Issue: "Payment service not configured"

**Solution:**
- Check `.env` file has `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`
- Restart backend server
- Check console for initialization messages

### Issue: "Invalid payment signature"

**Solution:**
- Ensure you're using the correct key secret
- Check that order ID and payment ID match
- Verify signature generation logic

### Issue: Webhook not received

**Solution:**
- Check webhook URL is accessible (use ngrok for local testing)
- Verify webhook secret is correct
- Check Razorpay dashboard for webhook delivery logs
- Ensure HTTPS is used (required for production)

### Issue: Payment verified but user not marked as paid

**Solution:**
- Check database connection
- Verify user ID matches
- Check payment record exists
- Review server logs for errors

### Issue: Test mode vs Live mode confusion

**Solution:**
- Test keys start with `rzp_test_`
- Live keys start with `rzp_live_`
- Check Razorpay dashboard mode toggle
- Use test keys for development

---

## 📊 Monitoring

### Check Payment Status

Use the API endpoint:
```
GET /api/payment/status
```

### View Payment History

```
GET /api/payment/history
```

### Check Payment Configuration

```
GET /api/payment/config
```

---

## 📝 Production Checklist

Before going live:

- [ ] KYC completed in Razorpay
- [ ] Live API keys configured
- [ ] Webhook configured and tested
- [ ] Webhook secret added to environment
- [ ] HTTPS enabled
- [ ] Error logging configured
- [ ] Payment amount validated
- [ ] Test payments completed successfully
- [ ] Database backups configured
- [ ] Monitoring set up

---

## 🔗 Useful Links

- [Razorpay Dashboard](https://dashboard.razorpay.com)
- [Razorpay Documentation](https://razorpay.com/docs/)
- [Razorpay API Reference](https://razorpay.com/docs/api/)
- [Test Cards](https://razorpay.com/docs/payments/test-cards/)
- [Webhook Guide](https://razorpay.com/docs/webhooks/)

---

## 💡 Tips

1. **Start with Test Mode**: Always test thoroughly in test mode before switching to live
2. **Use Webhooks**: More reliable than frontend callbacks
3. **Monitor Logs**: Keep an eye on payment logs for issues
4. **Test Edge Cases**: Test failed payments, network errors, etc.
5. **Keep Keys Secure**: Never commit keys to version control

---

## 🆘 Support

If you encounter issues:

1. Check Razorpay Dashboard for transaction logs
2. Review server logs for errors
3. Check Razorpay documentation
4. Contact Razorpay support if needed

---

**Last Updated**: 2024
**Version**: 1.0

