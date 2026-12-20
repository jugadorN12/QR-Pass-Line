# Guía de Clientes Independientes y Despliegue Aislado

Este proyecto funciona con un **único molde de código fuente** (`web/`) y **un proyecto Firebase 100% independiente por cada cliente** (propia base de datos Firestore, propio Authentication, propia cuota diaria gratuita de 50.000 lecturas / 20.000 escrituras y propia URL).

> **REGLA DE ORO (para humanos y agentes IA):**
> - Cada despliegue debe apuntar **exclusivamente** al cliente solicitado.
> - **Nunca** desplegar a `qr-pass-line` (Cubano) ni a ningún otro cliente cuando se pide un cambio para un cliente puntual, salvo confirmación explícita del dueño.
> - **Nunca** subir archivos `clientes/*.env`, claves de servicio (`*service-account*.json`) ni exportaciones de usuarios a GitHub (ya están bloqueados en `.gitignore`).

---

## 1. Clientes activos hoy

| Cliente | Archivo local `.env` | Proyecto Firebase | URL de producción | Notas |
|---|---|---|---|---|
| **Cubano** (principal) | *(configuración por defecto)* | `qr-pass-line` | `https://qr-pass-line.web.app` | Proyecto base histórico. No tocar sin permiso explícito. |
| **Joseo** | `clientes/joseo.env` | `joseo-qr-pass-line` | `https://joseo-qr-pass-line.web.app` | Independiente. En `qr-pass-line` tiene `redirectUrl` hacia su nueva URL. |

---

## 2. Cómo desplegar cambios a UN solo cliente

Para publicar cambios únicamente en un cliente sin afectar a los demás, usar siempre el script [desplegar-cliente.ps1](desplegar-cliente.ps1) desde PowerShell en `G:\QR Pass Line`:

### Solo la aplicación web (Hosting) — caso habitual
```powershell
.\desplegar-cliente.ps1 -Cliente joseo
```

### App web + Reglas de Firestore + Índices (primera vez o si cambiaron reglas/índices)
```powershell
.\desplegar-cliente.ps1 -Cliente joseo -IncluirFirestore
```

### Solo compilar y verificar errores (sin publicar)
```powershell
.\desplegar-cliente.ps1 -Cliente joseo -SoloCompilar
```

> **Qué hace el script automáticamente:**
> 1. Lee `clientes\<cliente>.env`.
> 2. Copia ese `.env` temporalmente a `web\.env.production.local`.
> 3. Compila `web/` con el nombre, color y claves de **ese** cliente.
> 4. Borra `web\.env.production.local` al terminar (incluso si falla) para que nunca se mezclen configuraciones entre clientes.
> 5. Ejecuta `firebase deploy --project <PROJECT_ID> --only ...` apuntando **solo** a ese proyecto.

### Para desplegar a Cubano (`qr-pass-line`, solo con permiso explícito)
```powershell
npm run build --prefix web
firebase deploy --project qr-pass-line --only hosting --non-interactive
```

---

## 3. Paso a paso para crear un cliente nuevo independiente

Ejemplo usando `<slug>` = `nuevo-boliche` y `<project-id>` = `nuevo-boliche-qr-pass-line`:

### Paso 1: Crear el proyecto en Firebase (por comando)
```powershell
firebase projects:create <project-id> --display-name "<Nombre del Local> QR Pass Line" --non-interactive
```

### Paso 2: Crear la App Web y obtener sus claves SDK (por comando)
```powershell
firebase apps:create WEB "<Nombre del Local> Web" --project <project-id> --non-interactive --json
```
Copiar el `appId` devuelto y ejecutar:
```powershell
firebase apps:sdkconfig WEB <APP_ID> --project <project-id> --non-interactive --json
```

### Paso 3: Crear el archivo `clientes/<slug>.env`
Copiar [clientes/.env.example](clientes/.env.example) como `clientes/<slug>.env` y completar con los valores del Paso 2:
```env
VITE_APP_NAME=<Nombre del Local> - QR Pass Line
VITE_APP_SHORT_NAME=<Nombre Corto>
VITE_THEME_COLOR=#0a3d4d

VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=<project-id>.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=<project-id>
VITE_FIREBASE_STORAGE_BUCKET=<project-id>.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```
*(Este archivo queda solo en tu PC; `.gitignore` impide que suba a GitHub).*

### Paso 4: Activar Firestore y Authentication en la consola web (únicos 2 clics manuales)
1. **Firestore:** Abrir `https://console.firebase.google.com/project/<project-id>/firestore` → **Crear base de datos** → ubicación `southamerica-east1` (São Paulo) → **Modo de producción** → **Crear**.
2. **Authentication:** Abrir `https://console.firebase.google.com/project/<project-id>/authentication/providers` → **Comenzar** → **Correo electrónico y contraseña** → activar **Habilitar** → **Guardar**.

### Paso 5: Primer despliegue completo (App + Reglas + Índices)
```powershell
.\desplegar-cliente.ps1 -Cliente <slug> -IncluirFirestore
```

### Paso 6: Alta inicial del Super Admin y del local
1. Ingresar a `https://<project-id>.web.app` con la cuenta Super Admin para inicializar el panel.
2. Crear el local del cliente con su dirección/radio GPS, logo y botones visibles.
3. Registrar o invitar al encargado, vendedores y canjeadores del cliente.

---

## 4. Redirección automática si un cliente ya existía en `qr-pass-line`

Si un cliente ya trabajaba dentro de `qr-pass-line` y se migra a su proyecto propio:
1. Migrar sus datos (`venues`, `users`, `events`, `qrCatalog`, `limitations`, `tickets`, `settings/couponTemplate`) y sus cuentas de Authentication conservando UIDs y contraseñas.
2. En el documento de ese local dentro de `qr-pass-line` (`venues/<venueId>`), agregar el campo:
   ```json
   "redirectUrl": "https://<project-id>.web.app"
   ```
3. Cuando cualquier usuario de ese cliente (excepto Super Admin) abra el link viejo, `VenueRedirectGuard` en [web/src/App.tsx](web/src/App.tsx) le avisará que **por única vez debe volver a ingresar su mismo correo y contraseña** y lo redirigirá automáticamente a su nueva URL.
4. **Borrar siempre** cualquier clave privada temporal (`*service-account*.json`) y archivos temporales de exportación al finalizar.

---

## 5. Checklist obligatorio para Agentes IA antes de cualquier cambio o deploy

1. **Leer esta guía** antes de modificar archivos de Firebase, configuración de entorno o ejecutar cualquier `firebase deploy`.
2. **Confirmar con el dueño** a qué cliente(s) corresponde el cambio y si el deploy debe ir solo a un cliente o también a Cubano (`qr-pass-line`).
3. **Nunca** ejecutar `firebase deploy` sin `--project <id>` explícito o sin usar `.\desplegar-cliente.ps1 -Cliente <slug>`.
4. **Si se agrega una consulta nueva en Firestore con varios `where`**, agregar el índice en [firestore.indexes.json](firestore.indexes.json) y desplegar primero los índices en el proyecto destino (`-IncluirFirestore`) antes de publicar el código.
5. **Compilar (`npm run build --prefix web`) y respaldar en GitHub** antes de pedir permiso para desplegar a producción.
