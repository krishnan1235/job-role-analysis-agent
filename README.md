# Job Description Analyzer Agent 🔍

## 🎯 Core Purpose
An AI-powered web application that analyzes job descriptions to extract skills, generate learning resources, create interview questions, and provide career preparation insights with user authentication and data persistence.

## 🏗️ Architecture Overview

### Backend (Python/FastAPI)
- **`main.py`**: FastAPI server with JWT authentication, CORS, and API endpoints
- **`agent/analyzer.py`**: Google Gemini AI integration for skills extraction, interview questions, and job summaries
- **`agent/rag_system.py`**: RAG (Retrieval-Augmented Generation) system for learning resource recommendations
- **`agent/mcp_resource_fetcher.py`**: Multi-source resource fetcher (GitHub, YouTube, curated content)
- **`backend/ai_service.py`**: Centralized AI orchestration with parallel processing
- **`backend/database.py`**: SQLAlchemy database management with PostgreSQL/SQLite fallback
- **`backend/models.py`**: Database models (Users, Analyses, Sessions)
- **`backend/user_service.py`**: User management, authentication, and data operations

### Frontend (React)
- **`App.js`**: Main application with routing, authentication state, and global analysis state
- **`LoginPage.jsx`**: User authentication with registration, login, and demo mode
- **`HomePage.jsx`**: Job analysis interface with real-time processing and results display
- **Additional components**: Navigation, History, Analytics, Settings pages

## 🔧 Key Features

### 1. AI-Powered Job Analysis
- **Skills Extraction**: Categorizes skills by type (technical/soft/framework) and importance
- **Interview Questions**: Generates 25-30 questions with difficulty levels, follow-ups, and study tips
- **Job Summary**: Creates concise analysis with growth potential and red flags
- **Learning Resources**: Dynamic resource discovery via RAG system

### 2. User Management
- **JWT Authentication**: Secure login/registration with token-based sessions
- **Profile Management**: User profiles with picture upload
- **Demo Mode**: Offline functionality for testing
- **Data Persistence**: PostgreSQL production database with SQLite fallback

### 3. Resource Discovery (RAG System)
- **Multi-Source Fetching**: GitHub repositories, YouTube videos, curated content
- **AI Enhancement**: Relevance scoring, learning paths, time estimates
- **Dynamic Matching**: Skills-based resource recommendations

### 4. Data Management
- **Analysis History**: Save, view, export, and share job analyses
- **Analytics Dashboard**: Career milestones, skill tracking, progress metrics
- **Local Storage**: Persistent state management for offline functionality

## 🛠️ Technology Stack

### Backend Technologies
- **FastAPI**: Modern Python web framework
- **Google Gemini AI**: LLM for analysis and content generation
- **SQLAlchemy**: Database ORM with PostgreSQL/SQLite support
- **JWT + bcrypt**: Secure authentication and password hashing
- **asyncio**: Asynchronous processing for performance

### Frontend Technologies
- **React 18**: Modern JavaScript framework with hooks
- **React Router**: Client-side routing
- **Tailwind CSS**: Utility-first styling
- **Lucide React**: Icon library
- **Axios**: HTTP client for API communication

### External Integrations
- **Google Gemini API**: AI analysis engine
- **GitHub API**: Repository discovery (optional token)
- **YouTube API**: Educational video discovery (optional key)

## 📊 Data Flow

1. **User Input**: Job description pasted in frontend
2. **AI Processing**: Parallel execution of skills extraction, summary generation, questions, and resources
3. **Resource Enhancement**: RAG system fetches and AI-ranks learning materials
4. **Results Display**: Comprehensive analysis with interactive UI
5. **Data Persistence**: Save to database and local storage

## 🔒 Security & Reliability

- **Authentication**: JWT tokens with expiration
- **Database Fallback**: PostgreSQL → SQLite automatic fallback
- **Error Handling**: Graceful degradation and user feedback
- **Windows Compatibility**: Removed Unicode characters for Windows console support
- **Rate Limiting**: Handles API rate limits gracefully

## 🚀 Deployment Ready

- **Environment Configuration**: `.env` file with API keys and database URLs
- **Database Setup**: Automated table creation and migration support
- **Production Build**: React build process with proxy configuration
- **Health Checks**: API health endpoint for monitoring

## 💡 Key Innovations

1. **RAG Integration**: Dynamic learning resource discovery instead of static data
2. **Parallel Processing**: Concurrent AI operations for faster analysis
3. **Multi-Modal Resources**: GitHub repos, YouTube videos, and curated content
4. **Comprehensive Interview Prep**: Questions with follow-ups, tips, and study topics
5. **Career Milestone System**: Gamified progress tracking

## Features

- **🔍 Job Analysis**: Extract key skills from job descriptions with AI-powered analysis
- **📚 Learning Resources**: AI-powered resource recommendations using RAG system
- **❓ Interview Questions**: Generate relevant interview questions based on job requirements
- **👤 User Authentication**: Secure user registration and login with JWT tokens
- **💾 Database Storage**: Persistent data storage with SQLAlchemy (SQLite/PostgreSQL)
- **📊 Analytics Dashboard**: Track analysis insights, career milestones, and progress
- **📱 Modern UI**: React frontend with Tailwind CSS and responsive design
- **💾 History Management**: Save, view, export, and share analysis results
- **🎯 Career Milestones**: Achievement system to track your job search progress

## Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **SQLAlchemy** - Database ORM
- **SQLite/PostgreSQL** - Database (SQLite for dev, PostgreSQL for production)
- **Google Gemini AI** - AI model for analysis
- **JWT Authentication** - Secure user sessions
- **bcrypt** - Password hashing

### Frontend
- **React** - Modern JavaScript framework
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icons
- **Axios** - HTTP client

## Database Schema

### Users Table
```sql
- id (UUID, Primary Key)
- name (String)
- email (String, Unique)
- password_hash (String)
- profile_picture (Text)
- join_date (DateTime)
- is_active (Integer)
```

### Analyses Table
```sql
- id (UUID, Primary Key)
- user_id (UUID, Foreign Key)
- job_description (Text)
- summary (Text)
- skills (JSON)
- learning_resources (JSON)
- interview_questions (JSON)
- created_at (DateTime)
- updated_at (DateTime)
```

### User Sessions Table
```sql
- id (UUID, Primary Key)
- user_id (UUID, Foreign Key)
- session_token (String, Unique)
- created_at (DateTime)
- expires_at (DateTime)
- is_active (Integer)
```

## Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd job-analysis-agent
```

### 2. Set up environment variables
Create a `.env` file in the root directory:
```env
# Google API Configuration
GOOGLE_API_KEY=your_google_api_key_here

# Database Configuration
DATABASE_URL=sqlite:///./job_analyzer.db
# For PostgreSQL: DATABASE_URL=postgresql://username:password@localhost/job_analyzer

# Authentication
SECRET_KEY=your-super-secret-key-change-this-in-production
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### 3. Install Python dependencies
```bash
pip install -r requirements.txt
```

### 4. Set up the database
```bash
python setup_database.py
```

### 5. Install frontend dependencies
```bash
cd frontend
npm install
```

## Running the Application

### Backend (FastAPI)
```bash
python main.py
```
The API will be available at `http://localhost:8000`

### Frontend (React)
```bash
cd frontend
npm start
```
The frontend will be available at `http://localhost:3000`

## API Endpoints

### Authentication

| Endpoint | Method | Description | Authentication | Request Body |
|----------|--------|-------------|----------------|--------------|
| `/api/auth/register` | POST | User registration | None | `{name, email, password, profile_picture?}` |
| `/api/auth/login` | POST | User login | None | `{email, password}` |
| `/api/auth/me` | GET | Get current user info | Required | None |
| `/api/auth/profile` | PUT | Update user profile | Required | `{name?, email?, profile_picture?}` |

### Analysis

| Endpoint | Method | Description | Authentication | Request Body |
|----------|--------|-------------|----------------|--------------|
| `/api/analyze` | POST | Analyze job description | Required | `{job_description}` |
| `/api/user/analyses` | GET | Get user's analysis history | Required | None |
| `/api/user/analyses/{id}` | DELETE | Delete specific analysis | Required | None |

### Health Check

| Endpoint | Method | Description | Authentication | Response |
|----------|--------|-------------|----------------|----------|
| `/api/health` | GET | API health check | None | `{status: "healthy"}` |

## Database Options

### Development (SQLite)
- **Pros**: No setup required, file-based
- **Cons**: Not suitable for production, limited concurrent users
- **Usage**: Default for development

### Production (PostgreSQL)
- **Pros**: Robust, scalable, ACID compliant
- **Cons**: Requires setup and maintenance
- **Setup**:
  1. Install PostgreSQL
  2. Create database: `createdb job_analyzer`
  3. Update `.env`: `DATABASE_URL=postgresql://username:password@localhost/job_analyzer`
  4. Install psycopg2: `pip install psycopg2-binary`

## User Authentication Flow

1. **Registration**: User creates account with email/password
2. **Login**: User authenticates and receives session token
3. **API Calls**: Frontend includes session token in Authorization header
4. **Session Management**: Tokens expire after 7 days
5. **Profile Management**: Users can update profile and picture

## Security Features

- **Password Hashing**: bcrypt for secure password storage
- **JWT Tokens**: Secure session management
- **Input Validation**: Pydantic models for request validation
- **CORS Protection**: Configured for React frontend
- **SQL Injection Protection**: SQLAlchemy ORM

## Development

### Database Migrations
```bash
# Create migration
alembic revision --autogenerate -m "Description"

# Apply migration
alembic upgrade head
```

### Testing
```bash
# Test API connection
python test_api.py

# Run backend tests
pytest

# Run frontend tests
cd frontend && npm test
```

## Deployment

### Backend Deployment
1. Set up PostgreSQL database
2. Configure environment variables
3. Use Gunicorn: `gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker`
4. Set up reverse proxy (Nginx)

### Frontend Deployment
1. Build production version: `npm run build`
2. Serve static files with Nginx
3. Configure API proxy

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Application Pages & Features

