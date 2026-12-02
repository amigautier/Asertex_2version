
document.addEventListener("DOMContentLoaded", () => {

    const container = document.getElementById("promociones-container");

    if (!container || typeof promociones === "undefined") {
        return;
    }

    // Filtrar promociones válidas

    const promocionesActivas = promociones.filter(
        promocion => promocion.imagen && promocion.titulo
    );

    if (promocionesActivas.length === 0) {
        container.hidden = true;
        return;
    }

    // Crear las tarjetas

    container.innerHTML = "";

    promocionesActivas.forEach((promocion, index) => {

        const mensaje = promocion.mensajeWhatsapp ||
            `Hola, me gustaría averiguar por la promoción ${promocion.titulo}.`;

        const enlaceWhatsApp =
            `https://wa.me/${telefonoWhatsApp}?text=${encodeURIComponent(mensaje)}`;

        const tarjeta = document.createElement("article");
        tarjeta.className = "promocion-card";

        const imagen = document.createElement("img");
        imagen.src = promocion.imagen;
        imagen.alt = promocion.titulo;
        imagen.loading = index === 0 ? "eager" : "lazy";
        imagen.decoding = "async";

        const contenido = document.createElement("div");
        contenido.className = "promocion-contenido";

        const etiqueta = document.createElement("p");
        etiqueta.className = "promocion-etiqueta";
        etiqueta.textContent = promocion.etiqueta || "";

        const titulo = document.createElement("h2");
        titulo.className = "promocion-titulo";
        titulo.textContent = promocion.titulo;

        const subtitulo = document.createElement("p");
        subtitulo.className = "promocion-subtitulo";
        subtitulo.textContent = promocion.subtitulo || "";

        const enlace = document.createElement("a");
        enlace.className = "promocion-enlace";
        enlace.href = enlaceWhatsApp;
        enlace.target = "_blank";
        enlace.rel = "noopener noreferrer";
        enlace.textContent = promocion.textoEnlace || "Más información";

        contenido.append(
            etiqueta,
            titulo,
            subtitulo,
            enlace
        );

        tarjeta.append(imagen, contenido);
        container.appendChild(tarjeta);

    });

    container.hidden = false;

    // Movimiento del contenido sincronizado con el borde inferior

    const elementos = container.querySelectorAll(".promocion-card");

    const movimientoReducido = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (movimientoReducido) {
        return;
    }

    const espacioInferior = 30;

    const actualizarPosiciones = () => {

        const alturaPantalla = window.innerHeight;

        elementos.forEach(tarjeta => {

            const rect = tarjeta.getBoundingClientRect();

            const contenido = tarjeta.querySelector(
                ".promocion-contenido"
            );

            const alturaTarjeta = tarjeta.offsetHeight;
            const alturaContenido = contenido.offsetHeight;

            // Posición inicial del contenido

            const posicionInicial =
                (alturaTarjeta * 0.42) - (alturaContenido * 0.5);

            // Posición final del contenido

            const posicionFinal =
                Math.max(
                    posicionInicial,
                    alturaTarjeta - alturaContenido - espacioInferior
                );

            // Posición del borde inferior de la pantalla
            // respecto a la tarjeta

            const posicionBordeInferior =
                alturaPantalla - rect.top;

            // El contenido permanece quieto hasta que
            // el borde inferior llega a 30px de distancia

            const desplazamiento =
                posicionBordeInferior -
                alturaContenido -
                espacioInferior;

            // Limitar el movimiento entre ambas posiciones

            const posicionActual = Math.max(
                posicionInicial,
                Math.min(posicionFinal, desplazamiento)
            );

            contenido.style.transform =
                `translateY(${posicionActual}px)`;

        });

    };

    let esperandoFrame = false;

    const solicitarActualizacion = () => {

        if (esperandoFrame) return;

        esperandoFrame = true;

        requestAnimationFrame(() => {
            actualizarPosiciones();
            esperandoFrame = false;
        });

    };

    // Actualizar al desplazarse y cambiar el tamaño

    window.addEventListener("scroll", solicitarActualizacion, {
        passive: true
    });

    window.addEventListener("resize", solicitarActualizacion);

    // Actualizar cuando terminen de cargar las imágenes

    container.querySelectorAll("img").forEach(imagen => {
        imagen.addEventListener("load", solicitarActualizacion);
    });

    // Posición inicial

    actualizarPosiciones();

});
