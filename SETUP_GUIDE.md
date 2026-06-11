# DocuFlow Local Setup Guide

## 🚀 Quick Start

### 1. Database Setup

**Option A: Using PostgreSQL Command Line**
```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE docuflow_db;

# Exit
\q
```

**Option B: Using pgAdmin**
1. Open pgAdmin
2. Right-click "Databases" → Create → Database
3. Name: `docuflow_db`
4. Click Save

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

Edit `.env` file and update the DATABASE_URL with your PostgreSQL credentials:

```env
# If using default postgres user
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@127.0.0.1:5432/docuflow_db

# If you created a custom user
DATABASE_URL=postgresql://docuflow_user:YOUR_PASSWORD@127.0.0.1:5432/docuflow_db
```

### 4. Push Database Schema

This command creates all tables in your database:

```bash
npx drizzle-kit push
```

You should see output like:
```
✓ Pulling schema from database...
✓ Generating migrations...
✓ Pushing to database...
✅ Done!
```

### 5. Start Development Server

```bash
npm run dev
```

The application will be available at: **http://localhost:3000**

## 📋 Verification Steps

### Check Database Connection

1. Open your PostgreSQL client (pgAdmin or psql)
2. Connect to `docuflow_db`
3. You should see these tables:
   - users
   - documents
   - auth_assets
   - audit_logs
   - document_copies
   - notifications

### Test the Application

1. Open http://localhost:3000 in your browser
2. Click "Register" tab
3. Create a test account:
   - First Name: Test
   - Last Name: User
   - Email: test@example.com
   - Password: testpassword123
4. You should be redirected to the dashboard

## 🔧 Troubleshooting

### Issue: "Connection refused" or "ECONNREFUSED"

**Solution:**
- Make sure PostgreSQL is running
- Check if port 5432 is correct
- Verify your password in DATABASE_URL

**Windows:**
```bash
# Check if PostgreSQL is running
sc query postgresql-x64-15
```

**Mac:**
```bash
# Check if PostgreSQL is running
brew services list
```

**Linux:**
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql
```

### Issue: "database does not exist"

**Solution:**
```bash
# Create the database manually
psql -U postgres -c "CREATE DATABASE docuflow_db;"
```

### Issue: "relation does not exist"

**Solution:**
- Run `npx drizzle-kit push` to create tables
- Make sure you're connected to the correct database

### Issue: "password authentication failed"

**Solution:**
- Update your DATABASE_URL with the correct password
- Reset PostgreSQL password if needed

### Issue: Port 3000 already in use

**Solution:**
```bash
# Use a different port
PORT=3001 npm run dev
```

## 📊 Database Management

### View Database with Drizzle Studio

```bash
npx drizzle-kit studio
```

This opens a visual database browser at http://localhost:4983

### Reset Database (⚠️ Deletes all data)

```bash
# Drop all tables
psql -U postgres -d docuflow_db -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"

# Recreate tables
npx drizzle-kit push
```

## 👥 User Roles

The system has 4 role levels:

1. **OWNER** (Level 1) - Can create and submit documents
2. **AUTHENTICATOR** (Level 2) - Can approve/reject documents
3. **HIGH_OFFICIAL** (Level 3) - Can self-authenticate
4. **ADMIN** (Level 4) - Full system access

### Create Users with Different Roles

By default, registration creates OWNER users. To create other roles:

1. Register normally to create an account
2. Connect to database and update role manually:

```sql
-- Make a user an AUTHENTICATOR
UPDATE users 
SET role = 'AUTHENTICATOR', role_level = 2, is_self_auth = false 
WHERE email = 'auth@test.com';

-- Make a user a HIGH_OFFICIAL
UPDATE users 
SET role = 'HIGH_OFFICIAL', role_level = 3, is_self_auth = true 
WHERE email = 'off@test.com';

-- Make a user an ADMIN
UPDATE users 
SET role = 'ADMIN', role_level = 4, is_self_auth = true 
WHERE email = 'admin@test.com';
```

## 🧪 Testing the Full Workflow

### 1. Create Owner Account
- Register as: owner@test.com / 12345678

### 2. Create Authenticator Account
- Register as: auth@test.com / 12345678
- Update role in database (see above)

### 3. Submit a Document (as Owner)
- Login as owner@test.com
- Click "Create Document"
- Fill in title and content
- Click "Create Draft"
- Click "Submit" button

### 4. Authenticate Document (as Authenticator)
- Login as auth@test.com
- You should see the document in your queue
- (Note: Full approve workflow requires file upload - MVP version)

## 📝 Development Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Type checking
npm run typecheck

# Push database schema changes
npx drizzle-kit push

# Open Drizzle Studio (database GUI)
npx drizzle-kit studio
```

## 🔐 Security Notes

⚠️ **Important for Production:**

1. Change JWT secrets in .env to random 64-character strings
2. Use strong database passwords
3. Never commit .env files to git
4. Enable HTTPS in production
5. Set secure cookie settings

## 📞 Support

If you encounter issues:

1. Check the troubleshooting section above
2. Verify all environment variables are set correctly
3. Ensure PostgreSQL is running and accessible
4. Check the browser console for errors
5. Check the terminal where `npm run dev` is running for server errors

## 🎯 Next Steps After Setup

1. **Explore the Dashboard** - Create and submit documents
2. **Test Notifications** - Check the notification system
3. **Verify Documents** - Test the QR verification at `/verify/[serial]`
4. **Admin Features** - Create an admin user to see system stats
5. **Customize** - Modify colors, branding, and features as needed

---

**Happy coding! 🚀**
