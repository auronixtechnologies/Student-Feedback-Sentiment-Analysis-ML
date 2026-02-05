import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { feedbackAPI } from '../api/client';

function FeedbackForm() {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'general',
    rating: '',
    is_anonymous: false,
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await feedbackAPI.submit(
        formData.title,
        formData.content,
        formData.category,
        formData.rating || null,
        formData.is_anonymous
      );
      
      setSuccess('Feedback submitted successfully!');
      setFormData({
        title: '',
        content: '',
        category: 'general',
        rating: '',
        is_anonymous: false,
      });

      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <div className="container max-w-2xl">
        <h1 className="text-4xl font-bold mb-8">Submit Feedback</h1>

        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Feedback Title *</label>
            <input
              type="text"
              name="title"
              className="form-input"
              value={formData.title}
              onChange={handleChange}
              placeholder="Brief title for your feedback"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Your Feedback *</label>
            <textarea
              name="content"
              className="form-textarea"
              value={formData.content}
              onChange={handleChange}
              placeholder="Provide detailed feedback here..."
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                name="category"
                className="form-select"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="general">General</option>
                <option value="course">Course</option>
                <option value="instructor">Instructor</option>
                <option value="facility">Facility</option>
                <option value="administration">Administration</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Rating (1-5)</label>
              <select
                name="rating"
                className="form-select"
                value={formData.rating}
                onChange={handleChange}
              >
                <option value="">Select a rating</option>
                <option value="1">1 - Poor</option>
                <option value="2">2 - Fair</option>
                <option value="3">3 - Good</option>
                <option value="4">4 - Very Good</option>
                <option value="5">5 - Excellent</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                name="is_anonymous"
                className="w-4 h-4 mr-2"
                checked={formData.is_anonymous}
                onChange={handleChange}
              />
              <span className="form-label mb-0">Submit as anonymous</span>
            </label>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-full"
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>
      </div>
    </main>
  );
}

export default FeedbackForm;
