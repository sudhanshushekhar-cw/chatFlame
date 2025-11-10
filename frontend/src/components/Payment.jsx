import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../utils/auth';
import { setUser } from '../utils/auth';

function Payment({ user, onPaymentSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentConfigured, setPaymentConfigured] = useState(true);
  const [checkingConfig, setCheckingConfig] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.paid) {
      navigate('/dashboard');
    }
    
    // Check if payment is configured
    const checkPaymentConfig = async () => {
      try {
        const config = await apiCall('/payment/config');
        setPaymentConfigured(config.configured);
      } catch (err) {
        console.error('Failed to check payment config:', err);
        setPaymentConfigured(false);
      } finally {
        setCheckingConfig(false);
      }
    };
    
    checkPaymentConfig();
  }, [user, navigate]);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleBypassPayment = async () => {
    // For development: bypass payment when not configured
    setLoading(true);
    setError('');
    try {
      // Call backend to mark user as paid (development mode)
      const response = await apiCall('/payment/bypass', {
        method: 'POST'
      });

      if (response.paid) {
        const updatedUser = { ...user, paid: true };
        setUser(updatedUser, localStorage.getItem('token'));
        onPaymentSuccess(updatedUser, localStorage.getItem('token'));
        navigate('/dashboard');
      }
    } catch (err) {
      setError('Failed to bypass payment: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    setError('');
    setLoading(true);

    try {
      if (!paymentConfigured) {
        throw new Error('Payment service is not configured. Please configure Razorpay keys in the backend .env file.');
      }

      // Load Razorpay script
      const razorpayLoaded = await loadRazorpayScript();
      if (!razorpayLoaded) {
        throw new Error('Failed to load Razorpay SDK');
      }

      // Create order
      const orderData = await apiCall('/payment/create-order', {
        method: 'POST'
      });

      if (orderData.paid) {
        // Already paid
        onPaymentSuccess({ ...user, paid: true }, localStorage.getItem('token'));
        navigate('/dashboard');
        return;
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'ChatFlame',
        description: 'Access to AI Chat Platform',
        order_id: orderData.orderId,
        handler: async function (response) {
          try {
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
              const updatedUser = { ...user, paid: true };
              setUser(updatedUser, localStorage.getItem('token'));
              onPaymentSuccess(updatedUser, localStorage.getItem('token'));
              navigate('/dashboard');
            }
          } catch (err) {
            setError('Payment verification failed: ' + err.message);
          }
        },
        prefill: {
          name: user.name,
          email: user.email
        },
        theme: {
          color: '#9333ea'
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (checkingConfig) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-600">
        <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md">
          <div className="text-center">
            <div className="text-xl">Checking payment configuration...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-600 px-4">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">ChatFlame</h1>
        <p className="text-purple-100 mt-1">Find your spark ✨</p>
      </div>
      <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md">
        <h2 className="text-3xl font-bold text-center mb-6 text-gray-800">Complete Payment</h2>
        
        {!paymentConfigured && (
          <div className="bg-yellow-50 border border-yellow-400 text-yellow-800 px-4 py-3 rounded mb-4">
            <p className="font-semibold mb-1">⚠️ Payment Service Not Configured</p>
            <p className="text-sm">Razorpay payment gateway is not configured. For development purposes, you can bypass payment to continue.</p>
          </div>
        )}

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <div className="text-center mb-6">
          <p className="text-gray-600 mb-2">Welcome, <span className="font-semibold">{user?.name}</span>!</p>
          <p className="text-gray-600 mb-4">To access the chat platform, please complete the payment.</p>
          <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4">
            <p className="text-2xl font-bold text-purple-600">₹10</p>
            <p className="text-sm text-gray-600 mt-1">One-time payment</p>
          </div>
        </div>

        {paymentConfigured ? (
          <>
            <button
              onClick={handlePayment}
              disabled={loading}
              className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition text-lg font-semibold"
            >
              {loading ? 'Processing...' : 'Pay ₹10 with Razorpay'}
            </button>
            <p className="mt-4 text-center text-xs text-gray-500">
              Secure payment powered by Razorpay
            </p>
          </>
        ) : (
          <>
            <button
              onClick={handleBypassPayment}
              disabled={loading}
              className="w-full bg-yellow-500 text-white py-3 px-4 rounded-lg hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition text-lg font-semibold"
            >
              {loading ? 'Processing...' : 'Continue (Development Mode)'}
            </button>
            <p className="mt-4 text-center text-xs text-gray-500">
              This bypass is only available when payment service is not configured
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default Payment;

