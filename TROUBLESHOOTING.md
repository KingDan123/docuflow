# 🔧 DocuFlow Troubleshooting Guide

## Common Issues and Solutions

---

## Database Issues

### ❌ "database does not exist"

**Error:**
```
psql: error: connection to server at "127.0.0.1", port 5432 failed: 
FATAL: database "docuflow_db" does not exist
```

**Solution:**
```bash
# Create the database
psql -U postgres -c "CREATE DATABASE docuflow_db;"

# Verify it was created
psql -U postgres -c "\l" | grep docuflow
```

---

### ❌ "password authentication failed"

**Error:**
```
FATAL: password authentication failed for user "postgres"
```

**Solutions:**

**Option 1: Update .env with correct password**
```bash
# Edit .env file
DATABASE_URL=postgresql://postgres:CORRECT_PASSWORD@127.0.0.1:5432/docuflow_db
```

**Option 2: Reset PostgreSQL password (if forgotten)**

**Windows:**
```bash
# As admin
psql -U postgres
\password postgres
# Enter new password twice
```

**macOS/Linux:**
```bash
sudo -u postgres psql
\password postgres
# Enter new password twice
```

---

### ❌ "connection refused" / "ECONNREFUSED"

**Error:**
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Cause:** PostgreSQL is not running

**Solutions:**

**Windows:**
1. Press `Win + R`
2. Type `services.msc`
3. Find "postgresql-x64-15" (or your version)
4. Right-click → Start

**macOS:**
```bash
# Start PostgreSQL
brew services start postgresql@15

# Check status
brew services list
```

**Linux:**
```bash
# Start PostgreSQL
sudo systemctl start postgresql

# Enable on boot
sudo systemctl enable postgresql

# Check status
sudo systemctl status postgresql
```

---

### ❌ "relation 'users' does not exist"

**Error:**
```
error: relation "public.users" does not exist
```

**Cause:** Database tables not created

**Solution:**
```bash
# Push schema to database
npx drizzle-kit push

# Verify tables created
psql -U postgres -d docuflow_db -c "\dt"
```

**Expected output:**
```
 audit_logs
 auth_assets
 document_copies
 documents
 notifications
 users
```

---

## Application Issues

### ❌ Port 3000 already in use

**Error:**
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solutions:**

**Option 1: Kill process on port 3000**
```bash
# Windows
npx kill-port 3000

# macOS/Linux
lsof -ti:3000 | xargs kill -9
```

**Option 2: Use different port**
```bash
PORT=3001 npm run dev
```

---

### ❌ "DATABASE_URL is required"

**Error:**
```
Error: DATABASE_URL is required
```

**Cause:** .env file missing or not loaded

**Solution:**
```bash
# Check if .env exists
ls -la .env

# If not, create it:
cat > .env << 'EOF'
DATABASE_URL=postgresql://postgres:PASSWORD@127.0.0.1:5432/docuflow_db
JWT_ACCESS_SECRET=your-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret-here
NEXT_PUBLIC_APP_URL=http://localhost:3000
EOF

# Restart dev server
npm run dev
```

---

### ❌ 401 Unauthorized on API calls

**Error:**
```
{"success":false,"statusCode":401,"message":"Unauthorized"}
```

**Causes & Solutions:**

**1. Token expired**
```javascript
// Clear storage and login again
localStorage.clear();
// Navigate to login page
```

**2. Token not sent**
```javascript
// Check if token exists
console.log(localStorage.getItem('accessToken'));

// If missing, login again
```

**3. Invalid token format**
```javascript
// Token should be sent as:
headers: {
  'Authorization': 'Bearer YOUR_TOKEN_HERE'
}
```

---

### ❌ 403 Forbidden / Insufficient permissions

**Error:**
```
{"success":false,"statusCode":403,"message":"Insufficient permissions"}
```

**Cause:** User role level too low for action

**Solution:**
```sql
-- Check user role
SELECT email, role, role_level FROM users WHERE email = 'your@email.com';

-- Update role if needed
UPDATE users 
SET role = 'AUTHENTICATOR', role_level = 2 
WHERE email = 'your@email.com';
```

---

## Build Issues

### ❌ TypeScript errors

**Error:**
```
Type error: Property 'X' does not exist on type 'Y'
```

**Solutions:**

**1. Clear cache and rebuild**
```bash
rm -rf .next
rm -rf node_modules
npm install
npm run build
```

**2. Check TypeScript version**
```bash
npm list typescript
# Should be 5.9.3
```

**3. Run type check**
```bash
npm run typecheck
```

---

### ❌ Module not found

**Error:**
```
Module not found: Can't resolve '@/lib/utils'
```

**Solution:**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Restart dev server
npm run dev
```

---

## Login/Auth Issues

### ❌ "Invalid credentials" on correct password

**Possible causes:**

**1. Email case mismatch**
```javascript
// System stores emails lowercase
// Try: test@example.com (not Test@Example.com)
```

**2. User doesn't exist**
```sql
-- Check if user exists
SELECT * FROM users WHERE email = 'test@example.com';

