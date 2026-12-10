import negocio from '../data/negocio.json';

export { negocio };

/** Un valor entre corchetes, como [WHATSAPP], es un dato pendiente del brief. */
export function esMarcador(valor: unknown): boolean {
  return typeof valor === 'string' && /^\[.*\]$/.test(valor.trim());
}

/** Enlace de WhatsApp con el mensaje ya escrito. */
export function enlaceWhatsapp(mensaje: string = negocio.mensajeWhatsapp): string {
  const numero = negocio.whatsapp.replace(/\D/g, '');
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}

/** Enlace a una red social: acepta usuario (@carrillo) o URL completa. */
export function enlaceRed(red: 'instagram' | 'facebook', valor: string): string | null {
  if (esMarcador(valor) || !valor) return null;
  if (/^https?:\/\//.test(valor)) return valor;
  const usuario = valor.replace(/^@/, '');
  return red === 'instagram' ? `https://instagram.com/${usuario}` : `https://facebook.com/${usuario}`;
}
