# Medflow - Clinic Management System

A comprehensive clinic management system with admin web dashboard and mobile app API.

## Project Structure

```
medflow/
├── apps/
│   ├── api/          # Nest.js Backend API
│   └── admin/        # Next.js Admin Web Dashboard
├── packages/
│   └── shared/       # Shared types and constants
└── package.json      # Monorepo root
```

## Tech Stack

- **Backend**: Nest.js 10, TypeScript, TypeORM, MySQL
- **Admin Frontend**: Next.js 14, React 18, Tailwind CSS, shadcn/ui
- **Database**: MySQL 8 (XAMPP)
- **Authentication**: JWT (access + refresh tokens)

## Prerequisites

- Node.js 18+ and npm
- XAMPP (MySQL running on port 3306)
- Database: `medflow` (already created)

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your XAMPP MySQL credentials
   ```

3. **Run migrations** (after backend is set up):
   ```bash
   npm run dev:api
   # Migrations will run automatically
   ```

4. **Start development servers**:
   ```bash
   npm run dev
   ```

   Or individually:
   ```bash
   npm run dev:api    # Backend on http://localhost:3001
   npm run dev:admin  # Admin on http://localhost:3000
   ```

## API Documentation

Once running, visit: http://localhost:3001/api/docs (Swagger)

## Phase 1 - Authentication

Current implementation status:
- [x] Project structure
- [ ] Database schema (users, refresh_tokens, otps)
- [ ] Auth module (register, login, JWT)
- [ ] RBAC guards
- [ ] Admin login page

## License

Proprietary
