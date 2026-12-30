# DATABASE_SCHEMA — AI Social Manager v2.0

Motor: **PostgreSQL (Neon)** | ORM: **Prisma**

## Dominios y Entidades

| Dominio | Tablas / Modelos Prisma | Notas clave |
| :--- | :--- | :--- |
| **Identidad y acceso** | `User`, `BusinessMember`, `Role`, `Session` | Roles preparados para evolución SaaS (`ADMIN`, `OWNER`, `COLLABORATOR`). |
| **Negocios** | `Business`, `BusinessSetting`, `BusinessProduct`, `BusinessService` | Todo aislado por `business_id`. Zona horaria por defecto `America/Guayaquil`. |
| **Marca y conocimiento** | `BrandIdentity`, `BrandAsset`, `BrandReference`, `BrandGuideline`, `BrandPreference`, `PreferenceHistory`, `KnowledgeItem` | Logos originales separados de referencias. Preferencias con estado: `TEMPORARY`, `PROPOSED`, `CONFIRMED`, `REJECTED`. |
| **Conversación IA** | `AiConversation`, `AiMessage`, `AiMemory`, `AiInstruction`, `AiToolExecution` | Auditoría completa de cada herramienta invocada por la IA. |
| **Contenido** | `Publication`, `PublicationMedia`, `PublicationVersion`, `PublicationPlatform`, `ContentLibrary` | Estados: `DRAFT`, `PENDING_APPROVAL`, `APPROVED`, `SCHEDULED`, `PROCESSING`, `PUBLISHED`, `PARTIALLY_PUBLISHED`, `ERROR`, `CANCELLED`. |
| **Redes sociales** | `SocialAccount`, `SocialToken`, `SocialPermission`, `SocialPublication` | `SocialToken` separado con cifrado en reposo (AES-256-GCM). |
| **Campañas y tareas** | `ContentCampaign`, `AutomationRule`, `ScheduledTask`, `TaskAttempt` | Clave única de `idempotency_key` por destino y publicación. |
| **Consumo y auditoría** | `AiUsageRecord`, `AuditLog`, `Notification`, `ErrorLog` | Tarifas de IA configurables en BD; nunca codificadas como constantes fijas. |

## Convenciones
- IDs: `UUID` (`@default(uuid())`).
- Timestamps: `createdAt`, `updatedAt` en **UTC**.
- Borrado lógico (`deletedAt`) en negocios, publicaciones y activos relevantes.
- Índices compuestos iniciando con `businessId` en todas las tablas multiempresa.
