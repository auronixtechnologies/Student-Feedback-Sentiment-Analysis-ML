"""
Database models for the application.
"""
from app import db
from datetime import datetime

class User(db.Model):
    """User model for authentication."""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), default='student')  # student, professor, admin
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    feedbacks = db.relationship('Feedback', backref='author', lazy='dynamic', cascade='all, delete-orphan')
    
    def __repr__(self):
        return f'<User {self.username} ({self.role})>'
    
    def is_admin(self):
        return self.role == 'admin'
    
    def can_submit_feedback(self):
        return self.role in ['student', 'professor']
    
    def can_view_analytics(self):
        return self.role == 'admin'


class Feedback(db.Model):
    """Feedback model for storing student feedback."""
    __tablename__ = 'feedbacks'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(50), default='general')  # general, course, instructor, facility, etc.
    sentiment = db.Column(db.String(20), default='neutral')  # positive, negative, neutral
    sentiment_score = db.Column(db.Float, default=0.0)  # Score from -1 to 1
    rating = db.Column(db.Integer)  # Optional: 1-5 rating
    is_anonymous = db.Column(db.Boolean, default=False)
    status = db.Column(db.String(20), default='pending')  # pending, reviewed, resolved
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f'<Feedback {self.id} - {self.sentiment}>'


class Analytics(db.Model):
    """Analytics model for storing aggregated feedback analysis."""
    __tablename__ = 'analytics'
    
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.Date, default=datetime.utcnow, index=True)
    category = db.Column(db.String(50))
    total_feedback = db.Column(db.Integer, default=0)
    positive_count = db.Column(db.Integer, default=0)
    negative_count = db.Column(db.Integer, default=0)
    neutral_count = db.Column(db.Integer, default=0)
    average_sentiment_score = db.Column(db.Float, default=0.0)
    average_rating = db.Column(db.Float, default=0.0)
    
    def __repr__(self):
        return f'<Analytics {self.date} - {self.category}>'
