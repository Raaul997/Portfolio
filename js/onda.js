// Esfera del agente: puntos y anillos que giran despacio y sin ritmo fijo.
// Solo se deforma cuando el agente habla, siguiendo su voz.
(() => {
  const lienzo = document.getElementById('onda');
  const ctx = lienzo.getContext('2d');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const N = 900;
  const RADIO = 0.33; // respecto al ancho del lienzo
  const TAU = Math.PI * 2;

  // Reparto uniforme de puntos sobre la esfera.
  const puntos = Array.from({ length: N }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / N;
    const r = Math.sqrt(1 - y * y);
    const a = i * Math.PI * (3 - Math.sqrt(5));
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
  const ANILLOS = [
    { radio: 1.2, inclina: 1.15, giro: 0.35, trozos: [[0, 1.9], [2.3, 4.4], [4.9, 5.9]] },
    { radio: 1.33, inclina: -0.95, giro: -0.22, trozos: [[0.4, 1.2], [1.6, 3.7], [4.2, 6]] },
  ];

  let visible = true;
  let voz = 0; // amplitud suavizada
  let impulso = 0; // último volumen recibido
  let giro = 0.6;
  let vuelco = 0;
  let antes = 0;
  let color = '#ff3c14';

  document.documentElement.addEventListener('voz', (e) => { impulso = Math.max(impulso, e.detail); });
  const leerColor = () => { color = getComputedStyle(lienzo).color; };
  new MutationObserver(leerColor).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const dibujar = (t) => {
    const W = lienzo.width;
    const R = W * RADIO;
    const [cg, sg, cv, sv] = [Math.cos(giro), Math.sin(giro), Math.cos(vuelco), Math.sin(vuelco)];
    ctx.clearRect(0, 0, W, W);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;

    // Núcleo
    const luz = ctx.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, R * (0.55 + voz * 0.35));
    luz.addColorStop(0, color);
    luz.addColorStop(1, 'transparent');
    ctx.globalAlpha = 0.3 + voz * 0.4;
    ctx.fillStyle = luz;
    ctx.fillRect(0, 0, W, W);
    ctx.fillStyle = color;

    puntos.forEach(([x, y, z]) => {
      const onda = Math.sin(x * 4 + t * 5) * Math.sin(y * 5 - t * 6.5) + 0.5 * Math.sin(z * 9 + t * 8);
      const k = 1 + voz * 0.2 * onda;
      const x1 = x * cg + z * sg;
      const z1 = z * cg - x * sg;
      const y1 = y * cv - z1 * sv;
      const z2 = z1 * cv + y * sv;
      const cerca = (z2 + 1) / 2;
      const p = 1 / (1.35 - z2 * 0.28) * 1.2;
      const d = (1.8 + cerca * 3.4 + voz * Math.max(0, onda) * 1.6) * (W / 880);
      ctx.globalAlpha = 0.2 + cerca * 0.8;
      ctx.fillRect(W / 2 + x1 * R * k * p - d / 2, W / 2 + y1 * R * k * p - d / 2, d, d);
    });

    ANILLOS.forEach((a) => {
      ctx.lineWidth = (2 + voz * 1.5) * (W / 880);
      ctx.globalAlpha = 0.6 + voz * 0.35;
      const r = R * a.radio * (1 + voz * 0.09);
      a.trozos.forEach(([de, hasta]) => {
        ctx.beginPath();
        ctx.ellipse(W / 2, W / 2, r, r * Math.abs(Math.cos(a.inclina + vuelco * 0.6)) + r * 0.08, a.inclina * 0.5, de + giro * a.giro * 3, hasta + giro * a.giro * 3);
        ctx.stroke();
      });
    });

    // Corona de marcas exterior
    ctx.lineWidth = 2 * (W / 880);
    for (let i = 0; i < 96; i += 1) {
      const a = (i / 96) * TAU - giro * 0.25;
      const largo = 0.025 + voz * 0.11 * Math.abs(Math.sin(i * 0.7 + t * 9) * Math.sin(i * 0.23 - t * 5));
      ctx.globalAlpha = i % 8 === 0 ? 0.9 : 0.45 + voz * 0.4;
      ctx.beginPath();
      ctx.moveTo(W / 2 + Math.cos(a) * R * 1.36, W / 2 + Math.sin(a) * R * 1.36);
      ctx.lineTo(W / 2 + Math.cos(a) * R * (1.36 + largo), W / 2 + Math.sin(a) * R * (1.36 + largo));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  const ciclo = (ms) => {
    if (!visible || quieto.matches) return;
    requestAnimationFrame(ciclo);
    if (ms - antes < 30) return;
    const dt = Math.min(0.1, (ms - antes) / 1000);
    antes = ms;
    const t = ms / 1000;
    const modo = document.documentElement.dataset.agente || '';
    // Giro lento e irregular: acelera, frena y a veces casi se detiene.
    const deriva = 0.1 + 0.09 * Math.sin(t * 0.31) + 0.07 * Math.sin(t * 0.83 + 1) + 0.05 * Math.sin(t * 1.7 + 2);
    giro += dt * (deriva + voz * 0.5);
    vuelco = 0.28 * Math.sin(t * 0.13) + 0.12 * Math.sin(t * 0.37);
    // Algunas voces no avisan de cada palabra: se añade un pulso propio.
    const propio = modo === 'voz' ? 0.3 + 0.3 * Math.abs(Math.sin(t * 6.1) * Math.sin(t * 2.3)) : 0;
    impulso *= Math.exp(-dt * 5);
    const meta = modo === 'voz' ? Math.min(1, propio + impulso * 0.6) : 0;
    voz += (meta - voz) * Math.min(1, dt * (meta > voz ? 14 : 5));
    dibujar(t);
  };

  leerColor();
  dibujar(0);
  new IntersectionObserver(([e]) => {
    const estaba = visible;
    visible = e.isIntersecting;
    if (visible && !estaba) requestAnimationFrame(ciclo);
  }).observe(lienzo);
  requestAnimationFrame(ciclo);
})();
