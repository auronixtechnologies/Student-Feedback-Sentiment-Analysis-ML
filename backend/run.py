"""
Development runner for the Flask application.
"""
import os
from dotenv import load_dotenv
from app import create_app, db

# Load environment variables
load_dotenv()

# Create the Flask app
app = create_app()

@app.shell_context_processor
def make_shell_context():
    """Add database to shell context."""
    return {'db': db}

if __name__ == '__main__':
    with app.app_context():
        # Create database tables
        db.create_all()
        print("Database tables created successfully!")
    
    # Run the development server
    app.run(
        debug=os.getenv('FLASK_ENV') == 'development',
        host=os.getenv('FLASK_HOST', '0.0.0.0'),
        port=int(os.getenv('FLASK_PORT', 5000))
    )
