// Tema claro u oscuro, e idioma español o inglés.
(() => {
  const raiz = document.documentElement;
  const leer = (clave) => { try { return localStorage.getItem(clave); } catch { return null; } };
  const guardar = (clave, valor) => { try { localStorage.setItem(clave, valor); } catch { /* sin almacenamiento */ } };

  // Nadie puede mostrar esta web dentro de la suya para engañar con los clics.
  if (window.self !== window.top) {
    raiz.hidden = true;
    return;
  }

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
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const vigia = new IntersectionObserver((entradas) => {
        entradas.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) target.play().catch(() => { /* queda la imagen fija */ });
          else target.pause();
        });
      }, { threshold: 0.35 });
      document.querySelectorAll('.terminal video').forEach((v) => vigia.observe(v));
    }

    // Archivador de proyectos: todas las carpetas miden lo mismo que la más alta, para que encajen al taparse.
    const seccion = document.getElementById('proyectos');
    const cabeza = seccion.querySelector('.cabeza');
    const pila = seccion.querySelector('.pila');
    const proyectos = [...pila.querySelectorAll('.proyecto')];
    seccion.style.setProperty('--cuantos', proyectos.length);
    const POR_FILA = 5;
    const dobleces = proyectos.map((p, i) => {
      p.dataset.fila = i % POR_FILA;
      p.style.setProperty('--fila', i % POR_FILA);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'doblez';
      b.hidden = true;
      b.append(document.createElement('b'));
      p.querySelector('.lengueta').append(b);
      return b;
    });
    const medir = () => {
      seccion.style.setProperty('--cabeza', `${cabeza.offsetHeight}px`);
      pila.classList.add('midiendo');
      const alta = Math.max(...proyectos.map((p) => p.offsetHeight));
      pila.classList.remove('midiendo');
      seccion.style.setProperty('--alta', `${alta}px`);
      // Si la carpeta no cabe entera en la pantalla, se muestran una debajo de otra.
      const pestana = proyectos[0].querySelector('.lengueta').offsetHeight;
      seccion.classList.toggle('sin-apilar', 74 + cabeza.offsetHeight + pestana + alta > window.innerHeight);
    };
    const medidor = new ResizeObserver(medir);
    [cabeza, ...pila.querySelectorAll('.proyecto-info')].forEach((el) => medidor.observe(el));
    window.addEventListener('resize', () => { medir(); repasar(); });

    // Traer una carpeta al frente. Al llegar la siguiente con el scroll, vuelven a su orden.
    let altura = 0; // última posición dada; la más alta queda delante
    let ajustando = 0;
    const arriba = (p) => p.getBoundingClientRect().top;
    const orden = (i) => (Number(proyectos[i].style.zIndex) || 0) * 1000 + i;
    const apiladas = () => (seccion.classList.contains('sin-apilar') ? []
      : proyectos.map((_, i) => i).filter((i) => arriba(proyectos[i]) <= arriba(proyectos[0]) + 1));
    const llegando = (puestas) => proyectos.find((p, i) => !puestas.includes(i)
      && arriba(p) - p.querySelector('.lengueta').offsetHeight < window.innerHeight);

    // Las carpetas suben desde abajo casi transparentes y ganan opacidad, poco a poco, hasta colocarse.
    const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
    const aclarar = () => {
      const alto = window.innerHeight;
      const sitio = seccion.classList.contains('sin-apilar') ? alto * 0.4 : parseFloat(getComputedStyle(proyectos[0]).top);
      const lugares = proyectos.map((p) => arriba(p));
      const alta = proyectos[0].offsetHeight;
      const tapado = (y) => (sitio + alta - y) / alta; // parte de la carpeta colocada que tapa la que sube
      const inicio = Math.min(0, tapado(alto)); // recién asomada por abajo
      proyectos.forEach((p, i) => {
        const t = tapado(lugares[i]);
        // Al tapar un cuarto ya pasa del 75 % de opacidad; el resto lo gana hasta tapar dos tercios.
        const antes = Math.min(1, Math.max(0, (t - inicio) / (0.25 - inicio)));
        const despues = Math.min(1, Math.max(0, (t - 0.25) / 0.4));
        const opacidad = sinMovimiento.matches ? 1 : 0.78 * antes + 0.22 * despues * (2 - despues);
        p.style.opacity = opacidad.toFixed(3);
        p.style.pointerEvents = opacidad < 0.5 ? 'none' : ''; // mientras apenas se ve, el clic es para la de debajo
      });
    };

    const repasar = () => {
      aclarar();
      const puestas = apiladas();
      if (altura && performance.now() > ajustando && llegando(puestas)) {
        altura = 0;
        proyectos.forEach((p) => { p.style.zIndex = ''; });
      }
      proyectos.forEach((p, i) => {
        const fila = puestas.filter((j) => j % POR_FILA === i % POR_FILA);
        const delante = fila.length > 1 && fila.every((j) => orden(j) <= orden(i));
        dobleces[i].hidden = !delante;
        if (!delante) return;
        // La de detrás es la anterior del mismo hueco; tras la primera se vuelve a la última.
        const detras = fila[(fila.indexOf(i) - 1 + fila.length) % fila.length];
        const [numero, nombre] = proyectos[detras].querySelector('.pestana').children;
        dobleces[i].dataset.detras = detras;
        dobleces[i].firstChild.textContent = numero.textContent;
        const accion = document.documentElement.lang === 'en' ? 'Bring to front' : 'Traer al frente';
        dobleces[i].setAttribute('aria-label', `${accion}: ${nombre.textContent}`);
      });
    };
    const traer = (i) => {
      const puestas = apiladas();
      if (!puestas.includes(i)) return;
      const otra = llegando(puestas);
      if (puestas.some((j) => orden(j) > orden(i))) {
        altura += 1;
        proyectos[i].style.zIndex = altura;
      }
      if (otra) { // la que estaba subiendo se aparta
        ajustando = performance.now() + 800;
        window.scrollBy({ top: arriba(otra) - otra.querySelector('.lengueta').offsetHeight - window.innerHeight - 2 });
      }
      repasar();
    };
    proyectos.forEach((p, i) => {
      p.querySelector('.pestana').addEventListener('click', () => traer(i));
      dobleces[i].addEventListener('click', () => {
        const detras = Number(dobleces[i].dataset.detras);
        traer(detras);
        proyectos[detras].querySelector('.pestana').focus({ preventScroll: true });
      });
      // Con el teclado, lo que recibe el foco no puede quedar tapado.
      p.addEventListener('focusin', (e) => { if (!e.target.closest('.lengueta') && e.target.matches(':focus-visible')) traer(i); });
    });
    document.addEventListener('scroll', repasar, { passive: true });
    repasar();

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
      es: ['Desarrollador ', 'web...', 'de agentes...', 'de automatizaciones...'],
      en: ['Developer ', 'for the web...', 'of agents...', 'of automations...'],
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
