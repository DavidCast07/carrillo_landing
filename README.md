# Carrillo Car Detailing: landing page

Sitio estático en [Astro](https://astro.build) de una sola página, publicado en Cloudflare Workers como archivos estáticos. El formulario y el registro de clics a WhatsApp van a una hoja de Google mediante Apps Script.

El brief completo está en [Landing Carrillo Car Detailing.md](Landing%20Carrillo%20Car%20Detailing.md).

## Requisitos

- Node.js 22 o más reciente (probado con 24)
- Cuenta de Cloudflare (solo para publicar)
- Cuenta de Google (para la hoja y el script)

## Correr en tu computadora

```bash
npm install
cp .env.example .env      # y pegá la URL de Apps Script en PUBLIC_FORM_URL
npm run dev               # http://localhost:4321
```

Sin `PUBLIC_FORM_URL` la página funciona, pero el formulario muestra el error y ofrece WhatsApp, y los clics no se registran.

## Configurar

| Qué | Dónde |
|---|---|
| Nombre, WhatsApp, teléfono, dirección, horario, colores | `src/data/negocio.json` |
| Precios por categoría (`categorias`) y tamaños de vehículo (`tamanos`) | `src/data/negocio.json` |
| Mosaico de servicios (`mosaico`) | `src/data/negocio.json` |
| Fotos y logo | `src/assets/fotos/` y `src/assets/fotos/local/` (Astro las optimiza a WebP) |
| Video | `public/video/` |
| Logos de marcas | `src/assets/marcas/` (recortados de los menús en `images/`) |
| URL del formulario | `.env` → `PUBLIC_FORM_URL` |
| Estilos | `src/styles/global.css` (Archivo desde Google Fonts) |
| Pestañas y selector de tamaño | `src/scripts/precios.ts` |
| Script de Google | `apps-script/Code.gs` (copia exacta de la sección 6 del brief) |

**Precios:** cada servicio tiene `precios` por tamaño (`sedan`, `suv`, `pickup`, `xl`; `null` muestra "Consultá") o un `precio` único. Cuando el menú agrupa tamaños ("Camioneta/Pickup"), el mismo precio va en `suv` y `pickup`.

**Fotos:** todas son del local, tomadas de `~/Documents/Carrillo fotos`, rotadas, reducidas a 2000 px y con las placas legibles difuminadas. Están en `src/assets/fotos/local/` y se asignan en `negocio.json` (`fotos.portada`, `mosaico`, `categorias[].foto`, `antesDespues`, `galeria`). Para cambiar una foto, reemplazá el archivo con el mismo nombre o cambiá la ruta en el JSON. Revisá que no se lean placas ni salgan personas sin permiso.

**Antes y después:** cada par (`antesDespues`) se muestra con un deslizador. Las dos fotos deben tener el mismo encuadre para que la comparación se vea bien.

**Video:** `public/video/faro.mp4` (H.264, 1.4 MB) con su imagen `faro.jpg`. Se convirtió con `avconvert` de macOS:

```bash
avconvert -s IMG_9355.MOV -p Preset640x480 -o public/video/faro.mp4 --replace
```

**Animaciones** (`src/scripts/animaciones.ts` y `global.css`): entrada de la portada, aparición al hacer scroll, cinta de marcas, deslizador de antes y después, video que se reproduce solo cuando se ve y barra de progreso. Con "reducir movimiento" activado en el teléfono o la computadora, todo queda quieto y visible.

**Redes:** ponelas en `redes` (usuario o URL) y aparecen en el pie.

**Datos para compartir:** poné `sitioUrl` cuando tengás la dirección final.

**Reutilizar para otro cliente:** copiá el proyecto y cambiá `negocio.json`, fotos, marcas, `name` en `wrangler.jsonc` y los íconos de `public/`.

## Conectar la hoja de Google

Seguí la sección 6 del brief usando `apps-script/Code.gs`. Resumen: hoja `Carrillo - Solicitudes` → Extensiones > Apps Script → pegar el código → propiedad `CORREO_AVISO` → ejecutar `prepararHojas` → Implementar como aplicación web (ejecutar como vos, acceso: cualquier persona) → copiar la URL `/exec` a `PUBLIC_FORM_URL` → activador mensual para `resumenMensual`.

Si cambiás el script, creá una **nueva versión** de la implementación.

## Publicar en Cloudflare

```bash
npx wrangler login        # solo la primera vez
npm run deploy            # astro build + wrangler deploy
```

`wrangler.jsonc` publica la carpeta `dist` como archivos estáticos (sin código de servidor). La primera publicación da una dirección `carrillo-landing.<tu-subdominio>.workers.dev`. `PUBLIC_FORM_URL` se incluye al compilar, así que el `.env` debe estar listo antes de `npm run deploy`.

Después: activá Cloudflare Web Analytics, poné el enlace en la bio y el Perfil de Negocio en Google, y generá el QR.

## Estructura

```
src/
  data/negocio.json      todos los datos del negocio
  pages/index.astro      los 8 bloques
  pages/404.astro
  layouts/Base.astro     <head>, metadatos y colores
  components/Foto.astro  imagen optimizada o recuadro pendiente
  scripts/contacto.ts    formulario y registro de clics
  scripts/precios.ts     pestañas y tamaño de vehículo
  scripts/horario.ts     resalta el día de hoy
  scripts/animaciones.ts aparición, deslizador, video y progreso
  styles/global.css
apps-script/Code.gs      script de Google (no se publica en Cloudflare)
wrangler.jsonc
```

## Pendientes

- [ ] Los 19 archivos `QuickTime movie-*.mov` de `Carrillo fotos` pesan 135 bytes: no son videos (quedaron de una copia incompleta). Volver a exportarlos desde el teléfono si se quieren usar.
- [ ] Confirmar permiso de los dueños de los carros que salen en las fotos.
- [ ] `sitioUrl` con la dirección final.
- [ ] `.env`: `PUBLIC_FORM_URL` con la URL real de Apps Script (hoja a nombre del correo del negocio).
- [ ] Actualizar la dirección en el Perfil de Negocio en Google: dice "Calle No 2 129" y el local es el 128.

## Pruebas hechas

- `npm run build` sin errores.
- Revisada a 390, 768 y 1440 px: sin desplazamiento horizontal.
- Pestañas de precios, selector de tamaño y mosaicos que abren su categoría.
- Formulario contra un servidor simulado que replica la validación de `doPost`: éxito, teléfono inválido y error del servidor (ofrece WhatsApp).
- Clic en WhatsApp envía `tipo=clic&origen=...` con `sendBeacon`.

Falta probar contra la cuenta real de Google y la lista de la sección 7 del brief.
