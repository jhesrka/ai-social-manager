# PROJECT_OVERVIEW — AI Social Manager v2.0

## Objetivo
Construir **AI Social Manager**, una aplicación interna multiempresa (con arquitectura preparada para futura evolución SaaS) que funciona como asistente de marketing por voz y texto, conoce de forma independiente cada negocio, genera contenido gráfico respetando la identidad visual original, administra videos propios y programa publicaciones en **Facebook, Instagram y TikTok** mediante integraciones oficiales.

## Alcance inicial
- Múltiples negocios independientes bajo un único administrador principal (por ejemplo: JHESRKA DEVELOPER, La Hueca Parrillera, club deportivo).
- Aislamiento real por `business_id` en backend y base de datos.
- Asistente IA por texto y voz (OpenAI API + OpenAI Realtime API vía WebRTC).
- Generación de imágenes con OpenAI Images API y composición posterior de logos originales.
- Carga, validación y programación de **videos propios** grabados por el propietario.
- Calendario, campañas, cola de programación y publicación oficial en Facebook, Instagram y TikTok.
- Memoria controlada mediante instrucciones, preferencias propuestas/confirmadas y referencias visuales.
- Control de consumo y costos estimados de OpenAI API.

## Fuera de alcance inicial (v1)
- Generación de videos con IA.
- Edición avanzada de video o creación automática de clips.
- Marketplace, planes comerciales, facturación o registro público SaaS.
- Entrenamiento de un modelo fundacional propio.

## Stack Tecnológico Decidido
- **Frontend**: Next.js + React + TypeScript + Tailwind CSS → **Vercel** ($0 Hobby).
- **Backend**: NestJS + TypeScript → **Render** ($0 Web Service Free).
- **Base de datos**: **PostgreSQL** → **Neon** ($0 Free Tier).
- **ORM**: **Prisma**.
- **Almacenamiento**: **Cloudflare R2** (compatible con S3, $0 hasta 10 GB, sin egress).
- **Cola y scheduler**: **Upstash QStash** ($0 Free Tier con reintentos HTTP).
- **IA / Voz**: **OpenAI API** (pago por uso, con límites configurables).
- **Redes sociales**: Meta Graph API (FB/IG) y TikTok Content Posting API.
- **Control de versiones**: Git / GitHub.
