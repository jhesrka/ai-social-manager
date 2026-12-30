# DEPLOYMENT — AI Social Manager v2.0

## Entornos
1. **Local**: Next.js (`localhost:3000`), NestJS (`localhost:4000`), conexión a Neon branch de desarrollo o PostgreSQL local, Cloudflare R2 dev bucket.
2. **Producción (Free Tier)**:
   - **Frontend**: Vercel conectado al repositorio GitHub (`/frontend` o root según estructura).
   - **Backend**: Render Web Service Free conectado a GitHub (`/backend`).
   - **Base de datos**: Neon PostgreSQL (con migraciones `prisma migrate deploy`).
   - **Storage**: Cloudflare R2 bucket de producción con CORS restringido.
   - **Scheduler**: Upstash QStash apuntando al webhook público HTTPS de Render.

## Variables de entorno requeridas (resumen)
- Backend: `DATABASE_URL`, `JWT_SECRET`, `ENCRYPTION_KEY`, `OPENAI_API_KEY`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `QSTASH_URL`, `QSTASH_TOKEN`, `QSTASH_CURRENT_SIGNING_KEY`, `QSTASH_NEXT_SIGNING_KEY`, `META_APP_ID`, `META_APP_SECRET`, `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET`.
- Frontend: `NEXT_PUBLIC_API_URL` (cero secretos).
