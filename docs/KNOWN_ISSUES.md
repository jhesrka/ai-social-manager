# KNOWN_ISSUES — AI Social Manager v2.0

| ID | Área | Riesgo / Limitación conocida | Mitigación prevista |
| :--- | :--- | :--- | :--- |
| KI-001 | Infraestructura | **Cold start en Render Free**: el backend se duerme tras inactividad. | Configurar timeouts y reintentos en Upstash QStash; mostrar estado de carga amigable en frontend. |
| KI-002 | IA / Costos | **OpenAI API** requiere saldo y no tiene tier gratuito ilimitado. | Límites de presupuesto configurables, registro de consumo y recuperación contextual mínima. |
| KI-003 | Redes | **Auditoría de Meta y TikTok**: la publicación directa requiere aprobación externa. | Diseñar flujo de borrador / exportación manual mientras se completa la revisión. |
| KI-004 | Video | **Políticas de TikTok**: prohíben marcas de agua automáticas. | No aplicar logo automáticamente sobre videos ni en variantes incompatibles. |
