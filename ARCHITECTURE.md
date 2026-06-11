# 🏗️ DocuFlow Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT BROWSER                           │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐                │
│  │   Login    │  │ Dashboard  │  │   Verify   │                │
│  │  /page.tsx │  │ /dashboard │  │ /verify/[] │                │
│  └────────────┘  └────────────┘  └────────────┘                │
│         │                │                │                      │
│         └────────────────┴────────────────┘                      │
│                         │                                        │
│                    HTTP/HTTPS                                    │
│                         │                                        │
└─────────────────────────┼────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                     NEXT.JS SERVER                               │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    API ROUTES                             │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │  │
│  │  │   Auth   │ │ Document │ │ AuthN    │ │  Admin   │   │  │
│  │  │  /auth/* │ │  /docs/* │ │ /auth/*  │ │ /admin/* │   │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │  │
│  └────────┬─────────────┬─────────────┬─────────────┬──────┘  │
│           │             │             │             │          │
│  ┌────────▼─────────────▼─────────────▼─────────────▼──────┐  │
│  │                   MIDDLEWARE                             │  │
│  │  • JWT Verification  • Role Checking  • Validation      │  │
│  └────────┬─────────────┬─────────────┬─────────────┬──────┘  │
│           │             │             │             │          │
│  ┌────────▼─────────────▼─────────────▼─────────────▼──────┐  │
│  │                   SERVICES LAYER                         │  │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐       │  │
│  │  │  User   │ │Document │ │  Auth   │ │  Admin  │       │  │
│  │  │ Service │ │ Service │ │ Service │ │ Service │       │  │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘       │  │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐       │  │
│  │  │  Copy   │ │  Asset  │ │  Notif  │ │  Audit  │       │  │
│  │  │ Service │ │ Service │ │ Service │ │ Service │       │  │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘       │  │
│  └────────┬─────────────┬─────────────┬─────────────┬──────┘  │
│           │             │             │             │          │
│  ┌────────▼─────────────▼─────────────▼─────────────▼──────┐  │
│  │                   DRIZZLE ORM                            │  │
│  │     Type-safe database queries and schema management    │  │
│  └────────┬─────────────┬─────────────┬─────────────┬──────┘  │
└───────────┼─────────────┼─────────────┼─────────────┼──────────┘
            │             │             │             │
            └─────────────┴─────────────┴─────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                    POSTGRESQL DATABASE                           │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐          │
│  │  users   │ │documents │ │  assets  │ │  copies  │          │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘          │
│  ┌──────────┐ ┌──────────┐                                     │
│  │  audit   │ │  notify  │                                     │
│  └──────────┘ └──────────┘                                     │
└─────────────────────────────────────────────────────────────────┘
```

---

## Request Flow

### 1. Authentication Flow

```
User → Login Form → POST /api/auth/login
                          │
                          ▼
                    Validate Credentials
                          │
                          ▼
                    Hash + Compare Password
                          │
                          ▼
                    Generate JWT Tokens
                          │
                          ├─→ Access Token (15min) → LocalStorage
                          └─→ Refresh Token (7d) → HttpOnly Cookie
                          │
                          ▼
                    Return User Data
                          │
                          ▼
                    Redirect to Dashboard
```

### 2. Document Creation Flow

```
User → Create Form → POST /api/documents
                          │
                          ▼
                    Verify JWT Token
                          │
                          ▼
                    Validate Input (Zod)
                          │
                          ▼
                    document.service.createDocument()
                          │
                          ▼
                    Insert to DB (Drizzle)
                          │
                          ▼
                    audit.service.createAuditLog()
                          │
                          ▼
                    Return Document
```

### 3. Document Submission Flow

```
Owner → Submit Button → PATCH /api/documents/:id/submit
                             │
                             ▼
                        Verify Ownership
                             │
                             ▼
                        Check User Role Level
                             │
                ┌────────────┴────────────┐
                ▼                         ▼
        roleLevel >= required      roleLevel < required
                │                         │
                ▼                         ▼
        Self-Authenticate          Find Authenticator
                │                         │
                ▼                         ▼
        Status = AUTHENTICATED     Assign to Authenticator
                │                         │
                ▼                         ▼
        Create Audit Log           Status = PENDING_REVIEW
                │                         │
                ▼                         ▼
        Generate QR Code           Create Audit Log
                │                         │
                ▼                         ▼
        Create Copy                Send Notification
```

### 4. Authentication Action Flow

```
Authenticator → Approve → POST /api/authentication/:id/approve
                              │
                              ▼
                         Verify Assignment
                              │
                              ▼
                         Get Asset URLs
                              │
                              ▼
                         Generate Serial Number
                              │
                              ▼
                         qr.service.generateQR()
                              │
                              ▼
                         pdf.service.embedAssets() [MVP: simulated]
                              │
                              ▼
                         Create DocumentCopy
                              │
                              ▼
                         Update Status = AUTHENTICATED
                              │
                              ▼
                         Create Audit Logs
                              │
                              ▼
                         Notify Owner
```

---

## Data Flow

### User Registration

```
Browser
   │
   │ POST {firstName, lastName, email, password}
   ▼
API Route: /api/auth/register
   │
   │ Validate with Zod
   ▼
user.service.createUser()
   │
   │ Hash password (bcrypt)
   ▼
Database: INSERT INTO users
   │
   │ Return user (without password)
   ▼
Generate JWT Tokens
   │
   ├─→ Access Token
   └─→ Refresh Token (set cookie)
   │
   ▼
Response: {user, accessToken}
```

### Document List

```
Browser
   │
   │ GET with Authorization: Bearer {token}
   ▼
API Route: /api/documents
   │
   │ Verify JWT
   ▼
middleware.requireAuth()
   │
   │ Extract user from token
   ▼
document.service.getUserDocuments(userId, role, roleLevel)
   │
   │ Build query based on role:
   │ • OWNER: only their docs
   │ • AUTHENTICATOR: assigned docs
   │ • ADMIN: all docs
   ▼
Database: SELECT with filters
   │
   │ Join with owner/authenticator
   ▼
Response: {documents: [...]}
```

---

## Database Relationships

```
users (1) ──────────────< documents (many) [as owner]
  │                           │
  │                           ├──< audit_logs
  │                           ├──< document_copies
  │                           └──< notifications
  │
  ├──────────────< documents (many) [as authenticator]
  ├──────────────< auth_assets (many)
  ├──────────────< notifications (many)
  └──────────────< audit_logs (many) [as actor]
```

---

## Security Layers

```
Request
   │
   ▼
[Layer 1: HTTPS/TLS]
   │
   ▼
[Layer 2: JWT Verification]
   │ • Verify signature
   │ • Check expiration
   │ • Extract user info
   ▼
[Layer 3: Role Authorization]
   │ • Check roleLevel
   │ • Verify permissions
   │ • Resource ownership
   ▼
[Layer 4: Input Validation]
   │ • Zod schema validation
   │ • Type checking
   │ • Sanitization
   ▼
[Layer 5: Business Logic]
   │ • Service layer checks
   │ • State validation
   │ • Cross-checks
   ▼
[Layer 6: Database]
   │ • Parameterized queries (Drizzle)
   │ • SQL injection prevention
   │ • Transaction integrity
   ▼
Response
```

---

## Component Hierarchy (Frontend)

```
App
│
├── / (Landing Page)
│   ├── Login Form
│   └── Register Form
│
├── /dashboard (Protected)
│   ├── Header
│   │   ├── User Info
│   │   └── Logout Button
│   ├── Stats Cards
│   │   ├── Total Documents
│   │   ├── Pending Review
│   │   └── Authenticated
│   ├── Document List
│   │   └── Document Card (×N)
│   │       ├── Title
│   │       ├── Status Badge
│   │       └── Submit Button (if DRAFT)
│   └── Create Modal
│       ├── Title Input
│       ├── Content Textarea
│       └── Submit Button
│
└── /verify/:serial (Public)
    ├── Verification Status
    │   ├── Valid Icon / Invalid Icon
    │   └── Status Message
    └── Document Details
        ├── Document Title
        ├── Authenticator Info
        ├── Authentication Date
        └── Issued To Info
```

---

## State Management

### Client State

```
localStorage
├── accessToken (JWT, 15min)
└── user (JSON object)

cookies (HttpOnly)
└── refreshToken (JWT, 7d)

React State (per component)
├── formData
├── loading
├── errors
└── modalOpen
```

### Server State

```
PostgreSQL Database
├── users table
├── documents table
├── auth_assets table
├── audit_logs table
├── document_copies table
└── notifications table
```

---

## File Structure Mapping

```
src/
├── app/                    # Routes & Pages
│   ├── api/               # Backend API
│   │   └── [endpoint]/    # Each API endpoint
│   │       └── route.ts   # HTTP handlers
│   ├── [page]/            # Frontend pages
│   │   └── page.tsx       # Page component
│   └── layout.tsx         # Root layout
│
├── lib/                   # Shared utilities
│   ├── services/         # Business logic
│   │   └── *.service.ts  # Service files
│   ├── auth.ts           # Auth utilities
│   ├── middleware.ts     # Auth middleware
│   ├── validators.ts     # Zod schemas
│   ├── constants.ts      # App constants
│   └── utils.ts          # Helper functions
│
└── db/                    # Database
    ├── schema.ts         # Tables & relations
    └── index.ts          # DB connection
```

---

## API Endpoint Categories

```
/api/
├── auth/                  # Authentication
│   ├── register          # POST - Create account
│   ├── login            # POST - Sign in
│   ├── logout           # POST - Sign out
│   ├── refresh          # POST - Refresh token
│   └── me               # GET - Current user
│
├── documents/            # Document CRUD
│   ├── /                # GET - List, POST - Create
│   ├── [id]/            # GET - Read, PATCH - Update, DELETE - Delete
│   └── [id]/submit      # PATCH - Submit for auth
│
├── authentication/       # Auth actions
│   ├── queue            # GET - Authenticator queue
│   ├── [id]/approve     # POST - Approve document
│   └── [id]/reject      # POST - Reject document
│
├── assets/              # Signature/Stamp
│   └── /                # GET - List, POST - Upload
│
├── copies/              # Certified copies
│   └── verify/[serial]  # GET - Verify (public)
│
├── notifications/       # User notifications
│   └── /                # GET - List notifications
│
└── admin/               # Admin operations
    ├── users            # GET - List users
    ├── users/[id]/role  # PATCH - Update role
    └── stats            # GET - System statistics
```

---

## Technology Stack Layers

```
┌─────────────────────────────────────────┐
│         PRESENTATION LAYER               │
│  • React 19                              │
│  • Tailwind CSS 4                        │
│  • React Hot Toast                       │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         APPLICATION LAYER                │
│  • Next.js 16 App Router                │
│  • TypeScript 5.9                        │
│  • Zod Validation                        │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         BUSINESS LOGIC LAYER             │
│  • Services (user, document, etc.)      │
│  • JWT Auth (Jose)                       │
│  • PDF & QR Services                     │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         DATA ACCESS LAYER                │
│  • Drizzle ORM                           │
│  • Type-safe queries                     │
│  • Schema management                     │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         DATABASE LAYER                   │
│  • PostgreSQL 15                         │
│  • ACID transactions                     │
│  • Relational integrity                  │
└─────────────────────────────────────────┘
```

---

## Deployment Architecture (Future)

```
┌─────────────────────────────────────────┐
│         CDN / Load Balancer              │
│         (Cloudflare, AWS)                │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│      Application Servers (Auto-scale)   │
│      • Next.js Server                    │
│      • PM2 Process Manager               │
└──────────────┬──────────────────────────┘
               │
      ┌────────┴────────┐
      │                 │
┌─────▼─────┐    ┌─────▼─────┐
│ PostgreSQL │    │  Redis    │
│  Database  │    │  (Cache)  │
└───────────┘    └───────────┘
      │
┌─────▼─────┐
│    S3     │
│  Storage  │
└───────────┘
```

---

## Key Design Patterns

### 1. Service Layer Pattern
```
Controller → Service → Database
  • Thin controllers
  • Fat services
  • Single responsibility
```

### 2. Repository Pattern (via Drizzle)
```
Service → Drizzle Query → PostgreSQL
  • Abstracted database access
  • Type safety
  • Query builder
```

### 3. Middleware Chain
```
Request → Auth → Role Check → Validation → Controller
  • Separation of concerns
  • Reusable guards
  • Clean error handling
```

### 4. Factory Pattern (Middleware)
```javascript
authorize(level) => (req, res, next) => {...}
  • Configurable middleware
  • Type-safe parameters
```

---

This architecture provides a solid foundation for a production-ready document authentication system with clear separation of concerns, type safety, and scalability.
