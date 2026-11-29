# IATRYON Web

Frontend web de **IATRYON**, un sistema de gestión médica desarrollado como una SPA con **Vue 3 + TypeScript**.

La aplicación consume una API REST desarrollada con **Node.js, Express y MongoDB**, e implementa autenticación basada en sesiones, control de acceso por roles, gestión de pacientes y usuarios, administración de horarios médicos, agendamiento de citas y cálculo dinámico de disponibilidad.

## Demostración

Frontend publicado: https://iatryon-web.netlify.app

Backend actual: https://iatryon-med-software-api-production.up.railway.app

Backend alternativo: https://iatryon-api.onrender.com

## Tecnologías

- Vue 3
- TypeScript
- Vite
- Vue Router
- Pinia
- Fetch API
- Lucide Vue
- vite-plugin-pwa
- Workbox
- HTML5
- CSS3

## Arquitectura

El frontend está organizado por responsabilidades:

```text
src/
├── components/
│   ├── AppointmentForm.vue
│   ├── DoctorScheduleEditorForm.vue
│   ├── PatientForm.vue
│   └── UserForm.vue
├── layouts/
│   └── AppLayout.vue
├── router/
│   └── index.ts
├── services/
│   ├── appointment.service.ts
│   ├── auth.service.ts
│   ├── doctorSchedule.service.ts
│   ├── patient.service.ts
│   └── users.service.ts
├── stores/
│   └── auth.store.ts
├── types/
│   └── auth.ts
├── views/
│   ├── AppointmentsView.vue
│   ├── HomeView.vue
│   ├── LoginView.vue
│   ├── PatientsView.vue
│   └── UsersView.vue
├── App.vue
├── main.ts
└── style.css
```

### Responsabilidades principales

- **Views:** coordinan la lógica de cada pantalla y orquestan componentes y servicios.
- **Components:** contienen elementos reutilizables de interfaz y emiten eventos hacia las vistas.
- **Services:** centralizan las peticiones HTTP a la API.
- **Stores:** gestionan estado global mediante Pinia.
- **Router:** administra navegación, rutas protegidas y control de acceso por roles.
- **Layouts:** contienen elementos compartidos entre las vistas autenticadas.
- **Types:** centralizan tipos TypeScript reutilizables.

El flujo general sigue el patrón:

```text
Usuario
→ View
→ Componentes

View
→ Service HTTP
→ API REST

API REST
→ Service
→ View

Auth Store
→ Router / Layout / Views
```

## Funcionalidades implementadas

### Autenticación

El sistema utiliza sesiones almacenadas en el backend mediante cookies `HttpOnly`.

Flujo principal:

```text
Login
→ POST /api/auth/login
→ creación de sesión
→ cookie HttpOnly
→ GET /api/auth/me
→ recuperación del usuario
→ almacenamiento en Pinia
```

Se implementó restauración automática de sesión mediante:

```http
GET /api/auth/me
```

El store utiliza un flag `initialized` para diferenciar entre:

```text
La sesión todavía no ha sido comprobada
```

y:

```text
La sesión ya fue comprobada y existe o no un usuario autenticado
```

Esto evita redirecciones prematuras mientras se consulta el backend.

### Control de acceso por roles

Roles disponibles:

```text
ADMIN
RECEPTIONIST
DOCTOR
```

Vue Router utiliza metadata para restringir rutas:

```ts
meta: {
  requiresAuth: true,
  roles: ["ADMIN"]
}
```

Además, la interfaz oculta o deshabilita acciones según el rol autenticado.

La seguridad definitiva permanece implementada en el backend mediante validación de sesión y autorización por rol.

## Gestión de pacientes

El módulo de pacientes permite:

- consultar pacientes activos;
- buscar por número de identificación;
- seleccionar filas;
- registrar pacientes;
- editar información;
- desactivar pacientes mediante soft delete;
- manejar estados de carga;
- manejar estados vacíos;
- mostrar errores;
- actualizar la tabla de forma reactiva;
- restringir acciones según rol.

El formulario `PatientForm.vue` es reutilizable tanto para creación como para edición.

La eliminación física fue reemplazada por soft delete para preservar referencias históricas desde citas existentes.

## Gestión de usuarios

El módulo de usuarios está disponible para `ADMIN`.

Incluye:

- listado de usuarios activos;
- creación de usuarios;
- edición;
- bloqueo y desbloqueo de cuentas;
- desactivación;
- consulta de usuarios inactivos;
- reactivación;
- selección de usuarios;
- administración de horarios para usuarios con rol `DOCTOR`.

Se manejan dos conceptos separados:

```text
isActive
→ define si el usuario continúa vigente en el sistema

isAccountBlocked
→ define si la cuenta puede autenticarse
```

