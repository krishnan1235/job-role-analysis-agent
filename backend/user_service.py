from sqlalchemy.orm import Session
from backend.models import User, Analysis, UserSession
from backend.auth import get_password_hash, verify_password, create_access_token
from datetime import datetime, timedelta
import uuid

class UserService:
    def __init__(self, db: Session):
        self.db = db

    def create_user(self, name: str, email: str, password: str, profile_picture: str = None):
        # Check if user already exists
        existing_user = self.db.query(User).filter(User.email == email).first()
        if existing_user:
            return None, "User with this email already exists"
        
        # Create new user
        hashed_password = get_password_hash(password)
        user = User(
            name=name,
            email=email,
            password_hash=hashed_password,
            profile_picture=profile_picture
        )
        
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        
        return user, None

    def authenticate_user(self, email: str, password: str):
        user = self.db.query(User).filter(User.email == email).first()
        if not user:
            return None, "Invalid email or password"
        
        if not verify_password(password, user.password_hash):
            return None, "Invalid email or password"
        
        return user, None

    def create_session(self, user_id: str):
        # Create session token
        session_token = str(uuid.uuid4())
        expires_at = datetime.utcnow() + timedelta(days=7)
        
        session = UserSession(
            user_id=user_id,
            session_token=session_token,
            expires_at=expires_at
        )
        
        self.db.add(session)
        self.db.commit()
        
        return session_token

    def get_user_by_session(self, session_token: str):
        session = self.db.query(UserSession).filter(
            UserSession.session_token == session_token,
            UserSession.is_active == 1,
            UserSession.expires_at > datetime.utcnow()
        ).first()
        
        if not session:
            return None
        
        return self.db.query(User).filter(User.id == session.user_id).first()

    def get_user_by_id(self, user_id: str):
        return self.db.query(User).filter(User.id == user_id).first()

    def update_user_profile(self, user_id: str, name: str = None, email: str = None, profile_picture: str = None):
        user = self.get_user_by_id(user_id)
        if not user:
            return None, "User not found"
        
        if name:
            user.name = name
        if email:
            user.email = email
        if profile_picture:
            user.profile_picture = profile_picture
        
        self.db.commit()
        self.db.refresh(user)
        
        return user, None

    def get_user_analyses(self, user_id: str, limit: int = 10):
        return self.db.query(Analysis).filter(
            Analysis.user_id == user_id
        ).order_by(Analysis.created_at.desc()).limit(limit).all()

    def create_analysis(self, user_id: str, job_description: str, analysis_result: dict):
        analysis = Analysis(
            user_id=user_id,
            job_description=job_description,
            summary=analysis_result.get('summary'),
            skills=analysis_result.get('skills'),
            learning_resources=analysis_result.get('learning_resources'),
            interview_questions=analysis_result.get('interview_questions')
        )
        
        self.db.add(analysis)
        self.db.commit()
        self.db.refresh(analysis)
        
        return analysis

    def delete_analysis(self, analysis_id: str, user_id: str):
        analysis = self.db.query(Analysis).filter(
            Analysis.id == analysis_id,
            Analysis.user_id == user_id
        ).first()
        
        if not analysis:
            return False, "Analysis not found"
        
        self.db.delete(analysis)
        self.db.commit()
        
        return True, None 