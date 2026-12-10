// Pestañas de categorías y selector de tamaño de vehículo.
// Sin JavaScript se ven todas las categorías y todos los precios.

const pestanas = [...document.querySelectorAll<HTMLButtonElement>('.pestana')];
const paneles = [...document.querySelectorAll<HTMLElement>('.panel')];

function activar(id: string, enfocar = false) {
  pestanas.forEach((p) => {
    const activa = p.dataset.tab === id;
    p.setAttribute('aria-selected', String(activa));
    p.tabIndex = activa ? 0 : -1;
    if (activa && enfocar) p.focus();
    if (activa) p.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  });
  paneles.forEach((panel) => (panel.dataset.activo = String(panel.dataset.panel === id)));
}

pestanas.forEach((p, i) => {
  p.addEventListener('click', () => activar(p.dataset.tab!));
  p.addEventListener('keydown', (e) => {
    const mover = { ArrowRight: 1, ArrowLeft: -1, Home: -i, End: pestanas.length - 1 - i }[e.key];
    if (mover === undefined) return;
    e.preventDefault();
    const siguiente = pestanas[(i + mover + pestanas.length) % pestanas.length];
    activar(siguiente.dataset.tab!, true);
  });
});

// Los mosaicos de servicios abren su categoría.
document.querySelectorAll<HTMLAnchorElement>('[data-ir-tab]').forEach((a) => {
  a.addEventListener('click', () => activar(a.dataset.irTab!));
});

// Tamaño de vehículo
const CLAVE = 'carrillo-tamano';
function elegirTamano(id: string) {
  document.querySelectorAll<HTMLElement>('.panel [data-tamano]').forEach((el) => {
    el.dataset.activo = String(el.dataset.tamano === id);
  });
  try {
    localStorage.setItem(CLAVE, id);
  } catch {
    // Sin almacenamiento: solo no se recuerda la elección.
  }
}

const radios = [...document.querySelectorAll<HTMLInputElement>('input[name="tamano"]')];
radios.forEach((r) => r.addEventListener('change', () => r.checked && elegirTamano(r.value)));

try {
  const guardado = localStorage.getItem(CLAVE);
  const radio = radios.find((r) => r.value === guardado);
  if (radio) {
    radio.checked = true;
    elegirTamano(radio.value);
  }
} catch {
  // Ignorar
}