## Gestión de horarios médicos

Los horarios de los doctores se gestionan mediante una entidad independiente denominada `DoctorSchedule`.

Esta separación permite mantener responsabilidades claras:

```text
User
→ quién es el doctor

DoctorSchedule
→ cuándo trabaja

Appointment
→ qué espacios ya están ocupados
```

Cada schedule contiene:

```text
doctorId
dayOfWeek
blocks
isActive
```

Los bloques permiten representar jornadas divididas:

```text
08:00 - 12:00
14:00 - 17:00
```

Desde `UsersView.vue`, cuando se selecciona un usuario con rol `DOCTOR`, se muestra `DoctorScheduleEditorForm.vue`.

El administrador puede:

- consultar el horario semanal;
- agregar bloques;
- editar bloques;
- eliminar bloques;
- dejar un día sin horario;
- reactivar un día agregando nuevos bloques.

Un schedule sin bloques activos representa un día libre.

## Disponibilidad de citas

La disponibilidad no se almacena directamente en MongoDB.

Se calcula dinámicamente mediante:

```text
Horario laboral
-
Citas existentes
=
Slots disponibles
```

El sistema utiliza slots base de 20 minutos.

Tipos de cita:

```text
SEGUIMIENTO
→ 20 minutos

PRIMERA VEZ
→ 40 minutos
```

Para detectar solapamientos se utiliza:

```text
existing.startAt < candidateEnd
AND
existing.endAt > candidateStart
```

Esto permite detectar conflictos completos o parciales, manteniendo válidas las citas adyacentes.

Ejemplo:

```text
Cita existente:
09:00 - 09:40

08:20 - 09:00
→ válido

08:40 - 09:20
→ conflicto

09:00 - 09:40
→ conflicto

09:20 - 10:00
→ conflicto

09:40 - 10:20
→ válido
```

Las citas con estado `CANCELADA` no bloquean disponibilidad.

## Manejo de fechas y timezone

Los horarios médicos se interpretan en hora local de Ecuador continental:

```text
UTC-5
```

Cuando se construyen fechas desde horarios locales se utiliza:

```text
-05:00
```

Los valores almacenados y enviados por la API utilizan UTC.

Ejemplo:

```text
08:00 Ecuador
=
13:00Z
```

El frontend se encarga de presentar los valores en formato local.

## Concurrencia y condiciones de carrera

El endpoint de disponibilidad mejora la experiencia del usuario, pero no representa la validación definitiva.

Puede ocurrir que dos usuarios consulten simultáneamente un mismo horario disponible.

Por esta razón:

```text
GET availability
→ disponibilidad informativa

POST appointment
→ validación definitiva en backend
```

El backend vuelve a comprobar solapamientos antes de crear la cita.

En frontend también se implementó protección ante respuestas HTTP obsoletas utilizando `AbortController`.

Si cambia rápidamente:

```text
doctor
fecha
tipo de cita
```

la solicitud anterior de disponibilidad se cancela antes de iniciar la siguiente.

Esto reduce el riesgo de que una respuesta obsoleta sobrescriba la selección actual. La comprobación de solapamientos del servidor reduce el riesgo de reservas en conflicto, pero no garantiza atomicidad ante escrituras simultáneas.

## Gestión de citas médicas

El módulo de citas permite:

- consultar citas;
- buscar y seleccionar pacientes;
- seleccionar doctores activos;
- seleccionar tipo de cita;
- seleccionar fecha;
- consultar horarios disponibles;
- reservar citas;
- seleccionar citas;
- cambiar el estado de una cita;
- visualizar duración;
- visualizar usuario creador.

Estados disponibles:

```text
RESERVADA
PAGADA
ASISTE
NO ASISTE
CANCELADA
```

### Máquina de estados

Transiciones permitidas:

```text
RESERVADA → PAGADA o CANCELADA
```

```text
PAGADA → ASISTE, NO ASISTE o CANCELADA
```

Estados finales:

```text
ASISTE
NO ASISTE
CANCELADA
```

El cambio de estado utiliza un endpoint separado:

```http
PATCH /api/appointments/:id/status
```

Las citas no se eliminan físicamente.

El frontend envía únicamente:

```text
patientId
doctorId
appointmentType
startAt
reason
```

El backend calcula:

```text
duration
endAt
status
createdBy
```

## Servicios HTTP

Las peticiones se encuentran centralizadas en la carpeta `services`.

Servicios actuales:

```text
auth.service.ts
patient.service.ts
users.service.ts
appointment.service.ts
doctorSchedule.service.ts
```

Las solicitudes autenticadas utilizan:

```ts
credentials: "include";
```

Las respuestas son validadas mediante `response.ok` o códigos HTTP específicos.

