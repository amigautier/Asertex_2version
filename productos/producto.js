
(() => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const producto = PRODUCTOS.find((p) => p.id === id);

  if (!producto) {
    document.getElementById("productoTitulo").textContent = "Producto no encontrado";
    return;
  }

  document.title = producto.titulo + " | Asertex";
  document.getElementById("productoCategoria").textContent = producto.categoria;
  document.getElementById("productoTitulo").textContent = producto.titulo;
  document.getElementById("productoPrecio").textContent = producto.precio;
  document.getElementById("productoDescripcion").textContent = producto.descripcion;

  document.getElementById("productoWhatsapp").href =
    "https://wa.me/573000000000?text=" +
    encodeURIComponent("Hola, me interesa " + producto.titulo);

  /* Toggle de descripción larga */

  const descripcion = document.getElementById("productoDescripcion");
  const descripcionWrap = descripcion.closest(".producto-descripcion-wrap");
  const descripcionToggle = document.getElementById("descripcionToggle");

  requestAnimationFrame(() => {
    if (descripcion.scrollHeight > descripcion.clientHeight + 2) {
      descripcionToggle.hidden = false;
    }
  });

  descripcionToggle.addEventListener("click", () => {
    const expandido = descripcionWrap.classList.toggle("is-expanded");
    descripcionToggle.textContent = expandido ? "Leer menos" : "Leer más";
  });

  const icono = document.getElementById("galeriaIcono");
  icono.dataset.categoria = producto.icono || "generico";

  /* Galería principal */

  const galeria = document.querySelector(".producto-galeria");
  const track = document.getElementById("galeriaTrack");
  const contador = document.getElementById("galeriaContador");
  const total = producto.imagenes.length;

  producto.imagenes.forEach((src, i) => {
    const slide = document.createElement("div");
    slide.className = "galeria-slide";

    const img = document.createElement("img");
    img.src = src;
    img.alt = producto.titulo + " - foto " + (i + 1);
    img.loading = i === 0 ? "eager" : "lazy";

    slide.appendChild(img);
    track.appendChild(slide);
  });

  /* Criterio único de escritorio: coincide con CSS */

  const esDesktop = window.matchMedia("(min-width: 960px)");

  /* Cursor personalizado: eventos registrados una sola vez */

  const cursorGaleria = document.createElement("div");
  cursorGaleria.className = "producto-cursor-scroll";
  cursorGaleria.setAttribute("aria-hidden", "true");
  cursorGaleria.textContent = "+";

  document.body.appendChild(cursorGaleria);

  function mostrarCursor(e) {
    if (!esDesktop.matches || e.pointerType !== "mouse") return;

    cursorGaleria.classList.add("is-visible");
    moverCursor(e);
  }

  function moverCursor(e) {
    if (!esDesktop.matches || e.pointerType !== "mouse") return;

    cursorGaleria.style.left = e.clientX + "px";
    cursorGaleria.style.top = e.clientY + "px";
  }

  function ocultarCursor() {
    cursorGaleria.classList.remove("is-visible");
  }

  galeria.addEventListener("pointerenter", mostrarCursor);
  galeria.addEventListener("pointermove", moverCursor);
  galeria.addEventListener("pointerleave", ocultarCursor);

  /* Actualizar contador de la galería principal */

  let contadorPendiente = false;

  function actualizarContador() {
    let indice = 0;

    if (esDesktop.matches) {
      const slides = Array.from(track.children);
      const trackTop = track.getBoundingClientRect().top;

      let distanciaMinima = Infinity;

      slides.forEach((slide, i) => {
        const posicion = slide.getBoundingClientRect().top - trackTop;
        const distancia = Math.abs(posicion);

        if (distancia < distanciaMinima) {
          distanciaMinima = distancia;
          indice = i;
        }
      });
    } else {
      const ancho = track.clientWidth;

      if (ancho > 0) {
        indice = Math.round(track.scrollLeft / ancho);
      }
    }

    if (total > 0) {
      indice = Math.min(Math.max(indice, 0), total - 1);
      contador.textContent = (indice + 1) + " / " + total;
    } else {
      contador.textContent = "0 / 0";
    }
  }

  function programarActualizacionContador() {
    if (contadorPendiente) return;

    contadorPendiente = true;

    requestAnimationFrame(() => {
      contadorPendiente = false;
      actualizarContador();
    });
  }

  track.addEventListener(
    "scroll",
    programarActualizacionContador,
    { passive: true }
  );

  window.addEventListener(
    "resize",
    programarActualizacionContador,
    { passive: true }
  );

  actualizarContador();

  /* Lightbox */

  const lightbox = document.getElementById("lightbox");
  const lightboxImagen = document.getElementById("lightboxImagen");
  const lightboxContador = document.getElementById("lightboxContador");
  const lightboxCerrar = document.getElementById("lightboxCerrar");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const lightboxWrap = document.getElementById("lightboxWrap");

  let indiceLightbox = 0;

  let lightboxLista = null;
  let lightboxMiniaturas = null;
  let miniaturasBotones = [];

  let cargaImagenesDesktop = null;
  let indiceMiniaturaActiva = -1;
  let actualizacionMiniaturaPendiente = false;
  let solicitudPosicionDesktop = 0;

  /* Obtener la posición real de un elemento dentro del scroll */

  function obtenerPosicionEnWrap(elemento) {
    const wrapRect = lightboxWrap.getBoundingClientRect();
    const elementoRect = elemento.getBoundingClientRect();

    const inicioVisible = wrapRect.top + lightboxWrap.clientTop;

    return (
      lightboxWrap.scrollTop +
      elementoRect.top -
      inicioVisible
    );
  }

  /* Esperar la carga de las imágenes de escritorio */

  function esperarImagenesDesktop() {
    if (cargaImagenesDesktop) {
      return cargaImagenesDesktop;
    }

    if (!lightboxLista) {
      return Promise.resolve();
    }

    const imagenes = Array.from(
      lightboxLista.querySelectorAll(".lightbox-imagen-desktop")
    );

    cargaImagenesDesktop = Promise.all(
      imagenes.map((imagen) => {
        if (imagen.complete) {
          return Promise.resolve();
        }

        return new Promise((resolve) => {
          imagen.addEventListener("load", resolve, { once: true });
          imagen.addEventListener("error", resolve, { once: true });
        });
      })
    );

    return cargaImagenesDesktop;
  }

  /* Actualizar miniatura activa según la posición visible */

  function actualizarMiniaturaActiva() {
    if (
      !esDesktop.matches ||
      !lightboxLista ||
      !miniaturasBotones.length
    ) {
      return;
    }

    const imagenes = Array.from(
      lightboxLista.querySelectorAll(".lightbox-imagen-desktop")
    );

    const inicioVisible =
      lightboxWrap.getBoundingClientRect().top +
      lightboxWrap.clientTop;

    let indiceActivo = 0;
    let distanciaMinima = Infinity;

    imagenes.forEach((imagen, i) => {
      const posicion = imagen.getBoundingClientRect().top - inicioVisible;
      const distancia = Math.abs(posicion);

      if (distancia < distanciaMinima) {
        distanciaMinima = distancia;
        indiceActivo = i;
      }
    });

    indiceLightbox = indiceActivo;

    miniaturasBotones.forEach((boton, i) => {
      const activo = i === indiceActivo;

      boton.classList.toggle("is-active", activo);
      boton.setAttribute("aria-pressed", activo ? "true" : "false");
    });

    /* Desplazar la columna de miniaturas solo si cambió la activa */

    if (indiceMiniaturaActiva !== indiceActivo) {
      indiceMiniaturaActiva = indiceActivo;

      const miniaturaActiva = miniaturasBotones[indiceActivo];

      if (miniaturaActiva && lightboxMiniaturas) {
        const posicion =
          miniaturaActiva.offsetTop -
          (lightboxMiniaturas.clientHeight - miniaturaActiva.offsetHeight) / 2;

        lightboxMiniaturas.scrollTo({
          top: Math.max(0, posicion),
          behavior: "smooth"
        });
      }
    }
  }

  /* Programar actualización del indicador */

  function programarActualizacionMiniatura() {
    if (actualizacionMiniaturaPendiente) return;

    actualizacionMiniaturaPendiente = true;

    requestAnimationFrame(() => {
      actualizacionMiniaturaPendiente = false;
      actualizarMiniaturaActiva();
    });
  }

  /* Crear una sola vez las estructuras de escritorio */

  function crearLightboxDesktop() {
    if (lightboxLista) return;

    lightboxLista = document.createElement("div");
    lightboxLista.className = "lightbox-lista";

    lightboxMiniaturas = document.createElement("div");
    lightboxMiniaturas.className = "lightbox-miniaturas";
    lightboxMiniaturas.setAttribute(
      "aria-label",
      "Miniaturas de fotografías"
    );

    miniaturasBotones = [];

    producto.imagenes.forEach((src, i) => {
      /* Imagen grande */

      const img = document.createElement("img");

      img.className = "lightbox-imagen-desktop";
      img.src = src;
      img.alt = producto.titulo + " - foto " + (i + 1);
      img.draggable = false;
      img.loading = "eager";

      lightboxLista.appendChild(img);

      /* Miniatura */

      const boton = document.createElement("button");

      boton.type = "button";
      boton.className = "lightbox-miniatura";
      boton.setAttribute("aria-label", "Ver fotografía " + (i + 1));
      boton.setAttribute("aria-pressed", "false");

      const miniatura = document.createElement("img");

      miniatura.src = src;
      miniatura.alt = "";
      miniatura.draggable = false;
      miniatura.loading = "eager";

      boton.appendChild(miniatura);

      boton.addEventListener("click", () => {
        posicionarImagenDesktop(i, "smooth");
      });

      miniaturasBotones.push(boton);
      lightboxMiniaturas.appendChild(boton);
    });

    lightboxWrap.appendChild(lightboxLista);
    lightbox.appendChild(lightboxMiniaturas);

    lightboxWrap.addEventListener(
      "scroll",
      programarActualizacionMiniatura,
      { passive: true }
    );
  }

  /* Posicionar una imagen de escritorio */

  function posicionarImagenDesktop(i, comportamiento = "auto") {
    if (!lightboxLista || !esDesktop.matches) return;

    const solicitudActual = ++solicitudPosicionDesktop;

    esperarImagenesDesktop().then(() => {
      if (
        solicitudActual !== solicitudPosicionDesktop ||
        !esDesktop.matches ||
        !lightbox.classList.contains("is-open")
      ) {
        return;
      }

      const imagenes = lightboxLista.querySelectorAll(
        ".lightbox-imagen-desktop"
      );

      const imagenSeleccionada = imagenes[i];

      if (!imagenSeleccionada) return;

      requestAnimationFrame(() => {
        if (
          solicitudActual !== solicitudPosicionDesktop ||
          !esDesktop.matches
        ) {
          return;
        }

        lightboxWrap.scrollTo({
          top: obtenerPosicionEnWrap(imagenSeleccionada),
          behavior: comportamiento
        });

        indiceLightbox = i;

        if (comportamiento === "auto") {
          requestAnimationFrame(actualizarMiniaturaActiva);
        }
      });
    });
  }

  /* Centrar imagen individual en móvil */

  function centrarHorizontal() {
    if (esDesktop.matches) return;

    const wrapW = lightboxWrap.clientWidth;
    const imgW = lightboxImagen.getBoundingClientRect().width;

    if (imgW <= wrapW) {
      lightboxWrap.scrollLeft = 0;
    } else {
      lightboxWrap.scrollLeft = (imgW - wrapW) / 2;
    }
  }

  /* Mostrar imagen individual en móvil */

  function pintarLightbox() {
    if (total === 0) return;

    lightboxContador.textContent =
      (indiceLightbox + 1) + " / " + total;

    lightboxPrev.style.display = total > 1 ? "flex" : "none";
    lightboxNext.style.display = total > 1 ? "flex" : "none";

    lightboxImagen.onload = () => {
      requestAnimationFrame(centrarHorizontal);
    };

    lightboxImagen.src = producto.imagenes[indiceLightbox];

    if (
      lightboxImagen.complete &&
      lightboxImagen.naturalWidth > 0
    ) {
      requestAnimationFrame(centrarHorizontal);
    }
  }

  /* Abrir lightbox */

  function abrirLightbox(i) {
    if (total === 0) return;

    indiceLightbox = i;

    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    if (esDesktop.matches) {
      crearLightboxDesktop();
      posicionarImagenDesktop(i, "auto");
    } else {
      pintarLightbox();

      lightboxWrap.scrollLeft = 0;
      lightboxWrap.scrollTop = 0;
    }
  }

  /* Cerrar lightbox */

  function cerrarLightbox() {
    solicitudPosicionDesktop++;

    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";
  }

  /* Adaptar el lightbox al cruzar el breakpoint */

  esDesktop.addEventListener("change", (e) => {
    ocultarCursor();
    programarActualizacionContador();

    if (!lightbox.classList.contains("is-open")) return;

    if (e.matches) {
      crearLightboxDesktop();
      indiceMiniaturaActiva = -1;
      posicionarImagenDesktop(indiceLightbox, "auto");
    } else {
      solicitudPosicionDesktop++;

      pintarLightbox();

      lightboxWrap.scrollLeft = 0;
      lightboxWrap.scrollTop = 0;
    }
  });

  /* Abrir desde la galería principal */

  track.addEventListener("click", (e) => {
    const img = e.target.closest("img");

    if (!img) return;

    const slide = img.parentElement;
    const index = Array.from(track.children).indexOf(slide);

    if (index < 0) return;

    abrirLightbox(index);
  });

  lightboxCerrar.addEventListener("click", cerrarLightbox);

  /* Navegación anterior: móvil */

  lightboxPrev.addEventListener("click", () => {
    if (esDesktop.matches || total <= 1) return;

    indiceLightbox = (indiceLightbox - 1 + total) % total;

    pintarLightbox();
  });

  /* Navegación siguiente: móvil */

  lightboxNext.addEventListener("click", () => {
    if (esDesktop.matches || total <= 1) return;

    indiceLightbox = (indiceLightbox + 1) % total;

    pintarLightbox();
  });

  /* Teclado */

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;

    if (e.key === "Escape") {
      cerrarLightbox();
      return;
    }

    if (!esDesktop.matches && e.key === "ArrowLeft") {
      lightboxPrev.click();
    }

    if (!esDesktop.matches && e.key === "ArrowRight") {
      lightboxNext.click();
    }
  });

  /* Desplazamiento horizontal de imagen: móvil */

  let panActivo = false;
  let panX = 0;
  let scrollX = 0;

  lightboxWrap.addEventListener("pointerdown", (e) => {
    if (esDesktop.matches) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    panActivo = true;
    panX = e.clientX;
    scrollX = lightboxWrap.scrollLeft;

    lightboxWrap.setPointerCapture(e.pointerId);
  });

  lightboxWrap.addEventListener("pointermove", (e) => {
    if (!panActivo || esDesktop.matches) return;

    lightboxWrap.scrollLeft =
      scrollX - (e.clientX - panX);
  });

  function finPan() {
    panActivo = false;
  }

  lightboxWrap.addEventListener("pointerup", finPan);
  lightboxWrap.addEventListener("pointercancel", finPan);
  lightboxWrap.addEventListener("lostpointercapture", finPan);

  /* Productos relacionados */

  const relacionados = document.querySelector("[data-galeria]");

  if (relacionados) {
    relacionados.dataset.categoria = producto.categoria;
    relacionados.dataset.excluir = producto.id;
  }
})();
