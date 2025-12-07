"""
Inspection plan generator using GPT for water resource objects
Generates detailed step-by-step inspection plans
"""
from typing import Optional
from datetime import date
from app.config import settings
from app.models import ResourceType, WaterType


def generate_inspection_plan(
    name: str,
    technical_condition: int,
    passport_date: Optional[date],
    resource_type: ResourceType,
    water_type: WaterType,
    fauna: bool,
    region: str,
    risk_probability: float
) -> Optional[str]:
    """
    Generate detailed inspection plan using GPT
    
    Returns:
        Inspection plan as string or None if API key not configured
    """
    if not settings.OPENAI_API_KEY:
        return None
    
    try:
        from openai import OpenAI
        
        client = OpenAI(api_key=settings.OPENAI_API_KEY)
        
        # Calculate passport age
        if passport_date:
            today = date.today()
            age_years = (today - passport_date).days / 365.25
        else:
            age_years = 10
        
        # Prepare prompt for GPT
        prompt = f"""Создай детальный пошаговый план обследования водного ресурса. План должен быть структурированным, практичным и учитывать все особенности объекта.

Параметры объекта:
- Название: {name}
- Регион: {region}
- Тип ресурса: {resource_type.value}
- Тип воды: {water_type.value}
- Техническое состояние: {technical_condition}/5 (1=отличное, 5=критическое)
- Возраст паспорта: {age_years:.1f} лет
- Наличие фауны: {'Да' if fauna else 'Нет'}
- Вероятность необходимости обследования: {risk_probability:.0%}

Структура плана:
1. Подготовительный этап (документы, разрешения, команда)
2. Визуальный осмотр (что проверить, на что обратить внимание)
3. Технические измерения (какие параметры измерить, какое оборудование нужно)
4. Экологическая оценка (особенно если есть фауна)
5. Документирование (что зафиксировать, какие фото/видео сделать)
6. Рекомендации по срочности работ

Учитывай:
- Чем хуже состояние, тем детальнее должен быть план
- Для водохранилищ и каналов нужны особые проверки
- Регион {region} может иметь специфические требования
- Если паспорт старый, нужно обновить документацию

Верни план структурированно, с нумерацией этапов и подпунктов. Будь конкретным и практичным."""
        
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "Ты эксперт по обследованию гидротехнических сооружений. Создавай детальные, практичные планы обследования с учетом всех особенностей объектов."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.5,
            max_tokens=1000
        )
        
        return response.choices[0].message.content.strip()
        
    except Exception as e:
        print(f"Error generating inspection plan: {e}")
        return None

