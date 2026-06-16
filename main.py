"""
Healthcare Risk Prediction API
FastAPI backend for cardiovascular disease and diabetes prediction
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
from typing import Dict, List, Optional
import pickle
import numpy as np
from datetime import datetime
import json
import os

app = FastAPI(
    title="Healthcare Risk Prediction API",
    description="API for predicting cardiovascular disease and diabetes risk",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load models and scalers
MODEL_DIR = "models"

# Fix NumPy compatibility for pickle
import numpy as np
if not hasattr(np.random, 'MT19937'):
    np.random.MT19937 = np.random.mtrand.RandomState

try:
    with open(f"{MODEL_DIR}/cardio_model.pkl", "rb") as f:
        cardio_model = pickle.load(f)
    with open(f"{MODEL_DIR}/cardio_scaler.pkl", "rb") as f:
        cardio_scaler = pickle.load(f)
    with open(f"{MODEL_DIR}/cardio_features.pkl", "rb") as f:
        cardio_features = pickle.load(f)
    
    with open(f"{MODEL_DIR}/diabetes_model.pkl", "rb") as f:
        diabetes_model = pickle.load(f)
    with open(f"{MODEL_DIR}/diabetes_scaler.pkl", "rb") as f:
        diabetes_scaler = pickle.load(f)
    with open(f"{MODEL_DIR}/diabetes_features.pkl", "rb") as f:
        diabetes_features = pickle.load(f)
    
    with open(f"{MODEL_DIR}/model_metadata.pkl", "rb") as f:
        model_metadata = pickle.load(f)
    
    print("✓ All models loaded successfully!")
except Exception as e:
    print(f"Error loading models: {e}")
    import traceback
    traceback.print_exc()
    cardio_model = diabetes_model = None

# In-memory storage for predictions (use database in production)
predictions_db = []

# Pydantic models for request validation
class CardiovascularInput(BaseModel):
    age: int = Field(..., ge=1, le=120, description="Age in years")
    gender: int = Field(..., ge=1, le=2, description="Gender: 1=Female, 2=Male")
    height: int = Field(..., ge=120, le=220, description="Height in cm")
    weight: float = Field(..., ge=30, le=200, description="Weight in kg")
    ap_hi: int = Field(..., ge=70, le=250, description="Systolic blood pressure")
    ap_lo: int = Field(..., ge=40, le=200, description="Diastolic blood pressure")
    cholesterol: int = Field(..., ge=1, le=3, description="1=normal, 2=above normal, 3=well above normal")
    gluc: int = Field(..., ge=1, le=3, description="Glucose level: 1=normal, 2=above normal, 3=well above normal")
    smoke: int = Field(..., ge=0, le=1, description="Smoking: 0=No, 1=Yes")
    alco: int = Field(..., ge=0, le=1, description="Alcohol: 0=No, 1=Yes")
    active: int = Field(..., ge=0, le=1, description="Physical activity: 0=No, 1=Yes")
    
    @field_validator('ap_lo')
    @classmethod
    def validate_blood_pressure(cls, v, info):
        if 'ap_hi' in info.data:
            if v >= info.data['ap_hi']:
                raise ValueError('Diastolic BP must be less than Systolic BP')
        return v


class DiabetesInput(BaseModel):
    HighBP: int = Field(..., ge=0, le=1, description="High blood pressure: 0=No, 1=Yes")
    HighChol: int = Field(..., ge=0, le=1, description="High cholesterol: 0=No, 1=Yes")
    CholCheck: int = Field(..., ge=0, le=1, description="Cholesterol check in 5 years: 0=No, 1=Yes")
    BMI: float = Field(..., ge=10, le=80, description="Body Mass Index")
    Smoker: int = Field(..., ge=0, le=1, description="Smoked 100+ cigarettes: 0=No, 1=Yes")
    Stroke: int = Field(..., ge=0, le=1, description="Ever had stroke: 0=No, 1=Yes")
    HeartDiseaseorAttack: int = Field(..., ge=0, le=1, description="CHD or MI: 0=No, 1=Yes")
    PhysActivity: int = Field(..., ge=0, le=1, description="Physical activity in 30 days: 0=No, 1=Yes")
    Fruits: int = Field(..., ge=0, le=1, description="Consume fruit 1+ times per day: 0=No, 1=Yes")
    Veggies: int = Field(..., ge=0, le=1, description="Consume vegetables 1+ times per day: 0=No, 1=Yes")
    HvyAlcoholConsump: int = Field(..., ge=0, le=1, description="Heavy alcohol consumption: 0=No, 1=Yes")
    AnyHealthcare: int = Field(..., ge=0, le=1, description="Have healthcare coverage: 0=No, 1=Yes")
    NoDocbcCost: int = Field(..., ge=0, le=1, description="Couldn't see doctor due to cost: 0=No, 1=Yes")
    GenHlth: int = Field(..., ge=1, le=5, description="General health: 1=excellent to 5=poor")
    MentHlth: int = Field(..., ge=0, le=30, description="Days of poor mental health in past 30 days")
    PhysHlth: int = Field(..., ge=0, le=30, description="Days of poor physical health in past 30 days")
    DiffWalk: int = Field(..., ge=0, le=1, description="Difficulty walking: 0=No, 1=Yes")
    Sex: int = Field(..., ge=0, le=1, description="0=Female, 1=Male")
    Age: int = Field(..., ge=1, le=13, description="Age category: 1-13")
    Education: int = Field(..., ge=1, le=6, description="Education level: 1-6")
    Income: int = Field(..., ge=1, le=8, description="Income category: 1-8")

class CombinedInput(BaseModel):
    # Common fields
    age: int = Field(..., ge=1, le=120)
    gender: int = Field(..., ge=0, le=1, description="0=Female, 1=Male")
    height: int = Field(..., ge=120, le=220)
    weight: float = Field(..., ge=30, le=200)
    
    # Cardiovascular specific
    ap_hi: int = Field(..., ge=70, le=250)
    ap_lo: int = Field(..., ge=40, le=200)
    cholesterol_level: int = Field(..., ge=1, le=3)
    glucose_level: int = Field(..., ge=1, le=3)
    
    # Diabetes specific
    high_bp: int = Field(..., ge=0, le=1)
    high_chol: int = Field(..., ge=0, le=1)
    
    # Lifestyle
    smoker: int = Field(..., ge=0, le=1)
    alcohol: int = Field(..., ge=0, le=1)
    physical_activity: int = Field(..., ge=0, le=1)
    
    # Diabetes additional
    stroke_history: int = Field(0, ge=0, le=1)
    heart_disease_history: int = Field(0, ge=0, le=1)
    fruits: int = Field(1, ge=0, le=1)
    veggies: int = Field(1, ge=0, le=1)
    healthcare: int = Field(1, ge=0, le=1)
    no_doc_cost: int = Field(0, ge=0, le=1)
    general_health: int = Field(3, ge=1, le=5)
    mental_health_days: int = Field(0, ge=0, le=30)
    physical_health_days: int = Field(0, ge=0, le=30)
    difficulty_walking: int = Field(0, ge=0, le=1)
    education: int = Field(4, ge=1, le=6)
    income: int = Field(5, ge=1, le=8)

class PredictionResponse(BaseModel):
    cardiovascular_risk: float
    diabetes_risk: float
    cardiovascular_prediction: str
    diabetes_prediction: str
    combined_risk: str
    risk_level: str
    recommendations: List[str]
    timestamp: str

# Helper functions
def calculate_bmi(weight: float, height: int) -> float:
    """Calculate BMI from weight (kg) and height (cm)"""
    height_m = height / 100
    return weight / (height_m ** 2)

def calculate_age_group(age: int) -> int:
    """Calculate age group for cardiovascular model"""
    if age <= 40:
        return 0
    elif age <= 50:
        return 1
    elif age <= 60:
        return 2
    else:
        return 3

def calculate_age_category(age: int) -> int:
    """Calculate age category for diabetes model (1-13)"""
    if age < 25:
        return 1
    elif age < 30:
        return 2
    elif age < 35:
        return 3
    elif age < 40:
        return 4
    elif age < 45:
        return 5
    elif age < 50:
        return 6
    elif age < 55:
        return 7
    elif age < 60:
        return 8
    elif age < 65:
        return 9
    elif age < 70:
        return 10
    elif age < 75:
        return 11
    elif age < 80:
        return 12
    else:
        return 13

def get_risk_level(cardio_risk: float, diabetes_risk: float) -> str:
    """Determine overall risk level"""
    avg_risk = (cardio_risk + diabetes_risk) / 2
    if avg_risk < 0.3:
        return "Low"
    elif avg_risk < 0.6:
        return "Moderate"
    elif avg_risk < 0.8:
        return "High"
    else:
        return "Very High"

def generate_recommendations(cardio_risk: float, diabetes_risk: float, 
                            input_data: dict) -> List[str]:
    """Generate personalized health recommendations"""
    recommendations = []
    
    # High cardiovascular risk
    if cardio_risk > 0.6:
        if input_data.get('ap_hi', 0) > 140 or input_data.get('ap_lo', 0) > 90:
            recommendations.append("⚠️ Monitor and manage your blood pressure - consider consulting a cardiologist")
        if input_data.get('cholesterol_level', 1) > 1:
            recommendations.append("💊 Work on reducing cholesterol through diet and medication if prescribed")
    
    # High diabetes risk
    if diabetes_risk > 0.6:
        bmi = input_data.get('bmi', 0)
        if bmi > 30:
            recommendations.append("🏃 Focus on weight management - BMI is in the obese range")
        if input_data.get('high_bp', 0) == 1:
            recommendations.append("🩺 Regular blood pressure monitoring is essential")
    
    # Lifestyle recommendations
    if input_data.get('smoker', 0) == 1 or input_data.get('smoke', 0) == 1:
        recommendations.append("🚭 Strongly consider smoking cessation programs")
    
    if input_data.get('physical_activity', 0) == 0 or input_data.get('active', 0) == 0:
        recommendations.append("🏋️ Incorporate at least 150 minutes of moderate exercise weekly")
    
    if input_data.get('alcohol', 0) == 1:
        recommendations.append("🍺 Limit alcohol consumption to moderate levels")
    
    # Diet recommendations
    if input_data.get('fruits', 0) == 0 or input_data.get('veggies', 0) == 0:
        recommendations.append("🥗 Increase daily intake of fruits and vegetables")
    
    # General recommendations
    if not recommendations:
        recommendations.append("✅ Maintain your healthy lifestyle with regular check-ups")
        recommendations.append("🥗 Continue balanced diet and regular physical activity")
    
    recommendations.append("📅 Schedule regular health screenings with your healthcare provider")
    
    return recommendations

# API Endpoints
@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Healthcare Risk Prediction API",
        "version": "1.0.0",
        "endpoints": {
            "predict_cardiovascular": "/predict/cardiovascular",
            "predict_diabetes": "/predict/diabetes",
            "predict_combined": "/predict/combined",
            "get_predictions": "/predictions",
            "health": "/health"
        }
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "models_loaded": {
            "cardiovascular": cardio_model is not None,
            "diabetes": diabetes_model is not None
        },
        "timestamp": datetime.now().isoformat()
    }

@app.post("/predict/cardiovascular", response_model=Dict)
async def predict_cardiovascular(data: CardiovascularInput):
    """Predict cardiovascular disease risk"""
    if cardio_model is None:
        raise HTTPException(status_code=503, detail="Cardiovascular model not loaded")
    
    try:
        # Calculate derived features
        bmi = calculate_bmi(data.weight, data.height)
        age_group = calculate_age_group(data.age)
        pulse_pressure = data.ap_hi - data.ap_lo
        map_value = data.ap_lo + (pulse_pressure / 3)
        
        # Prepare features in correct order
        features = np.array([[
            data.age, data.gender, data.height, data.weight,
            data.ap_hi, data.ap_lo, data.cholesterol, data.gluc,
            data.smoke, data.alco, data.active,
            bmi, age_group, pulse_pressure, map_value
        ]])
        
        # Scale and predict
        features_scaled = cardio_scaler.transform(features)
        prediction = cardio_model.predict(features_scaled)[0]
        probability = cardio_model.predict_proba(features_scaled)[0][1]
        
        result = {
            "prediction": int(prediction),
            "risk_probability": float(probability),
            "risk_level": "High Risk" if prediction == 1 else "Low Risk",
            "confidence": float(max(cardio_model.predict_proba(features_scaled)[0])),
            "input_data": data.dict(),
            "derived_features": {
                "bmi": round(bmi, 2),
                "age_group": age_group,
                "pulse_pressure": pulse_pressure,
                "mean_arterial_pressure": round(map_value, 2)
            }
        }
        
        return result
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@app.post("/predict/diabetes", response_model=Dict)
async def predict_diabetes(data: DiabetesInput):
    """Predict diabetes risk"""
    if diabetes_model is None:
        raise HTTPException(status_code=503, detail="Diabetes model not loaded")
    
    try:
        # Prepare features (ensure correct order based on training)
        features_dict = data.dict()
        
        # Add interaction features if they exist in training
        if 'BMI' in features_dict and 'Age' in features_dict:
            features_dict['BMI_Age_Interaction'] = features_dict['BMI'] * features_dict['Age']
        if 'HighBP' in features_dict and 'HighChol' in features_dict:
            features_dict['BP_Chol_Risk'] = features_dict['HighBP'] * features_dict['HighChol']
        
        # Create feature array in correct order
        features = np.array([[features_dict.get(feat, 0) for feat in diabetes_features]])
        
        # Scale and predict
        features_scaled = diabetes_scaler.transform(features)
        prediction = diabetes_model.predict(features_scaled)[0]
        probability = diabetes_model.predict_proba(features_scaled)[0][1]
        
        result = {
            "prediction": int(prediction),
            "risk_probability": float(probability),
            "risk_level": "High Risk" if prediction == 1 else "Low Risk",
            "confidence": float(max(diabetes_model.predict_proba(features_scaled)[0])),
            "input_data": data.dict()
        }
        
        return result
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@app.post("/predict/combined", response_model=PredictionResponse)
async def predict_combined(data: CombinedInput):
    """Predict both cardiovascular and diabetes risk"""
    if cardio_model is None or diabetes_model is None:
        raise HTTPException(status_code=503, detail="Models not loaded")
    
    try:
        # Prepare cardiovascular features
        bmi = calculate_bmi(data.weight, data.height)
        age_group = calculate_age_group(data.age)
        pulse_pressure = data.ap_hi - data.ap_lo
        map_value = data.ap_lo + (pulse_pressure / 3)
        
        cardio_features_array = np.array([[
            data.age, data.gender + 1, data.height, data.weight,
            data.ap_hi, data.ap_lo, data.cholesterol_level, data.glucose_level,
            data.smoker, data.alcohol, data.physical_activity,
            bmi, age_group, pulse_pressure, map_value
        ]])
        
        cardio_features_scaled = cardio_scaler.transform(cardio_features_array)
        cardio_prediction = cardio_model.predict(cardio_features_scaled)[0]
        cardio_probability = cardio_model.predict_proba(cardio_features_scaled)[0][1]
        
        # Prepare diabetes features
        age_cat = calculate_age_category(data.age)
        chol_check = 1 if data.cholesterol_level > 1 else 0
        
        diabetes_features_dict = {
            'HighBP': data.high_bp,
            'HighChol': data.high_chol,
            'CholCheck': chol_check,
            'BMI': bmi,
            'Smoker': data.smoker,
            'Stroke': data.stroke_history,
            'HeartDiseaseorAttack': data.heart_disease_history,
            'PhysActivity': data.physical_activity,
            'Fruits': data.fruits,
            'Veggies': data.veggies,
            'HvyAlcoholConsump': data.alcohol,
            'AnyHealthcare': data.healthcare,
            'NoDocbcCost': data.no_doc_cost,
            'GenHlth': data.general_health,
            'MentHlth': data.mental_health_days,
            'PhysHlth': data.physical_health_days,
            'DiffWalk': data.difficulty_walking,
            'Sex': data.gender,
            'Age': age_cat,
            'Education': data.education,
            'Income': data.income
        }
        
        # Add interaction features
        diabetes_features_dict['BMI_Age_Interaction'] = bmi * age_cat
        diabetes_features_dict['BP_Chol_Risk'] = data.high_bp * data.high_chol
        
        diabetes_features_array = np.array([[diabetes_features_dict.get(feat, 0) for feat in diabetes_features]])
        diabetes_features_scaled = diabetes_scaler.transform(diabetes_features_array)
        diabetes_prediction = diabetes_model.predict(diabetes_features_scaled)[0]
        diabetes_probability = diabetes_model.predict_proba(diabetes_features_scaled)[0][1]
        
        # Determine combined risk
        if cardio_prediction == 1 and diabetes_prediction == 1:
            combined_risk = "Both cardiovascular disease and diabetes risk detected"
        elif cardio_prediction == 1:
            combined_risk = "Cardiovascular disease risk detected"
        elif diabetes_prediction == 1:
            combined_risk = "Diabetes risk detected"
        else:
            combined_risk = "Low risk for both conditions"
        
        risk_level = get_risk_level(cardio_probability, diabetes_probability)
        
        # Generate recommendations
        input_dict = data.dict()
        input_dict['bmi'] = bmi
        input_dict['smoke'] = data.smoker
        input_dict['active'] = data.physical_activity
        recommendations = generate_recommendations(
            cardio_probability, 
            diabetes_probability,
            input_dict
        )
        
        # Store prediction
        prediction_record = {
            "id": len(predictions_db) + 1,
            "timestamp": datetime.now().isoformat(),
            "cardiovascular_risk": float(cardio_probability),
            "diabetes_risk": float(diabetes_probability),
            "cardiovascular_prediction": "Positive" if cardio_prediction == 1 else "Negative",
            "diabetes_prediction": "Positive" if diabetes_prediction == 1 else "Negative",
            "combined_risk": combined_risk,
            "risk_level": risk_level,
            "input_data": data.dict()
        }
        predictions_db.append(prediction_record)
        
        response = PredictionResponse(
            cardiovascular_risk=float(cardio_probability),
            diabetes_risk=float(diabetes_probability),
            cardiovascular_prediction="Positive" if cardio_prediction == 1 else "Negative",
            diabetes_prediction="Positive" if diabetes_prediction == 1 else "Negative",
            combined_risk=combined_risk,
            risk_level=risk_level,
            recommendations=recommendations,
            timestamp=datetime.now().isoformat()
        )
        
        return response
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@app.get("/predictions")
async def get_predictions(limit: int = 10):
    """Get recent predictions"""
    return {
        "total": len(predictions_db),
        "predictions": predictions_db[-limit:]
    }

@app.get("/analytics")
async def get_analytics():
    """Get basic analytics from stored predictions"""
    if not predictions_db:
        return {"message": "No predictions available"}
    
    total = len(predictions_db)
    cardio_positive = sum(1 for p in predictions_db if p['cardiovascular_prediction'] == 'Positive')
    diabetes_positive = sum(1 for p in predictions_db if p['diabetes_prediction'] == 'Positive')
    both_positive = sum(1 for p in predictions_db 
                       if p['cardiovascular_prediction'] == 'Positive' 
                       and p['diabetes_prediction'] == 'Positive')
    
    avg_cardio_risk = sum(p['cardiovascular_risk'] for p in predictions_db) / total
    avg_diabetes_risk = sum(p['diabetes_risk'] for p in predictions_db) / total
    
    risk_levels = {}
    for p in predictions_db:
        level = p['risk_level']
        risk_levels[level] = risk_levels.get(level, 0) + 1
    
    return {
        "total_predictions": total,
        "cardiovascular_positive": cardio_positive,
        "cardiovascular_positive_rate": round(cardio_positive / total * 100, 2),
        "diabetes_positive": diabetes_positive,
        "diabetes_positive_rate": round(diabetes_positive / total * 100, 2),
        "both_positive": both_positive,
        "average_cardiovascular_risk": round(avg_cardio_risk, 4),
        "average_diabetes_risk": round(avg_diabetes_risk, 4),
        "risk_level_distribution": risk_levels
    }

@app.get("/model-info")
async def get_model_info():
    """Get model performance metrics"""
    if model_metadata:
        return model_metadata
    return {"message": "Model metadata not available"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)