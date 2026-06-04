"""Keyword matching engine using TF-IDF."""
import re
from collections import Counter
from typing import Dict, List, Tuple
from sklearn.feature_extraction.text import TfidfVectorizer



STOPWORDS = {
    # Common English
    'the', 'and', 'with', 'for', 'this', 'that', 'are', 'was',
    'you', 'our', 'will', 'have', 'has', 'not', 'but', 'from',
    'they', 'all', 'been', 'their', 'more', 'also', 'into', 'its',
    
    # JD filler words — these should NEVER be "missing keywords"
    'looking', 'like', 'required', 'skilled', 'seeking', 'needed',
    'experience', 'experienced', 'years', 'ability', 'strong',
    'good', 'knowledge', 'understanding', 'familiar', 'work',
    'working', 'team', 'using', 'use', 'used', 'build', 'built',
    'develop', 'developer', 'development', 'role', 'join', 'help',
    'including', 'such', 'well', 'plus', 'bonus', 'preferred',
    'must', 'should', 'ideal', 'candidate', 'responsibilities',
    
    # Single letters that slip through
    'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h',
}

def tokenize_text(text: str) -> List[str]:
    """
    Tokenize text into lowercase words, removing special chars.
    
    Args:
        text: Raw text
        
    Returns:
        List of lowercase tokens
    """
    # Remove special chars, keep alphanumeric and hyphens
    tokens = re.findall(r'\b[a-z0-9\-]+\b', text.lower())
    # Filter out very short tokens (1 char)
    return [t for t in tokens if len(t) > 1 and t not in STOPWORDS ]

def extract_keywords_tfidf(text: str, top_n: int = 50) -> List[str]:
    """Extract keywords using TF-IDF importance, not just frequency."""
    vectorizer = TfidfVectorizer(
        stop_words='english',
        ngram_range=(1, 1),  # captures "machine learning", "data engineer" etc.
        max_features=top_n
    )
    try:
        tfidf_matrix = vectorizer.fit_transform([text])
        feature_names = vectorizer.get_feature_names_out()
        scores = tfidf_matrix.toarray()[0]
        # Sort by TF-IDF score descending
        ranked = sorted(zip(feature_names, scores), key=lambda x: x[1], reverse=True)
        return [kw for kw, score in ranked if score > 0]
    except ValueError:
        return []  # handles empty text edge case


def calculate_match_score(
    resume_text: Dict[str, int],
    jd_text: Dict[str, int],
) -> Tuple[float, List[str], List[str]]:
    """
    Calculate ATS match score between resume and JD.
    
    Simple algorithm: 
    - Find keywords from JD that appear in resume
    - Score = (matched keywords / total JD keywords) * 100
    
    Args:
        resume_tokens: Dict of tokens in resume {keyword: count}
        jd_tokens: Dict of tokens in JD {keyword: count}
        
    Returns:
        (score: 0-100, matched_keywords, missing_keywords)
    """
    jd_keywords = set(extract_keywords_tfidf(jd_text, top_n=30))
    resume_keywords = set(extract_keywords_tfidf(resume_text, top_n=100))
    
    matched = jd_keywords & resume_keywords
    missing = jd_keywords - resume_keywords
    
    score = (len(matched) / len(jd_keywords)) * 100 if jd_keywords else 0.0
    return round(score, 1), sorted(matched), sorted(missing)
