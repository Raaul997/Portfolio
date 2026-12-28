// Simulación del terminal de fichajes. Todo ocurre en el navegador y con datos inventados.
document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);
  const dialogo = $('demo-fichajes');
  const t = (es, en) => (document.documentElement.lang === 'en' ? en : es);

  const DIAS = [['Lunes', 'Monday'], ['Martes', 'Tuesday'], ['Miércoles', 'Wednesday'], ['Jueves', 'Thursday'], ['Viernes', 'Friday']];
  const HOY = 4;
  const ENTRADA_MAX = '08:10';
  const SALIDA_MIN = '17:00';
  const EMPLEADOS = [
    { id: 'E01', nombre: 'Lucía Prueba', semana: [['08:00', '17:05'], ['08:04', '17:00'], ['07:58', '17:02'], ['08:06', '17:10']] },
    { id: 'E02', nombre: 'Marcos Ejemplo', semana: [['08:02', '17:00'], ['08:25', '17:15'], ['08:05', '17:00'], ['08:01', '17:04']] },
    { id: 'E03', nombre: 'Nora Muestra', semana: [['08:31', '17:00'], ['08:03', '16:20'], ['08:22', '17:01'], ['08:00', '17:00']] },
  ];

  let fichajes = [];
  let paso = 0;

  const reiniciar = () => {
    fichajes = EMPLEADOS.flatMap((e) => e.semana.flatMap(([entrada, salida], dia) => [
      { id: e.id, dia, tipo: 'E', hora: entrada },
      { id: e.id, dia, tipo: 'S', hora: salida },
    ]));
    $('demo-hora').value = '08:05';
    avisar('');
    pintar();
  };

  const nombre = (id) => EMPLEADOS.find((e) => e.id === id).nombre;
  const buscar = (id, dia, tipo) => fichajes.find((f) => f.id === id && f.dia === dia && f.tipo === tipo);
  const minutos = (hora) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3));
  const esIncidencia = (f) => (f.tipo === 'E' ? f.hora > ENTRADA_MAX : f.hora < SALIDA_MIN);
  const avisar = (texto) => {
    $('demo-aviso').textContent = texto;
    if (texto) $('demo-aviso').scrollIntoView({ block: 'nearest' });
  };

  const fila = (celdas) => {
    const tr = document.createElement('tr');
    celdas.forEach(([texto, clase]) => {
      const td = document.createElement('td');
      if (clase) {
        const s = document.createElement('span');
        s.className = clase;
        s.textContent = texto;
        td.append(s);
      } else td.textContent = texto;
      tr.append(td);
    });
    return tr;
  };

  const pintar = () => {
    // Paso 1: no se puede salir sin haber entrado, ni fichar dos veces lo mismo.
    const id = $('demo-empleado').value;
    const entrada = buscar(id, HOY, 'E');
    const salida = buscar(id, HOY, 'S');
    $('demo-entrada').disabled = Boolean(entrada);
    $('demo-salida').disabled = !entrada || Boolean(salida);

    // Paso 2: registros, del más reciente al más antiguo.
    $('demo-registros').replaceChildren(...[...fichajes]
      .sort((a, b) => b.dia - a.dia || b.hora.localeCompare(a.hora))
      .map((f) => fila([
        [nombre(f.id)],
        [f.tipo === 'E' ? t('Entrada', 'In') : t('Salida', 'Out')],
        [t(...DIAS[f.dia])],
        [f.hora, esIncidencia(f) ? 'atipico' : ''],
      ])));

    // Paso 3: horas de las jornadas cerradas e incidencias de la semana.
    $('demo-resumen').replaceChildren(...EMPLEADOS.map((e) => {
      const total = DIAS.reduce((suma, _, dia) => {
        const a = buscar(e.id, dia, 'E');
        const b = buscar(e.id, dia, 'S');
        return a && b ? suma + minutos(b.hora) - minutos(a.hora) : suma;
      }, 0);
      const n = fichajes.filter((f) => f.id === e.id && esIncidencia(f)).length;
      const [clase, texto] = n === 0 ? ['bien', t('Sin incidencias', 'No incidents')]
        : n === 1 ? ['aviso', t('1 incidencia', '1 incident')]
          : ['mal', t(`${n} incidencias`, `${n} incidents`)];
      return fila([
        [e.nombre],
        [`${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`],
        [texto, `semaforo ${clase}`],
      ]);
    }));
  };

  const irA = (n) => {
    paso = n;
    dialogo.querySelectorAll('[data-paso]').forEach((b) => {
      if (Number(b.dataset.paso) === n) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    dialogo.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = Number(p.dataset.panel) !== n; });
    $('demo-anterior').disabled = n === 0;
    $('demo-siguiente').textContent = n === 2 ? t('Terminar', 'Finish') : t('Siguiente', 'Next');
    dialogo.querySelector('.demo-cuerpo').scrollTop = 0;
  };

  const fichar = (tipo) => {
    const id = $('demo-empleado').value;
    const hora = $('demo-hora').value;
    if (!hora) return avisar(t('Indica una hora para fichar.', 'Enter a time first.'));
    if (tipo === 'S' && hora <= buscar(id, HOY, 'E').hora) {
      return avisar(t('La salida tiene que ser posterior a la entrada.', 'Clock-out must be later than clock-in.'));
    }
    const nuevo = { id, dia: HOY, tipo, hora };
    fichajes.push(nuevo);
    if (tipo === 'E') $('demo-hora').value = hora < SALIDA_MIN ? SALIDA_MIN : hora;
    pintar();
    const hecho = tipo === 'E'
      ? t(`Entrada registrada a las ${hora}.`, `Clocked in at ${hora}.`)
      : t(`Salida registrada a las ${hora}.`, `Clocked out at ${hora}.`);
    avisar(esIncidencia(nuevo) ? `${hecho} ${t('Cuenta como incidencia.', 'It counts as an incident.')}` : hecho);
  };

  const descargarXml = () => {
    const lineas = fichajes.map((f) => `  <fichaje>\n    <empleado>${f.id}</empleado>\n    <nombre>${nombre(f.id)}</nombre>\n    <tipo>${f.tipo}</tipo>\n    <dia>${DIAS[f.dia][0]}</dia>\n    <hora>${f.hora}</hora>\n  </fichaje>`);
    const url = URL.createObjectURL(new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n<fichajes>\n${lineas.join('\n')}\n</fichajes>\n`], { type: 'application/xml' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fichajes-demo.xml';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  $('demo-empleado').replaceChildren(...EMPLEADOS.map((e) => new Option(`${e.id} · ${e.nombre}`, e.id)));

  $('abrir-demo').addEventListener('click', () => { reiniciar(); irA(0); dialogo.showModal(); });
  $('demo-cerrar').addEventListener('click', () => dialogo.close());
  dialogo.addEventListener('click', (e) => { if (e.target === dialogo) dialogo.close(); });
  dialogo.querySelectorAll('[data-paso]').forEach((b) => b.addEventListener('click', () => irA(Number(b.dataset.paso))));
  $('demo-anterior').addEventListener('click', () => irA(paso - 1));
  $('demo-siguiente').addEventListener('click', () => (paso === 2 ? dialogo.close() : irA(paso + 1)));
  $('demo-empleado').addEventListener('change', () => { avisar(''); pintar(); });
  $('demo-entrada').addEventListener('click', () => fichar('E'));
  $('demo-salida').addEventListener('click', () => fichar('S'));
  $('demo-reiniciar').addEventListener('click', reiniciar);
  $('demo-xml').addEventListener('click', descargarXml);
});
