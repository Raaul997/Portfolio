// Tema claro u oscuro, e idioma español o inglés.
(() => {
  const raiz = document.documentElement;
  const leer = (clave) => { try { return localStorage.getItem(clave); } catch { return null; } };
  const guardar = (clave, valor) => { try { localStorage.setItem(clave, valor); } catch { /* sin almacenamiento */ } };

  // Se aplica antes de pintar la página para evitar un destello.
  if (leer('tema') === 'light') raiz.dataset.theme = 'light';

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('tema').addEventListener('click', () => {
      raiz.dataset.theme = raiz.dataset.theme === 'dark' ? 'light' : 'dark';
      guardar('tema', raiz.dataset.theme);
    });

    // Carrusel infinito: se repite cada cinta y la copia se oculta a los lectores de pantalla.
    const carrusel = document.getElementById('carrusel');
    carrusel.querySelectorAll('.cinta').forEach((cinta) => {
      const originales = [...cinta.children];
      for (let i = 0; i < 3; i += 1) {
        originales.forEach((li) => {
          const copia = li.cloneNode(true);
          copia.setAttribute('aria-hidden', 'true');
          cinta.append(copia);
        });
      }
    });
    // Demo visual: solo se reproduce mientras se ve, y nunca con movimiento reducido.
    const video = document.getElementById('fichajes-video');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting) video.play().catch(() => { /* queda la imagen fija */ });
        else video.pause();
      }, { threshold: 0.35 }).observe(video);
    }

    // Menú vertical de móvil
    const menu = document.getElementById('menu');
    document.getElementById('menu-abrir').addEventListener('click', () => menu.showModal());
    document.getElementById('menu-cerrar').addEventListener('click', () => menu.close());
    menu.addEventListener('click', (e) => {
      const enlace = e.target.closest('a');
      if (!enlace && e.target !== menu) return;
      menu.close();
      if (enlace?.dataset.abre) document.getElementById(enlace.dataset.abre).click();
    });

    // "Desarrollador web…": escribe y borra cada especialidad.
    const escrito = document.getElementById('escrito');
    const FRASES = {
      es: ['Desarrollador ', 'web...', 'de IA...', 'de automatizaciones...'],
      en: ['Developer ', 'for the web...', 'of AI...', 'of automations...'],
    };
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      raiz.classList.add('escribiendo');
      let turno = 0;
      let letras = 0;
      let borrando = false;
      const teclear = () => {
        const [fijo, ...finales] = FRASES[raiz.lang] || FRASES.es;
        const final = finales[turno % finales.length];
        letras = Math.min(letras, final.length);
        escrito.textContent = fijo + final.slice(0, letras);
        let espera = borrando ? 35 : 85 + Math.random() * 60;
        if (!borrando && letras === final.length) { borrando = true; espera = 1900; }
        else if (borrando && letras === 0) { borrando = false; turno += 1; espera = 350; }
        else letras += borrando ? -1 : 1;
        setTimeout(teclear, espera);
      };
      teclear();
    }

    new IntersectionObserver(([e]) => raiz.classList.toggle('en-portada', e.isIntersecting), { rootMargin: '-120px 0px 0px' })
      .observe(document.getElementById('agente-hablar'));

    const boton = document.getElementById('idioma');
    const textos = [...document.querySelectorAll('[data-en]')].map((el) => ({ el, es: el.textContent, en: el.dataset.en }));
    const atributos = [
      ...[...document.querySelectorAll('[data-en-alt]')].map((el) => ({ el, attr: 'alt', es: el.alt, en: el.dataset.enAlt })),
      ...[...document.querySelectorAll('[data-en-label]')].map((el) => ({ el, attr: 'aria-label', es: el.getAttribute('aria-label'), en: el.dataset.enLabel })),
    ];

    const poner = (idioma) => {
      raiz.lang = idioma;
      textos.forEach((t) => { t.el.textContent = t[idioma]; });
      atributos.forEach((a) => a.el.setAttribute(a.attr, a[idioma]));
      const otro = idioma === 'es' ? 'en' : 'es';
      boton.textContent = otro.toUpperCase();
      boton.lang = otro;
      boton.setAttribute('aria-label', otro === 'en' ? 'Switch to English' : 'Cambiar a español');
    };

    if (leer('idioma') === 'en') poner('en');
    boton.addEventListener('click', () => {
      poner(raiz.lang === 'es' ? 'en' : 'es');
      guardar('idioma', raiz.lang);
    });
  });
})();
