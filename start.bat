@echo off
chcp 65001 >nul
title GidroAtlas - Запуск проекта
color 0A

echo.
echo ========================================
echo    GidroAtlas - Атлас водных ресурсов
echo ========================================
echo.

REM Check prerequisites
echo [Проверка] Проверка необходимых компонентов...
echo.

set MISSING=0

where python >nul 2>&1
if errorlevel 1 (
    echo [ОШИБКА] Python не установлен!
    echo Установите Python 3.10+: https://www.python.org/downloads/
    set /a MISSING+=1
) else (
    echo [OK] Python найден
)

where node >nul 2>&1
if errorlevel 1 (
    echo [ОШИБКА] Node.js не установлен!
    echo Установите Node.js 18+: https://nodejs.org/
    set /a MISSING+=1
) else (
    echo [OK] Node.js найден
)

where docker >nul 2>&1
if errorlevel 1 (
    echo [ИНФО] Docker не найден (опционально, если PostgreSQL запущен вручную)
) else (
    echo [OK] Docker найден
)

if %MISSING% GTR 0 (
    echo.
    echo [ОШИБКА] Обнаружено отсутствующих компонентов: %MISSING%
    echo Установите их перед запуском проекта.
    pause
    exit /b 1
)

echo.
echo [ИНФО] Убедитесь, что PostgreSQL запущен и доступен по адресу из DATABASE_URL
echo [ИНФО] Если файл backend\.env отсутствует, создайте его на основе backend\.env.example
echo [ИНФО] Укажите правильный пароль PostgreSQL в DATABASE_URL
echo.

echo ========================================
echo Настройка и запуск проекта
echo ========================================
echo.
echo Этот скрипт выполнит:
echo   1. Настройку базы данных (миграции, тестовые данные)
echo   2. Запуск backend сервера (в новом окне)
echo   3. Запуск frontend сервера (в новом окне)
echo.
echo [ВАЖНО] Убедитесь, что:
echo   - PostgreSQL уже запущен
echo   - База данных gidroatlas существует (или будет создана автоматически)
echo   - В backend\.env указан правильный пароль в DATABASE_URL
echo.
set /p continue="Продолжить? (Y/N): "
if /i not "%continue%"=="Y" (
    echo Отменено.
    exit /b
)

echo.
echo ========================================
echo Шаг 1: Настройка базы данных
echo ========================================

echo.
echo [1/2] Выполнение миграций базы данных...
echo Переход в директорию backend...
cd backend
if errorlevel 1 (
    echo [ОШИБКА] Не удалось перейти в директорию backend!
    pause
    exit /b 1
)

REM Create venv if not exists
if not exist "venv" (
    echo Создание виртуального окружения...
    python -m venv venv
    if errorlevel 1 (
        echo [ОШИБКА] Не удалось создать виртуальное окружение!
        cd ..
        pause
        exit /b 1
    )
)

REM Activate venv and install dependencies
call venv\Scripts\activate.bat
if errorlevel 1 (
    echo [ОШИБКА] Не удалось активировать виртуальное окружение!
    cd ..
    pause
    exit /b 1
)

REM Install dependencies if needed
if not exist "venv\Scripts\alembic.exe" (
    echo Установка зависимостей...
    python -m pip install --upgrade pip >nul 2>&1
    pip install -r requirements.txt
    if errorlevel 1 (
        echo [ОШИБКА] Не удалось установить зависимости!
        cd ..
        pause
        exit /b 1
    )
)

