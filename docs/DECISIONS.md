# DECISIONS — AI Social Manager v2.0

| ID | Fecha | Decisión | Justificación |
| :--- | :--- | :--- | :--- |
| D-001 | 2026-12-30 | Usar **PostgreSQL en Neon** en lugar de MySQL. | Solicitud explícita del propietario; excelente integración con Vercel y Free Tier sólido. |
| D-002 | 2026-12-30 | Usar **Prisma** como ORM. | Tipado fuerte en TypeScript, migraciones limpias y soporte nativo para PostgreSQL. |
| D-003 | 2026-12-30 | Desplegar **Next.js en Vercel** y **NestJS en Render**. | Vercel es óptimo para Next.js; Render permite correr NestJS real sin límites de funciones serverless. |
| D-004 | 2026-12-30 | Usar **Cloudflare R2** para imágenes y videos propios. | Compatible con S3, 10 GB gratis y sin cobro por transferencia de salida (egress). |
| D-005 | 2026-12-30 | Usar **Upstash QStash** como cola/scheduler. | Ejecución confiable de publicaciones programadas por HTTP con reintentos e idempotencia en Free Tier. |
| D-006 | 2026-12-30 | Sin generación de video con IA en v1. | Solo se cargan y programan videos propios grabados por el propietario. |
