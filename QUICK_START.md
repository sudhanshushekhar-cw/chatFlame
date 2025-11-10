# Quick Start Guide

Get the app running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- MongoDB running (local or Atlas)
- Razorpay test account
- OpenAI API key

## Step 1: Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials
npm run dev
```

Backend runs on `http://localhost:5000`

## Step 2: Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:3000`

## Step 3: Test Flow

1. Open `http://localhost:3000`
2. Sign up with any email/password
3. Complete payment (use Razorpay test card: 4111 1111 1111 1111)
4. View profiles on dashboard
5. Click "Start Chat" on any profile
6. Start chatting!

## Test Cards (Razorpay)

- **Success**: 4111 1111 1111 1111
- **CVV**: Any 3 digits
- **Expiry**: Any future date
- **Name**: Any name

## Troubleshooting

**Backend won't start?**
- Check MongoDB is running
- Verify `.env` file exists and has all variables

**Frontend can't connect?**
- Ensure backend is running on port 5000
- Check browser console for errors

**Payment not working?**
- Verify Razorpay keys in `.env`
- Check Razorpay dashboard for test mode

**Chat not responding?**
- Verify OpenAI API key
- Check OpenAI account has credits
- Check backend logs for errors

## Next Steps

- Read `README.md` for full documentation
- Check `DEPLOYMENT.md` for production setup
- Review `ARCHITECTURE.md` for system design

