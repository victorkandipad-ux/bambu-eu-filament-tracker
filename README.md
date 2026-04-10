# Bambu Filament Stock Tracker

A web application to track Bambu Lab filament stock availability and receive email notifications when your preferred filaments become available.

## Features

- User registration and login with JWT authentication
- Browse current stock from all Bambu Lab filament types
- Add your preferred filaments to a watchlist
- Receive email notifications when filaments become available
- Configure notification threshold (notify when X or more filaments available)
- Hourly automatic stock checks

## Prerequisites

- Node.js 18+
- MySQL 8+

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy the example environment file:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` with your configuration:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=bambu_tracker

# JWT
JWT_SECRET=your_random_secret_key_here
JWT_EXPIRES_IN=7d

# Email SMTP (Gmail example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Frontend URL
FRONTEND_URL=http://localhost:5173
PORT=3001
```

### 3. Create MySQL Database

```sql
CREATE DATABASE bambu_tracker;
```

The application will automatically create the required tables on first run.

### 4. Start the Application

Development mode (runs both backend and frontend):

```bash
npm run dev
```

Or run separately:

```bash
# Backend
npm run dev:backend

# Frontend
npm run dev:frontend
```

### 5. Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login and get JWT |
| GET | /api/preferences | Get user preferences |
| POST | /api/preferences | Add preference |
| DELETE | /api/preferences/:id | Delete preference |
| GET | /api/stock | Get all available stock |
| GET | /api/stock/matching | Check preference availability |
| GET | /api/automation | Get notification settings |
| PUT | /api/automation | Update notification settings |

## Project Structure

```
Bambu automation/
├── backend/
│   ├── src/
│   │   ├── config/          # Database, JWT, Email config
│   │   ├── models/          # Database models
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Auth middleware
│   │   ├── services/        # Stock, Email, Scheduler
│   │   └── app.js           # Entry point
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── services/        # API client
│   │   └── main.jsx
│   └── index.html
├── scripts/
│   ├── getBambuColors.js    # Stock fetching script
│   ├── checkSpoolAvailability.js
│   ├── filamentUrls.json    # Filament URLs
│   └── preferences.json     # Default preferences
└── package.json
```

## How It Works

1. **Stock Fetching**: Uses the existing `getBambuColors.js` script to scrape Bambu Lab store pages
2. **Caching**: Stock data is cached for 30 minutes to reduce load on Bambu's servers
3. **Scheduler**: Runs every hour to check stock and send notifications
4. **Email**: Uses Nodemailer with SMTP to send notification emails

## Gmail SMTP Setup

For Gmail, you need to use an App Password:

1. Enable 2-Factor Authentication on your Google Account
2. Go to Google Account Settings > Security > App Passwords
3. Generate a new app password for "Mail"
4. Use your Gmail address as SMTP_USER and the app password as SMTP_PASS