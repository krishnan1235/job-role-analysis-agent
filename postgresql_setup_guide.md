# PostgreSQL Setup & Data Storage Guide

## Option 1: Cloud PostgreSQL (Recommended - No Installation)

### Step 1: Choose Cloud Provider

**Neon (Recommended - Free)**
1. Go to [neon.tech](https://neon.tech)
2. Sign up with GitHub/Google
3. Create new project: `job-analysis-agent`
4. Copy connection string from dashboard

**Supabase (Alternative - Free)**
1. Go to [supabase.com](https://supabase.com)
2. Create account and new project
3. Go to Settings → Database
4. Copy PostgreSQL connection string

### Step 2: Update Environment
Create `.env` file in your project root:
```env
# Google API Configuration
GOOGLE_API_KEY=your_google_api_key_here

# PostgreSQL Cloud Database
DATABASE_URL=postgresql://[user]:[password]@[host]:[port]/[database]

# Authentication
SECRET_KEY=your-super-secret-key-change-this-in-production
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### Step 3: Install PostgreSQL Driver
```bash
pip install psycopg2-binary
```

### Step 4: Set Up Database
```bash
python setup_cloud_db.py
```

---

## Option 2: Local PostgreSQL Installation

### Step 1: Install PostgreSQL

**Windows:**
1. Download from [postgresql.org](https://www.postgresql.org/download/windows/)
2. Run installer
3. Set password for `postgres` user
4. Keep default port (5432)

**macOS:**
```bash
# Using Homebrew
brew install postgresql
brew services start postgresql

# Or download from postgresql.org
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### Step 2: Create Database
```bash
# Connect to PostgreSQL
sudo -u postgres psql

# Create database and user
CREATE DATABASE job_analyzer;
CREATE USER jobuser WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE job_analyzer TO jobuser;
\q
```

### Step 3: Update Environment
```env
DATABASE_URL=postgresql://jobuser:your_password@localhost:5432/job_analyzer
```

---

## Step 5: Database Schema Setup

### Automatic Setup (Recommended)
```bash
python setup_database.py
```

This creates:
- `users` table (user accounts)
- `analyses` table (job analysis data)
- `user_sessions` table (authentication)

### Manual Setup (If needed)
```sql
-- Connect to your database
psql -h [host] -U [user] -d [database]

-- Create tables
CREATE TABLE users (
    id VARCHAR PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    profile_picture TEXT,
    join_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active INTEGER DEFAULT 1
);

CREATE TABLE analyses (
    id VARCHAR PRIMARY KEY,
    user_id VARCHAR REFERENCES users(id),
    job_description TEXT NOT NULL,
    summary TEXT,
    skills JSONB,
    learning_resources JSONB,
    interview_questions JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_sessions (
    id VARCHAR PRIMARY KEY,
    user_id VARCHAR REFERENCES users(id),
    session_token VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    is_active INTEGER DEFAULT 1
);
```

---

## Step 6: Test Your Setup

### Test Connection
```bash
python -c "
from backend.database import get_db
db = next(get_db())
print('✅ PostgreSQL connected successfully!')
"
```

### Test Data Storage
```bash
# Run your application
python main.py

# Test API endpoints
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"test123"}'
```

---

## Step 7: Data Storage Examples

### Your Data Structure
Your app stores these types of data:

**User Data:**
```json
{
  "id": "uuid-string",
  "name": "John Doe",
  "email": "john@example.com",
  "join_date": "2024-01-15T10:30:00Z"
}
```

**Job Analysis Data:**
```json
{
  "id": "uuid-string",
  "user_id": "user-uuid",
  "job_description": "Senior Python Developer...",
  "summary": "This role requires...",
  "skills": [
    {"skill": "Python", "importance": "high", "experience": "3+ years"},
    {"skill": "React", "importance": "medium", "experience": "1+ years"}
  ],
  "learning_resources": [
    {"title": "Python Course", "url": "https://...", "type": "course"}
  ],
  "interview_questions": [
    {"question": "Explain Python decorators", "category": "technical"}
  ]
}
```

### Query Examples

**Find analyses by skill:**
```sql
SELECT * FROM analyses 
WHERE skills @> '[{"skill": "Python"}]';
```

**Get user's recent analyses:**
```sql
SELECT * FROM analyses 
WHERE user_id = 'user-uuid' 
ORDER BY created_at DESC 
LIMIT 10;
```

**Search job descriptions:**
```sql
SELECT * FROM analyses 
WHERE job_description ILIKE '%python%';
```

---

## Step 8: Monitoring & Management

### View Your Data
**Using psql:**
```bash
psql -h [host] -U [user] -d [database]

# List tables
\dt

# View data
SELECT * FROM users LIMIT 5;
SELECT * FROM analyses LIMIT 5;
```

**Using GUI Tools:**
- **pgAdmin** (free, official)
- **DBeaver** (free, cross-platform)
- **TablePlus** (paid, beautiful UI)

### Backup Your Data
```bash
# Create backup
pg_dump -h [host] -U [user] -d [database] > backup.sql

# Restore backup
psql -h [host] -U [user] -d [database] < backup.sql
```

---

## Troubleshooting

### Common Issues

**Connection Refused:**
- Check if PostgreSQL is running
- Verify host/port in DATABASE_URL
- Check firewall settings

**Authentication Failed:**
- Verify username/password
- Check if user has database access

**SSL Required:**
- Add `?sslmode=require` to DATABASE_URL

**JSON Column Issues:**
- Ensure using PostgreSQL (not MySQL)
- Use `JSONB` type for better performance

### Performance Tips
1. **Index JSON fields** for frequently queried data
2. **Use JSONB** instead of JSON for better performance
3. **Limit query results** with LIMIT clause
4. **Monitor slow queries** in PostgreSQL logs

---

## Next Steps

1. ✅ **Database is ready** - Your app can now store data
2. 🚀 **Run your application** - `python main.py`
3. 📊 **Monitor usage** - Check cloud dashboard
4. 🔄 **Backup regularly** - Set up automated backups
5. 📈 **Scale when needed** - Upgrade cloud plan if needed

Your job analysis data will now be stored securely in PostgreSQL with full JSON support for skills, learning resources, and interview questions! 