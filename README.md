# 25 pequeños motivos para sonreír

Experiencia web romántica construida con React, TypeScript, Vite y Supabase. El Día 6 contiene el Árbol de recuerdos con siete escenas: semilla, riego, crecimiento, recuerdos, progreso final, floración/lluvia y carta.

## Requisitos y ejecución

- Node.js 22 o superior.
- npm.

```bash
npm install
npm run dev
npm run build
npm run preview
```

El comando de compilación ejecuta TypeScript y Vite. No publiques si `npm run build` falla. El workflow de validación también ejecuta este mismo build en cada actualización del pull request.

## Personalizar el Árbol de recuerdos

Edita únicamente `src/components/gifts/day-six/config.ts`.

- `nombre`: nombre o palabra que las hojas forman al final.
- `frases` e `instrucciones`: textos de cada etapa.
- `recuerdos`: agrega, elimina o edita objetos con `id`, `titulo`, `fecha`, `texto` y `foto`.
- `cartaFinal`: título, párrafos, firma y texto de “Ver otra vez”.
- `estacionFinal`: `'primavera'` u `'otoño'`.
- `musica`: ruta como `'/audio/tema.mp3'` (archivo dentro de `public/audio/`), URL externa o `null`. La ruta local también se adapta al prefijo de despliegue. Empieza tras la primera interacción; pausa y reanuda con el control de la experiencia.

### Fotografías

Guarda las imágenes dentro de `public/fotos/` y usa una ruta pública desde la raíz en el campo `foto`. La aplicación añade automáticamente el prefijo correcto de GitHub Pages o Vercel:

```ts
foto: '/fotos/nuestro-recuerdo.jpg'
```

Una cadena vacía omite la Polaroid. Si la imagen falla, se oculta sin romper la tarjeta. JPG, PNG y WebP son compatibles; optimiza el peso para móvil.

Los umbrales de crecimiento se calculan a partir de la cantidad de recuerdos. Si cambias la lista durante pruebas, borra el progreso local del Día 6 para comenzar una partida limpia.

## GitHub Pages

El repositorio incluye `.github/workflows/deploy.yml`: cada push a `main` compila y publica. En **Settings → Pages**, selecciona **GitHub Actions** como fuente.

`vite.config.ts` selecciona el subdirectorio del repositorio solo en el workflow:

```ts
base: process.env.GITHUB_PAGES === 'true'
  ? '/25-pequenos-motivos/'
  : '/'
```

Para publicar:

```bash
git add .
git commit -m "feat: actualizar experiencia"
git push origin main
```

Verifica **Actions → Deploy to GitHub Pages**. Configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` como secrets si la aplicación usa Supabase.

## Vercel

Importa el repositorio en Vercel con preset **Vite**, build `npm run build` y directorio `dist`. No definas `GITHUB_PAGES=true`; la base será `/`. El archivo `vercel.json` incluye el fallback para React Router. Configura las variables de Supabase.

## Accesibilidad y rendimiento

La escena respeta `prefers-reduced-motion`, limita la lluvia de hojas, detiene motores y audio al pausar y limpia observadores/animaciones al desmontar. El árbol adapta su escala a pantallas estrechas y cambios de orientación; la interfaz contempla áreas seguras de iOS.


## Día 7 — Una velita que encendí pensando en ti

- Experiencia: `src/days/day07/Day07.tsx`.
- Textos, tipo de media, ruta y audio: `src/days/day07/day07.config.ts`.
- Coloca foto/video/poster/audio en `public/dia07/` y usa rutas como `/dia07/velita.jpg`.
- Para probar sin esperar al desbloqueo, ejecuta `npm run dev`: el regalo 7 aparece en la vista previa local de desarrollo. La vista previa no se habilita en producción y no modifica las fechas del calendario.
