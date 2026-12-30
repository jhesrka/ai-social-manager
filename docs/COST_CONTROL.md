# COST_CONTROL — AI Social Manager v2.0

## Separación de costos
- **Infraestructura inicial ($0 Free Tier)**:
  - Vercel Hobby (Next.js)
  - Render Web Service Free (NestJS)
  - Neon Free Tier (PostgreSQL)
  - Cloudflare R2 Free Tier (10 GB almacenamiento, $0 egress)
  - Upstash QStash Free Tier (cola/scheduler)
  - GitHub Free
- **APIs de redes sociales**:
  - Meta Graph API y TikTok Content Posting API no cobran tarifa por publicación en su documentación pública, pero requieren aprobación/auditoría y cuentas de desarrollador.
- **OpenAI API (Pago por uso)**:
  - ChatGPT Plus/Go/Pro **no** incluye consumo de API.
  - Se registrará cada operación en `ai_usage_records` (proveedor, modelo, negocio, usuario, tokens entrada/salida, duración de voz, imágenes, costo estimado, moneda, fecha).
  - Las tarifas serán configurables en BD, nunca constantes fijas en código.
  - Se habilitarán alertas y límites preventivos por período y por negocio.
