document.addEventListener('DOMContentLoaded', function () {
    /* Referencia al header */
    const header = document.getElementById('header');
    /* Todas las secciones con id (para el menú activo) */
    const secciones = document.querySelectorAll('section[id]');
    /* Todos los enlaces del menú de navegación */
    const enlacesNav = document.querySelectorAll('nav a');
    /* Todos los elementos con clase "reveal" */
    const elementosReveal = document.querySelectorAll('.reveal');
    /* Todos los botones de pestaña */
    const botonesTab = document.querySelectorAll('.tab-btn');
    /* Todos los ítems del acordeón */
    const itemsAcordeon = document.querySelectorAll('.acc-item');
    /* El formulario de contacto */
    const formulario = document.getElementById('formularioContacto');

    window.addEventListener('scroll', function () {
        /* scrollY = píxeles que hemos bajado desde arriba */
        if (window.scrollY > 40) {
            header.classList.add('con-scroll');
        } else {
            header.classList.remove('con-scroll');
        }

    });
    const observadorMenu = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
            /* Si la sección está visible (más del 45%) */
            if (entrada.isIntersecting) {
                /* Quitamos "activo" de todos los enlaces */
                enlacesNav.forEach(function (enlace) {
                    enlace.classList.remove('activo');
                });
                /* Buscamos el enlace que apunta a esta sección */
                const enlaceActivo = document.querySelector(
                    'nav a[href="#' + entrada.target.id + '"]'
                );
                /* Si existe, le añadimos "activo" */
                if (enlaceActivo) {
                    enlaceActivo.classList.add('activo');
                }
            }
        });
    }, { threshold: 0.45 }); /* se activa cuando el 45% de la sección es visible */

    /* Le decimos al observador que vigile cada sección */
    secciones.forEach(function (seccion) {
        observadorMenu.observe(seccion);
    });
    const observadorReveal = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
            if (entrada.isIntersecting) {
                entrada.target.classList.add('visible');
                /* Dejamos de observar el elemento */
                observadorReveal.unobserve(entrada.target);
            }

        });
    }, { threshold: 0.12 }); /* se activa cuando el 12% del elemento es visible */
    /* Observamos cada elemento con clase reveal */
    elementosReveal.forEach(function (elemento) {
        observadorReveal.observe(elemento);
    });
    botonesTab.forEach(function (boton) {
        boton.addEventListener('click', function () {
            /* Quitamos la clase activo de todos los botones */
            botonesTab.forEach(function (btn) {
                btn.classList.remove('activo');
            });
            /* Quitamos la clase activo de todos los paneles */
            document.querySelectorAll('.tab-panel').forEach(function (panel) {
                panel.classList.remove('activo');
            });
            /* Activamos el botón pulsado */
            boton.classList.add('activo');
            /* data-tab="entrenamiento" → buscamos el panel con ese id */
            const idPanel = 'tab-' + boton.dataset.tab;
            const panelActivo = document.getElementById(idPanel);
            if (panelActivo) {
                panelActivo.classList.add('activo');
                /* Re-lanzamos la animación de las tarjetas del panel */
                panelActivo.querySelectorAll('.reveal').forEach(function (el) {
                    el.classList.remove('visible');
                    /* Pequeño delay para que la animación se vea */
                    setTimeout(function () {
                        el.classList.add('visible');
                    }, 50);
                });
            }

        });
    });
    itemsAcordeon.forEach(function (item) {
        /* Buscamos el botón de cabecera dentro del ítem */
        const cabecera = item.querySelector('.acc-cabecera');
        cabecera.addEventListener('click', function () {
            /* Guardamos si el ítem ya estaba abierto ANTES de cerrar */
            const estabaAbierto = item.classList.contains('abierto');
            /* -- Cerramos TODOS los ítems -- */
            itemsAcordeon.forEach(function (otroItem) {
                otroItem.classList.remove('abierto');
                otroItem.querySelector('.acc-cuerpo').style.maxHeight = '0';
            });
            /* -- Si el ítem NO estaba abierto, lo abrimos -- */
            if (!estabaAbierto) {
                item.classList.add('abierto');
                const cuerpo   = item.querySelector('.acc-cuerpo');
                const interior = item.querySelector('.acc-cuerpo-interior');
                /* max-height = altura real del contenido + algo de padding */
                cuerpo.style.maxHeight = (interior.scrollHeight + 32) + 'px';
            }
        });
    });
    if (formulario) {
        formulario.addEventListener('submit', function (evento) {
            /* Evitamos que la página se recargue */
            evento.preventDefault();
            const botonEnviar = formulario.querySelector('button[type="submit"]');
            /* Cambiamos el texto y color del botón */
            botonEnviar.textContent = '✅ Mensaje enviado correctamente';
            botonEnviar.style.background = 'linear-gradient(90deg, #00C49A, #00F2FF)';
            /* Después de 3 segundos, volvemos al estado original */
            setTimeout(function () {
                botonEnviar.textContent = 'Enviar mensaje ✦';
                botonEnviar.style.background = '';
                /* Limpiamos todos los campos del formulario */
                formulario.reset();
            }, 3000);
        });
    }

});