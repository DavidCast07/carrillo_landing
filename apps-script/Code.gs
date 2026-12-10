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
