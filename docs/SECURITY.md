# SECURITY — AI Social Manager v2.0

- Contraseñas con hash robusto (`bcrypt` o `argon2`) y sesiones seguras (`HttpOnly`, `Secure`, `SameSite`).
- Autorización en backend por usuario, negocio (`business_id`), rol y recurso en **cada** endpoint.
- Tokens de Meta y TikTok cifrados en reposo (`AES-256-GCM`) en tabla separada `social_tokens`.
- Variables sensibles únicamente en servidor (Render/Vercel env vars), nunca en frontend ni en Git.
- Verificación obligatoria de firma de **Upstash QStash** en el endpoint de ejecución de tareas programadas.
- Validación de tipo MIME, tamaño y extensión al subir logos, imágenes y videos propios a **Cloudflare R2**.
- Rate limiting, protección XSS/inyección (Prisma parametrizado), auditoría de cambios y backups en Neon.
