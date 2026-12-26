# Video del Día 25 — Google Drive

El video ya no se almacena dentro del repositorio. Se incrusta desde Google Drive para evitar subir un MP4 de gran tamaño a GitHub Pages.

## Preparar el archivo

1. Sube el MP4 a tu Google Drive.
2. En el archivo, selecciona **Compartir**.
3. En Acceso general, selecciona **Cualquier persona con el enlace** y rol **Lector**.
4. Copia el enlace. Debe tener una forma parecida a:

`https://drive.google.com/file/d/ID_DEL_ARCHIVO/view?usp=sharing`

5. Copia únicamente el identificador que aparece entre `/d/` y `/view`.
6. En `src/days/day25/Day25.tsx`, reemplaza el valor de `GOOGLE_DRIVE_FILE_ID` por ese identificador.

Ejemplo:

```ts
const GOOGLE_DRIVE_FILE_ID = '1AbC_defGHIjklMNopQRstuVWxyz12345'
```

## Consideraciones importantes

- El archivo debe permitir acceso a cualquier persona que tenga el enlace; si no, Paula verá una pantalla de acceso denegado.
- Google Drive puede mostrar su propia interfaz y controles dentro del reproductor. Por eso, los controles personalizados de reproducción, volumen y progreso del reproductor MP4 local no están disponibles en esta modalidad.
- Google Drive no informa de forma fiable a nuestra página cuándo termina el video. Al acabar, Paula debe pulsar **«Ya terminé de ver tu mensaje»** para pasar a la pantalla final.
- Google Drive puede aplicar límites temporales de reproducción o descarga si el archivo recibe muchas solicitudes. No es un servicio de streaming dedicado.
- No guardes contraseñas ni claves de Google en el código. El ID del archivo no es una credencial, pero el video será accesible para quien tenga el enlace.
- El archivo MP4 no debe subirse al repositorio de GitHub.
