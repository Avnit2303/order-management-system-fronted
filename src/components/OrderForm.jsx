import React, { useState, useEffect } from 'react';
import api from '../api';

const OrderForm = () => {
  const [choices, setChoices] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    choiceId: '',
    quantity: 1,
  });
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchPrices();
  }, []);

  const fetchPrices = async () => {
    try {
      const response = await api.get('/prices');
      setChoices(response.data);
    } catch (error) {
      console.error('Failed to fetch prices', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === 'choiceId') {
      const choice = choices.find((c) => c._id === value);
      setSelectedChoice(choice || null);
    }

    // Clear error for the field being changed
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.choiceId) newErrors.choiceId = 'Please select a choice';
    if (formData.quantity < 1) newErrors.quantity = 'Quantity must be at least 1';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      await api.post('/submit', {
        name: formData.name,
        choice: selectedChoice.label,
        price: selectedChoice.price,
        quantity: parseInt(formData.quantity),
        total: selectedChoice.price * formData.quantity,
      });

      setSuccess('Order submitted successfully!');
      setFormData({ name: '', choiceId: '', quantity: 1 });
      setSelectedChoice(null);
      
      setTimeout(() => setSuccess(''), 5000);
    } catch (error) {
      setErrors({ server: error.response?.data?.message || 'Failed to submit order' });
    } finally {
      setLoading(false);
    }
  };

  const total = selectedChoice ? selectedChoice.price * formData.quantity : 0;

  return (
    <div className="glass-card" style={{ maxWidth: '600px', margin: '2rem auto' }}>
      <h1>Place Your Order</h1>
      
      {success && <div className="success-banner">{success}</div>}
      {errors.server && <span className="error-message" style={{ marginBottom: '1rem', display: 'block' }}>{errors.server}</span>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Full Name</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="John Doe"
            required
          />
          {errors.name && <span className="error-message">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="choiceId">Select Choice</label>
          <select
            id="choiceId"
            name="choiceId"
            value={formData.choiceId}
            onChange={handleInputChange}
            required
          >
            <option value="">-- Choose an option --</option>
            {choices.map((choice) => (
              <option key={choice._id} value={choice._id}>
                {choice.label} (${choice.price})
              </option>
            ))}
          </select>
          {errors.choiceId && <span className="error-message">{errors.choiceId}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="quantity">Quantity</label>
          <input
            type="number"
            id="quantity"
            name="quantity"
            min="1"
            value={formData.quantity}
            onChange={handleInputChange}
            required
          />
          {errors.quantity && <span className="error-message">{errors.quantity}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="total">Total Price ($)</label>
          <input
            type="text"
            id="total"
            value={total.toFixed(2)}
            readOnly
          />
        </div>

        <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Order'}
        </button>
      </form>
    </div>
  );
};

export default OrderForm;
