import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { authenticate } from '../middleware/auth.js';
import User from '../models/User.js';
import Payment from '../models/Payment.js';
import dotenv from 'dotenv';

// Ensure environment variables are loaded even when this module is imported
dotenv.config();

const router = express.Router();

// Payment amount configuration (in paise)
const PAYMENT_AMOUNT = parseInt(process.env.PAYMENT_AMOUNT) || 1000; // ₹10 default
const PAYMENT_CURRENCY = process.env.PAYMENT_CURRENCY || 'INR';

// Initialize Razorpay (only if keys are configured)
let razorpay = null;
let isProduction = process.env.NODE_ENV === 'production';

// Helper function to initialize Razorpay
function initializeRazorpay() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  
  if (!keyId || !keySecret) {
    console.warn('⚠️  Razorpay keys not found in environment variables. Payment features will not work.');
    console.warn('   Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in your .env file');
    return null;
  }

  // Validate key format
  if (!keyId.startsWith('rzp_test_') && !keyId.startsWith('rzp_live_')) {
    console.error('❌ Invalid RAZORPAY_KEY_ID format. Should start with "rzp_test_" or "rzp_live_"');
    console.error(`   Current value: "${keyId.substring(0, 30)}${keyId.length > 30 ? '...' : ''}"`);
    console.error('   Please check your .env file and ensure RAZORPAY_KEY_ID starts with "rzp_test_" or "rzp_live_"');
    return null;
  }

  try {
    const client = new Razorpay({
      key_id: keyId,
      key_secret: keySecret
    });
    console.log('✅ Razorpay initialized successfully');
    console.log(`   Key ID: ${keyId.substring(0, 12)}...`);
    console.log(`   Mode: ${keyId.startsWith('rzp_test_') ? 'TEST' : 'LIVE'}`);
    return client;
  } catch (error) {
    console.error('❌ Razorpay initialization error:', error.message);
    console.error('   Please check your RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET');
    return null;
  }
}

// Initialize on module load
razorpay = initializeRazorpay();

/**
 * Verify Razorpay signature
 */
function verifySignature(orderId, paymentId, signature) {
  const text = `${orderId}|${paymentId}`;
  const generated_signature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(text)
    .digest('hex');
  
  return generated_signature === signature;
}

/**
 * Create payment order
 */
router.post('/create-order', authenticate, async (req, res) => {
  try {
    // Re-initialize if not already initialized
    if (!razorpay) {
      razorpay = initializeRazorpay();
    }

    // Check if Razorpay is configured
    if (!razorpay) {
      return res.status(500).json({ 
        message: 'Payment service not configured', 
        error: 'Razorpay keys are missing or invalid. Please check RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env file and restart the server.' 
      });
    }

    // If already paid, return success
    if (req.user.paid) {
      return res.json({ 
        message: 'User already paid', 
        paid: true 
      });
    }

    // Check for existing pending payment
    const existingPayment = await Payment.findOne({
      userId: req.user._id,
      status: { $in: ['created', 'attempted'] },
      verified: false
    }).sort({ createdAt: -1 });

    if (existingPayment) {
      // Return existing order if created within last 30 minutes
      const orderAge = Date.now() - existingPayment.createdAt.getTime();
      if (orderAge < 30 * 60 * 1000) { // 30 minutes
        return res.json({
          orderId: existingPayment.orderId,
          amount: existingPayment.amount,
          currency: existingPayment.currency,
          keyId: process.env.RAZORPAY_KEY_ID,
          existing: true
        });
      }
    }

    // Create new order
    const userIdShort = req.user._id.toString().slice(-6);
    const randomSuffix = crypto.randomBytes(6).toString('hex'); // 12 chars
    let receipt = `rcpt_${userIdShort}_${randomSuffix}`;
    if (receipt.length > 40) {
      receipt = receipt.slice(0, 40);
    }
    const options = {
      amount: PAYMENT_AMOUNT,
      currency: PAYMENT_CURRENCY,
      receipt: receipt,
      notes: {
        userId: req.user._id.toString(),
        userEmail: req.user.email,
        userName: req.user.name
      }
    };

    const order = await razorpay.orders.create(options);

    // Save payment record
    await Payment.create({
      userId: req.user._id,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: receipt,
      status: 'created',
      source: 'frontend'
    });

    console.log(`📝 Payment order created: ${order.id} for user ${req.user._id}`);

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    console.error('❌ Payment order creation error:', error);
    console.error('Error details:', {
      message: error.message,
      statusCode: error.statusCode,
      error: error.error,
      userId: req.user?._id
    });
    
    res.status(500).json({ 
      message: 'Failed to create payment order', 
      error: error.message,
      details: error.error || error.description || 'Unknown error'
    });
  }
});

