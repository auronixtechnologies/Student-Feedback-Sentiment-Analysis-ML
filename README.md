# Student Feedback Sentiment Analysis System

A comprehensive system for collecting, analyzing, and visualizing student feedback using sentiment analysis powered by machine learning.

## Features

- **Feedback Collection**: Simple interface for students to submit feedback
- **Sentiment Analysis**: Automatic sentiment detection using ML models
- **Analytics Dashboard**: Visual analytics and reports for feedback insights
- **User Management**: Admin and student roles
- **Real-time Processing**: Process feedback in real-time

## Project Structure

```
StudentFeedbackSentimentAnalysis/
├── backend/          # Flask API Server
│   ├── app/         # Application package
│   ├── config/      # Configuration files
│   ├── utils/       # Utility functions
│   ├── requirements.txt
│   ├── main.py
│   └── run.py
└── frontend/        # React Client
    ├── src/
    ├── public/
    └── package.json
```

## Setup Instructions

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python run.py
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

## Technologies Used

- **Backend**: Flask, SQLAlchemy, TextBlob/VADER for sentiment analysis
- **Frontend**: React, Tailwind CSS, Chart.js/Recharts
- **Database**: SQLite/PostgreSQL
- **ML**: NLTK, scikit-learn, TextBlob
