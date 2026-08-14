# MATCH - Career Intelligence Platform

MATCH is a comprehensive job compatibility and career intelligence platform built with a modern tech stack (Django REST Framework + React). It aims to provide users with predictive job compatibility insights, ATS-inspired resume analysis, and real-time job market trends.

## Features

- **ATS Resume Analysis**: Upload your resume to receive ATS compatibility scores tailored for specific job descriptions, utilizing TF-IDF and Cosine Similarity.
- **Predictive Job Compatibility**: AI-driven predictive engine for job matching.
- **Job Market Trends**: Real-time insights and analytics powered by the JSearch API.
- **Modern Dashboard**: Responsive and dynamic React frontend (incorporating Chart.js analytics).
- **Secure Authentication**: Robust JWT-based authentication with silent token refresh mechanisms.

## Project Structure

This repository is set up as a monorepo containing both the frontend and backend applications:

- `match_project/`: The Django backend API providing core services, authentication (JWT), trends data, ATS parsing logic, and prediction models.
- `match-frontend/`: The React-based frontend application offering a modern, sleek user interface for the dashboard and features.

## Tech Stack

### Backend
- Django
- Django REST Framework (DRF)
- JWT Authentication
- Supported specific apps/modules: `core`, `accounts`, `trends`, `predictor`, `ats`

### Frontend
- React
- React Router
- Chart.js (for analytics and dashboards)

## Getting Started

### Prerequisites
- Python 3.x
- Node.js & npm (or yarn)

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd match_project
   ```
2. Activate your virtual environment and install dependencies (e.g., from `requirements.txt`).
3. Set up the necessary environment variables in `.env` (Database configurations, JWT secret keys, API keys for JSearch, etc.).
4. Run migrations:
   ```bash
   python manage.py migrate
   ```
5. Start the backend development server:
   ```bash
   python manage.py runserver
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd match-frontend
   ```
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm start
   ```

## License
MIT License
