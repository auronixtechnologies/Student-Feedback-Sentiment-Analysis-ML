import React, { useState, useEffect } from 'react';
import { adminAPI, analyticsAPI } from '../api/client';

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [allFeedbacks, setAllFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedTab, setSelectedTab] = useState('feedbacks');
  const [editingUser, setEditingUser] = useState(null);
  const [newRole, setNewRole] = useState('');

  useEffect(() => {
    fetchData();
  }, [page, selectedTab]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      if (selectedTab === 'users') {
        const usersRes = await adminAPI.getAllUsers(page);
        setUsers(usersRes.data.users);
        setTotalPages(usersRes.data.pages);
      } else if (selectedTab === 'feedbacks') {
        const [analyticsRes, feedbacksRes] = await Promise.all([
          analyticsAPI.getSummary(),
          analyticsAPI.getAllFeedbacks(page),
        ]);
        setAnalytics(analyticsRes.data);
        setAllFeedbacks(feedbacksRes.data.feedbacks);
        setTotalPages(feedbacksRes.data.pages);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleChangeRole = async (userId, role) => {
    try {
      await adminAPI.changeUserRole(userId, role);
      setEditingUser(null);
      fetchData();
    } catch (err) {
      setError('Failed to change user role');
    }
  };

  const handlePrevPage = () => {
    if (page > 1) setPage(page - 1);
  };

  const handleNextPage = () => {
    if (page < totalPages) setPage(page + 1);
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

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800';
      case 'professor':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  if (loading) {
    return (
      <main>
        <div className="container text-center py-12">
          <p className="text-gray-600 text-lg">Loading...</p>
        </div>
      </main>
    );
  }

  return (
    <main>
      <div className="container">
        <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8 border-b">
          <button
            onClick={() => {
              setSelectedTab('feedbacks');
              setPage(1);
            }}
            className={`px-6 py-3 font-semibold transition-colors ${
              selectedTab === 'feedbacks'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            📋 All Feedbacks
          </button>
          <button
            onClick={() => {
              setSelectedTab('users');
              setPage(1);
            }}
            className={`px-6 py-3 font-semibold transition-colors ${
              selectedTab === 'users'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            👥 Manage Users
          </button>
        </div>

        {/* Feedbacks Tab */}
        {selectedTab === 'feedbacks' && (
          <div>
            {/* Summary Cards */}
            {analytics && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="card bg-blue-50 border-l-4 border-blue-600">
                  <p className="text-gray-600 text-sm font-semibold">Total Feedbacks</p>
                  <h3 className="text-4xl font-bold text-blue-600 mt-2">
                    {analytics.total_feedback}
                  </h3>
                </div>

                <div className="card bg-green-50 border-l-4 border-green-600">
                  <p className="text-gray-600 text-sm font-semibold">Positive</p>
                  <h3 className="text-4xl font-bold text-green-600 mt-2">
                    {analytics.positive}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {analytics.total_feedback > 0
                      ? ((analytics.positive / analytics.total_feedback) * 100).toFixed(1)
                      : 0}
                    %
                  </p>
                </div>

                <div className="card bg-red-50 border-l-4 border-red-600">
                  <p className="text-gray-600 text-sm font-semibold">Negative</p>
                  <h3 className="text-4xl font-bold text-red-600 mt-2">
                    {analytics.negative}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {analytics.total_feedback > 0
                      ? ((analytics.negative / analytics.total_feedback) * 100).toFixed(1)
                      : 0}
                    %
                  </p>
                </div>

                <div className="card bg-gray-50 border-l-4 border-gray-600">
                  <p className="text-gray-600 text-sm font-semibold">Neutral</p>
                  <h3 className="text-4xl font-bold text-gray-600 mt-2">
                    {analytics.neutral}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {analytics.total_feedback > 0
                      ? ((analytics.neutral / analytics.total_feedback) * 100).toFixed(1)
                      : 0}
                    %
                  </p>
                </div>
              </div>
            )}

            {/* Sentiment Score Card */}
            {analytics && (
              <div className="card mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Average Sentiment Score</h2>
                <div className="flex items-center justify-between">
                  <div className="text-5xl font-bold text-blue-600">
                    {analytics.average_sentiment_score}
                  </div>
                  <div className="text-right">
                    <p className="text-gray-600">Score Range: -1 to 1</p>
                    <p className="text-gray-600">Higher = More Positive</p>
                  </div>
                </div>
              </div>
            )}

            {/* Feedbacks List */}
            <div className="card">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Submitted Feedbacks</h2>
              
              <div className="space-y-4">
                {allFeedbacks.length === 0 ? (
                  <p className="text-center text-gray-600 py-8">No feedbacks found.</p>
                ) : (
                  allFeedbacks.map((feedback) => (
                    <div
                      key={feedback.id}
                      className="border rounded-lg p-6 hover:shadow-lg transition-shadow bg-white"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-800">
                            {feedback.title}
                          </h3>
                          <p className="text-sm text-gray-600 mt-2">
                            <span className="font-semibold">From:</span>{' '}
                            {feedback.author.username === 'Anonymous'
                              ? 'Anonymous 🔒'
                              : `${feedback.author.username} (${feedback.author.email})`}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(feedback.created_at).toLocaleDateString()} {new Date(feedback.created_at).toLocaleTimeString()}
                          </p>
                        </div>
                        <span
                          className={`px-4 py-2 rounded-full text-sm font-bold ${getSentimentBadgeClass(
                            feedback.sentiment
                          )}`}
                        >
                          {feedback.sentiment.toUpperCase()}
                        </span>
                      </div>

                      <p className="text-gray-700 mb-4 bg-gray-50 p-4 rounded">
                        {feedback.content}
                      </p>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        <div>
                          <span className="text-gray-600">Category:</span>
                          <p className="font-semibold capitalize">{feedback.category}</p>
                        </div>
                        {feedback.rating && (
                          <div>
                            <span className="text-gray-600">Rating:</span>
                            <p className="font-semibold">{feedback.rating}/5 ⭐</p>
                          </div>
                        )}
                        <div>
                          <span className="text-gray-600">Sentiment Score:</span>
                          <p className="font-bold text-blue-600">
                            {feedback.sentiment_score.toFixed(3)}
                          </p>
                        </div>
                        <div>
                          <span className="text-gray-600">Status:</span>
                          <p className="font-semibold capitalize">{feedback.status}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-8">
                  <button
                    onClick={handlePrevPage}
                    disabled={page === 1}
                    className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <span className="text-gray-600 font-semibold">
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

        {/* Users Tab */}
        {selectedTab === 'users' && (
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">User Management</h2>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left font-semibold text-gray-700">Username</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-700">Email</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-700">Role</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-700">Feedbacks</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b hover:bg-gray-50">
                      <td className="px-6 py-4 font-semibold text-gray-800">
                        {user.username}
                      </td>
                      <td className="px-6 py-4 text-gray-600">{user.email}</td>
                      <td className="px-6 py-4">
                        {editingUser === user.id ? (
                          <select
                            value={newRole}
                            onChange={(e) => setNewRole(e.target.value)}
                            className="px-3 py-1 border border-gray-300 rounded text-sm"
                          >
                            <option value="student">Student</option>
                            <option value="professor">Professor</option>
                            <option value="admin">Admin</option>
                          </select>
                        ) : (
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-semibold ${getRoleBadgeClass(
                              user.role
                            )}`}
                          >
                            {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center font-semibold text-blue-600">
                        {user.feedback_count}
                      </td>
                      <td className="px-6 py-4">
                        {editingUser === user.id ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() =>
                                handleChangeRole(user.id, newRole)
                              }
                              className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingUser(null)}
                              className="px-3 py-1 bg-gray-400 text-white rounded text-sm hover:bg-gray-500"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setEditingUser(user.id);
                              setNewRole(user.role);
                            }}
                            className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                          >
                            Change Role
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-8">
                <button
                  onClick={handlePrevPage}
                  disabled={page === 1}
                  className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="text-gray-600 font-semibold">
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
        )}
      </div>
    </main>
  );
}

export default AdminDashboard;
