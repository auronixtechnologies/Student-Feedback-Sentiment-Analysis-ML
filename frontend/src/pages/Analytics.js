import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '../api/client';

function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [categoryData, setCategoryData] = useState([]);
  const [allFeedbacks, setAllFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userRole, setUserRole] = useState('student');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sentimentFilter, setSentimentFilter] = useState('');

  useEffect(() => {
    fetchAnalytics();
  }, [page, categoryFilter, sentimentFilter]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [summaryRes, categoryRes, feedbacksRes] = await Promise.all([
        analyticsAPI.getSummary(),
        analyticsAPI.getByCategory(),
        analyticsAPI.getAllFeedbacks(page, categoryFilter, sentimentFilter),
      ]);

      setAnalytics(summaryRes.data);
      setCategoryData(categoryRes.data.categories);
      setAllFeedbacks(feedbacksRes.data.feedbacks);
      setUserRole(feedbacksRes.data.user_role);
      setTotalPages(feedbacksRes.data.pages);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (e) => {
    setCategoryFilter(e.target.value);
    setPage(1);
  };

  const handleSentimentChange = (e) => {
    setSentimentFilter(e.target.value);
    setPage(1);
  };

  const handlePrevPage = () => {
    if (page > 1) setPage(page - 1);
  };

  const handleNextPage = () => {
    if (page < totalPages) setPage(page + 1);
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
        return 'badge-positive';
      case 'negative':
        return 'badge-negative';
      default:
        return 'badge-neutral';
    }
  };

  const getAuthorDisplay = (author, isAnonymous) => {
    if (isAnonymous && author.username === 'Anonymous') {
      return 'Anonymous';
    }
    return `${author.username} (${author.email})`;
  };

  if (loading) {
    return (
      <main>
        <div className="container text-center">
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main>
        <div className="container">
          <div className="alert alert-danger">{error}</div>
        </div>
      </main>
    );
  }

  const getSentimentPercentage = (count, total) => {
    return total === 0 ? 0 : ((count / total) * 100).toFixed(1);
  };

  return (
    <main>
      <div className="container">
        <h1 className="text-4xl font-bold mb-8">
          Analytics Dashboard {userRole === 'admin' && <span className="text-lg text-orange-500">(Admin View)</span>}
        </h1>

        {analytics && (
          <div>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="card">
                <p className="text-gray-600 text-sm">Total Feedbacks</p>
                <h3 className="text-3xl font-bold text-blue-600">
                  {analytics.total_feedback}
                </h3>
              </div>

              <div className="card">
                <p className="text-gray-600 text-sm">Positive</p>
                <h3 className="text-3xl font-bold text-green-600">
                  {analytics.positive}
                </h3>
                <p className="text-sm text-gray-600">
                  {getSentimentPercentage(analytics.positive, analytics.total_feedback)}%
                </p>
              </div>

              <div className="card">
                <p className="text-gray-600 text-sm">Negative</p>
                <h3 className="text-3xl font-bold text-red-600">
                  {analytics.negative}
                </h3>
                <p className="text-sm text-gray-600">
                  {getSentimentPercentage(analytics.negative, analytics.total_feedback)}%
                </p>
              </div>

              <div className="card">
                <p className="text-gray-600 text-sm">Neutral</p>
                <h3 className="text-3xl font-bold text-gray-600">
                  {analytics.neutral}
                </h3>
                <p className="text-sm text-gray-600">
                  {getSentimentPercentage(analytics.neutral, analytics.total_feedback)}%
                </p>
              </div>
            </div>

            {/* Sentiment Score */}
            <div className="card mb-8">
              <h2 className="card-header">Average Sentiment Score</h2>
              <div className="flex items-center justify-between">
                <div className="text-4xl font-bold text-blue-600">
                  {analytics.average_sentiment_score}
                </div>
                <div className="text-gray-600">
                  <p className="text-sm">Score Range: -1 to 1</p>
                  <p className="text-sm">Higher is more positive</p>
                </div>
              </div>
            </div>

            {/* Category Breakdown */}
            {categoryData.length > 0 && (
              <div className="card mb-8">
                <h2 className="card-header">Feedback by Category</h2>
                <div className="space-y-4">
                  {categoryData.map((category, index) => (
                    <div key={index} className="border-b pb-4 last:border-b-0">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-semibold capitalize">
                          {category.category}
                        </span>
                        <span className="text-gray-600">
                          {category.count} feedbacks
                        </span>
                      </div>
                      <div className="flex items-center">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{
                              width: `${(category.count / analytics.total_feedback) * 100}%`,
                            }}
                          />
                        </div>
                        <span className="ml-4 text-sm text-gray-600">
                          Avg Score: {category.avg_score}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* All Feedbacks Section */}
            <div className="card">
              <h2 className="card-header">All Feedbacks</h2>

              {/* Filters */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Filter by Category
                  </label>
                  <select
                    value={categoryFilter}
                    onChange={handleCategoryChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  >
                    <option value="">All Categories</option>
                    {categoryData.map((cat) => (
                      <option key={cat.category} value={cat.category}>
                        {cat.category.charAt(0).toUpperCase() + cat.category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Filter by Sentiment
                  </label>
                  <select
                    value={sentimentFilter}
                    onChange={handleSentimentChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  >
                    <option value="">All Sentiments</option>
                    <option value="positive">Positive</option>
                    <option value="negative">Negative</option>
                    <option value="neutral">Neutral</option>
                  </select>
                </div>
              </div>

              {/* Feedbacks List */}
              <div className="space-y-4">
                {allFeedbacks.length === 0 ? (
                  <p className="text-center text-gray-600">No feedbacks found.</p>
                ) : (
                  allFeedbacks.map((feedback) => (
                    <div key={feedback.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-gray-800">
                            {feedback.title}
                          </h4>
                          <p className="text-sm text-gray-500 mt-1">
                            <span className="font-medium">Author:</span> {getAuthorDisplay(feedback.author, feedback.is_anonymous)}
                            {feedback.is_anonymous && ' 🔒'}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(feedback.created_at).toLocaleDateString()} {new Date(feedback.created_at).toLocaleTimeString()}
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

                      <p className="text-gray-700 mb-3 line-clamp-2">{feedback.content}</p>

                      <div className="flex flex-wrap gap-4 text-sm">
                        <div className="text-gray-600">
                          Category: <span className="font-semibold capitalize">{feedback.category}</span>
                        </div>
                        {feedback.rating && (
                          <div className="text-gray-600">
                            Rating: <span className="font-semibold">{feedback.rating}/5</span>
                          </div>
                        )}
                        <div>
                          Sentiment Score:{' '}
                          <span className={getSentimentColor(feedback.sentiment)}>
                            {feedback.sentiment_score.toFixed(3)}
                          </span>
                        </div>
                        <div className="text-gray-600">
                          Status: <span className="font-semibold capitalize">{feedback.status}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-6">
                  <button
                    onClick={handlePrevPage}
                    disabled={page === 1}
                    className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <span className="text-gray-600">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={handleNextPage}
                    disabled={page === totalPages}
                    className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default Analytics;
