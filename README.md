GidroAtlas - Атлас водных ресурсов Казахстана

MVP платформы для отображения состояния водных ресурсов и гидротехнических сооружений Казахстана с использованием интерактивной карты.

Технологический стек

Backend: FastAPI, SQLAlchemy, PostgreSQL, Alembic
Frontend: React, TypeScript, Vite, Material UI, React-Leaflet
Database: PostgreSQL через Docker

Структура проекта

HydraAtlas/
  backend/              FastAPI приложение
    app/                Основной код приложения
      routers/         API роутеры
      utils/           Утилиты (анализ рисков, приоритизация)
      models.py        Модели базы данных
      schemas.py       Pydantic схемы
      main.py          Точка входа FastAPI
    alembic/           Миграции базы данных
    scripts/           Скрипты инициализации
    requirements.txt   Python зависимости
  frontend/            React приложение
    src/
      components/      React компоненты
      pages/           Страницы приложения
      services/        API клиент
      hooks/           React хуки
      types/           TypeScript типы
    package.json       Node.js зависимости
  docker-compose.yml   Конфигурация PostgreSQL
  start.bat            Скрипт запуска проекта
  README.md            Документация

Установка и запуск

Предварительные требования

Python 3.10 или выше
Node.js 18 или выше
Docker и Docker Compose для PostgreSQL

Быстрый запуск Windows

Запустите один файл для полной настройки и запуска проекта:

start.bat

Скрипт автоматически:
1. Проверит наличие всех необходимых компонентов (Docker, Python, Node.js)
2. Настроит базу данных (запустит PostgreSQL, выполнит миграции, создаст тестовые данные)
3. Запустит backend сервер в отдельном окне
4. Запустит frontend сервер в отдельном окне

Ручная установка

1. Настройка базы данных

Запустить PostgreSQL:
docker-compose up -d postgres

Подождать 5 секунд для инициализации БД

2. Backend

cd backend

Создать виртуальное окружение:
python -m venv venv
source venv/bin/activate  (Windows: venv\Scripts\activate)

Установить зависимости:
pip install -r requirements.txt

Создать файл .env опционально, есть значения по умолчанию:
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/gidroatlas
JWT_SECRET_KEY=your-secret-key-change-in-production

Выполнить миграции:
alembic upgrade head

Инициализировать тестовые данные:
python -m scripts.init_db

Запустить сервер:
python run.py
или
uvicorn app.main:app --reload

Backend будет доступен по адресу: http://localhost:8000
API документация: http://localhost:8000/docs

3. Frontend

cd frontend

Установить зависимости:
npm install

Запустить dev сервер:
npm run dev

Frontend будет доступен по адресу: http://localhost:5173

Тестовые пользователи

Гость: login=guest, password=guest
Эксперт: login=expert, password=expert

Основные функции

Для всех пользователей (Гость и Эксперт)

Просмотр интерактивной карты Казахстана с водными ресурсами
Цветовая маркировка объектов по техническому состоянию от 1 до 5
Поиск объектов по названию
Фильтрация по различным параметрам (область, тип ресурса, тип воды, фауна, дата паспорта, состояние)
Просмотр карточки объекта с детальной информацией

Только для Экспертов

Просмотр таблицы приоритизации объектов
Расчет приоритета обследования по формуле: PriorityScore = (6 - condition) * 3 + passport_age_years
Классификация приоритетов: High (≥12), Medium (6-11), Low (<6)
Анализ рисков с расчетом вероятности необходимости обследования
Автоматическая генерация текстовых рекомендаций по состоянию объектов

API Endpoints

Аутентификация

POST /api/auth/login - Вход в систему
POST /api/auth/logout - Выход из системы

Объекты

GET /api/objects - Список объектов с фильтрацией и сортировкой
GET /api/objects/{id} - Детальная информация об объекте
GET /api/objects/{id}/passport - Получить паспорт объекта
GET /api/objects/priority - Список объектов с приоритетами только для экспертов

Формула приоритизации

PriorityScore = (6 - technical_condition) * 3 + passport_age_years

Классификация:
High (≥12): Высокий приоритет
Medium (6-11): Средний приоритет
Low (<6): Низкий приоритет

Цветовая маркировка состояния

Категория 1: Зеленый #22c55e
Категория 2: Салатовый #84cc16
Категория 3: Желтый #eab308
Категория 4: Оранжевый #f97316
Категория 5: Красный #ef4444

Разработка

Backend

Структура: backend/app/
Модели: backend/app/models.py
API роутеры: backend/app/routers/
Миграции: backend/alembic/

Frontend

Компоненты: frontend/src/components/
Страницы: frontend/src/pages/
Сервисы: frontend/src/services/
Хуки: frontend/src/hooks/

Лицензия

Проект создан для хакатона.
