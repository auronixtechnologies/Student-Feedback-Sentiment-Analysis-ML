"""
Script to create an admin user in the database
Run this from the backend folder: python create_admin.py
"""
from app import create_app, db
from app.models import User
from werkzeug.security import generate_password_hash

app = create_app()

with app.app_context():
    # Check if admin already exists
    existing_admin = User.query.filter_by(username='admin1').first()
    if existing_admin:
        print("❌ Admin user 'admin1' already exists!")
    else:
        # Create admin user
        admin = User(
            username='admin1',
            email='admin@college.com',
            password=generate_password_hash('admin123'),
            role='admin',
            is_active=True
        )
        db.session.add(admin)
        db.session.commit()
        print("✅ Admin user created successfully!")
        print("\n" + "="*50)
        print("Admin Credentials:")
        print("="*50)
        print("Username: admin1")
        print("Password: admin123")
        print("Login URL: http://localhost:3000/admin-login")
        print("="*50)
