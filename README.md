# BulkUp — Plataforma de Gestión de Rutinas y Seguimiento de Entrenamientos

**BulkUp** es una aplicación web Full-Stack diseñada para planificar rutinas de entrenamiento, gestionar catálogos de ejercicios y registrar el progreso real de cada sesión en el gimnasio.

Proyecto desarrollado como Trabajo de Fin de Grado (TFG) del Ciclo Formativo de Grado Superior en **Desarrollo de Aplicaciones Web (DAW)**.

---

## Arquitectura y Stack Tecnológico

El proyecto sigue una arquitectura desacoplada cliente-servidor comunicada mediante API REST y autenticada con tokens JWT:

### Backend (`Backend_BulkUp`)
* **Framework:** PHP / Symfony + **API Platform**
* **Base de datos y ORM:** Doctrine ORM + Doctrine Migrations
* **Seguridad:** Autenticación stateless mediante **JWT** (`LexikJWTAuthenticationBundle`), control de acceso por roles y gestión de CORS (`NelmioCorsBundle`)
* **Infraestructura:** Docker & Docker Compose (`compose.yaml`)

### Frontend (`FrontEnd-bulkup-angular`)
* **Framework:** Angular + TypeScript (arquitectura modular basada en *features* y componentes reutilizables)
* **Estilos:** CSS / PostCSS
* **Estructura:** Separación clara entre módulo `core` (autenticación e interceptores/servicios), `features` (entrenamientos, ejercicios, perfil, inicio) y `shared` (componentes de interfaz como tarjetas, barra lateral y modales de confirmación)

---

## Funcionalidades Principales

* **Autenticación y Gestión de Usuarios:** Registro, inicio de sesión con JWT, gestión de perfil de usuario y administración de listado de usuarios.
* **Catálogo de Ejercicios:** Creación, edición, listado y subida de imágenes asociadas a cada ejercicio.
* **Planificación de Rutinas:** Creación y personalización de rutinas combinando múltiples ejercicios (`Rutinas` y `RutinaEjercicios`).
* **Modo Entrenamiento Activo (`Workout Active`):** Ejecución de sesiones en tiempo real (`Sesiones`) con registro detallado de marcas y resultados por ejercicio (`ResultadosEjercicio`).
* **Panel de Control (`Dashboard`):** Visualización de métricas y resumen de actividad del usuario.

---

## Estructura del Repositorio

```text
BulkUp/
├── Backend_BulkUp/                  # API REST en Symfony + API Platform
│   ├── config/                      # Configuración de seguridad, JWT, CORS y Doctrine
│   ├── migrations/                  # Migraciones de base de datos
│   ├── public/                      # Punto de entrada y almacenamiento de archivos
│   └── src/
│       ├── Controller/              # Controladores (Login, Dashboard, Upload)
│       ├── Entity/                  # Entidades (Usuarios, Rutinas, Ejercicios, Sesiones, ResultadosEjercicio)
│       ├── Repository/              # Repositorios de consultas Doctrine
│       └── State/                   # Procesadores de estado (hasheo de contraseñas)
│
└── FrontEnd-bulkup-angular/         # Aplicación SPA en Angular
    └── src/app/
        ├── core/                    # Autenticación y servicios globales
        ├── features/                # Módulos funcionales (auth, home, landing, exercises, profile, workouts)
        └── shared/                  # Componentes UI reutilizables (aside, ui-card, ui-confirm-modal)
