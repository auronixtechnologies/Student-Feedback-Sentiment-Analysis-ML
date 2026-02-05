import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css';

function Navbar({ user, onLogout }) {
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';
  const canSubmitFeedback = ['student', 'professor'].includes(user?.role);

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to={isAdmin ? "/admin/dashboard" : "/dashboard"} className="navbar-brand">
          📊 Feedback Analysis
        </Link>

        <div className="navbar-menu">
          {isAdmin ? (
            <>
              <Link to="/admin/dashboard" className="nav-link">
                Admin Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link to="/dashboard" className="nav-link">
                Dashboard
              </Link>
              {canSubmitFeedback && (
                <Link to="/feedback" className="nav-link">
                  Submit Feedback
                </Link>
              )}
              <Link to="/analytics" className="nav-link">
                Analytics
              </Link>
            </>
          )}

          <div className="navbar-user">
            <span className="user-name">
              {user?.username} {user?.role === 'admin' && <span className="badge-admin">ADMIN</span>}
              {user?.role === 'professor' && <span className="badge-professor">PROFESSOR</span>}
            </span>
            <button onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
