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
- npm

## Configuración

1. Instalar dependencias:

```sh
npm install
```

2. Copiar `.env.example` a `.env` y ajustar la URL de la API:

```env
VITE_API_URL=http://localhost:8000
```

> Nota: el backend debe permitir el origen del frontend en CORS. Por defecto Vite se ejecuta en `http://localhost:5173`.

## Comandos

```sh
npm run dev        # Servidor de desarrollo
npm run build      # Verificación de tipos y compilación
npm run lint       # Lint y formato
```
