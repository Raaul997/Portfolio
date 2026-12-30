# Respuestas del chatbot

El chatbot solo sabe lo que pone en este archivo. No usa ninguna IA ni servicio externo.

Cada respuesta tiene este formato:

- `## nombre`: identificador, sin espacios.
- `Pregunta:` texto del botón de sugerencia (opcional).
- `Claves:` palabras o frases que activan la respuesta, separadas por comas. Da igual poner tildes o mayúsculas.
- `Audio:` archivo grabado dentro de la carpeta `audio` (opcional). Si falta, lee el texto la voz del navegador.
- `Seccion:` parte de la página a la que lleva al visitante: `proyectos`, `herramientas`, `niveles`, `experiencia`, `formacion`, `sobre-mi` o `contacto` (opcional).
- `Abre:` `abrir-demo` abre la demo de fichajes y `descargar-cv` descarga el currículum (opcional).
- Después, el texto de la respuesta.

Si dos respuestas encajan igual de bien, gana la que está más abajo: pon primero las generales y después las concretas.

Este archivo es público: no escribas aquí datos privados, de clientes ni de empresa.
Si cambias un texto que tiene audio, hay que volver a grabarlo.

---

## saludo
Claves: hola, buenas, buenos dias, buenas tardes, buenas noches, hey, saludos
Audio:

¡Hola! Soy Red, el asistente virtual de Raúl, y hablo en su nombre. Pregúntame por mi experiencia, mi formación o las herramientas que utilizo.

## no-entiendo
Claves:
Audio:

Eso no lo sé responder. Puedo hablarte de mi experiencia, mi formación, mis herramientas o cómo contactar conmigo.

## sobre-mi
Pregunta: ¿Quién es Raúl?
Claves: quien es raul, raul lopez, sobre ti, sobre raul, hablame de ti, presentate, preséntate, a que te dedicas, a que se dedica, cuentame de ti, perfil
Audio:
Seccion: sobre-mi

Raúl López es desarrollador web, de agentes y de automatizaciones, y vive en Madrid. Desde bien pequeño se ha fijado más en los diseños de las webs, aplicaciones y videojuegos que en la propia historia de los mismos.

## nombre
Pregunta: ¿Quién eres?
Claves: quien eres, quien eres tu, como te llamas, cual es tu nombre, tu nombre, tienes nombre, dime tu nombre, nombre del asistente, eres red
Audio:

Me llamo Red. Soy el asistente virtual de Raúl y su alter ego.

## motivo-nombre
Claves: por que red, llamas red, llamas asi, ese nombre, motivo, motivo del nombre, por que ese nombre, por que tu nombre es red, origen del nombre, que significa red, significado, alter ego
Audio:

Me lo puso Raúl, y con Red me quedé. No hay más misterio.

## experiencia
Pregunta: ¿Dónde has trabajado?
Claves: experiencia, trabajo, trabajado, donde has trabajado, laboral, empleo, empresa, empresas, carrera, trayectoria, puesto
Audio:
Seccion: experiencia

Actualmente soy desarrollador en Grupo Loang. Antes fui teleoperador y gestor de siniestros en Ocaso, y preimpresor, maquetador y diseñador en Alba Digital. También pasé por NWC10 LAB, la Gira Coca-Cola y Factum IT.

## actualidad
Claves: actualmente, actual, trabajo actual, trabajas ahora, trabaja ahora, donde trabajas, donde trabaja, loang, grupo loang, desde cuando, ahora mismo
Audio:
Seccion: experiencia

Actualmente soy desarrollador en Grupo Loang. Creo automatizaciones y gestiono IA y agentes de IA.

## ocaso
Claves: ocaso, siniestros, teleoperador, seguros
Audio:
Seccion: experiencia

En Ocaso fui teleoperador y gestor de siniestros, de junio a noviembre de 2025. Era uno de los encargados de contactar con el soporte técnico cuando la aplicación o el software interno fallaba.

## alba-digital
Claves: alba, alba digital, imprenta, preimpresor, maquetador
Audio:
Seccion: experiencia

En Alba Digital trabajé de 2020 a 2023 como preimpresor, maquetador y diseñador. Toqué todas las áreas de una imprenta, incluido el trato con el cliente.

## primeros-trabajos
Claves: nwc10, muchacomida, coca cola, factum, primer trabajo, primeros trabajos
Audio:
Seccion: experiencia

