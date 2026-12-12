# CodeGo! Landing (sitio estático)

Página informativa de CodeGo!. HTML + CSS + JS puro: **sin build, sin dependencias**.
La plataforma (React + Supabase) vive en `../web` y se despliega aparte.

## Configurar
Edita `js/config.js`:
- `PLATFORM_URL`: URL pública de la plataforma (p. ej. `https://codego.up.railway.app`).
  Todos los botones "Ir a la plataforma / Comenzar gratis / Iniciar sesión" apuntan a `PLATFORM_URL/login` o `/register`.
- `GITHUB_REPO`: repo del que se leen estrellas, forks, etc. en tiempo real (API pública de GitHub, con caché de 10 min).

## Probar en local
```
npx serve .
```
(o abre `index.html` con cualquier servidor estático; el video requiere http, no file://).

## Desplegar en Netlify
- Base directory: `codego-landing`, Build command: vacío, Publish directory: `.`
- O arrastra la carpeta a https://app.netlify.com/drop
