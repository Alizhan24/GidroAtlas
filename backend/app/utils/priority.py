from datetime import date
from typing import Optional


def calculate_priority_score(technical_condition: int, passport_date: Optional[date]) -> float:
    """
    Calculate priority score using formula:
    PriorityScore = (6 - condition) * 3 + passport_age_years
    
    Args:
        technical_condition: Technical condition (1-5)
        passport_date: Date of passport or None
    
    Returns:
        Priority score as float
    """
    condition_score = (6 - technical_condition) * 3
    
    if passport_date:
        today = date.today()
        age_years = (today - passport_date).days / 365.25
    else:
        # If no passport date, assume very old (high priority)
        age_years = 10
    
    return condition_score + age_years


def classify_priority(score: float) -> str:
    """
    Classify priority level based on score:
    - >= 12: High
    - 6-11: Medium
    - < 6: Low
    
    Args:
        score: Priority score
    
    Returns:
        Priority level string
    """
    if score >= 12:
        return "High"
    elif score >= 6:
        return "Medium"
    else:
        return "Low"

