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
    document.getElementById('carrusel-pausa').addEventListener('click', (e) => {
      const parado = carrusel.classList.toggle('parado');
      e.currentTarget.setAttribute('aria-pressed', String(parado));
    });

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
