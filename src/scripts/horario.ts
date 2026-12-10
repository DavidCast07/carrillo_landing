// Resalta el día de hoy en la tabla de horario (hora de El Salvador).
const dia = new Intl.DateTimeFormat('es-SV', { weekday: 'long', timeZone: 'America/El_Salvador' })
  .format(new Date())
  .toLowerCase();

const grupos: Record<string, string[]> = {
  'lunes a jueves': ['lunes', 'martes', 'miércoles', 'jueves'],
};

document.querySelectorAll<HTMLElement>('.horario__fila').forEach((fila) => {
  const dias = (fila.dataset.dias || '').toLowerCase();
  const incluidos = grupos[dias] || [dias];
  if (incluidos.includes(dia)) {
    fila.classList.add('horario__fila--hoy');
    fila.querySelector('dt')?.insertAdjacentHTML('beforeend', ' <span class="hoy">hoy</span>');
  }
});
