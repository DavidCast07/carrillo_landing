// Formulario de cotización y registro de clics a WhatsApp.
// Ambos envían a la aplicación web de Apps Script (PUBLIC_FORM_URL).

const URL_FORM = (import.meta.env.PUBLIC_FORM_URL || '').trim();
const ESPERA_MS = 15000;

// ---- Clics a WhatsApp -------------------------------------------------------
document.querySelectorAll<HTMLAnchorElement>('a[data-whatsapp]').forEach((enlace) => {
  enlace.addEventListener('click', () => {
    if (!URL_FORM || !('sendBeacon' in navigator)) return;
    const datos = new URLSearchParams({ tipo: 'clic', origen: enlace.dataset.whatsapp || 'desconocido' });
    try {
      navigator.sendBeacon(URL_FORM, datos);
    } catch {
      // Si falla el registro, el chat se abre igual.
    }
  });
});

// ---- Formulario -------------------------------------------------------------
const form = document.querySelector<HTMLFormElement>('#form-cotizacion');

if (form) {
  const boton = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const estado = form.querySelector<HTMLDivElement>('.estado')!;
  const estadoTexto = estado.querySelector<HTMLParagraphElement>('.estado__texto')!;
  const estadoWa = estado.querySelector<HTMLAnchorElement>('.estado__wa')!;
  const textoBoton = boton.textContent;

  type Tipo = 'enviando' | 'exito' | 'error' | 'invalido';

  const mostrar = (tipo: Tipo, texto: string) => {
    estado.hidden = false;
    estado.dataset.tipo = tipo;
    estadoTexto.textContent = texto;
    estadoWa.hidden = tipo !== 'error';
    boton.disabled = tipo === 'enviando';
    boton.textContent = tipo === 'enviando' ? 'Enviando…' : textoBoton;
  };

  const marcarCampo = (nombre: string, invalido: boolean) => {
    const campo = form.elements.namedItem(nombre) as HTMLInputElement | null;
    campo?.setAttribute('aria-invalid', String(invalido));
    if (invalido) campo?.focus();
  };

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (boton.disabled) return;

    const datos = new URLSearchParams();
    new FormData(form).forEach((valor, clave) => datos.append(clave, String(valor)));

    const nombre = (datos.get('nombre') || '').trim();
    const digitos = (datos.get('telefono') || '').replace(/\D/g, '');

    marcarCampo('nombre', false);
    marcarCampo('telefono', false);
    if (!nombre) {
      marcarCampo('nombre', true);
      return mostrar('invalido', 'Escribí tu nombre.');
    }
    if (digitos.length < 8 || digitos.length > 15) {
      marcarCampo('telefono', true);
      return mostrar('invalido', 'Revisá tu teléfono: debe tener entre 8 y 15 dígitos.');
    }

    if (!URL_FORM) {
      return mostrar('error', 'No pudimos enviar tu solicitud. Escribinos por WhatsApp y te atendemos.');
    }

    mostrar('enviando', 'Enviando tu solicitud…');
    const control = new AbortController();
    const temporizador = setTimeout(() => control.abort(), ESPERA_MS);

    try {
      const respuesta = await fetch(URL_FORM, { method: 'POST', body: datos, signal: control.signal });
      const json = (await respuesta.json()) as { ok: boolean; error: string | null };

      if (json.ok) {
        form.reset();
        mostrar('exito', '¡Listo! Recibimos tu solicitud y te contactamos pronto.');
      } else if (json.error === 'datos_invalidos') {
        mostrar('invalido', 'Revisá tu nombre y teléfono e intentá de nuevo.');
      } else {
        throw new Error(json.error || 'respuesta_no_valida');
      }
    } catch {
      mostrar('error', 'No pudimos enviar tu solicitud. Escribinos por WhatsApp y te atendemos.');
    } finally {
      clearTimeout(temporizador);
    }
  });
}