Los mensajes de error enviados por la API son propagados hacia las vistas para poder mostrarlos al usuario.

## PWA

IATRYON está configurada como Progressive Web App utilizando:

```text
vite-plugin-pwa
Workbox
```

Se implementó:

- Web App Manifest;
- Service Worker;
- modo `standalone`;
- iconos de 192x192 y 512x512;
- precache de recursos estáticos;
- registro automático del Service Worker.

El manifest define:

```text
name: IATRYON
short_name: IATRYON
theme_color: #0A40C4
display: standalone
```

### Estrategia de caché

La estrategia de caché es deliberadamente conservadora.

Se precachean únicamente recursos estáticos del application shell:

```text
index.html
JavaScript
CSS
manifest
recursos del Service Worker
```

No se utiliza runtime caching para:

```text
/api/*
```

El Service Worker no configura caché de respuestas de la API, para evitar persistir en su Cache Storage información clínica o autenticada como:

- pacientes;
- usuarios;
- citas;
- sesiones;
- horarios.

El manifest y el Service Worker permiten la instalación en navegadores compatibles, pero las funcionalidades clínicas continúan dependiendo de conexión con el backend.

## Diseño responsive

La interfaz utiliza:

- CSS Grid;
- Flexbox;
- media queries;
- layouts reutilizables;
- wrappers con scroll horizontal para tablas.

En escritorio se utiliza:

```text
Header
Sidebar
Contenido
```

En pantallas pequeñas:

- el sidebar se transforma en navegación superior;
- los formularios reducen columnas;
- las tablas utilizan scroll horizontal;
- el header adapta la posición de la marca y las acciones.

## Diseño visual

La interfaz utiliza una estética glassmórfica basada en la siguiente paleta:

```text
Primary:   #0A40C4
Success:   #0AC417
Warning:   #C48E0A
Danger:    #C40A4F
Secondary: #2B3E6F
```

Se utilizan paneles translúcidos, blur, bordes redondeados y gradientes de fondo.

Los estados de las citas utilizan badges visuales diferenciados.

La navegación utiliza iconos de `lucide-vue-next`.

## Configuración

Crear un archivo `.env` en la raíz:

```env
VITE_API_URL=https://iatryon-med-software-api-production.up.railway.app
```

Las variables `VITE_*` forman parte del bundle del frontend y no deben utilizarse para almacenar secretos.

## Instalación

Clonar el repositorio:

```bash
git clone https://github.com/jonathanAguirre1999/iatryon-med-software-web.git
cd iatryon-med-software-web
```

Instalar dependencias:

```bash
npm ci
```

Ejecutar en desarrollo:

```bash
npm run dev
```

Compilar para producción:

```bash
npm run build
```

Probar el build:

```bash
npm run preview -- --port 5173
```

## Backend

La aplicación publicada en Netlify consume la API de Railway. Render se conserva como despliegue alternativo; para utilizarlo se debe cambiar `VITE_API_URL`, autorizar el origen correspondiente en el backend y reconstruir el frontend. No existe conmutación automática entre proveedores.

- Railway: https://iatryon-med-software-api-production.up.railway.app
- Render: https://iatryon-api.onrender.com

Principales grupos de endpoints utilizados:

```http
/api/auth
/api/users
/api/patients
/api/appointments
/api/doctors
```

### Autenticación

```http
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

### Pacientes

```http
GET    /api/patients
POST   /api/patients
PATCH  /api/patients/:id
DELETE /api/patients/:id
```

La operación `DELETE` realiza eliminación lógica en backend.

### Usuarios

Incluye endpoints para:

```text
listado
creación
edición
usuarios activos
usuarios inactivos
reactivación
bloqueo
desbloqueo
```

### Doctores y horarios

Incluye endpoints para:

```text
listar doctores
consultar horarios
crear o actualizar horarios
consultar disponibilidad
```

### Citas

Incluye endpoints para:

```text
listar
consultar
crear
editar
cambiar estado
```

## Sesiones y CORS

Debido a que frontend y backend pueden ejecutarse desde orígenes diferentes, las peticiones autenticadas utilizan:

```ts
credentials: "include";
```

El backend debe permitir el origen del frontend mediante CORS con credenciales.

En producción, la cookie utiliza:

```text
HttpOnly
Secure
SameSite=None
```

Durante las pruebas se detectó que algunos modos de privacidad del navegador bloquean cookies de terceros.

Esto puede producir el siguiente comportamiento:

```text
POST /login
→ correcto