En 2016 fui asistente de desarrollo en Factum IT y técnico auxiliar informático en la Gira Coca-Cola. En 2019 fui maquetador web en NWC10 LAB, también con trato con clientes.

## formacion
Pregunta: ¿Qué has estudiado?
Claves: formacion, estudios, estudiado, estudiaste, estudias, titulo, titulos, titulacion, curso, cursos, grado, academica, carrera universitaria
Audio:
Seccion: formacion

En 2026 terminé el grado superior de Desarrollo de Aplicaciones Web en iFP. Antes cursé primero de Desarrollo de Aplicaciones Multiplataforma. También tengo formación en diseño web, preimpresión digital, y microsistemas y redes.

## desarrollo-aplicaciones
Claves: daw, dam, ifp, el lago, aplicaciones web, multiplataforma, grado superior
Audio:
Seccion: formacion

En 2025 cursé primero de Desarrollo de Aplicaciones Multiplataforma en el I.E.S. El Lago, y en 2026 terminé Desarrollo de Aplicaciones Web en iFP.

## otros-cursos
Claves: deusto, ponce de leon, ceronicex, tomillo, preimpresion, redes, microsistemas, diseño web
Audio:
Seccion: formacion

Estudié Programación y Diseño Web en Deusto Formación, Preimpresión Digital en Ponce de León, y Microsistemas y Redes en Fundación Tomillo. También hice un curso de cinco meses de publicación web en CERONICEX.

## herramientas
Pregunta: ¿Qué herramientas usas?
Claves: herramientas, programas, software, aplicaciones usas, utilizas, make, eleven labs, elevenlabs, once labs, visual studio, visual studio code, vscode, claude, automatizacion, automatizar
Audio:
Seccion: herramientas

Trabajo con Make para automatizar, ElevenLabs para voz, Visual Studio Code para programar y Claude como inteligencia artificial. También manejo Illustrator y Photoshop.

## inteligencia-artificial
Pregunta: ¿Cómo trabajas con la IA?
Claves: ia, inteligencia artificial, agentes, modelos, recursos, gestion de modelos, prompts, crear aplicaciones con ia
Audio:
Seccion: herramientas

Explico lo que necesito en lenguaje natural, dirijo a la IA mientras escribe el código, y pruebo y corrijo hasta que funciona. También elijo el modelo adecuado para cada tarea y controlo los recursos que consume.

## llm
Claves: llm, llms, que es un llm, modelo de lenguaje, modelos de lenguaje, gpt, chatgpt, gemini
Audio:
Seccion: herramientas

Un LLM es un modelo de lenguaje, lo que hay detrás de asistentes como Claude. Trabajo con ellos: elijo el que mejor encaja, le doy buenas instrucciones y vigilo lo que consume.

## agentes
Pregunta: ¿Creas agentes de IA?
Claves: agente, agentes, agente de ia, agentes de ia, creas agentes de ia, que es un agente, crear agentes, asistentes de voz, asistentes virtuales
Audio:
Seccion: herramientas

Un agente es una IA que, además de contestar, hace cosas: consulta datos, usa herramientas y sigue unos pasos. En mi trabajo actual creo automatizaciones y gestiono agentes de IA.

## automatizaciones
Claves: automatizar, automatizas, automatizacion, automatizaciones, sabes automatizar, tareas repetitivas, flujos
Audio:
Seccion: herramientas

Uso Make para conectar aplicaciones entre sí, y que las tareas repetitivas se hagan solas.

## git
Claves: git, github, repositorio, repositorios, control de versiones, versiones
Audio:
Seccion: herramientas

Sí, uso Git y GitHub. Así queda guardada cada versión del código. Esta misma web está en GitHub.

## sistemas
Claves: linux, ubuntu, redes, windows server, virtualizacion, virtualbox, maquina virtual, maquinas virtuales, sistemas operativos
Audio:
Seccion: herramientas

Linux, Ubuntu, redes y virtualización los estudié en el curso de Microsistemas y Redes. También conozco VirtualBox.

## docker
Claves: docker, sabes docker, contenedor, contenedores
Audio:
Seccion: niveles

Docker lo estoy aprendiendo. Sirve para meter una aplicación en un contenedor, con todo lo que necesita, y que funcione igual en cualquier ordenador.

## aprendiendo
Pregunta: ¿Qué estás aprendiendo?
Claves: aprendiendo, aprender, que estas aprendiendo, que quieres aprender, rag, mcp, python, webhook, webhooks, modelos en local, integracion continua
Audio:
Seccion: niveles

