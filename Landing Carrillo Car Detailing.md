# Landing page y automatización: prueba para Carrillo Car Detailing

Objetivo: construir el primer caso real de la agencia (paquete **Captación**), medir cuántas horas toma y usarlo como muestra.

## 1. Qué se entrega

| Pieza | Qué hace |
|---|---|
| Landing page de hasta 8 bloques | Presenta el negocio y pide contacto |
| Botón de WhatsApp | Abre el chat con un mensaje ya escrito |
| Formulario de cotización | Guarda cada solicitud en una hoja de Google |
| Aviso por correo | Llega cuando entra una solicitud |
| Registro de clics a WhatsApp | Cuenta cuántas personas tocan el botón |
| Resumen mensual | Correo con solicitudes y clics del mes |
| Medición de visitas | Cloudflare Web Analytics |
| Perfil de Negocio en Google y código QR | Llevan visitas a la página |
| Píxel de Meta | Solo cuando se vaya a pautar, con aviso de privacidad |

**No incluye:** mensajes automáticos de WhatsApp (requieren la plataforma de WhatsApp Business, con costo aparte), pagos en línea ni agenda con disponibilidad en tiempo real.

La landing no trae visitas por sí sola. Hay que llevarle tráfico.

## 2. Tecnologías

| Parte | Tecnología | Por qué | Costo para la prueba |
|---|---|---|---|
| Página | Astro (sitio estático), HTML, CSS y un poco de JavaScript | Rápida y reutilizable como plantilla para clientes | $0 |
| Hosting | Cloudflare Workers con archivos estáticos | Cloudflare lo recomienda para proyectos nuevos | $0 en el plan gratis |
| Publicación | Wrangler (herramienta de Cloudflare) | Publica con un comando | $0 |
| Código | Git y GitHub (repositorio privado) | Historial y respaldo | $0 |
| Formulario y registro | Google Apps Script y Google Sheets | Sin servidor propio | $0 |
| Avisos y resumen | MailApp de Apps Script | Correo automático | $0; cuentas gmail: 100 destinatarios por día |
| Antispam | Campo oculto; Cloudflare Turnstile si llega spam | Turnstile exige validar el token en el servidor | $0 |
| Dirección | Subdominio `workers.dev` para probar; dominio propio al publicar en serio | Probar sin comprar | $0; dominio .com cerca de $11 al año |
| Diseño | Adobe (fotos, logo, piezas) | Ya tienen licencias | Ya cubierto |
| Construcción | Claude Code | Genera el proyecto con el prompt de la sección 8 | Según tu plan |

Python y FastAPI no hacen falta en esta versión. Convienen si un cliente necesita agenda, usuarios o conexión con su sistema.

Los límites y planes gratuitos pueden cambiar: revísalos antes de vender el servicio.

Fuentes:
- Astro en Cloudflare: https://developers.cloudflare.com/workers/framework-guides/web-apps/astro
- Guía de Astro: https://v5.docs.astro.build/en/guides/deploy/cloudflare/
- Cuotas de Apps Script: https://developers.google.com/apps-script/guides/services/quotas
- Validación de Turnstile: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/

## 3. Cómo viaja un contacto

```
Visitante -> Landing
   |-- Toca WhatsApp -> se anota el clic -> se abre el chat
   |-- Envía formulario -> Apps Script valida
                              |-- fila nueva en "Solicitudes"
                              |-- correo de aviso
Cada mes -> correo con el resumen
```

## 4. Proceso paso a paso

Horas estimadas, sin verificar: 17 en total (David 9, diseñador 5, socio de Adobe y Meta 3). Anoten las horas reales.

| Paso | Qué se hace | Responsable | Horas | Listo cuando |
|---|---|---|---|---|
| 1. Brief | Llenar la sección 5 | David | 1 | Sin datos vacíos importantes |
| 2. Fotos | Antes y después, equipo, local | Adobe y Meta | 3 | 8 a 12 fotos editables |
| 3. Diseño | Colores, tipografía, orden de bloques, fotos editadas | Diseñador | 5 | Maqueta móvil aprobada |
| 4. Construcción | Proyecto Astro con Claude Code | David | 4 | Se ve bien en celular |
| 5. Automatización | Hoja, script, formulario, clics, resumen | David | 2 | Una solicitud de prueba llega a la hoja y al correo |
| 6. Pruebas y publicación | Sección 7 y publicar | David | 1 | Todas las casillas marcadas |
| 7. Tráfico y medición | Perfil de Google, QR, enlace en bio | David | 1 | Enlaces puestos |

Para clientes: 50% de anticipo, 2 rondas de cambios y 10 días hábiles desde que entregan textos y fotos.

Revisión a los 30 días: visitas, clics a WhatsApp, formularios recibidos y cuántos terminaron en servicio.

