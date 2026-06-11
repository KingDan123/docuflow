# DocuFlow - Online Document Authentication System

A complete fullstack application for digital document authentication, signature management, and certified copy generation with QR code verification.

![Next.js](https://img.shields.io/badge/Next.js-16.2-black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)
![Drizzle ORM](https://img.shields.io/badge/Drizzle-0.45-green)

## ✨ Features

### Core Functionality
- 🔐 **JWT Authentication** - Secure login with access & refresh tokens
- 📄 **Document Management** - Create, edit, submit documents
- ✍️ **Digital Signatures** - Upload and manage signature/stamp assets
- 🔄 **Automated Routing** - Smart assignment based on role levels
- ✅ **Authentication Workflow** - Approve/reject with audit trail
- 🎫 **QR Verification** - Generate verified copies with QR codes
- 📊 **Admin Dashboard** - System statistics and user management
- 🔔 **Notifications** - Real-time updates for document status

### Role-Based Access Control
1. **OWNER** - Create and submit documents
2. **AUTHENTICATOR** - Review and authenticate documents
3. **HIGH_OFFICIAL** - Self-authenticate documents
4. **ADMIN** - Full system access and management

### Security Features
- Password hashing with bcrypt
- JWT-based authentication
- HttpOnly refresh token cookies
- Role-level authorization
- Complete audit logging
- Immutable audit trail

## 🛠️ Tech Stack

### Backend
- **Framework:** Next.js 16 App Router (API Routes)
- **Database:** PostgreSQL 15
- **ORM:** Drizzle ORM
- **Auth:** JWT (jose), bcryptjs
- **Validation:** Zod

### Frontend
- **Framework:** React 19
- **Styling:** Tailwind CSS 4
- **State:** React Hooks
- **Notifications:** React Hot Toast
- **PDF:** pdf-lib, react-pdf
- **QR Codes:** qrcode

### DevOps
- **Runtime:** Node.js 20+
- **Package Manager:** npm
- **Type Checking:** TypeScript
- **Linting:** ESLint

## 📦 Installation

### Prerequisites
- Node.js 20+ ([Download](https://nodejs.org/))
- PostgreSQL 15+ ([Download](https://www.postgresql.org/download/))
- Visual Studio Code (recommended)

### Quick Start

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd docuflow
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up PostgreSQL**
```sql
-- Using psql or pgAdmin
CREATE DATABASE docuflow_db;
```

4. **Configure environment**
```bash
# Copy and edit .env file
cp .env.example .env
```

Edit `.env`:
```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@127.0.0.1:5432/docuflow_db
JWT_ACCESS_SECRET=your-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret-here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

5. **Push database schema**
```bash
npx drizzle-kit push
```


6. **Start development server**
```bash
npm run dev
```

7. **Open your browser**
```
http://localhost:3000
```

## 📖 Detailed Setup Guide

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for detailed instructions including:
- Step-by-step database setup
- Troubleshooting common issues
- Creating users with different roles
- Testing the full workflow
- Development tips

## 🏗️ Project Structure

```
docuflow/
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── api/                  # API Routes
│   │   │   ├── auth/            # Authentication endpoints
│   │   │   ├── documents/       # Document CRUD
│   │   │   ├── authentication/  # Approve/reject actions
│   │   │   ├── assets/          # Signature/stamp management
│   │   │   ├── copies/          # Certified copy operations
│   │   │   ├── notifications/   # User notifications
│   │   │   └── admin/           # Admin operations
│   │   ├── dashboard/           # Dashboard page
│   │   ├── verify/              # QR verification page
│   │   └── page.tsx             # Landing/login page
│   ├── db/
│   │   ├── schema.ts            # Database schema (Drizzle)
│   │   └── index.ts             # Database connection
│   └── lib/
│       ├── services/            # Business logic layer
│       │   ├── user.service.ts
│       │   ├── document.service.ts
│       │   ├── authentication.service.ts
│       │   ├── asset.service.ts
│       │   ├── copy.service.ts
│       │   ├── notification.service.ts
│       │   ├── audit.service.ts
│       │   ├── pdf.service.ts
│       │   ├── qr.service.ts
│       │   └── admin.service.ts
│       ├── auth.ts              # JWT utilities
│       ├── middleware.ts        # Auth middleware
│       ├── validators.ts        # Zod schemas
│       ├── constants.ts         # App constants
│       └── utils.ts             # Helper functions
├── .env                         # Environment variables
├── drizzle.config.json          # Drizzle configuration
├── SETUP_GUIDE.md              # Detailed setup instructions
└── README.md                    # This file
```

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/register      - Create new account
POST   /api/auth/login         - Login
POST   /api/auth/logout        - Logout
POST   /api/auth/refresh       - Refresh access token
GET    /api/auth/me            - Get current user
```

### Documents
```
GET    /api/documents          - List user's documents
POST   /api/documents          - Create document
GET    /api/documents/:id      - Get document details
PATCH  /api/documents/:id      - Update document (draft only)
DELETE /api/documents/:id      - Delete document (draft only)
PATCH  /api/documents/:id/submit - Submit for authentication
```

### Authentication Actions
```
GET    /api/authentication/queue        - Get authenticator's queue
POST   /api/authentication/:id/approve  - Approve document
POST   /api/authentication/:id/reject   - Reject document
```

### Assets
```
GET    /api/assets             - Get user's assets
POST   /api/assets             - Upload signature/stamp
```

### Copies & Verification
```
GET    /api/copies/verify/:serial - Verify document (public)
```

### Admin
```
GET    /api/admin/users        - List all users
PATCH  /api/admin/users/:id/role - Update user role
GET    /api/admin/stats        - System statistics
```

### Notifications
```
GET    /api/notifications      - Get user notifications
```

## 🗄️ Database Schema

### Tables
- **users** - User accounts with roles
- **documents** - Document records with status tracking
- **auth_assets** - Signature and stamp images
- **audit_logs** - Immutable action history
- **document_copies** - Certified copies with serial numbers
- **notifications** - User notifications

### Key Relationships
- Users own many documents
- Users authenticate many documents
- Documents have many audit logs
- Documents have many certified copies
- Users have many assets

## 🔐 User Roles & Permissions

| Role | Level | Capabilities |
|------|-------|-------------|
| OWNER | 1 | Create, edit, submit documents |
| AUTHENTICATOR | 2 | Approve/reject assigned documents |
| HIGH_OFFICIAL | 3 | Self-authenticate own documents |
| ADMIN | 4 | Full system access, user management |

## 🧪 Testing the System

### 1. Create Test Users

**Owner:**
```
Email: owner@test.com
Password: password123
Role: OWNER (default)
```

**Authenticator:**
```sql
-- After registering as auth@test.com, update in database:
UPDATE users 
SET role = 'AUTHENTICATOR', role_level = 2 
WHERE email = 'auth@test.com';
```

### 2. Test Workflow

1. Login as owner@test.com
2. Create a new document
3. Submit the document
4. Login as auth@test.com
5. See document in queue
6. Approve or reject

### 3. View Database

```bash
npx drizzle-kit studio
```
Opens visual database browser at http://localhost:4983

## 📊 Features by Page

### Landing Page (/)
- Login/Register forms
- JWT authentication
- Automatic redirect to dashboard

### Dashboard (/dashboard)
- Document statistics cards
- Document list with status badges
- Create new document modal
- Submit documents for review
- Role-based view filtering

### Verify Page (/verify/[serial])
- Public QR code verification
- Document authenticity check
- Display certification details
- No login required

## 🚀 Production Deployment

### Environment Variables
```env
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@host:5432/db
JWT_ACCESS_SECRET=<64-char-random-string>
JWT_REFRESH_SECRET=<64-char-random-string>
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

### Build & Start
```bash
npm run build
npm run start
```

### Database Migration
```bash
npx drizzle-kit push
```

## 🔧 Development Commands

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm run start           # Start production server

# Type Checking
npm run typecheck       # Check TypeScript types
npm run lint           # Run ESLint

# Database
npx drizzle-kit push    # Push schema to database
npx drizzle-kit studio  # Open database GUI
```

## 📝 Code Quality

- **TypeScript** for type safety
- **ESLint** for code quality
- **Zod** for runtime validation
- **Drizzle ORM** for type-safe database queries

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check [SETUP_GUIDE.md](./SETUP_GUIDE.md)
2. Review troubleshooting section
3. Open an issue on GitHub

## 🎯 Roadmap

### Phase 1 (MVP) ✅
- [x] User authentication
- [x] Document CRUD
- [x] Role-based access
- [x] Basic approval workflow
- [x] QR verification

### Phase 2 (Planned)
- [ ] File upload to cloud storage (S3/R2)
- [ ] Real PDF signature embedding
- [ ] Email notifications
- [ ] Advanced admin analytics
- [ ] Bulk document operations
- [ ] Document templates

### Phase 3 (Future)
- [ ] Real-time notifications (WebSocket)
- [ ] Mobile app
- [ ] API rate limiting
- [ ] Advanced audit reports
- [ ] Document expiration automation
- [ ] Multi-language support

---

**Built with ❤️ using Next.js, PostgreSQL, and Drizzle ORM**
