# ⚡ DocuFlow - Quick Start (3 Minutes)

## Prerequisites
- ✅ Node.js 20+ installed
- ✅ PostgreSQL 15+ installed
- ✅ VS Code installed

---

## 🚀 Setup in 5 Commands

### 1. Create Database
```bash
psql -U postgres -c "CREATE DATABASE docuflow_db;"
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment
Create `.env` file in project root:
```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@127.0.0.1:5432/docuflow_db
JWT_ACCESS_SECRET=docuflow-access-secret-min-32-chars-long
JWT_REFRESH_SECRET=docuflow-refresh-secret-min-32-chars-long
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Create Tables
```bash
npx drizzle-kit push
```

### 5. Start Server
```bash
npm run dev
```

## ✅ Done!

Open **http://localhost:3000** in your browser.

---

## 🎯 First Steps

1. **Register Account**
   - Click "Register" tab
   - Email: test@example.com
   - Password: testpassword123

2. **Create Document**
   - Click "Create Document"
   - Fill title and content
   - Click "Submit"

3. **View Dashboard**
   - See your documents
   - Check status badges
   - Monitor notifications

---

## 📊 Database Tables Created

✅ users
✅ documents
✅ auth_assets
✅ audit_logs
✅ document_copies
✅ notifications

---

## 🛠️ Common Commands

```bash
# Start development
npm run dev

# Stop server
Ctrl+C

# Check types
npm run typecheck

# Build production
npm run build

# View database
npx drizzle-kit studio

# Reset database
psql -U postgres -d docuflow_db -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
npx drizzle-kit push
```

---

## ⚠️ Troubleshooting

### Can't connect to database?
```bash
# Check PostgreSQL is running
# Windows: services.msc → find postgresql
# Mac: brew services list
# Linux: sudo systemctl status postgresql
```

### Port 3000 in use?
```bash
npx kill-port 3000
# Or use: PORT=3001 npm run dev
```

### Tables not created?
```bash
npx drizzle-kit push --force
```

---

## 📖 Full Documentation

- **Complete Guide**: `VSCODE_SETUP.md`
- **Detailed Docs**: `README.md`
- **Setup Help**: `SETUP_GUIDE.md`

---

## 🎓 User Roles

Create different roles for testing:

```sql
-- Make user an AUTHENTICATOR
UPDATE users 
SET role = 'AUTHENTICATOR', role_level = 2 
WHERE email = 'auth@test.com';

-- Make user an ADMIN
UPDATE users 
SET role = 'ADMIN', role_level = 4 
WHERE email = 'admin@test.com';
```

---

## 🔥 That's It!

You're ready to use DocuFlow. Check `README.md` for features and architecture details.

**Need help?** See `VSCODE_SETUP.md` for detailed troubleshooting.
