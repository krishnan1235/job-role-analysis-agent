from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import Optional
import os
from dotenv import load_dotenv
from datetime import timedelta
from contextlib import asynccontextmanager

# Import our modules
from backend.ai_service import AIService
from backend.database import get_db, create_tables
from backend.models import Base
from backend.user_service import UserService
from backend.auth import verify_token, create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES

load_dotenv()

# Initialize services
ai_service = AIService()

# Create database tables on startup using lifespan
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    create_tables()
    print("Database tables created successfully")
    yield
    # Shutdown
    print("Application shutting down")

app = FastAPI(title="Job Description Analyzer API", version="1.0.0", lifespan=lifespan)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:3001",  # Added for React dev server on port 3001
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
security = HTTPBearer()

# Pydantic models for requests
class UserRegister(BaseModel):
    name: str
    email: str
    password: str
    profile_picture: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class AnalysisRequest(BaseModel):
    job_description: str

class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    profile_picture: Optional[str] = None

# Dependency to get current user
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db = Depends(get_db)):
    token = credentials.credentials
    user_id = verify_token(token)
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user_service = UserService(db)
    user = user_service.get_user_by_id(user_id)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user

# Health check endpoint
@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "message": "Job Analyzer API is running"}

# Authentication endpoints
@app.post("/api/auth/register")
async def register(user_data: UserRegister, db = Depends(get_db)):
    user_service = UserService(db)
    user, error = user_service.create_user(
        name=user_data.name,
        email=user_data.email,
        password=user_data.password,
        profile_picture=user_data.profile_picture
    )
    
    if error:
        raise HTTPException(status_code=400, detail=error)
    
    # Create JWT access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.id}, expires_delta=access_token_expires
    )
    
    return {
        "message": "User registered successfully",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "profile_picture": user.profile_picture,
            "join_date": user.join_date.isoformat()
        },
        "access_token": access_token,
        "token_type": "bearer"
    }

@app.post("/api/auth/login")
async def login(user_data: UserLogin, db = Depends(get_db)):
    user_service = UserService(db)
    user, error = user_service.authenticate_user(
        email=user_data.email,
        password=user_data.password
    )
    
    if error:
        raise HTTPException(status_code=401, detail=error)
    
    # Create JWT access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.id}, expires_delta=access_token_expires
    )
    
    return {
        "message": "Login successful",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "profile_picture": user.profile_picture,
            "join_date": user.join_date.isoformat()
        },
        "access_token": access_token,
        "token_type": "bearer"
    }

@app.get("/api/auth/me")
async def get_current_user_info(current_user = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "profile_picture": current_user.profile_picture,
        "join_date": current_user.join_date.isoformat()
    }

@app.put("/api/auth/profile")
async def update_profile(
    profile_data: UserProfileUpdate, 
    current_user = Depends(get_current_user),
    db = Depends(get_db)
):
    user_service = UserService(db)
    user, error = user_service.update_user_profile(
        user_id=current_user.id,
        name=profile_data.name,
        email=profile_data.email,
        profile_picture=profile_data.profile_picture
    )
    
    if error:
        raise HTTPException(status_code=400, detail=error)
    
    return {
        "message": "Profile updated successfully",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "profile_picture": user.profile_picture,
            "join_date": user.join_date.isoformat()
        }
    }

# Analysis endpoints
@app.post("/api/analyze")
async def analyze_job(
    request: AnalysisRequest, 
    current_user = Depends(get_current_user),
    db = Depends(get_db)
):
    try:
        print(f"Analyzing job description for user: {current_user.name}")
        
        # Use centralized AI service for complete analysis
        analysis_result = await ai_service.analyze_job_complete(request.job_description)
        print("Complete job analysis finished")
        
        # Save to database
        try:
            user_service = UserService(db)
            print(f"Attempting to save analysis to database for user: {current_user.id}")
            print(f"Analysis result structure: {type(analysis_result)}")
            print(f"Skills count: {len(analysis_result['skills'])}")
            print(f"Resources count: {len(analysis_result['learning_resources'])}")
            print(f"Questions count: {len(analysis_result['interview_questions'])}")
            
            saved_analysis = user_service.create_analysis(
                user_id=current_user.id,
                job_description=request.job_description,
                analysis_result=analysis_result
            )
            
            print(f"SUCCESS: Analysis saved to database with ID: {saved_analysis.id}")
            
        except Exception as db_error:
            print(f"ERROR: Failed to save analysis to database: {db_error}")
            print(f"Database error type: {type(db_error)}")
            # Continue execution - don't fail the API call if DB save fails
        
        return analysis_result
        
    except Exception as e:
        print(f"Error during analysis: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# User data endpoints
@app.get("/api/user/analyses")
async def get_user_analyses(
    current_user = Depends(get_current_user),
    db = Depends(get_db)
):
    user_service = UserService(db)
    analyses = user_service.get_user_analyses(current_user.id)
    
    return {
        "analyses": [
            {
                "id": analysis.id,
                "job_description": analysis.job_description,
                "summary": analysis.summary,
                "skills": analysis.skills,
                "learning_resources": analysis.learning_resources,
                "interview_questions": analysis.interview_questions,
                "created_at": analysis.created_at.isoformat()
            }
            for analysis in analyses
        ]
    }

@app.delete("/api/user/analyses/{analysis_id}")
async def delete_analysis(
    analysis_id: str,
    current_user = Depends(get_current_user),
    db = Depends(get_db)
):
    user_service = UserService(db)
    success, error = user_service.delete_analysis(analysis_id, current_user.id)
    
    if not success:
        raise HTTPException(status_code=404, detail=error)
    
    return {"message": "Analysis deleted successfully"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000) 