## 5. Brief de Carrillo Car Detailing (por llenar)

| Dato | Respuesta |
|---|---|
| Nombre exacto del negocio | Carrillo Car Detailing (confirmar) |
| WhatsApp (con 503) | [WHATSAPP] |
| Correo para avisos | [CORREO] |
| Zona o dirección; ¿servicio a domicilio? | [ZONA] |
| Horario | [HORARIO] |
| Servicios y precios "desde" | [SERVICIOS] (ejemplos por confirmar: lavado detallado, interiores, pulido, cerámico) |
| Qué lo diferencia | [DIFERENCIA] |
| Redes | [INSTAGRAM / FACEBOOK] |
| Logo y colores | [ARCHIVOS] |
| Fotos propias | [FOTOS] (tapar placas; pedir permiso si salen personas) |
| Testimonios reales con permiso | [TESTIMONIOS] o quitar el bloque |

Bloques: 1) portada con foto y botón, 2) servicios, 3) antes y después, 4) cómo funciona, 5) precios desde, 6) testimonios reales, 7) ubicación y horario, 8) formulario y WhatsApp.

## 6. Automatización: instalación

1. Crea una hoja de Google llamada `Carrillo - Solicitudes`.
2. En la hoja: Extensiones > Apps Script. Pega el código de abajo.
3. En Configuración del proyecto > Propiedades del script, agrega `CORREO_AVISO`.
4. Ejecuta una vez `prepararHojas` y autoriza los permisos.
5. Implementar > Nueva implementación > Aplicación web. Ejecutar como: tú. Acceso: cualquier persona.
6. Copia la URL que termina en `/exec` y ponla en la landing como `PUBLIC_FORM_URL`.
7. En Activadores, programa `resumenMensual` cada mes.

La URL es pública: el script valida los datos, pero no la trates como secreta ni guardes información delicada.

```javascript
const HOJA_SOL = 'Solicitudes';
const HOJA_CLIC = 'Clics';

function prepararHojas() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const sol = libro.getSheetByName(HOJA_SOL) || libro.insertSheet(HOJA_SOL);
  const clic = libro.getSheetByName(HOJA_CLIC) || libro.insertSheet(HOJA_CLIC);
  if (sol.getLastRow() === 0) {
    sol.appendRow(['Fecha', 'Nombre', 'Teléfono', 'Vehículo', 'Servicio', 'Mensaje', 'Estado']);
  }
  if (clic.getLastRow() === 0) clic.appendRow(['Fecha', 'Origen']);
}

// Evita que un texto se interprete como fórmula y limita su largo
function limpiar(valor, largo) {
  const texto = String(valor || '').trim().slice(0, largo);
  return /^[=+\-@]/.test(texto) ? "'" + texto : texto;
}

function responder(ok, error) {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: ok, error: error || null }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.sitio_web) return responder(true); // campo oculto lleno: es un bot

  const candado = LockService.getScriptLock();
  candado.waitLock(10000);
  try {
    const libro = SpreadsheetApp.getActiveSpreadsheet();
    if (p.tipo === 'clic') {
      libro.getSheetByName(HOJA_CLIC).appendRow([new Date(), limpiar(p.origen, 40)]);
      return responder(true);
    }
    const nombre = limpiar(p.nombre, 80);
    const telefono = String(p.telefono || '').replace(/\D/g, '');
    if (!nombre || telefono.length < 8 || telefono.length > 15) {
      return responder(false, 'datos_invalidos');
    }
    const fila = [new Date(), nombre, "'" + telefono, limpiar(p.vehiculo, 80),
      limpiar(p.servicio, 80), limpiar(p.mensaje, 500), 'Nueva'];
    libro.getSheetByName(HOJA_SOL).appendRow(fila);
    avisar(nombre, telefono, fila[4]);
    return responder(true);
  } finally {
    candado.releaseLock();
  }
}

function avisar(nombre, telefono, servicio) {
  const correo = PropertiesService.getScriptProperties().getProperty('CORREO_AVISO');
  if (!correo || MailApp.getRemainingDailyQuota() < 1) return;
  MailApp.sendEmail(correo, 'Nueva solicitud: ' + nombre,
    'Teléfono: ' + telefono + '\nServicio: ' + servicio +
    '\nRevisa la hoja y responde hoy.');
}

function resumenMensual() {
  const correo = PropertiesService.getScriptProperties().getProperty('CORREO_AVISO');
  if (!correo) return;
  const hace30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const contar = function (nombre) {
    return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nombre)
      .getDataRange().getValues().slice(1)
      .filter(function (f) { return f[0] >= hace30; }).length;
  };
  MailApp.sendEmail(correo, 'Resumen de los últimos 30 días',
    'Solicitudes: ' + contar(HOJA_SOL) + '\nClics a WhatsApp: ' + contar(HOJA_CLIC));
}
```

