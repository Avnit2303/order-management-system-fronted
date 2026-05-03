import React, { useState, useEffect } from 'react';
import api from '../api';

const PriceManager = () => {
  const [prices, setPrices] = useState([]);
  const [newPrice, setNewPrice] = useState({ label: '', price: '' });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ label: '', price: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchPrices();
  }, []);

  const fetchPrices = async () => {
    try {
      const response = await api.get('/prices');
      setPrices(response.data);
    } catch (err) {
      setError('Failed to load prices');
    }
  };

  const clearMessages = () => {
    setError('');
    setSuccess('');
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    clearMessages();
    setLoading(true);
    try {
      await api.post('/admin/prices', {
        label: newPrice.label,
        price: parseFloat(newPrice.price),
      });
      setNewPrice({ label: '', price: '' });
      setSuccess('Choice added successfully');
      fetchPrices();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add choice');
    } finally {
      setLoading(false);
    }
  };

  const handleEditStart = (item) => {
    setEditingId(item._id);
    setEditForm({ label: item.label, price: item.price });
    clearMessages();
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditForm({ label: '', price: '' });
  };

  const handleUpdate = async (id) => {
    clearMessages();
    setLoading(true);
    try {
      await api.put(`/admin/prices/${id}`, {
        label: editForm.label,
        price: parseFloat(editForm.price),
      });
      setEditingId(null);
      setSuccess('Choice updated successfully');
      fetchPrices();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update choice');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this choice?')) return;
    
    clearMessages();
    try {
      await api.delete(`/admin/prices/${id}`);
      setSuccess('Choice deleted');
      fetchPrices();
    } catch (err) {
      setError('Failed to delete choice');
    }
  };

  return (
    <div>
      <h3>Manage Choices</h3>
      
      {error && <span className="error-message" style={{ marginBottom: '1rem' }}>{error}</span>}
      {success && <div className="success-banner" style={{ padding: '0.5rem', fontSize: '0.875rem' }}>{success}</div>}

      <div className="glass-card" style={{ marginBottom: '2rem', padding: '1.5rem' }}>
        <h4 style={{ marginBottom: '1rem' }}>Add New Choice</h4>
        <form onSubmit={handleCreate} className="add-choice-form">
          <div className="form-group flex-2">
            <label>Label</label>
            <input
              type="text"
              value={newPrice.label}
              onChange={(e) => setNewPrice({ ...newPrice, label: e.target.value })}
              placeholder="e.g. Pizza"
              required
            />
          </div>
          <div className="form-group flex-1">
            <label>Price ($)</label>
            <input
              type="number"
              value={newPrice.price}
              onChange={(e) => setNewPrice({ ...newPrice, price: e.target.value })}
              placeholder="0.00"
              step="0.01"
              required
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            Add Choice
          </button>
        </form>
      </div>

      <div className="glass-card table-responsive" style={{ padding: '0' }}>
        <table>
          <thead>
            <tr>
              <th>Label</th>
              <th>Price ($)</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {prices.map((item) => (
              <tr key={item._id}>
                <td>
                  {editingId === item._id ? (
                    <input
                      type="text"
                      className="inline-input"
                      value={editForm.label}
                      onChange={(e) => setEditForm({ ...editForm, label: e.target.value })}
                    />
                  ) : (
                    item.label
                  )}
                </td>
                <td>
                  {editingId === item._id ? (
                    <input
                      type="number"
                      className="inline-input"
                      value={editForm.price}
                      onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                      step="0.01"
                    />
                  ) : (
                    `$${item.price.toFixed(2)}`
                  )}
                </td>
                <td>
                  {editingId === item._id ? (
                    <div className="actions">
                      <button className="btn-edit" onClick={() => handleUpdate(item._id)} disabled={loading}>
                        Save
                      </button>
                      <button className="btn-outline" onClick={handleEditCancel} style={{ padding: '0.4rem 0.8rem' }}>
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="actions">
                      <button className="btn-edit" onClick={() => handleEditStart(item)}>
                        Edit
                      </button>
                      <button className="btn-danger" onClick={() => handleDelete(item._id)}>
                        Delete
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PriceManager;
