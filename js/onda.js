// Esfera de caracteres de la portada. Se mueve más cuando el agente escucha o habla.
(() => {
  const lienzo = document.getElementById('onda');
  const COLUMNAS = 58;
  const FILAS = 28;
  const TONOS = ' .·:-=+*#%@';
  const ENERGIA = { '': 0.12, micro: 0.4, voz: 1 };
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let energia = ENERGIA[''];
  let visible = true;
  let ultimo = 0;

  const dibujar = (t) => {
    let salida = '';
    // Mientras habla, la amplitud varía para que parezca voz.
    const pulso = energia * (0.6 + 0.4 * Math.sin(t * 7) * Math.sin(t * 3.1));
    for (let f = 0; f < FILAS; f += 1) {
      for (let c = 0; c < COLUMNAS; c += 1) {
        const x = (c / (COLUMNAS - 1)) * 2.3 - 1.15;
        const y = (f / (FILAS - 1)) * 2.3 - 1.15;
        const r = Math.hypot(x, y);
        const angulo = Math.atan2(y, x);
        const borde = 0.8 + pulso * 0.17 * Math.sin(angulo * 5 + t * 3) + 0.03 * Math.sin(angulo * 3 - t);
        if (r > borde) { salida += ' '; continue; }
        const z = Math.sqrt(1 - (r / borde) ** 2);
        const luz = z * 0.55 + 0.25 * Math.sin(x * 5 + t * 1.3 + z * 3) + 0.2 * Math.sin(y * (6 + pulso * 7) - t * (1.6 + pulso * 3));
        salida += TONOS[Math.max(1, Math.min(TONOS.length - 1, Math.round((luz + 0.25) * TONOS.length)))];
      }
      salida += '\n';
    }
    lienzo.textContent = salida;
  };

  const ciclo = (ms) => {
    if (!visible || quieto.matches) return;
    if (ms - ultimo > 60) {
      ultimo = ms;
      energia += ((ENERGIA[document.documentElement.dataset.agente || ''] ?? 0) - energia) * 0.18;
      dibujar(ms / 1000);
    }
    requestAnimationFrame(ciclo);
  };

  dibujar(1);
  new IntersectionObserver(([e]) => {
    const antes = visible;
    visible = e.isIntersecting;
    if (visible && !antes) requestAnimationFrame(ciclo);
  }).observe(lienzo);
  requestAnimationFrame(ciclo);
})();