REM Check database connection before migrations
echo.
echo Проверка подключения к базе данных...
if not exist "venv\Scripts\python.exe" (
    echo [ОШИБКА] Python в виртуальном окружении не найден!
    echo Убедитесь, что виртуальное окружение создано правильно.
    cd ..
    pause
    exit /b 1
)
venv\Scripts\python.exe -c "from app.database import engine; from sqlalchemy import text; conn = engine.connect(); conn.execute(text('SELECT 1')); conn.close(); print('[OK] Подключение к базе данных успешно')" 2>&1
if errorlevel 1 (
    echo.
    echo [ОШИБКА] Не удалось подключиться к базе данных!
    echo.
    echo Возможные причины:
    echo   1. PostgreSQL не запущен
    echo   2. Неверные учетные данные в DATABASE_URL
    echo   3. База данных не существует
    echo.
    echo Проверьте файл backend\.env или создайте его на основе backend\.env.example
    echo Убедитесь, что DATABASE_URL содержит правильные:
    echo   - Хост и порт (по умолчанию localhost:5432)
    echo   - Имя пользователя (по умолчанию postgres)
    echo   - Пароль (ваш пароль PostgreSQL)
    echo   - Имя базы данных (по умолчанию gidroatlas)
    echo.
    echo Пример правильного DATABASE_URL:
    echo   DATABASE_URL=postgresql://postgres:ВАШ_ПАРОЛЬ@localhost:5432/gidroatlas
    echo.
    cd ..
    pause
    exit /b 1
) else (
    echo [OK] Подключение к базе данных успешно
)

REM Run migrations
echo Выполнение миграций Alembic...
venv\Scripts\python.exe -m alembic upgrade head
if errorlevel 1 (
    echo.
    echo [ОШИБКА] Не удалось выполнить миграции!
    echo.
    echo Проверьте:
    echo   1. Подключение к базе данных работает
    echo   2. У вас есть права на создание таблиц
    echo   3. База данных существует
    echo.
    cd ..
    pause
    exit /b 1
) else (
    echo [OK] Миграции выполнены успешно
)

echo.
echo [2/2] Инициализация тестовых данных...
venv\Scripts\python.exe -m scripts.init_db
if errorlevel 1 (
    echo [ПРЕДУПРЕЖДЕНИЕ] Не удалось инициализировать тестовые данные.
    echo База данных может быть уже инициализирована.
) else (
    echo [OK] Тестовые данные инициализированы
)

cd ..

echo.
echo ========================================
echo Шаг 2: Запуск Backend (в новом окне)
echo ========================================
echo Запуск backend сервера...
start "GidroAtlas Backend" cmd /k "cd /d %~dp0backend && if exist venv (call venv\Scripts\activate.bat && python run.py) else (python -m venv venv && call venv\Scripts\activate.bat && pip install -r requirements.txt && python run.py)"
if errorlevel 1 (
    echo [ОШИБКА] Не удалось запустить backend!
    cd ..
    pause
    exit /b 1
)
echo [OK] Backend запущен в отдельном окне

echo.
echo ========================================
echo Шаг 3: Запуск Frontend (в новом окне)
echo ========================================
echo Ожидание запуска backend...
timeout /t 5 /nobreak >nul

echo Переход в директорию frontend...
cd frontend
if errorlevel 1 (
    echo [ОШИБКА] Не удалось перейти в директорию frontend!
    cd ..
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo Установка зависимостей frontend...
    call npm install
    if errorlevel 1 (
        echo [ОШИБКА] Не удалось установить зависимости frontend!
        cd ..
        pause
        exit /b 1
    )
    echo [OK] Зависимости frontend установлены
) else (
    echo [OK] Зависимости frontend уже установлены
)

cd ..

echo Запуск frontend сервера...
start "GidroAtlas Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"
if errorlevel 1 (
    echo [ОШИБКА] Не удалось запустить frontend!
    pause
    exit /b 1
)
echo [OK] Frontend запущен в отдельном окне

echo.
echo ========================================
echo Все сервисы запускаются!
echo ========================================
echo.
echo Backend API:  http://localhost:8000
echo API Docs:     http://localhost:8000/docs
echo Frontend:     http://localhost:5173
echo.
echo Тестовые пользователи:
echo   Гость:  login=guest, password=guest
echo   Эксперт: login=expert, password=expert
echo.
echo Окна Backend и Frontend открыты отдельно.
echo Закройте их для остановки серверов.
echo.
echo Нажмите любую клавишу для выхода...
pause >nul