-- If not, register first
```

**3. Password too short**
```
Minimum 8 characters required
```

---

### ❌ Redirect loop / infinite loading

**Cause:** Token refresh failing

**Solution:**
```javascript
// Clear all storage
localStorage.clear();
// Delete cookies (F12 → Application → Cookies → Delete all)
// Reload page
```

---

## Development Issues

### ❌ Changes not reflecting in browser

**Solutions:**

**1. Hard refresh**
```
Ctrl + Shift + R (Windows/Linux)
Cmd + Shift + R (macOS)
```

**2. Clear Next.js cache**
```bash
rm -rf .next
npm run dev
```

**3. Disable browser cache**
```
F12 → Network tab → Disable cache (checkbox)
```

---

### ❌ Hot reload not working

**Solutions:**

**1. Check file watchers (Linux)**
```bash
# Increase file watchers limit
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

**2. Restart dev server**
```bash
Ctrl + C
npm run dev
```

---

## Drizzle / ORM Issues

### ❌ "No changes detected" when schema changed

**Solution:**
```bash
# Force push schema
npx drizzle-kit push --force

# Or drop and recreate
psql -U postgres -d docuflow_db -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
npx drizzle-kit push
```

---

### ❌ "Seems like the schema generic is missing"

**Error:**
```
DrizzleTypeError<"Seems like the schema generic is missing...">
```

**Cause:** Database instance not initialized with schema

**Solution:**
Check `src/db/index.ts`:
```typescript
import * as schema from "./schema";

export const db = drizzle(pool, { schema }); // ← Must include schema
```

---

## Installation Issues

### ❌ npm install fails

**Error:**
```
npm ERR! code ERESOLVE
```

**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Delete lock file
rm package-lock.json

# Reinstall
npm install
```

---

### ❌ Sharp/native dependency issues

**Error:**
```
Error: Cannot find module 'sharp'
```

**Solution:**
```bash
# Rebuild native dependencies
npm rebuild sharp

# Or reinstall
npm uninstall sharp
npm install sharp
```

---

## Performance Issues

### ❌ Slow database queries

**Solution:**
```sql
-- Add indexes for common queries
CREATE INDEX idx_documents_owner ON documents(owner_id);
CREATE INDEX idx_documents_status ON documents(status);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
```

---

### ❌ High memory usage

**Solution:**
```bash
# Increase Node memory limit
NODE_OPTIONS="--max-old-space-size=4096" npm run dev
```

---

## Production Issues

### ❌ Build fails in production

**Check:**
```bash
# Test build locally
npm run build

# Check for errors
npm run typecheck
```

---

### ❌ Environment variables not loaded

**Solution:**
```bash
# Check .env.production exists
cat .env.production

# Or set inline
DATABASE_URL=xxx JWT_ACCESS_SECRET=xxx npm run build
```

---

## Debug Mode

### Enable verbose logging

**Add to .env:**
```env
NODE_ENV=development
DEBUG=*
```

**Check browser console:**
```
F12 → Console tab
```

**Check server logs:**
```
Terminal where npm run dev is running
```

---

## Quick Diagnostic Commands

### Check everything is working

```bash
# 1. Check Node.js
node --version  # Should be 20+

# 2. Check PostgreSQL
psql --version  # Should be 15+
psql -U postgres -c "SELECT version();"

# 3. Check database exists
psql -U postgres -c "\l" | grep docuflow_db

# 4. Check tables exist
psql -U postgres -d docuflow_db -c "\dt"

# 5. Check .env file
cat .env | grep DATABASE_URL

# 6. Test database connection
psql "$DATABASE_URL" -c "SELECT 1;"

# 7. Check dependencies installed
ls node_modules | wc -l  # Should be ~500+

# 8. Check Next.js
npx next --version
```

---

## Reset Everything (Nuclear Option)

**⚠️ WARNING: This deletes all data**

```bash
# 1. Stop all processes
pkill -f "next"

# 2. Delete database
psql -U postgres -c "DROP DATABASE IF EXISTS docuflow_db;"
psql -U postgres -c "CREATE DATABASE docuflow_db;"

# 3. Delete node_modules and cache
rm -rf node_modules package-lock.json .next

# 4. Reinstall
npm install

# 5. Push schema
npx drizzle-kit push

# 6. Start fresh
npm run dev
```

---

## Getting Help

### Steps before asking for help:

1. ✅ Check this troubleshooting guide
2. ✅ Read error message carefully
3. ✅ Check browser console (F12)
4. ✅ Check server terminal output
5. ✅ Try restarting dev server
6. ✅ Try clearing cache
7. ✅ Check .env file exists and is correct

### Information to provide:

- Operating system (Windows/Mac/Linux)
- Node.js version (`node --version`)
- PostgreSQL version (`psql --version`)
- Full error message
- Steps to reproduce
- What you've already tried

---

## Useful Commands Reference

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm run start           # Start production server
npm run typecheck       # Check TypeScript

# Database
npm run db:push         # Update database schema
npm run db:studio       # Open database GUI
npm run db:reset        # Reset database (⚠️ deletes data)

# Debugging
npx next info           # Show Next.js info
npm list                # Show installed packages
psql $DATABASE_URL -c "\dt"  # List tables

# Process management
npx kill-port 3000      # Kill process on port
lsof -ti:3000           # Find process on port (Mac/Linux)
```

---

## Prevention Tips

1. ✅ Always commit .env.example (not .env)
2. ✅ Keep PostgreSQL running
3. ✅ Use consistent Node version (nvm)
4. ✅ Regularly update dependencies
5. ✅ Test after each major change
6. ✅ Keep database backups
7. ✅ Use version control (git)

---

**Still stuck? Check the detailed guides:**
- `VSCODE_SETUP.md` - VS Code setup
- `SETUP_GUIDE.md` - Detailed setup instructions
- `README.md` - Full documentation
