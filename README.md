# Simulador de Entrevistas Técnicas - Frontend

Frontend de la aplicación web para la simulación de entrevistas técnicas de programación.

## Tecnologías

- Vue 3 con TypeScript y Vite
- Vue Router y Pinia
- Tailwind CSS
- vue-i18n (español e inglés)
- Axios

## Requisitos

- Node.js 22.18+ o 24.12+
- pnpm

## Configuración

1. Instalar dependencias:

```sh
pnpm install
```

2. Copiar `.env.example` a `.env` y ajustar la URL de la API:

```env
VITE_API_URL=http://localhost:8000
```

> Nota: el backend debe permitir el origen del frontend en CORS. Por defecto Vite se ejecuta en `http://localhost:5173`.

## Funcionalidades incluidas

- Registro de usuarios y verificación de correo.
- Inicio de sesión con JWT y perfil protegido.
- Recuperación y restablecimiento de contraseña.
- Administración de usuarios para el rol `admin`.

## Comandos

```sh
pnpm dev        # Servidor de desarrollo
pnpm build      # Verificación de tipos y compilación
pnpm lint       # Lint y formato
```
