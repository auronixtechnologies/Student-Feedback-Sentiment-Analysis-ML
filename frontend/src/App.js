import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/Dashboard';
import FeedbackForm from './pages/FeedbackForm';
import Analytics from './pages/Analytics';
import AdminDashboard from './pages/AdminDashboard';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('access_token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setIsAuthenticated(true);
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogin = (token, userData) => {
    localStorage.setItem('access_token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setIsAuthenticated(true);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
  };

  // Role-based route access
  const canSubmitFeedback = user && ['student', 'professor'].includes(user.role);
  const isAdmin = user && user.role === 'admin';

  return (
    <Router>
      <div className="App">
        {isAuthenticated && <Navbar user={user} onLogout={handleLogout} />}
        <Routes>
          {/* Auth Routes */}
          <Route path="/login" element={!isAuthenticated ? <Login onLogin={handleLogin} /> : <Navigate to={isAdmin ? "/admin/dashboard" : "/dashboard"} />} />
          <Route path="/register" element={!isAuthenticated ? <Register onRegister={handleLogin} /> : <Navigate to={isAdmin ? "/admin/dashboard" : "/dashboard"} />} />
          <Route path="/admin-login" element={!isAuthenticated ? <AdminLogin onLogin={handleLogin} /> : <Navigate to={isAdmin ? "/admin/dashboard" : "/dashboard"} />} />

          {/* Student/Professor Routes */}
          <Route 
            path="/dashboard" 
            element={isAuthenticated && !isAdmin ? <Dashboard /> : <Navigate to={isAdmin ? "/admin/dashboard" : "/login"} />} 
          />
          <Route 
            path="/feedback" 
            element={isAuthenticated && canSubmitFeedback ? <FeedbackForm /> : <Navigate to="/login" />} 
          />

          {/* Analytics Routes */}
          <Route 
            path="/analytics" 
            element={isAuthenticated && !isAdmin ? <Analytics /> : <Navigate to={isAdmin ? "/admin/dashboard" : "/login"} />} 
          />

          {/* Admin Routes */}
          <Route 
            path="/admin/dashboard" 
            element={isAuthenticated && isAdmin ? <AdminDashboard /> : <Navigate to="/login" />} 
          />

          {/* Default Route */}
          <Route 
            path="/" 
            element={<Navigate to={isAuthenticated ? (isAdmin ? "/admin/dashboard" : "/dashboard") : "/login"} />} 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
