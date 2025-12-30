# Setup Instructions

## Initial Setup

1. **Copy environment file**:
   ```bash
   cp .env.example .env
   ```

2. **Generate NextAuth secret**:
   ```bash
   openssl rand -base64 32
   ```
   Add this to `.env` as `NEXTAUTH_SECRET`

3. **Start Docker containers**:
   ```bash
   npm run docker:up
   ```

4. **Run database migrations**:
   ```bash
   npm run prisma:migrate
   ```

5. **Seed database (optional)**:
   ```bash
   npm run prisma:seed
   ```

6. **Access the application**:
   - App: http://localhost:3000
   - Test user: test@example.com / password123

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL container is running: `docker ps`
- Check logs: `docker-compose logs db`
- Verify DATABASE_URL in `.env` matches Docker setup

### Port Conflicts
- Change ports in `docker-compose.yml` if needed
- Update `NEXTAUTH_URL` in `.env` if port changes

### Prisma Issues
- Regenerate client: `npx prisma generate`
- Reset database: `npm run docker:reset` (WARNING: deletes all data)

## Development

The app runs in development mode with hot reload. Changes to:
- React components: Auto-reload
- Server code: May require container restart
- Prisma schema: Run migrations after changes

## Next Steps

1. Implement Excel file upload functionality
2. Build data table with editing capabilities
3. Create group management UI
4. Add API integration features
5. Implement data export