Si cambias el código, crea una **nueva versión** de la implementación.

## 7. Pruebas antes de publicar

- [ ] Se ve sin desplazamiento horizontal en un iPhone.
- [ ] El botón abre el WhatsApp correcto con el mensaje.
- [ ] Una solicitud válida crea una fila y envía el correo.
- [ ] Un teléfono incompleto muestra error y no se guarda.
- [ ] Un texto que empieza con `=` queda como texto en la hoja.
- [ ] Un clic en WhatsApp aparece en la hoja `Clics`.
- [ ] Si falla el envío, la página ofrece escribir por WhatsApp.
- [ ] Hay aviso de privacidad: qué datos se piden y para qué.
- [ ] No quedan datos de ejemplo ni testimonios inventados.

## 8. Prompt para Claude Code

Llena la sección 5, crea una carpeta vacía `carrillo-landing`, copia este archivo dentro y pega:

```text
<contexto>
Estás en la carpeta vacía carrillo-landing; solo contiene "Landing Carrillo Car Detailing.md".
Lee ese archivo completo. Es la landing de Carrillo Car Detailing (El Salvador) y la primera
plantilla reutilizable de una agencia.
</contexto>

<objetivo>
Un sitio estático en Astro, de una sola página, en español salvadoreño con voseo, pensado
primero para celular, con los 8 bloques de la sección 5, botón de WhatsApp y formulario
conectado al Apps Script de la sección 6.
</objetivo>

<requisitos>
- Todos los datos del negocio viven en src/data/negocio.json para reutilizar la plantilla.
- Usá solo los datos de la sección 5. Lo que falte queda como [MARCADOR] visible y listado en
  el README. No inventés precios, testimonios, dirección ni teléfono.
- WhatsApp: enlace https://wa.me/<numero>?text=<mensaje codificado>.
- Formulario: nombre, telefono, vehiculo, servicio, mensaje y el campo oculto sitio_web.
  Enviá con fetch POST y cuerpo URLSearchParams a import.meta.env.PUBLIC_FORM_URL.
  Mostrá estados de enviando, éxito y error; en error ofrecé WhatsApp.
- Clic en WhatsApp: navigator.sendBeacon a la misma URL con tipo=clic y origen.
- Copiá el script de la sección 6 a apps-script/Code.gs sin cambiar su comportamiento.
- Incluí aviso de privacidad corto, título, descripción, datos para compartir en redes,
  textos alternativos y campos con etiqueta.
- CSS propio, sin librerías de interfaz. Imágenes optimizadas con las herramientas de Astro.
- Configurá wrangler.jsonc para publicar la carpeta dist como archivos estáticos en
  Cloudflare Workers. Consultá la documentación vigente antes de fijar versiones.
</requisitos>

<limites>
- Trabajá solo dentro de carrillo-landing.
- Dependencias permitidas: astro y wrangler. DETENETE y preguntá antes de agregar otra.
- DETENETE y preguntá antes de publicar, iniciar sesión en Cloudflare, borrar archivos
  existentes o subir a un repositorio remoto.
- No escribás claves ni secretos en el código. Dejá .env.example con PUBLIC_FORM_URL.
- No agregués funciones que no estén pedidas.
- Si el mismo error persiste después de 3 intentos, detenete y explicalo.
</limites>

<terminado_cuando>
1. npm run build termina sin errores.
2. Revisaste la página a 375 px y 1440 px; si no podés verla, decilo.
3. Probaste el formulario contra una URL simulada: éxito, error y teléfono inválido.
4. El README explica cómo correr, configurar y publicar, y lista los marcadores pendientes.
</terminado_cuando>

Al terminar, resumí archivos creados, pruebas realizadas con su resultado y pendientes.
```

Aviso: Claude Code ejecuta comandos y modifica archivos. Confirma la carpeta y los límites antes de pegar el prompt.

## 9. Publicar y conseguir visitas

1. Prueba local: `npm run dev`.
2. Publicar: `npm run build` y `npx wrangler deploy` (pide iniciar sesión en Cloudflare).
3. Activa Cloudflare Web Analytics para la página.
4. Pon el enlace en la bio, estados de WhatsApp y Perfil de Negocio en Google.
5. Imprime un QR para el local y las tarjetas.
6. Si pautas, empieza con un presupuesto pequeño que puedas perder y mide el costo por contacto.

## 10. Supuestos y por confirmar

- La ortografía del nombre es "Carrillo Car Detailing".
- Servicios, precios, WhatsApp, zona y fotos: faltan.
- Las horas son estimaciones; el código de ejemplo no se ha probado en una cuenta de Google.
- Para clientes, definan quién es dueño de la hoja, el dominio y la cuenta de Cloudflare. Recomendado: el cliente.