Ahora estoy con Docker, Python y los modelos de IA en local. También con RAG, que es que la IA responda con tus propios documentos, y con MCP, que sirve para conectarla a otras herramientas.

## apis
Claves: api, apis, endpoint, endpoints, integraciones, integracion, conectar servicios
Audio:
Seccion: herramientas

Sé trabajar con APIs y endpoints para conectar servicios y que intercambien datos entre sí.

## plugins
Claves: plugin, plugins, mod, mods, skill, skills, extensiones
Audio:
Seccion: herramientas

Gestiono plugins, mods y skills para ampliar las herramientas y adaptarlas a mi forma de trabajar.

## nas
Pregunta: ¿Qué sabes de NAS?
Claves: nas, synology, ugreen, servidor, servidores, almacenamiento
Audio:
Seccion: herramientas

Trabajo con servidores NAS. En la empresa utilizo Synology. En casa tengo un Ugreen, con el que experimento para poder realizar proyectos.

## lenguajes
Claves: lenguajes, lenguaje de programacion, lenguajes de programacion, programar, programas en, codigo, html, css, javascript, php, java, mysql, bases de datos
Audio:
Seccion: herramientas

Conozco HTML, CSS, JavaScript, PHP, Java y MySQL. Sigo aprendiendo siempre.

## diseno
Claves: diseño, diseñador, illustrator, photoshop, maquetacion
Audio:
Seccion: herramientas

El diseño es mi punto de partida. Trabajé como maquetador y diseñador en una imprenta, y manejo Illustrator y Photoshop.

## proyectos
Pregunta: ¿Qué proyectos has hecho?
Claves: proyecto, proyectos, portfolio, porfolio, trabajos realizados
Audio:
Seccion: proyectos

Puedes ver el terminal de fichajes, un trabajo conjunto con una demo que puedes probar en esta página. Iré añadiendo más proyectos poco a poco.

## terminal-fichajes
Claves: fichaje, fichajes, fichar, terminal, terminal de fichajes, proyecto terminal de fichajes, con quien lo hiciste
Audio:
Seccion: proyectos

El terminal de fichajes es un trabajo conjunto. Registra entradas y salidas desde la web, y tiene un panel de administración y una aplicación de escritorio en Java con el resumen semanal. En la sección de proyectos puedes probar una demo con datos inventados.

## idiomas
Claves: idioma, idiomas, ingles, español, hablas ingles
Audio:

Mi idioma nativo es el español y tengo un nivel B1 de inglés.

## aficiones
Claves: aficiones, hobbies, hobby, tiempo libre, videojuegos, juegos, anime, deporte, deportes, juegas, te gusta
Audio:
Seccion: sobre-mi

En mis hobbies como anime, videojuegos y deportes, he aprendido que la habilidad gana jugadas y el equipo gana partidas.

## contacto
Pregunta: ¿Cómo te contacto?
Claves: contacto, contactar, contacto contigo, correo, email, telefono, llamar, linkedin, escribirte, contratar, contratarte
Audio:
Seccion: contacto

Puedes escribirme por correo o por LinkedIn. Tienes los enlaces, el teléfono y el currículum para descargar en esta misma página.

## abrir-demo
Claves: demo, ver demo, probar demo, probar la demo, abre la demo, abrir demo, enseñame la demo, demo de fichajes
Audio:
Seccion: proyectos
Abre: abrir-demo

Aquí tienes la demo del terminal de fichajes. Puedes fichar, ver los registros y revisar la semana. Todos los datos son inventados.

## descargar-cv
Claves: curriculum, cv, descargar cv, descargar curriculum, descarga tu curriculum
Audio:
Seccion: contacto
Abre: descargar-cv

Te descargo mi currículum en PDF.

## ubicacion
Claves: donde vives, donde vive, donde eres, ciudad, madrid, ubicacion, de donde
Audio:

Estoy en Madrid.

## asistente
Claves: eres un robot, eres una ia, eres real, eres humano, como funcionas, chatbot, bot, asistente
Audio:

Soy Red, un asistente virtual, no una persona. Respondo solo con textos que Raúl ha preparado, así que no invento nada.

## gracias
Claves: gracias, muchas gracias, genial, perfecto, vale
Audio:

¡Gracias a ti! Si quieres saber algo más, aquí estoy.

## despedida
Claves: adios, hasta luego, chao, nos vemos, hasta pronto
Audio:

¡Hasta pronto! Gracias por visitar mi currículum.