/**
 * Verify payment (frontend callback)
 */
router.post('/verify', authenticate, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // Validation
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ 
        message: 'Payment verification data missing',
        required: ['razorpay_order_id', 'razorpay_payment_id', 'razorpay_signature']
      });
    }

    // Verify signature
    if (!verifySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      console.error(`❌ Invalid payment signature for order ${razorpay_order_id}`);
      return res.status(400).json({ 
        message: 'Invalid payment signature',
        code: 'INVALID_SIGNATURE'
      });
    }

    // Find payment record
    const payment = await Payment.findOne({ 
      orderId: razorpay_order_id,
      userId: req.user._id
    });

    if (!payment) {
      console.error(`❌ Payment record not found for order ${razorpay_order_id}`);
      return res.status(404).json({ 
        message: 'Payment record not found' 
      });
    }

    // Check if already verified
    if (payment.verified) {
      console.log(`ℹ️  Payment ${razorpay_order_id} already verified`);
      return res.json({
        message: 'Payment already verified',
        paid: true
      });
    }

    // Verify with Razorpay API (double-check)
    try {
      const razorpayPayment = await razorpay.payments.fetch(razorpay_payment_id);
      
      if (razorpayPayment.status !== 'captured') {
        return res.status(400).json({
          message: 'Payment not captured',
          status: razorpayPayment.status
        });
      }

      // Update payment record
      payment.paymentId = razorpay_payment_id;
      payment.signature = razorpay_signature;
      payment.status = 'captured';
      payment.verified = true;
      payment.verifiedAt = new Date();
      payment.razorpayResponse = razorpayPayment;
      payment.source = 'frontend';
      await payment.save();

      // Update user payment status
      await User.findByIdAndUpdate(req.user._id, { paid: true });

      console.log(`✅ Payment verified: ${razorpay_payment_id} for user ${req.user._id}`);

      res.json({
        message: 'Payment verified successfully',
        paid: true,
        paymentId: razorpay_payment_id
      });
    } catch (razorpayError) {
      console.error('❌ Razorpay API verification error:', razorpayError);
      throw new Error('Failed to verify payment with Razorpay');
    }
  } catch (error) {
    console.error('❌ Payment verification error:', error);
    res.status(500).json({ 
      message: 'Payment verification failed', 
      error: error.message 
    });
  }
});

