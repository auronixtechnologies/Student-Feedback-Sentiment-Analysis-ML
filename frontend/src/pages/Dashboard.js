import React, { useState, useEffect } from 'react';
import { feedbackAPI } from '../api/client';

function Dashboard() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    console.log('Dashboard - Token in localStorage:', token ? 'Yes' : 'No');
    fetchFeedbacks();
  }, [page]);

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      console.log('Fetching feedbacks...');
      const response = await feedbackAPI.getList(page);
      console.log('Feedbacks fetched:', response.data);
      setFeedbacks(response.data.feedbacks);
    } catch (err) {
      console.error('Error fetching feedbacks:', err);
      setError(err.response?.data?.message || 'Failed to fetch feedbacks');
    } finally {
      setLoading(false);
    }
  };

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'positive':
        return 'text-green-600 font-bold';
      case 'negative':
        return 'text-red-600 font-bold';
      default:
        return 'text-gray-600 font-bold';
    }
  };

  const getSentimentBadgeClass = (sentiment) => {
    switch (sentiment) {
      case 'positive':
        return 'bg-green-100 text-green-800';
      case 'negative':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <main>
      <div className="container">
        <h1 className="text-4xl font-bold mb-8">My Feedbacks</h1>

        {error && <div className="alert alert-danger">{error}</div>}

        {loading ? (
          <p className="text-center text-gray-600">Loading feedbacks...</p>
        ) : feedbacks.length === 0 ? (
          <p className="text-center text-gray-600">No feedbacks yet. Start by submitting one!</p>
        ) : (
          <div>
            {feedbacks.map((feedback) => (
              <div key={feedback.id} className="card">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold">{feedback.title}</h3>
                    <p className="text-sm text-gray-600">
                      {new Date(feedback.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${getSentimentBadgeClass(
                      feedback.sentiment
                    )}`}
                  >
                    {feedback.sentiment.charAt(0).toUpperCase() + feedback.sentiment.slice(1)}
                  </span>
                </div>

                <p className="text-gray-700 mb-4">{feedback.content}</p>

                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-600">
                    Category: <span className="font-semibold">{feedback.category}</span>
                  </div>
                  {feedback.rating && (
                    <div className="text-sm text-gray-600">
                      Rating: <span className="font-semibold">{feedback.rating}/5</span>
                    </div>
                  )}
                  <div className="text-sm">
                    Sentiment Score: <span className={getSentimentColor(feedback.sentiment)}>
                      {feedback.sentiment_score.toFixed(3)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default Dashboard;
