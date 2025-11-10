import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Signup from './components/Signup';
import Login from './components/Login';
import Payment from './components/Payment';
import Dashboard from './components/Dashboard';
import ChatWindow from './components/ChatWindow';
import { getToken, getUser, setUser } from './utils/auth';

function App() {
  const [user, setUserState] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    const userData = getUser();
    if (token && userData) {
      setUserState(userData);
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData, token) => {
    setUser(userData, token);
    setUserState(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUserState(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/signup" element={
          user ? <Navigate to={user.paid ? "/dashboard" : "/payment"} /> : <Signup onLogin={handleLogin} />
        } />
        <Route path="/login" element={
          user ? <Navigate to={user.paid ? "/dashboard" : "/payment"} /> : <Login onLogin={handleLogin} />
        } />
        <Route path="/payment" element={
          !user ? <Navigate to="/login" /> : user.paid ? <Navigate to="/dashboard" /> : <Payment user={user} onPaymentSuccess={handleLogin} />
        } />
        <Route path="/dashboard" element={
          !user ? <Navigate to="/login" /> : !user.paid ? <Navigate to="/payment" /> : <Dashboard user={user} onLogout={handleLogout} />
        } />
        <Route path="/chat/:profileId" element={
          !user ? <Navigate to="/login" /> : !user.paid ? <Navigate to="/payment" /> : <ChatWindow user={user} />
        } />
        <Route path="/" element={<Navigate to={user ? (user.paid ? "/dashboard" : "/payment") : "/login"} />} />
      </Routes>
    </Router>
  );
}

export default App;

