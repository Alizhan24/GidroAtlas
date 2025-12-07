"""
Risk analysis for water resource objects
Calculates probability that object requires attention/inspection
"""
from typing import Optional
from datetime import date


def calculate_risk_probability(
    technical_condition: int,
    passport_date: Optional[date],
    resource_type,
    water_type,
    fauna: bool,
    region: str
) -> float:
    """
    Calculate probability that object requires attention
    
    Returns:
        Probability as float (0.0 to 1.0)
    """
    # Base probability from condition (1=0.2, 5=0.9)
    condition_prob = 0.2 + (technical_condition - 1) * 0.175
    
    # Add age factor
    if passport_date:
        today = date.today()
        age_years = (today - passport_date).days / 365.25
        age_factor = min(0.3, age_years / 20)  # Max 0.3 from age
    else:
        age_factor = 0.3  # No passport = assume old
    
    # Resource type factor
    resource_factor = 0.0
    if resource_type.value == "водохранилище" or resource_type.value == "канал":
        resource_factor = 0.1  # Reservoirs and canals are more critical
    
    # Fauna factor (may indicate ecological issues)
    fauna_factor = 0.05 if fauna else 0.0
    
    probability = condition_prob + age_factor + resource_factor + fauna_factor
    return min(1.0, probability)


def get_risk_analysis_text(
    technical_condition: int,
    passport_date: Optional[date],
    resource_type,
    water_type,
    fauna: bool,
    region: str,
    probability: float
) -> str:
    """
    Generate risk analysis text for the object
    """
    if passport_date:
        today = date.today()
        age_years = (today - passport_date).days / 365.25
    else:
        age_years = 10
    
    analysis_parts = []
    
    # Condition analysis
    if technical_condition >= 4:
        analysis_parts.append(f"Критическое техническое состояние ({technical_condition}/5) требует немедленного внимания.")
    elif technical_condition >= 3:
        analysis_parts.append(f"Ухудшающееся техническое состояние ({technical_condition}/5) требует планового обследования.")
    else:
        analysis_parts.append(f"Техническое состояние в норме ({technical_condition}/5).")
    
    # Age analysis
    if age_years > 10:
        analysis_parts.append(f"Паспорт объекта устарел ({age_years:.1f} лет), рекомендуется обновление документации.")
    elif age_years > 5:
        analysis_parts.append(f"Паспорт объекта требует обновления ({age_years:.1f} лет).")
    
    # Resource type
    if resource_type.value == "водохранилище":
        analysis_parts.append("Водохранилище требует регулярного мониторинга.")
    elif resource_type.value == "канал":
        analysis_parts.append("Канал требует контроля технического состояния.")
    
    # Probability summary
    if probability >= 0.7:
        analysis_parts.append(f"Высокая вероятность необходимости обследования ({probability:.0%}).")
    elif probability >= 0.4:
        analysis_parts.append(f"Средняя вероятность необходимости обследования ({probability:.0%}).")
    else:
        analysis_parts.append(f"Низкая вероятность необходимости обследования ({probability:.0%}).")
    
    return " ".join(analysis_parts)

