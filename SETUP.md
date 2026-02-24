# Medflow Setup Guide

## Prerequisites

1. **Node.js 18+** installed
2. **XAMPP** with MySQL running on port 3306
3. **Database created**: `medflow` (already created in your XAMPP)

## Step 1: Environment Configuration

Copy `.env.example` to `.env` in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and configure for your XAMPP setup:

```env
# Database Configuration (XAMPP MySQL)
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
DB_DATABASE=medflow

# JWT Configuration (IMPORTANT: Change these in production!)
JWT_ACCESS_SECRET=medflow-super-secret-access-key-change-in-production
JWT_REFRESH_SECRET=medflow-super-secret-refresh-key-change-in-production
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# API Configuration
API_PORT=3001
API_URL=http://localhost:3001

# Admin Web App
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1

# App Configuration
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

## Step 2: Install Dependencies

```bash
# Install root dependencies
npm install

# Install API dependencies
cd apps/api
npm install
cd ../..
```

## Step 3: Database Setup

The application uses TypeORM with `synchronize: true` in development mode, which will automatically create the database tables when the API starts.

**Tables that will be created:**
- `users` - User accounts (clinic admins, super admins)
- `refresh_tokens` - JWT refresh tokens
- `otps` - Email verification and password reset codes

## Step 4: Create First Super Admin

After starting the API (Step 5), you need to manually create the first super admin user in the MySQL database.

Open phpMyAdmin or MySQL Workbench and run:

```sql
INSERT INTO users (email, password_hash, role, status, email_verified, created_at, updated_at)
VALUES (
  'admin@medflow.com',
  '$2b$10$YourHashedPasswordHere',
  'super_admin',
  'active',
  1,
  NOW(),
  NOW()
);
```

**To generate a password hash**, you can use this Node.js command:

```bash
node -e "const bcrypt = require('bcrypt'); bcrypt.hash('YourPassword123!', 10).then(console.log);"
```

Or use this temporary endpoint (we'll add a seed script later).

## Step 5: Start the API Server

```bash
npm run dev:api
```

The API will start on `http://localhost:3001` with:
- API endpoints: `http://localhost:3001/api/v1/...`
- Swagger docs: `http://localhost:3001/api/docs`

## Step 6: Test Authentication

### Mobile App Registration (Test)

```bash
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "clinic@example.com",
    "password": "password123",
    "clinicName": "Test Clinic",
    "phone": "+1234567890"
  }'
```

### Admin Login

```bash
curl -X POST http://localhost:3001/api/v1/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@medflow.com",
    "password": "YourPassword123!"
  }'
```

## Step 7: Start Admin Web App (Coming Next)

```bash
npm run dev:admin
```

The admin dashboard will be available at `http://localhost:3000`

## Troubleshooting

### MySQL Connection Error

If you see "ECONNREFUSED" or "Access denied":

1. Check XAMPP MySQL is running
2. Verify port 3306 is correct
3. Check username (usually `root`) and password in `.env`
4. Ensure `medflow` database exists

### Port Already in Use

If port 3001 is taken:

```bash
# Change API_PORT in .env
API_PORT=3002
```

### TypeORM Sync Issues

If tables aren't created:

1. Check database connection
2. Verify `medflow` database exists
3. Check console for errors
4. Set `logging: true` in TypeORM config to see SQL queries

## Next Steps

✅ Phase 1 - Authentication Backend (Complete)
- ✅ Database entities
- ✅ Auth module with JWT
- ✅ RBAC guards
- ✅ Admin auth endpoints

🔄 Coming Next:
- Next.js admin web app
- Admin login page
- Protected routes
- Clinic management module
