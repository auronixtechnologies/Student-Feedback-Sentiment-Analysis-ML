"""
Application routes (blueprints).
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
from app import db
from app.models import User, Feedback, Analytics
from utils.sentiment_analyzer import analyze_sentiment

# Create blueprints
auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')
feedback_bp = Blueprint('feedback', __name__, url_prefix='/api/feedback')
analytics_bp = Blueprint('analytics', __name__, url_prefix='/api/analytics')
admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')

# Health check blueprint
health_bp = Blueprint('health', __name__, url_prefix='/api')


# ==================== HEALTH CHECK ====================

@health_bp.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({'status': 'ok', 'message': 'Server is running'}), 200


# ==================== AUTH ROUTES ====================

@auth_bp.route('/register', methods=['POST'])
def register():
    """Register a new user."""
    try:
        data = request.get_json()
        
        if not data or not data.get('username') or not data.get('email') or not data.get('password'):
            return jsonify({'message': 'Missing required fields'}), 400
        
        if User.query.filter_by(username=data['username']).first():
            return jsonify({'message': 'Username already exists'}), 400
        
        if User.query.filter_by(email=data['email']).first():
            return jsonify({'message': 'Email already exists'}), 400
        
        user = User(
            username=data['username'],
            email=data['email'],
            password=generate_password_hash(data['password']),
            role='student'
        )
        db.session.add(user)
        db.session.commit()
        
        access_token = create_access_token(identity=str(user.id))
        return jsonify({
            'message': 'User registered successfully',
            'access_token': access_token,
            'user': {'id': user.id, 'username': user.username, 'email': user.email, 'role': user.role}
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Error: {str(e)}'}), 500


@auth_bp.route('/login', methods=['POST'])
def login():
    """Login a user."""
    try:
        data = request.get_json()
        
        if not data or not data.get('username') or not data.get('password'):
            return jsonify({'message': 'Missing username or password'}), 400
        
        user = User.query.filter_by(username=data['username']).first()
        
        if not user or not check_password_hash(user.password, data['password']):
            return jsonify({'message': 'Invalid credentials'}), 401
        
        access_token = create_access_token(identity=str(user.id))
        print(f"Token created for user {user.id}: {access_token[:20]}...")
        return jsonify({
            'message': 'Login successful',
            'access_token': access_token,
            'user': {'id': user.id, 'username': user.username, 'email': user.email, 'role': user.role}
        }), 200
    except Exception as e:
        return jsonify({'message': f'Error: {str(e)}'}), 500


# ==================== FEEDBACK ROUTES ====================

@feedback_bp.route('/submit', methods=['POST'])
@jwt_required()
def submit_feedback():
    """Submit new feedback."""
    try:
        user_id = int(get_jwt_identity())
        print(f"Submitting feedback for user: {user_id}")
        data = request.get_json()
        
        if not data or not data.get('title') or not data.get('content'):
            return jsonify({'message': 'Missing required fields: title and content'}), 400
        
        # Analyze sentiment
        sentiment, score = analyze_sentiment(data['content'])
        
        feedback = Feedback(
            user_id=user_id,
            title=data['title'],
            content=data['content'],
            category=data.get('category', 'general'),
            sentiment=sentiment,
            sentiment_score=score,
            rating=data.get('rating'),
            is_anonymous=data.get('is_anonymous', False)
        )
        db.session.add(feedback)
        db.session.commit()
        
        return jsonify({
            'message': 'Feedback submitted successfully',
            'feedback': {
                'id': feedback.id,
                'sentiment': feedback.sentiment,
                'sentiment_score': feedback.sentiment_score
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Error: {str(e)}'}), 500


@feedback_bp.route('/list', methods=['GET'])
@jwt_required()
def get_feedbacks():
    """Get all feedbacks (for admin) or user's feedbacks."""
    try:
        user_id = int(get_jwt_identity())
        print(f"Fetching feedbacks for user: {user_id}")
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        
        if user.role == 'admin':
            # Admin can see all feedbacks
            feedbacks = Feedback.query.paginate(page=page, per_page=per_page)
        else:
            # Students see only their feedbacks
            feedbacks = Feedback.query.filter_by(user_id=user_id).paginate(page=page, per_page=per_page)
        
        result_feedbacks = []
        for f in feedbacks.items:
            feedback_data = {
                'id': f.id,
                'title': f.title,
                'content': f.content,
                'category': f.category,
                'sentiment': f.sentiment,
                'sentiment_score': f.sentiment_score,
                'rating': f.rating,
                'status': f.status,
                'created_at': f.created_at.isoformat(),
                'is_anonymous': f.is_anonymous
            }
            
            # Add author info if not anonymous or if user is admin or owner
            if not f.is_anonymous or user.role == 'admin' or f.user_id == user_id:
                feedback_data['author'] = {
                    'id': f.author.id,
                    'username': f.author.username,
                    'email': f.author.email
                }
            else:
                feedback_data['author'] = {
                    'id': None,
                    'username': 'Anonymous',
                    'email': None
                }
            
            result_feedbacks.append(feedback_data)
        
        return jsonify({
            'feedbacks': result_feedbacks,
            'total': feedbacks.total,
            'pages': feedbacks.pages
        }), 200
    except Exception as e:
        return jsonify({'message': f'Error: {str(e)}'}), 500


