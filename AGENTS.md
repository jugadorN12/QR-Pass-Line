# Instrucciones obligatorias del proyecto para Agentes IA

Antes de realizar cambios de arquitectura, crear clientes nuevos o ejecutar cualquier despliegue (`firebase deploy`), **leé obligatoriamente `CLIENTES_INDEPENDIENTES.md`** en la raíz del proyecto.

## Reglas críticas
1. **Proyectos Firebase independientes por cliente:** Cada cliente nuevo se despliega en su propio proyecto Firebase usando `clientes/<cliente>.env` y el script `.\desplegar-cliente.ps1 -Cliente <cliente>`.
2. **Aislamiento de deploys:** Nunca despliegues a `qr-pass-line` (Cubano) ni a otros clientes cuando un cambio es para un cliente específico, salvo confirmación explícita del usuario. Nunca ejecutes `firebase deploy` sin especificar `--project <id>` o usar `.\desplegar-cliente.ps1`.
3. **Seguridad:** Nunca subas ni muestres archivos `clientes/*.env`, `*service-account*.json`, contraseñas ni exportaciones de Authentication.
4. **Índices antes que código:** Si una consulta nueva requiere índice compuesto en `firestore.indexes.json`, desplegá los índices primero (`-IncluirFirestore`) antes de publicar el frontend.
5. **Permiso explícito:** Siempre compilá (`npm run build --prefix web`) y pedí confirmación explícita antes de desplegar a producción, borrar archivos/datos o modificar reglas de Firestore.
