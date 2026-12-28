# Portfolio de Raúl López

Currículum web estático con un agente que responde por voz y por texto, y te lleva a la parte de la página de la que habla. No usa IA, claves ni servicios de pago.

## Verlo en tu ordenador

El chatbot necesita un servidor local, así que no basta con abrir `index.html` con doble clic. Usa la extensión Live Server de Visual Studio Code, o ejecuta `python -m http.server` en esta carpeta y abre `http://localhost:8000`.

## Qué cambiar y dónde

- **Contenido de la página:** `index.html`. El inglés está en los atributos `data-en`.
- **Respuestas del chatbot:** `data/chatbot.md`, con las instrucciones al principio del archivo.
- **Voz grabada:** guarda el audio en `audio/` y escribe su nombre en la línea `Audio:` de la respuesta. Sin audio, lee la voz del navegador.
- **Proyectos:** copia el `<article class="proyecto">` de `index.html` y cambia el texto, las etiquetas y la imagen.
- **Vídeo de un proyecto:** guarda el MP4 en `video/`, sin sonido y de menos de 15 segundos.
- **Colores:** las variables del principio de `css/estilos.css`.
- **CV en PDF:** `docs/cv.pdf`. Es la propia página impresa: tras cambiarla, imprímela como PDF y sustituye el archivo.

Todo lo que hay en este repositorio es público. No subas datos privados, de clientes ni de empresa.

## Créditos

Iconos de Simple Icons y Devicon. Las marcas pertenecen a sus propietarios. Tipografías Onest y JetBrains Mono, con licencia OFL.
