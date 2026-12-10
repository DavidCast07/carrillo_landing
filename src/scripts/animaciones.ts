// Animaciones de la página. Con "reducir movimiento" activado todo queda quieto y visible.
const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const raiz = document.documentElement;

// ---- Entrada de la portada: arranca cuando la foto está lista ---------------
const fotoPortada = document.querySelector<HTMLImageElement>('.portada__foto');
const entrar = () => requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add('portada-lista')));
if (!fotoPortada || fotoPortada.complete) entrar();
else {
  fotoPortada.addEventListener('load', entrar, { once: true });
  fotoPortada.addEventListener('error', entrar, { once: true });
}

// ---- Aparición al hacer scroll (una sola vez por elemento) ------------------
const revelables = [...document.querySelectorAll<HTMLElement>('[data-revelar]')];

if (!quieto && 'IntersectionObserver' in window) {
  // Escalonado: cada hermano entra un poco después del anterior.
  revelables.forEach((el) => {
    const hermanos = [...(el.parentElement?.children ?? [])].filter((h) => h.hasAttribute('data-revelar'));
    el.style.setProperty('--orden', String(Math.min(hermanos.indexOf(el), 6)));
  });
  raiz.classList.add('revelar-activo');

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('visible');
        observador.unobserve(e.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  revelables.forEach((el) => observador.observe(el));
}

// ---- Comparador antes / después ---------------------------------------------
document.querySelectorAll<HTMLElement>('.comparador__marco').forEach((marco) => {
  const rango = marco.querySelector<HTMLInputElement>('.comparador__rango');
  if (!rango) return;
  let tocado = false;
  const poner = (v: number) => marco.style.setProperty('--corte', `${v}%`);
  rango.addEventListener('input', () => {
    tocado = true;
    poner(Number(rango.value));
  });

  // Pista la primera vez que se ve: la línea se mueve un poco para invitar a deslizar.
  if (quieto || !('IntersectionObserver' in window)) return;
  const pista = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      pista.disconnect();
      const inicio = performance.now();
      const duracion = 1600;
      const paso = (t: number) => {
        if (tocado) return;
        const p = Math.min(1, (t - inicio) / duracion);
        const v = 50 + Math.sin(p * Math.PI * 2) * 18 * (1 - p);
        poner(v);
        rango.value = String(Math.round(v));
        if (p < 1) requestAnimationFrame(paso);
      };
      setTimeout(() => requestAnimationFrame(paso), 500);
    },
    { threshold: 0.6 },
  );
  pista.observe(marco);
});

// ---- Video: se reproduce solo cuando se ve ----------------------------------
document.querySelectorAll<HTMLVideoElement>('.clip__video').forEach((video) => {
  if (quieto) {
    video.removeAttribute('autoplay');
    video.pause();
    video.controls = true;
    return;
  }
  if (!('IntersectionObserver' in window)) return;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) video.play().catch(() => {});
    else video.pause();
  }).observe(video);
});

// ---- Barra de progreso de lectura (si el navegador no la anima con CSS) ----
const barra = document.querySelector<HTMLElement>('.progreso');
if (barra && !CSS.supports('animation-timeline: scroll()')) {
  let pendiente = false;
  const actualizar = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    barra.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    pendiente = false;
  };
  addEventListener(
    'scroll',
    () => {
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(actualizar);
      }
    },
    { passive: true },
  );
  actualizar();
}
