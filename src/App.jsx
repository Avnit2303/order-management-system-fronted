import React, { useState, useEffect } from 'react';
import OrderForm from './components/OrderForm';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';

function App() {
  const [view, setView] = useState('public'); // 'public', 'login', 'admin'
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      setIsAuthenticated(true);
      // Optional: check if we should default to admin view if token exists
    }
  }, []);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setView('admin');
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsAuthenticated(false);
    setView('public');
  };

  return (
    <div className="app-container">
      {view === 'public' && (
        <>
          <button 
            className="btn-outline admin-btn" 
            onClick={() => setView(isAuthenticated ? 'admin' : 'login')}
          >
            {isAuthenticated ? 'Go to Admin' : 'Admin Login'}
          </button>
          <OrderForm />
        </>
      )}

      {view === 'login' && (
        <AdminLogin onLoginSuccess={handleLoginSuccess} />
      )}

      {view === 'admin' && (
        <AdminDashboard onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;