@feedback_bp.route('/<int:feedback_id>', methods=['GET'])
@jwt_required()
def get_feedback(feedback_id):
    """Get a specific feedback."""
    try:
        feedback = Feedback.query.get_or_404(feedback_id)
        
        return jsonify({
            'id': feedback.id,
            'title': feedback.title,
            'content': feedback.content,
            'category': feedback.category,
            'sentiment': feedback.sentiment,
            'sentiment_score': feedback.sentiment_score,
            'rating': feedback.rating,
            'status': feedback.status,
            'created_at': feedback.created_at.isoformat(),
            'updated_at': feedback.updated_at.isoformat()
        }), 200
    except Exception as e:
        return jsonify({'message': f'Error: {str(e)}'}), 500


# ==================== ANALYTICS ROUTES ====================

@analytics_bp.route('/summary', methods=['GET'])
@jwt_required()
def get_analytics_summary():
    """Get analytics summary."""
    try:
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        # All users can see aggregated analytics (no privacy concern)
        total_feedback = Feedback.query.count()
        positive = Feedback.query.filter_by(sentiment='positive').count()
        negative = Feedback.query.filter_by(sentiment='negative').count()
        neutral = Feedback.query.filter_by(sentiment='neutral').count()
        
        avg_score = db.session.query(db.func.avg(Feedback.sentiment_score)).scalar() or 0.0
        
        return jsonify({
            'total_feedback': total_feedback,
            'positive': positive,
            'negative': negative,
            'neutral': neutral,
            'average_sentiment_score': round(avg_score, 2),
            'user_role': user.role
        }), 200
    except Exception as e:
        return jsonify({'message': f'Error: {str(e)}'}), 500


@analytics_bp.route('/by-category', methods=['GET'])
@jwt_required()
def get_by_category():
    """Get feedback analytics by category."""
    try:
        categories = db.session.query(
            Feedback.category,
            db.func.count(Feedback.id).label('count'),
            db.func.avg(Feedback.sentiment_score).label('avg_score')
        ).group_by(Feedback.category).all()
        
        return jsonify({
            'categories': [{
                'category': c[0],
                'count': c[1],
                'avg_score': round(c[2], 2) if c[2] else 0.0
            } for c in categories]
        }), 200
    except Exception as e:
        return jsonify({'message': f'Error: {str(e)}'}), 500


@analytics_bp.route('/timeline', methods=['GET'])
@jwt_required()
def get_timeline():
    """Get feedback timeline."""
    try:
        days = request.args.get('days', 30, type=int)
        
        feedbacks = Feedback.query.order_by(Feedback.created_at.desc()).limit(days * 10).all()
        
        timeline_data = {}
        for f in feedbacks:
            date = f.created_at.date().isoformat()
            if date not in timeline_data:
                timeline_data[date] = {'positive': 0, 'negative': 0, 'neutral': 0}
            timeline_data[date][f.sentiment] += 1
        
        return jsonify({'timeline': timeline_data}), 200
    except Exception as e:
        return jsonify({'message': f'Error: {str(e)}'}), 500


