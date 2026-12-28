// Chatbot sin IA: busca la respuesta en data/chatbot.md por palabras clave.
// La voz sale de un audio grabado o, si no lo hay, del lector del navegador.
(() => {
  const $ = (id) => document.getElementById(id);
  const ventana = $('ventana');
  const mensajes = $('mensajes');
  const sugerencias = $('sugerencias');
  const estado = $('chat-estado');
  const entrada = $('chat-texto');
  const lanzador = $('lanzador');
  const subtitulo = $('subtitulo');
  const Reconocimiento = window.SpeechRecognition || window.webkitSpeechRecognition;

  // Únicos sitios de la página a los que puede llevar una respuesta, y únicos botones que puede pulsar.
  const SECCIONES = ['inicio', 'proyectos', 'herramientas', 'conocimientos', 'nas', 'experiencia', 'formacion', 'sobre-mi', 'contacto'];
  const BOTONES = ['abrir-demo', 'descargar-cv'];
  const LARGO_MAXIMO = 200; // también para lo que llega del micrófono

  let respuestas = null;
  let conVoz = false;
  let conversando = false; // conversación por micrófono: escucha, responde y vuelve a escuchar
  let escucha = null;
  let audio = null;
  let turno = 0; // cambia al callar, para ignorar avisos de una locución anterior
  let ultima = null;

  // ---------- Respuestas ----------
  const VACIAS = new Set('a al ante con de del el en es esta este esto ha he la las lo los me mi mis o para por que se si su sus te tu tus un una unas unos y ya'.split(' '));

  const palabras = (texto) => texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

  // Reduce cada palabra a su raíz aproximada: "estudios" y "estudiado" coinciden.
  const raiz = (p) => {
    const singular = p.length > 3 ? p.replace(/s$/, '') : p;
    return singular.length > 6 ? singular.slice(0, 6) : singular;
  };
  const raices = (texto) => {
    const todas = palabras(texto);
    const utiles = todas.filter((p) => !VACIAS.has(p));
    return (utiles.length ? utiles : todas).map(raiz);
  };

  const leerMd = (md) => md
    .replace(/\r/g, '')
    .split(/^---$/m).slice(1).join('---')
    .split(/^## /m).slice(1)
    .map((bloque) => {
      const [id, ...lineas] = bloque.split('\n');
      const campos = {};
      const texto = [];
      lineas.forEach((linea) => {
        const campo = linea.match(/^(Pregunta|Claves|Audio|Seccion|Abre):\s*(.*)$/);
        if (campo) campos[campo[1]] = campo[2].trim();
        else if (linea.trim()) texto.push(linea.trim());
      });
      return {
        id: id.trim(),
        pregunta: campos.Pregunta || '',
        audio: campos.Audio || '',
        seccion: campos.Seccion || '',
        abre: campos.Abre || '',
        claves: (campos.Claves || '').split(',').map((c) => raices(c)).filter((c) => c.length),
        texto: texto.join(' '),
      };
    });

  const buscar = (pregunta) => {
    const dichas = new Set(raices(pregunta));
    let mejor = null;
    let mejorNota = 0;
    respuestas.forEach((r) => {
      // Una frase completa pesa más que varias palabras sueltas.
      const vistas = new Set();
      let nota = 0;
      r.claves.forEach((clave) => {
        const id = clave.join(' ');
        if (vistas.has(id) || !clave.every((p) => dichas.has(p))) return;
        vistas.add(id);
        nota += clave.length ** 2;
      });
      // El saludo o el agradecimiento no deben tapar una pregunta de verdad.
      if (['saludo', 'gracias', 'despedida'].includes(r.id)) nota = Math.min(nota, 0.5);
      // En caso de empate gana la última: en el MD van primero las respuestas generales.
      if (nota && nota >= mejorNota) { mejor = r; mejorNota = nota; }
    });
    return mejor || porId('no-entiendo');
  };
  const porId = (id) => respuestas.find((r) => r.id === id);

  const cargar = async () => {
    if (respuestas) return true;
    try {
      const res = await fetch('data/chatbot.md');
      if (!res.ok) throw new Error(res.status);
      respuestas = leerMd(await res.text());
      return true;
    } catch {
      decir('No he podido cargar mis respuestas. Recarga la página para intentarlo de nuevo.');
      return false;
    }
  };

  // ---------- Ventana ----------
  const pintar = () => {
    const abierta = !ventana.hidden;
    const hablando = lanzador.dataset.modo;
    lanzador.setAttribute('aria-expanded', String(abierta));
    $('lanzador-texto').textContent = { voz: 'Hablando…', micro: 'Escuchando…' }[hablando] || 'Pregúntame';
    $('chat-audio').setAttribute('aria-pressed', String(conVoz));
    $('chat-micro').setAttribute('aria-pressed', String(conversando));
    $('agente-hablar').setAttribute('aria-pressed', String(conversando));
    $('chat-micro').setAttribute('aria-label', conversando ? 'Terminar la conversación por voz' : 'Hablar con el asistente');
  };
  // El aviso se ve en la ventana y también en la portada.
  const informar = (texto) => {
    estado.textContent = texto;
    if (texto) subtitulo.textContent = texto;
  };
  // Volumen de la voz, de 0 a 1. La esfera de la portada se mueve con él.
  const nivel = (v) => { document.documentElement.dispatchEvent(new CustomEvent('voz', { detail: v })); };
  const modo = (valor) => {
    lanzador.dataset.modo = valor;
    document.documentElement.dataset.agente = valor; // anima la portada
    informar(valor === 'micro' ? 'Te escucho. Habla cuando quieras.' : '');
    pintar();
  };

  const burbuja = (texto, clase) => {
    const p = document.createElement('p');
    p.className = clase;
    // Una frase por elemento, para marcar la que se está leyendo.
    (texto.match(/[^.!?]+[.!?]+(?=\s|$)\s*|.+$/g) || [texto]).forEach((frase) => {
      const s = document.createElement('span');
      s.textContent = frase;
      p.append(s);
    });
    mensajes.append(p);
    mensajes.scrollTop = mensajes.scrollHeight;
    return p;
  };
  const decir = (texto) => burbuja(texto, 'suyo');

  const botones = (lista) => {
    sugerencias.replaceChildren(...lista.map(([texto, accion]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = texto;
      b.addEventListener('click', accion);
      return b;
    }));
  };
  const proponer = () => botones(respuestas
    .filter((r) => r.pregunta)
    .map((r) => [r.pregunta, () => { terminarConversacion(); preguntar(r.pregunta, r); }]));

  const abrir = async () => {
    ventana.hidden = false;
    pintar();
    if (!mensajes.childElementCount && await cargar() && !mensajes.childElementCount) {
      const r = porId('saludo');
      ultima = { r, p: decir(r.texto) };
      decir('¿Prefieres leer mis respuestas o escucharlas?');
      botones([
        ['Leer', () => { proponer(); entrada.focus(); }],
        ['Escuchar', () => { proponer(); conVoz = true; hablar(); }],
      ]);
    }
    mensajes.scrollTop = mensajes.scrollHeight;
    $('chat-minimizar').focus();
  };
  // Minimizar no corta la voz ni la conversación.
  const minimizar = () => { ventana.hidden = true; pintar(); lanzador.focus(); };
  const cerrar = () => {
    terminarConversacion();
    callar();
    conVoz = false;
    ultima = null;
    mensajes.replaceChildren();
    sugerencias.replaceChildren();
    entrada.value = '';
    minimizar();
  };

  const preguntar = async (dicho, respuesta) => {
    const texto = dicho.slice(0, LARGO_MAXIMO);
    callar();
    burbuja(texto, 'mio');
    if (!await cargar()) return terminarConversacion();
    const r = respuesta || buscar(texto);
    ultima = { r, p: decir(r.texto) };
    subtitulo.textContent = r.texto;
    proponer();
    if (conVoz) hablar();
    acompanar(r);
  };

  // El agente lleva al visitante a la parte de la página de la que habla.
  const acompanar = (r) => {
    if (SECCIONES.includes(r.seccion)) document.getElementById(r.seccion)?.scrollIntoView();
    if (BOTONES.includes(r.abre)) document.getElementById(r.abre)?.click();
  };

  // ---------- Voz ----------
  const callar = () => {
    turno += 1;
    silenciar();
    if (audio) { audio.pause(); audio = null; }
    if (window.speechSynthesis) speechSynthesis.cancel();
    mensajes.querySelectorAll('.leyendo').forEach((s) => s.classList.remove('leyendo'));
    if (lanzador.dataset.modo === 'voz') modo('');
  };

  const hablar = () => {
    if (!ultima) return;
    callar();
    const mio = turno;
    const { r, p } = ultima;
    const fin = (aviso) => {
      if (mio !== turno) return;
      callar();
      if (aviso) informar(aviso);
      if (conversando) escuchar();
    };
    modo('voz');
    if (r.audio) {
      audio = new Audio(`audio/${encodeURIComponent(r.audio)}`);
      medir(audio);
      audio.onended = () => fin();
      // Si el audio falta o no se puede reproducir, lee el navegador.
      audio.play().catch(() => { if (mio === turno) { audio = null; leer([...p.children], mio, fin); } });
    } else {
      leer([...p.children], mio, fin);
    }
  };

  // Mide el volumen real de los audios grabados.
  let contexto = null;
  const medir = (el) => {
    try {
      contexto ||= new AudioContext();
      contexto.resume();
      const analizador = contexto.createAnalyser();
      analizador.fftSize = 512;
      contexto.createMediaElementSource(el).connect(analizador).connect(contexto.destination);
      const datos = new Uint8Array(analizador.fftSize);
      const leerNivel = () => {
        if (audio !== el) return;
        analizador.getByteTimeDomainData(datos);
        const media = Math.sqrt(datos.reduce((t, v) => t + ((v - 128) / 128) ** 2, 0) / datos.length);
        nivel(media < 0.012 ? 0 : Math.min(1, media * 5)); // por debajo es silencio
        requestAnimationFrame(leerNivel);
      };
      leerNivel();
    } catch { /* sin medidor, la esfera se mueve sola */ }
  };

  // La voz del navegador no deja medir su volumen, así que se calcula palabra a palabra:
  // sube y baja con cada sílaba y se queda en cero en los espacios y en las pausas.
  let ritmo = 72; // milisegundos por letra; se corrige con lo que tarda cada frase
  let boca = null; // palabra que se está diciendo
  let relojes = [];
  const silabas = (p) => (p.match(/[aeiouáéíóúü]+/gi) || ['']).length;
  const animar = () => {
    if (!boca) return;
    const avance = (performance.now() - boca.inicio) / boca.dura;
    if (avance >= 1) { boca = null; nivel(0); return; }
    nivel(boca.fuerza * Math.abs(Math.sin(Math.PI * boca.silabas * avance)));
    requestAnimationFrame(animar);
  };
  const pronunciar = (palabra) => {
    const letras = palabra.replace(/[^\p{L}\p{N}]/gu, '');
    if (!letras) return;
    const parada = !boca;
    boca = {
      inicio: performance.now(),
      dura: Math.max(110, letras.length * ritmo * 0.85),
      silabas: silabas(letras),
      fuerza: Math.min(1, 0.45 + letras.length * 0.06), // las palabras largas mueven más
    };
    if (parada) animar();
  };
  const silenciar = () => {
    relojes.forEach(clearTimeout);
    relojes = [];
    boca = null;
    nivel(0);
  };
  // Para las voces que no avisan de cada palabra: reparte la frase según sus letras.
  const PAUSA = { ',': 3, ';': 4, ':': 4 };
  const pesoDe = (p) => p.length + 1 + (PAUSA[p.at(-1)] || 0);
  const estimar = (frase) => {
    let espera = 60;
    frase.trim().split(/\s+/).forEach((p) => {
      relojes.push(setTimeout(() => pronunciar(p), espera));
      espera += pesoDe(p) * ritmo;
    });
  };

  const vozEspanola = () => {
    const voces = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('es'));
    return voces.find((v) => v.localService && /es[-_]es/i.test(v.lang))
      || voces.find((v) => /es[-_]es/i.test(v.lang)) || voces[0];
  };

  const leer = (frases, mio, fin) => {
    const sinVoz = 'Este navegador no puede leer en voz alta. Tienes la respuesta escrita.';
    if (!window.speechSynthesis) return fin(sinVoz);
    const voz = vozEspanola();
    const siguiente = (i) => {
      if (mio !== turno) return;
      if (i > 0) frases[i - 1].classList.remove('leyendo');
      if (i === frases.length) return fin();
      const u = new SpeechSynthesisUtterance(frases[i].textContent);
      u.lang = 'es-ES';
      if (voz) u.voice = voz;
      // Algunos navegadores sin voces instaladas no avisan del fallo.
      let empezo = false;
      const espera = setTimeout(() => { if (mio === turno) fin(sinVoz); }, 5000);
      const frase = frases[i].textContent;
      let desde = 0;
      let avisa = false;
      u.onstart = () => {
        empezo = true;
        desde = performance.now();
        clearTimeout(espera);
        if (mio === turno) estimar(frase);
        if (mio === turno) { frases[i].classList.add('leyendo'); subtitulo.textContent = frases[i].textContent; }
      };
      u.onboundary = (ev) => {
        if (mio !== turno || (ev.name && ev.name !== 'word')) return;
        if (!avisa) { avisa = true; silenciar(); } // la voz marca las palabras: sobra la estimación
        pronunciar(frase.slice(ev.charIndex).match(/^\S+/)?.[0] || '');
      };
      u.onend = () => {
        clearTimeout(espera);
        if (mio === turno) silenciar();
        if (empezo && mio === turno) {
          const peso = frase.trim().split(/\s+/).reduce((n, p) => n + pesoDe(p), 0);
          ritmo = Math.min(110, Math.max(45, (performance.now() - desde) / peso));
        }
        if (empezo) siguiente(i + 1);
        else if (mio === turno) fin(sinVoz);
      };
      u.onerror = () => { clearTimeout(espera); if (mio === turno) fin(sinVoz); };
      speechSynthesis.speak(u);
    };
    siguiente(0);
  };

  // ---------- Micrófono ----------
  const terminarConversacion = () => {
    conversando = false;
    if (escucha) { const e = escucha; escucha = null; e.abort(); }
    if (lanzador.dataset.modo === 'micro') modo('');
    pintar();
  };

  const escuchar = () => {
    const e = new Reconocimiento();
    escucha = e;
    e.lang = 'es-ES';
    e.interimResults = false;
    let oido = '';
    let aviso = 'No te he oído. Pulsa el micrófono para volver a intentarlo.';
    e.onresult = (ev) => { oido = ev.results[0][0].transcript.trim(); };
    e.onerror = (ev) => {
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') aviso = 'No tengo permiso para usar el micrófono. Puedes activarlo en el navegador o escribirme.';
      else if (ev.error === 'audio-capture') aviso = 'No encuentro ningún micrófono. Puedes escribirme.';
      else if (ev.error !== 'no-speech') aviso = 'El reconocimiento de voz no está disponible ahora. Puedes escribirme.';
    };
    e.onend = () => {
      if (escucha !== e) return;
      escucha = null;
      if (oido) { modo(''); preguntar(oido); return; }
      terminarConversacion();
      informar(aviso);
    };
    modo('micro');
    try { e.start(); } catch { terminarConversacion(); informar('No he podido activar el micrófono. Puedes escribirme.'); }
  };

  // ---------- Botones ----------
  lanzador.addEventListener('click', () => (ventana.hidden ? abrir() : minimizar()));
  $('chat-minimizar').addEventListener('click', minimizar);
  $('chat-cerrar').addEventListener('click', cerrar);
  ventana.addEventListener('keydown', (e) => { if (e.key === 'Escape') minimizar(); });

  $('chat-audio').addEventListener('click', () => {
    conVoz = !conVoz;
    if (conVoz) hablar();
    else { terminarConversacion(); callar(); }
    pintar();
  });

  const conversar = () => {
    if (conversando) { terminarConversacion(); callar(); return; }
    if (!Reconocimiento) {
      informar('Este navegador no permite hablar con el asistente. Prueba con Chrome, Edge o Safari, o escríbeme.');
      return;
    }
    callar();
    conVoz = true;
    conversando = true;
    escuchar();
  };
  $('chat-micro').addEventListener('click', () => {
    if (!conversando && Reconocimiento && !mensajes.querySelector('.nota')) {
      burbuja('Para entenderte, el navegador puede enviar el audio a su propio servicio de voz. Esta web no lo guarda.', 'nota');
    }
    conversar();
  });
  $('agente-hablar').addEventListener('click', conversar);
  $('agente-escribir').addEventListener('click', abrir);
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    if (e.target.closest('input, select, textarea')) return;
    e.preventDefault();
    conversar();
  });

  $('chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const texto = entrada.value.trim();
    if (!texto) return;
    entrada.value = '';
    terminarConversacion();
    preguntar(texto);
  });

  window.addEventListener('pagehide', () => { terminarConversacion(); callar(); });
  if (window.speechSynthesis) speechSynthesis.getVoices(); // adelanta la carga de voces
})();
