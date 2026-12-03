(() => {
  function initBuscador() {
    const searchBtn = document.getElementById("searchBtn");
    const searchWrapper = document.getElementById("searchWrapperDesktop");
    const inputHeader = document.getElementById("searchInputDesktop");
    const resultadosHeader = document.getElementById("searchResultsDesktop");

    const inputMobile = document.getElementById("mobileSearchInput");
    const resultadosMobile = document.getElementById("searchResultsMobile");

    const drawer = document.getElementById("mobileDrawer");
    const hamburgerBtn = document.getElementById("hamburgerBtn");
    const header = document.getElementById("siteHeader");

    if (!inputHeader && !inputMobile) return;

    const normalizar = (texto) =>
      texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    function buscar(termino) {
      const t = normalizar(termino.trim());
      if (!t) return [];
      return PRODUCTOS.filter((p) => {
        const enTitulo = normalizar(p.titulo).includes(t);
        const enClaves = p.claves.some((c) => normalizar(c).includes(t));
        return enTitulo || enClaves;
      }).slice(0, 8);
    }

    function crearLista(input, contenedor) {
      if (!input || !contenedor) return;

      const render = () => {
        const termino = input.value;
        const resultados = buscar(termino);
        contenedor.innerHTML = "";

        if (!termino.trim()) {
          contenedor.classList.remove("is-visible");
          return;
        }

        if (resultados.length === 0) {
          const vacio = document.createElement("div");
          vacio.className = "search-empty";
          vacio.textContent = "No se encontraron productos";
          contenedor.appendChild(vacio);
          contenedor.classList.add("is-visible");
          return;
        }

        resultados.forEach((p) => {
          const item = document.createElement("a");
          item.href = p.url;
          item.className = "search-result";
          item.textContent = p.titulo;
          contenedor.appendChild(item);
        });

        contenedor.classList.add("is-visible");
      };

      input.addEventListener("input", render);

      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          const resultados = buscar(input.value);
          if (resultados.length > 0) {
            window.location.href = resultados[0].url;
          }
        }
        if (e.key === "Escape") {
          contenedor.classList.remove("is-visible");
          input.blur();
          cerrarBuscadorDesktop();
        }
      });

      document.addEventListener("click", (e) => {
        if (!contenedor.contains(e.target) && e.target !== input) {
          contenedor.classList.remove("is-visible");
        }
      });
    }

    crearLista(inputHeader, resultadosHeader);
    crearLista(inputMobile, resultadosMobile);

    const abrirDrawer = (open) => {
      if (!drawer || !hamburgerBtn) return;
      hamburgerBtn.setAttribute("aria-expanded", String(open));
      hamburgerBtn.classList.toggle("is-active", open);
      if (header) header.classList.toggle("is-open", open);
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      document.body.classList.toggle("menu-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    };

    function cerrarBuscadorDesktop() {
      if (!searchWrapper || !inputHeader) return;
      searchWrapper.classList.remove("is-open");
      if (searchBtn) searchBtn.setAttribute("aria-expanded", "false");
      if (resultadosHeader) resultadosHeader.classList.remove("is-visible");
    }

    if (searchBtn && searchWrapper && inputHeader) {
      searchBtn.addEventListener("click", (e) => {
        e.preventDefault();

        if (window.innerWidth <= 1320) {
          abrirDrawer(true);
          if (inputMobile) {
            window.setTimeout(() => inputMobile.focus(), 380);
          }
          return;
        }

        const abierto = searchWrapper.classList.toggle("is-open");
        searchBtn.setAttribute("aria-expanded", String(abierto));
        if (abierto) {
          inputHeader.focus();
        } else {
          inputHeader.blur();
          if (resultadosHeader) resultadosHeader.classList.remove("is-visible");
        }
      });

      /* Cerrar al hacer clic fuera del buscador de desktop */
      document.addEventListener("click", (e) => {
        if (!searchWrapper.contains(e.target)) {
          cerrarBuscadorDesktop();
        }
      });

      /* Cerrar con Escape */
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && searchWrapper.classList.contains("is-open")) {
          cerrarBuscadorDesktop();
          inputHeader.blur();
        }
      });

      /* Cerrar al hacer scroll */
      window.addEventListener("scroll", () => {
        if (searchWrapper.classList.contains("is-open")) {
          cerrarBuscadorDesktop();
          inputHeader.blur();
        }
      }, { passive: true });

      /* Cerrar si se pasa a móvil */
      window.addEventListener("resize", () => {
        if (window.innerWidth <= 1320) {
          cerrarBuscadorDesktop();
        }
      });
    }
  }

  document.addEventListener("includes:ready", initBuscador);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBuscador);
  } else {
    initBuscador();
  }
})();