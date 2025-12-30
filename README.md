# Claim Organizer - Excel Data Manager

A modern web application built with the T3 stack (Next.js, tRPC, Prisma, TypeScript) for managing and organizing Excel data with custom groups and API integrations.

## Features

- 📊 **Excel File Import**: Upload and parse Excel files with support for multiple sheets
- 🗂️ **Custom Groups**: Create and manage custom groups to organize your data
- 📁 **Project Management**: Organize imports into separate projects
- 🔄 **Data Editing**: Edit data at every step of the process
- 🔌 **API Integration**: Ready for external API integrations to enrich data
- 🔐 **Authentication**: Secure email/password authentication with NextAuth.js

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **API**: tRPC for type-safe APIs
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **UI**: Tailwind CSS + shadcn/ui components
- **State Management**: Zustand
- **File Processing**: SheetJS (xlsx)
- **Forms**: React Hook Form + Zod

## Prerequisites

- Docker and Docker Compose installed
- Node.js 20+ (for local development without Docker)

## Quick Start

### 1. Clone the repository

```bash
git clone <repository-url>
cd claim-organizer
```

### 2. Set up environment variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and update the following:
- `DATABASE_URL`: PostgreSQL connection string (default works with Docker)
- `NEXTAUTH_SECRET`: Generate a secret key (use `openssl rand -base64 32`)

### 3. Start with Docker

```bash
# Start all services (database + app)
npm run docker:up

# Run database migrations
npm run prisma:migrate

# (Optional) Seed the database with test data
npm run prisma:seed
```

The application will be available at `http://localhost:3000`

### 4. Access the application

- **App**: http://localhost:3000
- **Prisma Studio**: Run `npm run prisma:studio` to open the database GUI

## Development Workflow

### Docker Commands

```bash
# Start containers
npm run docker:up

# Stop containers
npm run docker:down

# View app logs
npm run docker:logs

# Restart app container
npm run docker:restart

# Reset everything (removes volumes)
npm run docker:reset
```

### Database Commands

```bash
# Run migrations
npm run prisma:migrate

# Open Prisma Studio
npm run prisma:studio

# Seed database
npm run prisma:seed
```

### Local Development (without Docker)

If you prefer to run locally without Docker:

```bash
# Install dependencies
npm install

# Set up PostgreSQL locally and update DATABASE_URL in .env

# Generate Prisma client
npx prisma generate

# Run migrations
npm run db:migrate

# Start dev server
npm run dev
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Authentication pages
│   ├── (dashboard)/       # Protected dashboard pages
│   └── api/               # API routes (tRPC, NextAuth)
├── components/
│   ├── ui/                # shadcn/ui components
│   ├── projects/          # Project-related components
│   ├── data-import/       # Excel import components
│   └── data-grouping/     # Grouping components
├── server/
│   ├── api/               # tRPC routers
│   │   └── routers/       # Individual routers
│   ├── auth.ts            # NextAuth configuration
│   └── db.ts              # Prisma client
├── lib/
│   ├── excel-parser.ts    # Excel parsing utilities
│   ├── api-client.ts      # External API integration
│   └── utils.ts           # General utilities
├── stores/                 # Zustand stores
└── types/                  # TypeScript types
```

## Database Schema

The application uses the following main models:

- **User**: Authentication and user data
- **Project**: Container for imports and groups
- **Import**: Excel file imports with metadata
- **DataRow**: Individual rows from Excel files
- **Group**: Custom groups for organizing data
- **ApiIntegration**: Configuration for external API integrations

See `prisma/schema.prisma` for the complete schema.

## API Routes (tRPC)

### Project Router
- `list`: Get all user projects
- `create`: Create a new project
- `get`: Get project by ID with relations
- `update`: Update project name
- `delete`: Delete a project

### Import Router
- `list`: List imports for a project
- `delete`: Delete an import

### Group Router
- `list`: List groups for a project
- `create`: Create a new group
- `update`: Update group (name, color, order)
- `delete`: Delete a group

### Data Router
- `list`: List data rows with pagination
- `assignToGroup`: Assign rows to a group
- `removeFromGroup`: Remove rows from group
- `update`: Update a data row

## Authentication

The application uses NextAuth.js with credentials provider:

- **Register**: `/register` - Create a new account
- **Login**: `/login` - Sign in
- **Protected Routes**: All `/projects/*` routes require authentication

Default test user (from seed):
- Email: `test@example.com`
- Password: `password123`

## Environment Variables

Required environment variables:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/excelapp?schema=public
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here
```

Optional (for API integrations):
```env
EXTERNAL_API_KEY=
EXTERNAL_API_URL=
```

## Development Guidelines

- **TypeScript**: Strict mode enabled, avoid `any` types
- **Server Actions**: Use for file uploads
- **tRPC**: All data fetching/mutations go through tRPC
- **Error Handling**: Proper error boundaries and user feedback
- **Loading States**: Show loading indicators for async operations
- **Optimistic Updates**: Use for better UX where appropriate

## Next Steps

1. **Excel Upload**: Implement file upload with drag-and-drop
2. **Data Table**: Build interactive data table with editing
3. **Group Management**: Create UI for managing groups
4. **API Integration**: Connect external APIs to enrich data
5. **Export**: Add functionality to export processed data

## Troubleshooting

### Database connection issues
- Ensure PostgreSQL container is running: `docker ps`
- Check DATABASE_URL in `.env` matches Docker setup
- Verify database is healthy: `docker-compose ps`

### Port conflicts
- If port 3000 is in use, change it in `docker-compose.yml`
- If port 5432 is in use, change PostgreSQL port mapping

### Prisma client not generated
- Run `npx prisma generate` manually
- Ensure `postinstall` script runs: `npm install`

## License

MIT

