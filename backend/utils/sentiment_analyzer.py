"""
Sentiment analysis utilities.
"""
from nltk.sentiment import SentimentIntensityAnalyzer
import nltk

# Download required NLTK data
try:
    nltk.data.find('sentiment/vader_lexicon')
except LookupError:
    nltk.download('vader_lexicon')

# Initialize VADER sentiment analyzer
vader_analyzer = SentimentIntensityAnalyzer()


def analyze_sentiment(text):
    """
    Analyze sentiment of given text.
    
    Args:
        text (str): Text to analyze
    
    Returns:
        tuple: (sentiment, score)
            - sentiment: 'positive', 'negative', or 'neutral'
            - score: float between -1 and 1
    """
    # Use VADER for sentiment analysis
    scores = vader_analyzer.polarity_scores(text)
    compound_score = scores['compound']
    
    # Classify sentiment based on compound score
    if compound_score >= 0.05:
        sentiment = 'positive'
    elif compound_score <= -0.05:
        sentiment = 'negative'
    else:
        sentiment = 'neutral'
    
    return sentiment, round(compound_score, 2)


def get_detailed_sentiment(text):
    """
    Get detailed sentiment analysis including component scores.
    
    Args:
        text (str): Text to analyze
    
    Returns:
        dict: Detailed sentiment scores
    """
    scores = vader_analyzer.polarity_scores(text)
    
    return {
        'positive_score': round(scores['pos'], 2),
        'negative_score': round(scores['neg'], 2),
        'neutral_score': round(scores['neu'], 2),
        'compound_score': round(scores['compound'], 2),
        'sentiment': 'positive' if scores['compound'] >= 0.05 else 'negative' if scores['compound'] <= -0.05 else 'neutral'
    }

