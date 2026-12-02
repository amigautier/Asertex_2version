(() => {
  function activarArrastreDesktop(track) {
    const esDesktop = window.matchMedia(
      "(min-width: 961px) and (hover: hover) and (pointer: fine)"
    );

    if (!esDesktop.matches) return;

    const UMBRAL = 5;

    let presionado = false;
    let arrastrando = false;
    let idPuntero = null;
    let posicionInicialX = 0;
    let scrollInicial = 0;
    let cancelarClick = false;

    track.style.cursor = "grab";

    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;

      presionado = true;
      arrastrando = false;
      cancelarClick = false;
      idPuntero = e.pointerId;

      posicionInicialX = e.clientX;
      scrollInicial = track.scrollLeft;

      /* No se captura el puntero aquí: si se hiciera, el click
         dejaría de llegar a la tarjeta (<a>) y el link no navegaría. */
    });

    track.addEventListener("pointermove", (e) => {
      if (!presionado || e.pointerId !== idPuntero) return;

      const desplazamiento = e.clientX - posicionInicialX;

      if (!arrastrando && Math.abs(desplazamiento) > UMBRAL) {
        arrastrando = true;
        track.classList.add("is-dragging");

        /* Solo al empezar a arrastrar se captura el puntero */
        try {
          track.setPointerCapture(e.pointerId);
        } catch (_) {}
      }

      if (arrastrando) {
        e.preventDefault();
        track.scrollLeft = scrollInicial - desplazamiento;
      }
    });

    function finalizarArrastre() {
      if (!presionado) return;

      presionado = false;
      track.classList.remove("is-dragging");

      if (arrastrando) {
        cancelarClick = true;

        /* Si no llega ningún click, se libera el bloqueo */
        window.setTimeout(() => {
          cancelarClick = false;
        }, 0);
      }

      arrastrando = false;
      idPuntero = null;
    }

    track.addEventListener("pointerup", finalizarArrastre);
    track.addEventListener("pointercancel", finalizarArrastre);
    track.addEventListener("lostpointercapture", finalizarArrastre);

    track.addEventListener(
      "click",
      (e) => {
        if (cancelarClick) {
          e.preventDefault();
          e.stopPropagation();
          cancelarClick = false;
        }
      },
      true
    );

    track.addEventListener("dragstart", (e) => {
      e.preventDefault();
    });
  }

  function crearGaleria(contenedor) {
    const categoria = contenedor.dataset.categoria || "";
    const excluir = contenedor.dataset.excluir || "";
    const track = contenedor.querySelector("[data-galeria-track]");

    if (!track || track.dataset.galeriaInicializada === "true") return;

    track.dataset.galeriaInicializada = "true";

    let productos = PRODUCTOS.filter((p) => p.categoria === categoria);

    if (excluir) {
      productos = productos.filter((p) => p.id !== excluir);
    }

    if (productos.length === 0) {
      contenedor.style.display = "none";
      return;
    }

    productos.forEach((p) => {
      const card = document.createElement("a");
      card.className = "galeria-relacionados-card";
      card.href = p.url;

      const img = document.createElement("img");
      img.className = "galeria-relacionados-img";
      img.src = p.imagenes[0];
      img.alt = p.titulo;
      img.loading = "lazy";
      img.draggable = false;

      const subtitulo = document.createElement("span");
      subtitulo.className = "galeria-relacionados-subtitulo";
      subtitulo.textContent = p.categoria;

      const titulo = document.createElement("span");
      titulo.className = "galeria-relacionados-nombre";
      titulo.textContent = p.titulo;

      const precio = document.createElement("span");
      precio.className = "galeria-relacionados-precio";
      precio.textContent = p.precio;

      card.appendChild(img);
      card.appendChild(subtitulo);
      card.appendChild(titulo);
      card.appendChild(precio);

      track.appendChild(card);
    });

    activarArrastreDesktop(track);
  }

  function initGalerias() {
    document.querySelectorAll("[data-galeria]").forEach(crearGaleria);
  }

  document.addEventListener("includes:ready", initGalerias);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGalerias);
  } else {
    initGalerias();
  }
})();
