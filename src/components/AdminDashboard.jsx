import React, { useState, useEffect } from 'react';
import api from '../api';
import PriceManager from './PriceManager';

const AdminDashboard = ({ onLogout }) => {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' or 'prices'
  const [downloadRange, setDownloadRange] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (activeTab === 'orders') {
      fetchOrders();
    }
  }, [activeTab]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/orders');
      setOrders(response.data);
    } catch (err) {
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    try {
      const response = await api.get(`/admin/download?range=${downloadRange}`, {
        responseType: 'blob',
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'orders.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to download Excel file');
    }
  };

  const grandTotal = orders.reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="app-container">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <div className="actions">
          <select 
            value={downloadRange} 
            onChange={(e) => setDownloadRange(e.target.value)}
            className="btn-outline"
            style={{ padding: '0.4rem 0.8rem', marginRight: '0.5rem', width: 'auto' }}
          >
            <option value="all">All Data</option>
            <option value="last_week">Last Week</option>
            <option value="current_month">Current Month</option>
            <option value="last_month">Last Month</option>
          </select>
          <button className="btn-outline" onClick={handleDownload} disabled={orders.length === 0}>
            Download Excel
          </button>
          <button className="btn-danger" onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>

      <div className="tabs">
        <div 
          className={`tab ${activeTab === 'orders' ? 'active' : ''}`} 
          onClick={() => setActiveTab('orders')}
        >
          View Orders
        </div>
        <div 
          className={`tab ${activeTab === 'prices' ? 'active' : ''}`} 
          onClick={() => setActiveTab('prices')}
        >
          Manage Prices
        </div>
      </div>

      {activeTab === 'orders' ? (
        <div className="glass-card table-responsive" style={{ padding: '0' }}>
          {error && <p className="error-message" style={{ padding: '1rem' }}>{error}</p>}
          {loading ? (
            <p style={{ padding: '2rem', textAlign: 'center' }}>Loading orders...</p>
          ) : (
            <>
              <table>
                <thead>
                  <tr>
                    <th>Customer Name</th>
                    <th>Choice</th>
                    <th>Price ($)</th>
                    <th>Qty</th>
                    <th>Total ($)</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length > 0 ? (
                    orders.map((order) => (
                      <tr key={order._id}>
                        <td>{order.name}</td>
                        <td>{order.choice}</td>
                        <td>${order.price.toFixed(2)}</td>
                        <td>{order.quantity}</td>
                        <td>${order.total.toFixed(2)}</td>
                        <td>{new Date(order.createdAt).toLocaleString()}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>No orders found</td>
                    </tr>
                  )}
                </tbody>
              </table>
              
              <div className="total-container" style={{ padding: '1.5rem' }}>
                <span>Grand Total: ${grandTotal.toFixed(2)}</span>
              </div>
            </>
          )}
        </div>
      ) : (
        <PriceManager />
      )}
    </div>
  );
};

export default AdminDashboard;
