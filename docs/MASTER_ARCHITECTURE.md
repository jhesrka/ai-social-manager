# MASTER_ARCHITECTURE — AI Social Manager v2.0

## Diagrama de Componentes

```mermaid
flowchart LR
    U["Usuario (Web / Voz)"] --> FE["Frontend: Next.js + Tailwind (Vercel)"]
    FE -->|REST / HTTPS| BE["Backend API: NestJS (Render)"]
    FE -->|WebRTC + token efímero| OAI_RT["OpenAI Realtime API"]
    BE --> DB["PostgreSQL (Neon) + Prisma"]
    BE --> R2["Cloudflare R2 (S3 compatible)"]
    BE --> Q["Upstash QStash (Cola / Scheduler)"]
    BE --> OAI["OpenAI API (Texto / Imágenes)"]
    Q -->|HTTP callback con firma e idempotencia| BE
    BE --> META["Meta Graph API (FB / IG)"]
    BE --> TT["TikTok Content Posting API"]
```

## Estrategia de Aislamiento Multiempresa
1. **Nivel de datos**: Toda tabla de dominio de negocio incluye `business_id` con clave foránea e índice.
2. **Nivel de API**: Middleware/Guard en NestJS verifica en cada request que el usuario autenticado tenga acceso al `business_id` solicitado (no se confía en el selector visual).
3. **Nivel de IA**: El contexto recuperado (productos, marca, preferencias, referencias, historial) se filtra estrictamente por `business_id`.
4. **Nivel de redes sociales**: Cada conexión social, token y destino pertenece a un único `business_id`. Los tokens se cifran en reposo y nunca se devuelven al frontend.

## Separación de Responsabilidades
- **Vercel (Next.js)**: Solo interfaz de usuario, navegación, vistas previas y llamadas autenticadas al backend.
- **Render (NestJS)**: Toda la lógica de negocio, autenticación, acceso a Neon/Prisma, subida/firma de URLs en Cloudflare R2, llamadas a OpenAI, composición de logos, recepción de callbacks de Upstash QStash y publicación en Meta/TikTok.
- **Upstash QStash**: Ejecución diferida y confiable de tareas programadas aunque el usuario cierre la aplicación, con reintentos limitados y verificación de firma.

## Consideraciones de Free Tier
- **Render Web Service Free**: Puede entrar en reposo por inactividad (*cold start* de ~30–50 s en la primera petición). Los callbacks de Upstash QStash soportan timeouts y reintentos para tolerar este arranque.
- **Neon PostgreSQL**: Almacena fechas siempre en **UTC**; conversión a `America/Guayaquil` en la capa de presentación y programación.