/**
 * Razorpay Webhook Handler (Production Recommended)
 * Configure webhook URL in Razorpay Dashboard: https://dashboard.razorpay.com/app/webhooks
 */
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    
    if (!signature) {
      return res.status(400).json({ message: 'Missing webhook signature' });
    }

    // Verify webhook signature
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error('❌ RAZORPAY_WEBHOOK_SECRET not configured');
      return res.status(500).json({ message: 'Webhook secret not configured' });
    }

    const text = req.body.toString();
    const generated_signature = crypto
      .createHmac('sha256', webhookSecret)
      .update(text)
      .digest('hex');

    if (generated_signature !== signature) {
      console.error('❌ Invalid webhook signature');
      return res.status(400).json({ message: 'Invalid webhook signature' });
    }

    const event = JSON.parse(text);
    console.log(`📨 Webhook received: ${event.event}`);

    // Handle payment.captured event
    if (event.event === 'payment.captured') {
      const payment = event.payload.payment.entity;
      const orderId = payment.order_id;

      // Find payment record
      const paymentRecord = await Payment.findOne({ orderId });

      if (!paymentRecord) {
        console.error(`❌ Payment record not found for order ${orderId}`);
        return res.status(404).json({ message: 'Payment record not found' });
      }

      // Update payment record
      if (!paymentRecord.verified) {
        paymentRecord.paymentId = payment.id;
        paymentRecord.status = 'captured';
        paymentRecord.verified = true;
        paymentRecord.verifiedAt = new Date();
        paymentRecord.razorpayResponse = payment;
        paymentRecord.source = 'webhook';
        await paymentRecord.save();

        // Update user payment status
        await User.findByIdAndUpdate(paymentRecord.userId, { paid: true });

        console.log(`✅ Payment verified via webhook: ${payment.id} for user ${paymentRecord.userId}`);
      }
    }

    // Acknowledge webhook
    res.json({ received: true });
  } catch (error) {
    console.error('❌ Webhook processing error:', error);
    res.status(500).json({ message: 'Webhook processing failed', error: error.message });
  }
});

/**
 * Check payment status
 */
router.get('/status', authenticate, async (req, res) => {
  try {
    const latestPayment = await Payment.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select('status verified orderId paymentId createdAt');

    res.json({ 
      paid: req.user.paid,
      latestPayment: latestPayment || null
    });
  } catch (error) {
    console.error('❌ Payment status check error:', error);
    res.status(500).json({ message: 'Failed to check payment status', error: error.message });
  }
});

/**
 * Get payment history (for user)
 */
router.get('/history', authenticate, async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select('orderId paymentId amount currency status verified createdAt')
      .limit(10);

    res.json({ payments });
  } catch (error) {
    console.error('❌ Payment history error:', error);
    res.status(500).json({ message: 'Failed to fetch payment history', error: error.message });
  }
});

/**
 * Check if payment service is configured
 */
router.get('/config', (req, res) => {
  // Re-initialize if not already initialized (for hot reload scenarios)
  if (!razorpay) {
    razorpay = initializeRazorpay();
  }

  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  
  res.json({ 
    configured: !!razorpay,
    mode: razorpay ? (keyId?.startsWith('rzp_test_') ? 'test' : 'live') : null,
    message: razorpay ? 'Payment service is ready' : 'Payment service not configured',
    amount: PAYMENT_AMOUNT / 100, // Convert paise to rupees
    currency: PAYMENT_CURRENCY,
    diagnostics: {
      keyIdPresent: !!keyId,
      keySecretPresent: !!keySecret,
      keyIdFormat: keyId ? (keyId.startsWith('rzp_test_') || keyId.startsWith('rzp_live_') ? 'valid' : 'invalid') : 'missing',
      keyIdPreview: keyId ? keyId.substring(0, 12) + '...' : null
    }
  });
});

/**
 * Bypass payment (development mode only - when Razorpay is not configured)
 */
router.post('/bypass', authenticate, async (req, res) => {
  try {
    // Only allow bypass if Razorpay is not configured AND not in production
    if (razorpay || isProduction) {
      return res.status(403).json({ 
        message: 'Payment bypass is only available in development mode when payment service is not configured' 
      });
    }

    // Mark user as paid
    await User.findByIdAndUpdate(req.user._id, { paid: true });
    
    console.log(`⚠️  Payment bypassed for user ${req.user._id} (development mode)`);
    
    res.json({
      message: 'Payment bypassed (development mode)',
      paid: true
    });
  } catch (error) {
    console.error('❌ Payment bypass error:', error);
    res.status(500).json({ message: 'Failed to bypass payment', error: error.message });
  }
});

export default router;