GET /me
→ sesión inválida
```

aunque el servidor haya creado correctamente la sesión.

## Despliegue en Netlify

El proyecto está conectado al repositorio de GitHub y a la rama `main`.

| Parámetro           | Valor                                 |
| ------------------- | ------------------------------------- |
| Base directory      | Raíz del repositorio                  |
| Build command       | `npm run build`                       |
| Publish directory   | `dist`                                |
| Variable de entorno | `VITE_API_URL` (URL HTTPS de Railway) |

El archivo `public/_redirects` contiene:

```text
/* /index.html 200
```

Vite lo copia a `dist` y Netlify lo utiliza para resolver las rutas de Vue Router al acceder directamente o recargar una vista. La variable de API se incorpora durante el build; cualquier cambio requiere reconstruir el frontend. El backend debe autorizar `https://iatryon-web.netlify.app` en `FRONTEND_URL`.

Flujo reproducible: `npm ci`, `npm run build`, comprobación local y push a `main`; verificar el despliegue, login, recuperación de sesión, navegación, consultas, reserva de prueba, logout y Service Worker.

### Reversión

Se conserva el historial de despliegues y commits. En la interfaz evaluada no se localizó la opción de republicar una versión anterior. Como alternativa, revertir el commit problemático y publicar el cambio mediante Git:

```bash
git revert <commit-problematico>
git push origin main
```

Verificar el build, la URL de API, las rutas y la autenticación después del nuevo despliegue. Comprobar también la actualización del Service Worker. No se ejecutó un rollback real. El procedimiento no restaura datos de MongoDB.

## Rendimiento y optimización

Auditoría Lighthouse de escritorio sobre `/login` en producción, realizada el 29/11/2026:

| Indicador                        |                      Inicial | Sin extensiones | Después de lazy loading |
| -------------------------------- | ---------------------------: | --------------: | ----------------------: |
| Performance                      |                           99 |             100 |                      97 |
| Accessibility                    |                          100 |             100 |                     100 |
| Best Practices                   |                           96 |              96 |                      96 |
| SEO                              |                           82 |              82 |                      82 |
| JavaScript no utilizado estimado | Interferencia de extensiones |          23 KiB |         Sin advertencia |

La auditoría inicial registró FCP de 0,5 s, LCP de 0,9 s, TBT de 0 ms, CLS de 0 y Speed Index de 0,9 s. Los scripts sin minificar detectados inicialmente pertenecían a una extensión de Chrome; se repitió la medición en incógnito.

Se sustituyeron los imports estáticos de vistas y layout en `router/index.ts` por imports dinámicos, por ejemplo:

```ts
component: () => import("../views/PatientsView.vue");
```

Vite genera chunks independientes por ruta. Se verificó el build y la navegación autenticada. La advertencia de JavaScript no utilizado desapareció, aunque el puntaje de rendimiento pasó de 100 a 97 y se percibió una primera navegación ligeramente más lenta. No se demuestra una mejora global de velocidad con una sola medición. Workbox sigue precacheando recursos estáticos (15 entradas, 154,12 KiB en el build posterior), por lo que no necesariamente disminuye la transferencia total. La auditoría se limita a la pantalla de login.

## Estado del proyecto

### Implementado

- autenticación contra API;
- recuperación de sesión;
- logout;
- Vue Router;
- rutas protegidas;
- RBAC;
- Pinia;
- layout autenticado;
- gestión de pacientes;
- soft delete;
- gestión de usuarios;
- usuarios inactivos;
- bloqueo y desbloqueo;
- gestión de doctores;
- horarios médicos;
- días libres;
- gestión de citas;
- máquina de estados;
- disponibilidad dinámica;
- validación de solapamientos;
- manejo de timezone;
- cancelación de solicitudes de disponibilidad obsoletas;
- lazy loading de rutas;
- despliegue en Netlify con HTTPS;
- PWA;
- Service Worker;
- precache de recursos estáticos;
- responsive;
- diseño glassmórfico;
- manejo de loading, error y estados vacíos.

## Decisiones de diseño

El frontend evita duplicar lógica entre componentes.

Ejemplo:

```text
PatientForm
→ captura datos
→ emite evento

PatientsView
→ coordina operación

patient.service
→ realiza HTTP

Backend
→ aplica reglas de negocio
```

El mismo principio se utiliza con usuarios y citas.

Las reglas críticas permanecen en backend.

El frontend se considera responsable principalmente de:

```text
presentación
interacción
navegación
estado local
experiencia de usuario
```

El backend continúa siendo responsable de:

```text
autorización
validaciones
reglas de negocio
integridad
persistencia
```

## Mejoras futuras

- modo oscuro;
- excepciones de horarios por vacaciones o feriados;
- notificaciones en tiempo real;
- integración más profunda con Socket.IO;
- pruebas automatizadas de frontend;
- mejoras adicionales de accesibilidad;
- optimización visual de tablas móviles;
- dashboards y estadísticas;
- notificaciones tipo toast.

## Autor

Jonathan Aguirre
