# 🚀 Visual Studio Code Setup Guide for DocuFlow

## Complete Step-by-Step Instructions

### Prerequisites

1. **Node.js 20+** - [Download here](https://nodejs.org/)
2. **PostgreSQL 15+** - [Download here](https://www.postgresql.org/download/)
3. **Visual Studio Code** - [Download here](https://code.visualstudio.com/)
4. **Git** (optional) - [Download here](https://git-scm.com/)

---

## Step 1: Install PostgreSQL

### Windows

1. Download PostgreSQL from https://www.postgresql.org/download/windows/
2. Run the installer
3. **Important**: Remember the password you set for the `postgres` user
4. Keep the default port: `5432`
5. Install Stack Builder if prompted (optional)

### macOS

```bash
# Using Homebrew
brew install postgresql@15

# Start PostgreSQL
brew services start postgresql@15
```

### Linux (Ubuntu/Debian)

```bash
sudo apt update
sudo apt install postgresql postgresql-contrib

# Start PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### Verify Installation

```bash
# Check PostgreSQL version
psql --version

# Should output something like: psql (PostgreSQL) 15.x
```

---

## Step 2: Create Database

### Option A: Using Command Line (Recommended)

**Windows** (use SQL Shell / psql from Start Menu):
```sql
-- Login (password: what you set during installation)
-- Database: postgres
-- Press Enter for defaults, then enter your password

CREATE DATABASE docuflow_db;
\l -- List databases (verify docuflow_db exists)
\q -- Quit
```

**macOS/Linux**:
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE docuflow_db;

# Verify
\l

# Exit
\q
```

### Option B: Using pgAdmin (GUI)

1. Open **pgAdmin 4** (installed with PostgreSQL)
2. Connect to your PostgreSQL server (enter password)
3. Right-click **Databases** → **Create** → **Database**
4. Name: `docuflow_db`
5. Owner: `postgres`
6. Click **Save**

---

## Step 3: Open Project in VS Code

### If you have the project folder:

1. Open VS Code
2. **File** → **Open Folder**
3. Navigate to the `docuflow` folder
4. Click **Select Folder**

### If cloning from Git:

1. Open VS Code
2. Press `Ctrl+Shift+P` (Windows/Linux) or `Cmd+Shift+P` (Mac)
3. Type: `Git: Clone`
4. Paste repository URL
5. Choose destination folder

---

## Step 4: Install VS Code Extensions

Press `Ctrl+Shift+X` (Windows/Linux) or `Cmd+Shift+X` (Mac) to open Extensions panel.

**Install these extensions:**

1. **ESLint** (by Microsoft)
   - Identifier: `dbaeumer.vscode-eslint`

2. **Prettier - Code formatter** (by Prettier)
   - Identifier: `esbenp.prettier-vscode`

3. **PostgreSQL** (by Chris Kolkman)
   - Identifier: `ckolkman.vscode-postgres`

4. **Error Lens** (by Alexander)
   - Identifier: `usernamehw.errorlens` (optional but helpful)

---

## Step 5: Install Project Dependencies

### Open VS Code Terminal

Press `` Ctrl+` `` (backtick) or **Terminal** → **New Terminal**

### Install packages:

```bash
npm install
```

This will take 1-2 minutes. You'll see a progress bar.

---

## Step 6: Configure Environment Variables

### 1. Create `.env` file

In VS Code:
1. Click **New File** button (or `Ctrl+N`)
2. Copy and paste this content:

```env
# Database Configuration
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD_HERE@127.0.0.1:5432/docuflow_db

# JWT Secrets (change in production!)
JWT_ACCESS_SECRET=docuflow-access-secret-key-change-this-in-production-min-32-chars
JWT_REFRESH_SECRET=docuflow-refresh-secret-key-change-this-in-production-min-32-chars

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

3. **Replace `YOUR_PASSWORD_HERE`** with your PostgreSQL password
4. Save as `.env` in the root folder (**File** → **Save As** → name it `.env`)

### 2. Verify .env is in root directory

Your folder structure should look like:
```
docuflow/
├── .env          ← Your environment file (should be HERE)
├── src/
├── package.json
├── README.md
└── ...
```

---

## Step 7: Push Database Schema (Create Tables)

In the VS Code terminal, run:

```bash
npx drizzle-kit push
```

**Expected output:**
```
✓ Pulling schema from database...
✓ Changes applied
```

### Verify Tables Were Created

```bash
# Windows (in SQL Shell)
psql -U postgres -d docuflow_db -c "\dt"

# macOS/Linux
psql -U postgres -d docuflow_db -c "\dt"
```

**You should see 6 tables:**
- users
- documents
- auth_assets
- audit_logs
- document_copies
- notifications

---

## Step 8: Start Development Server

In the VS Code terminal:

```bash
npm run dev
```

**Expected output:**
```
▲ Next.js 16.2.5
- Local:        http://localhost:3000
- Environments: .env

✓ Ready in 2.3s
```

---

## Step 9: Open Application in Browser

1. Open your web browser
2. Go to: **http://localhost:3000**
3. You should see the DocuFlow login/register page

---

## Step 10: Create Your First Account

1. Click the **Register** tab
2. Fill in:
   - **First Name**: Test
   - **Last Name**: User
   - **Email**: test@example.com
   - **Password**: testpassword123
3. Click **Create Account**
4. You'll be redirected to the dashboard

---

## 🎉 Success! Your Application is Running

You should now see:
- Dashboard with 0 documents
- "Create Document" button
- Your name in the header

---

## Common Issues & Solutions

### ❌ "DATABASE_URL is required" error

**Fix:** Make sure `.env` file exists in the root folder and DATABASE_URL is set correctly.

```bash
# Check if .env exists
ls -la .env

# Check content
cat .env
```

### ❌ "Connection refused" or "ECONNREFUSED"

**Fix:** PostgreSQL is not running.

**Windows:**
```bash
# Open Services (Win+R, type services.msc)
# Find "postgresql-x64-15" service
# Right-click → Start
```

**macOS:**
```bash
brew services start postgresql@15
```

**Linux:**
```bash
sudo systemctl start postgresql
```

### ❌ "password authentication failed"

**Fix:** Wrong password in DATABASE_URL.

1. Open `.env`
2. Update the password in DATABASE_URL
3. Restart the dev server (`Ctrl+C` then `npm run dev`)

### ❌ "database does not exist"

**Fix:** Create the database:

```bash
psql -U postgres -c "CREATE DATABASE docuflow_db;"
```

### ❌ "relation 'users' does not exist"

**Fix:** Tables not created. Run:

```bash
npx drizzle-kit push
```

### ❌ Port 3000 already in use

**Fix:** Stop other process or use different port:

```bash
# Kill existing process on port 3000 (Windows)
npx kill-port 3000

# Or use different port
PORT=3001 npm run dev
```

---

## VS Code Keyboard Shortcuts

### Essential Shortcuts:

| Action | Windows/Linux | macOS |
|--------|--------------|-------|
| Open Terminal | `` Ctrl+` `` | `` Cmd+` `` |
| Command Palette | `Ctrl+Shift+P` | `Cmd+Shift+P` |
| Quick Open File | `Ctrl+P` | `Cmd+P` |
| Save | `Ctrl+S` | `Cmd+S` |
| Format Document | `Shift+Alt+F` | `Shift+Option+F` |
| Toggle Sidebar | `Ctrl+B` | `Cmd+B` |
| Find in Files | `Ctrl+Shift+F` | `Cmd+Shift+F` |

---

## Development Workflow

### 1. Start Development

```bash
# Open VS Code
code .

# Start dev server
npm run dev
```

### 2. Make Changes

- Edit files in `src/app/` for pages
- Edit files in `src/lib/` for backend logic
- Changes auto-reload in browser

### 3. Check for Errors

- Look at Terminal for server errors
- Look at Browser Console (F12) for client errors
- Look at Problems panel in VS Code

### 4. Stop Server

Press `Ctrl+C` in the terminal

---

## Useful VS Code Commands

### View Database in VS Code

1. Install PostgreSQL extension
2. Press `Ctrl+Shift+P`
3. Type: `PostgreSQL: Add Connection`
4. Enter:
   - Host: `127.0.0.1`
   - User: `postgres`
   - Password: `your_password`
   - Port: `5432`
   - Database: `docuflow_db`

### View Database with Drizzle Studio

```bash
npx drizzle-kit studio
```

Opens visual database browser at **http://localhost:4983**

### Type Checking

```bash
npm run typecheck
```

### Build for Production

```bash
npm run build
npm run start
```

---

## Project Structure in VS Code

```
docuflow/
├── src/
│   ├── app/                    # Pages & API routes
│   │   ├── api/               # Backend API endpoints
│   │   │   ├── auth/         # Login, register, etc.
│   │   │   ├── documents/    # Document operations
│   │   │   └── ...
│   │   ├── dashboard/         # Dashboard page
│   │   ├── verify/           # QR verification page
│   │   └── page.tsx          # Home/login page
│   ├── db/
│   │   ├── schema.ts         # Database tables
│   │   └── index.ts          # DB connection
│   └── lib/
│       ├── services/         # Business logic
│       ├── auth.ts          # JWT utilities
│       └── utils.ts         # Helper functions
├── .env                      # Your environment variables
├── package.json              # Dependencies
└── README.md                 # Documentation
```

---

## Next Steps

### Test the Application

1. **Create a document**
   - Click "Create Document"
   - Enter title and content
   - Click "Create Draft"

2. **Submit document**
   - Click "Submit" button on the document
   - Document status changes to "PENDING REVIEW"

3. **Create authenticator user** (for testing workflow)
   - Register another account: auth@test.com
   - Connect to database and run:
     ```sql
     UPDATE users 
     SET role = 'AUTHENTICATOR', role_level = 2 
     WHERE email = 'auth@test.com';
     ```
   - Login as auth@test.com to see document in queue

### Customize the Application

- Change colors in `src/app/globals.css`
- Modify branding in `src/app/page.tsx`
- Add features in `src/app/api/` and `src/lib/services/`

---

## Getting Help

### Resources

- **Full Documentation**: See `README.md`
- **Setup Guide**: See `SETUP_GUIDE.md`
- **Architecture**: See `ODASystem_MAP.md`

### Debug Mode

1. Set breakpoints in VS Code (click left of line numbers)
2. Press `F5` to start debugging
3. Choose "Node.js" when prompted

---

## Tips for VS Code

1. **Auto-save**: File → Auto Save (enable it)
2. **Minimap**: View → Show Minimap (helpful for navigation)
3. **Integrated Git**: Source Control panel (`Ctrl+Shift+G`)
4. **Multi-cursor**: `Alt+Click` to add cursors
5. **Rename symbol**: `F2` on a variable/function name

---

**🎯 You're all set! Happy coding!**

For questions or issues, check the troubleshooting sections in `README.md` and `SETUP_GUIDE.md`.