@analytics_bp.route('/all-feedbacks', methods=['GET'])
@jwt_required()
def get_all_feedbacks():
    """Get all feedbacks with privacy controls (for analytics view)."""
    try:
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        category_filter = request.args.get('category', None)
        sentiment_filter = request.args.get('sentiment', None)
        
        # Build query with filters
        query = Feedback.query
        
        if category_filter:
            query = query.filter_by(category=category_filter)
        
        if sentiment_filter:
            query = query.filter_by(sentiment=sentiment_filter)
        
        # Paginate
        feedbacks = query.order_by(Feedback.created_at.desc()).paginate(page=page, per_page=per_page)
        
        result_feedbacks = []
        for f in feedbacks.items:
            feedback_data = {
                'id': f.id,
                'title': f.title,
                'content': f.content,
                'category': f.category,
                'sentiment': f.sentiment,
                'sentiment_score': f.sentiment_score,
                'rating': f.rating,
                'status': f.status,
                'created_at': f.created_at.isoformat(),
                'is_anonymous': f.is_anonymous
            }
            
            # Add author info based on privacy rules
            if not f.is_anonymous or user.role == 'admin' or f.user_id == user_id:
                # Show author info if not anonymous, or user is admin, or user is the author
                feedback_data['author'] = {
                    'id': f.author.id,
                    'username': f.author.username,
                    'email': f.author.email
                }
            else:
                # Anonymous feedback - hide author identity
                feedback_data['author'] = {
                    'id': None,
                    'username': 'Anonymous',
                    'email': None
                }
            
            result_feedbacks.append(feedback_data)
        
        return jsonify({
            'feedbacks': result_feedbacks,
            'total': feedbacks.total,
            'pages': feedbacks.pages,
            'user_role': user.role
        }), 200
    except Exception as e:
        return jsonify({'message': f'Error: {str(e)}'}), 500


# ==================== ADMIN ROUTES ====================

@admin_bp.route('/users', methods=['GET'])
@jwt_required()
def get_all_users():
    """Get all users (admin only)."""
    try:
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)
        
        if not user or user.role != 'admin':
            return jsonify({'message': 'Unauthorized: Admin access required'}), 403
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        
        users = User.query.paginate(page=page, per_page=per_page)
        
        return jsonify({
            'users': [{
                'id': u.id,
                'username': u.username,
                'email': u.email,
                'role': u.role,
                'is_active': u.is_active,
                'created_at': u.created_at.isoformat(),
                'feedback_count': u.feedbacks.count()
            } for u in users.items],
            'total': users.total,
            'pages': users.pages
        }), 200
    except Exception as e:
        return jsonify({'message': f'Error: {str(e)}'}), 500


@admin_bp.route('/users/<int:user_id>/role', methods=['PUT'])
@jwt_required()
def change_user_role(user_id):
    """Change user role (admin only)."""
    try:
        admin_id = int(get_jwt_identity())
        admin = User.query.get(admin_id)
        
        if not admin or admin.role != 'admin':
            return jsonify({'message': 'Unauthorized: Admin access required'}), 403
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        data = request.get_json()
        new_role = data.get('role')
        
        if new_role not in ['student', 'professor', 'admin']:
            return jsonify({'message': 'Invalid role. Must be student, professor, or admin'}), 400
        
        user.role = new_role
        db.session.commit()
        
        return jsonify({
            'message': f'User role updated to {new_role}',
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'role': user.role
            }
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Error: {str(e)}'}), 500


@admin_bp.route('/users/<int:user_id>/toggle-status', methods=['PUT'])
@jwt_required()
def toggle_user_status(user_id):
    """Toggle user active status (admin only)."""
    try:
        admin_id = int(get_jwt_identity())
        admin = User.query.get(admin_id)
        
        if not admin or admin.role != 'admin':
            return jsonify({'message': 'Unauthorized: Admin access required'}), 403
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        user.is_active = not user.is_active
        db.session.commit()
        
        return jsonify({
            'message': f'User status updated to {"active" if user.is_active else "inactive"}',
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'role': user.role,
                'is_active': user.is_active
            }
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': f'Error: {str(e)}'}), 500


@admin_bp.route('/admin-login', methods=['POST'])
def admin_login():
    """Special admin login route."""
    try:
        data = request.get_json()
        
        if not data or not data.get('username') or not data.get('password'):
            return jsonify({'message': 'Missing username or password'}), 400
        
        user = User.query.filter_by(username=data['username']).first()
        
        if not user or not check_password_hash(user.password, data['password']):
            return jsonify({'message': 'Invalid credentials'}), 401
        
        if user.role != 'admin':
            return jsonify({'message': 'Only admin users can access this login'}), 403
        
        access_token = create_access_token(identity=str(user.id))
        return jsonify({
            'message': 'Admin login successful',
            'access_token': access_token,
            'user': {'id': user.id, 'username': user.username, 'email': user.email, 'role': user.role}
        }), 200
    except Exception as e:
        return jsonify({'message': f'Error: {str(e)}'}), 500
