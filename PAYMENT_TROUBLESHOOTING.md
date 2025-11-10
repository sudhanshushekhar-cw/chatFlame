# Payment Configuration Troubleshooting

## Issue: "Payment Service Not Configured" Message

If you're seeing this message even after adding Razorpay keys, follow these steps:

### Step 1: Verify .env File Format

Your `.env` file in the `backend` directory should look like this:

```env
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxx
```

**Important:**
- ✅ No spaces around the `=` sign
- ✅ No quotes around the values
- ✅ No trailing spaces
- ✅ Keys should be on separate lines

**Wrong formats:**
```env
# ❌ WRONG - with spaces
RAZORPAY_KEY_ID = rzp_test_xxx

# ❌ WRONG - with quotes
RAZORPAY_KEY_ID="rzp_test_xxx"

# ❌ WRONG - on same line
RAZORPAY_KEY_ID=xxx RAZORPAY_KEY_SECRET=yyy
```

### Step 2: Restart Your Server

**This is the most common issue!** After adding keys to `.env`, you MUST restart the server:

1. Stop the server (Ctrl+C in terminal)
2. Start it again:
   ```bash
   cd backend
   npm run dev
   ```

3. Look for this message in the console:
   ```
   ✅ Razorpay initialized successfully
      Key ID: rzp_test_xxx...
      Mode: TEST (or LIVE)
   ```

### Step 3: Check Server Console

When the server starts, you should see:

**✅ Success:**
```
✅ Razorpay initialized successfully
   Key ID: rzp_test_xxx...
   Mode: TEST
```

**❌ If you see errors:**
- `⚠️ Razorpay keys not found` → Keys not in .env or wrong format
- `❌ Invalid RAZORPAY_KEY_ID format` → Key doesn't start with `rzp_test_` or `rzp_live_`
- `❌ Razorpay initialization error` → Check your keys are correct

### Step 4: Verify Keys Are Correct

1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com)
2. Make sure you're in **Test Mode** (toggle in top right)
3. Go to **Settings** → **API Keys**
4. Copy the **Key ID** (should start with `rzp_test_`)
5. Copy the **Key Secret**
6. Paste them in your `.env` file (no spaces, no quotes)

### Step 5: Test the Configuration Endpoint

After restarting, test if it's working:

1. Make sure you're logged in
2. Open browser console (F12)
3. Run:
   ```javascript
   fetch('/api/payment/config', {
     headers: {
       'Authorization': 'Bearer ' + localStorage.getItem('token')
     }
   })
   .then(r => r.json())
   .then(console.log)
   ```

You should see:
```json
{
  "configured": true,
  "mode": "test",
  "message": "Payment service is ready",
  "diagnostics": {
    "keyIdPresent": true,
    "keySecretPresent": true,
    "keyIdFormat": "valid"
  }
}
```

### Common Issues

#### Issue 1: Keys have extra spaces
**Solution:** Remove all spaces around `=` in `.env`

#### Issue 2: Server not restarted
**Solution:** Always restart server after changing `.env`

#### Issue 3: Wrong key format
**Solution:** Keys must start with `rzp_test_` (test) or `rzp_live_` (production)

#### Issue 4: .env file in wrong location
**Solution:** `.env` must be in the `backend` directory, not root

#### Issue 5: Using wrong mode keys
**Solution:** Test keys start with `rzp_test_`, Live keys start with `rzp_live_`

### Quick Fix Checklist

- [ ] Keys are in `backend/.env` file
- [ ] No spaces around `=` sign
- [ ] No quotes around values
- [ ] Keys start with `rzp_test_` or `rzp_live_`
- [ ] Server has been restarted
- [ ] Console shows "✅ Razorpay initialized successfully"

### Still Not Working?

1. Check the server console for error messages
2. Verify keys in Razorpay Dashboard
3. Try generating new test keys
4. Check that `.env` file is not corrupted
5. Make sure you're editing the correct `.env` file

---

**Most Common Fix:** Restart the server! 🔄

