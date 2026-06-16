# Healthcare Risk Prediction

A machine learning-powered healthcare analytics platform that predicts cardiovascular disease and diabetes risk using patient health indicators.

## Features

- Cardiovascular risk prediction
- Diabetes risk prediction
- Combined health risk scoring
- Interactive dashboard
- Analytics reporting
- FastAPI REST API
- React frontend

## Architecture

Frontend (React + Vite)
        |
        v
Backend (FastAPI)
        |
        v
ML Models (XGBoost / Scikit-Learn)

## Installation

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

| Method | Endpoint |
|----------|----------|
| GET | /health |
| POST | /predict/cardiovascular |
| POST | /predict/diabetes |
| POST | /predict/combined |
| GET | /analytics |
| GET | /model-info |

## License

MIT
