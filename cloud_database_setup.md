# Cloud Database Setup Guide - Supabase

## Step 1: Create Supabase Account
1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up with GitHub, Google, or email
4. Create a new organization

## Step 2: Create New Project
1. Click "New Project"
2. Choose your organization
3. Enter project name: `job-analysis-agent`
4. Enter database password (save this!)
5. Choose region closest to you
6. Click "Create new project"

## Step 3: Get Database Connection String
1. Go to Settings → Database
2. Scroll down to "Connection string"
3. Copy the "URI" connection string
4. It looks like: `postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres`

## Step 4: Update Your Environment
Create or update your `.env` file:
```env
# Google API Configuration
GOOGLE_API_KEY=your_google_api_key_here

# Cloud Database Configuration
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres

# Authentication
SECRET_KEY=your-super-secret-key-change-this-in-production
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

## Step 5: Install PostgreSQL Driver
```bash
pip install psycopg2-binary
```

## Step 6: Set Up Database Tables
```bash
python setup_database.py
```

## Step 7: Verify Connection
```bash
python -c "from backend.database import get_db; next(get_db()); print('✅ Cloud database connected!')"
```

## Benefits of Supabase
- ✅ Free tier: 500MB database, 50MB file storage
- ✅ Automatic backups
- ✅ Real-time subscriptions
- ✅ Built-in authentication
- ✅ Dashboard for data management
- ✅ API generation

## Security Best Practices
1. Never commit your `.env` file to git
2. Use environment variables in production
3. Regularly rotate database passwords
4. Enable Row Level Security (RLS) in Supabase

## Monitoring Your Database
- Go to your Supabase dashboard
- Check "Table Editor" to view your data
- Monitor usage in "Usage" section
- Set up alerts for storage limits

## Migration from Local to Cloud
If you have existing data in SQLite:
1. Export data from SQLite
2. Import to Supabase using the dashboard
3. Or write a migration script

## Troubleshooting
- **Connection refused**: Check if your IP is allowed in Supabase settings
- **Authentication failed**: Verify password in connection string
- **SSL required**: Add `?sslmode=require` to your DATABASE_URL 