### 🏠 Home Page
**Main Functions:**
- **Job Description Analysis**: Paste job descriptions and get AI-powered analysis
- **Real-time Processing**: Shows loading states during analysis
- **Results Display**: View extracted skills, learning resources, interview questions, and summary
- **Save Functionality**: Manual save button to store analysis results
- **Demo Mode**: Offline users get sample analysis data

**Key Features:**
- Skills categorized by type (technical, soft, framework)
- Learning resources with relevance scores and time estimates
- Interview questions with difficulty and type classification
- Job summary with key insights

### 📊 Analytics Page
**Main Functions:**
- **Performance Metrics**: Track total analyses, skills, resources, and questions
- **Top Skills Analysis**: Visual breakdown of most frequently encountered skills
- **Skill Categories**: Distribution of technical vs soft skills
- **Analysis Averages**: Average skills, resources, and questions per job
- **Recent Activity**: Last 5 analyses with quick stats (S/R/Q format)

**Career Milestones System:**

| Milestone | Requirement | Description | Badge Color |
|-----------|-------------|-------------|-------------|
| Job Hunter | 1+ analysis | First step in career preparation | 🟢 Green |
| Career Explorer | 5+ analyses | Consistent job search activity | 🔵 Blue |
| Skill Collector | 25+ skills | Comprehensive skill awareness | 🟣 Purple |
| Learning Enthusiast | 20+ resources | Commitment to continuous learning | 🟠 Orange |
| Analysis Expert | 10+ analyses | Advanced job market understanding | 🟡 Yellow |

### 📋 History Page
**Main Functions:**
- **Analysis Archive**: View all previously analyzed job descriptions
- **Quick Stats**: See skills, resources, questions count for each analysis
- **Action Buttons**: View details, export, share, and delete analyses

**Interactive Features:**

| Feature | Function | Output Format | Availability |
|---------|----------|---------------|--------------|
| View Details | Opens detailed analysis in new window | HTML formatted sections | All analyses |
| Export PDF | Downloads complete analysis | Text file (.txt) | All analyses |
| Share Analysis | Web Share API or clipboard copy | Summary text | All analyses |
| Delete Analysis | Remove from history | Permanent deletion | All analyses |

### 👤 Profile Page (Settings)
**Main Functions:**
- **Profile Management**: Update name, email, and profile picture
- **Account Settings**: Manage personal information
- **Profile Picture**: Upload and display user avatar
- **Data Management**: Export or clear user data

**Security Features:**
- Profile updates with success feedback
- Secure data handling
- Profile picture storage and display

### 🔐 Authentication System
**Login/Registration Features:**
- **Secure Registration**: Email/password with profile picture upload
- **JWT Authentication**: Secure token-based sessions
- **Demo Mode**: Offline access with sample data
- **Session Management**: Automatic token validation and refresh
- **Profile Integration**: User data displayed across all pages

## Data Structure

### Analysis Results Format
```json
{
  "summary": "Job analysis summary text",
  "skills": [
    {
      "skill": "JavaScript",
      "category": "technical",
      "importance": "high",
      "description": "Programming language description"
    }
  ],
  "learning_resources": [
    {
      "title": "Resource Title",
      "url": "https://example.com",
      "type": "tutorial",
      "relevance_score": 9,
      "estimated_time": "2-3 weeks",
      "priority": "high",
      "skills_covered": ["javascript", "programming"]
    }
  ],
  "interview_questions": [
    {
      "question": "Interview question text",
      "type": "technical",
      "difficulty": "medium",
      "category": "programming"
    }
  ]
}
```

### Analytics Calculations

| Metric | Calculation Method | Example Value | Display Format |
|--------|-------------------|---------------|----------------|
| Total Analyses | Count of all user analyses | 15 | Number |
| Skills Analyzed | Sum of all skills across analyses | 45 | Number |
| Resources Found | Sum of all learning resources | 30 | Number |
| Questions Generated | Sum of all interview questions | 60 | Number |
| Avg Skills per Job | Skills ÷ Total Analyses | 3 | Rounded number |
| Avg Resources per Job | Resources ÷ Total Analyses | 2 | Rounded number |
| Avg Questions per Job | Questions ÷ Total Analyses | 4 | Rounded number |
| Skill Categories | Count by category type | Technical: 25, Soft: 15 | Category: Count |
| Recent Activity | Last 5 analyses with S/R/Q | 12/25: 3S 2R 4Q | Date: XS XR XQ |

## Troubleshooting

### Common Issues

**Windows Encoding Errors:**
- All Unicode emoji characters have been removed from Python files
- Backend runs successfully on Windows systems
- Text-based status indicators used instead of emojis

**Database Connection:**
- PostgreSQL with SQLite fallback implemented
- Connection pooling and pre-ping for reliability
- Automatic fallback mechanism for connectivity issues

**Authentication Issues:**
- JWT token management with proper expiration
- Session validation on app startup
- Automatic token refresh and cleanup

**Frontend Compilation:**
- All component imports use .jsx extensions
- React hot reloading verified
- Tailwind CSS properly configured
