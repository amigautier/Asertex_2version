
(() => {
  const params = new URLSearchParams(window.location.search);
  const slug = (params.get("cat") || "").toLowerCase();
  const cat = CATEGORIAS[slug];

  const titulo = document.getElementById("catTitulo");
  const subtitulo = document.getElementById("catSubtitulo");
  const bannerImg = document.getElementById("catBannerImg");
  const grid = document.getElementById("catGrid");
  const conteo = document.getElementById("catConteo");
  const vacio = document.getElementById("catVacio");
  const eyebrow = document.getElementById("catEyebrow");

  /* Categoría inexistente */

  if (!cat) {
    document.title = "Categoría no encontrada | Asertex";
    titulo.textContent = "Categoría no encontrada";
    subtitulo.textContent = "La sección que buscas no existe o fue movida.";
    eyebrow.hidden = true;
    bannerImg.remove();
    conteo.hidden = true;
    vacio.hidden = false;
    return;
  }

  /* Meta e información de la página */

  document.title = cat.titulo + " | Asertex";

  const descripcionMeta = document.querySelector('meta[name="description"]');
  if (descripcionMeta) descripcionMeta.setAttribute("content", cat.subtitulo);

  const ogTitulo = document.querySelector('meta[property="og:title"]');
  if (ogTitulo) ogTitulo.setAttribute("content", cat.titulo + " | Asertex");

  /* Banner */

  titulo.textContent = cat.titulo;
  subtitulo.textContent = cat.subtitulo;

  bannerImg.src = cat.banner;
  bannerImg.alt = "";
  bannerImg.style.objectPosition = cat.posicion || "center";
  bannerImg.addEventListener("error", () => bannerImg.remove());

  /* Productos de la categoría */

  const productos = PRODUCTOS.filter((p) => p.categoria === cat.nombre);

  conteo.textContent =
    productos.length + (productos.length === 1 ? " producto" : " productos");

  if (productos.length === 0) {
    vacio.hidden = false;
    return;
  }

  const observador = "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entradas) => {
          entradas.forEach((entrada) => {
            if (entrada.isIntersecting) {
              entrada.target.classList.add("is-visible");
              observador.unobserve(entrada.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
      )
    : null;

  productos.forEach((p) => {
    const card = document.createElement("a");
    card.className = "cat-card";
    card.href = p.url;

    const media = document.createElement("div");
    media.className = "cat-card-media";

    const img = document.createElement("img");
    img.className = "cat-card-img";
    img.src = p.imagenes[0];
    img.alt = p.titulo;
    img.loading = "lazy";
    img.draggable = false;
    media.appendChild(img);

    /* Segunda foto: aparece al pasar el mouse */

    if (p.imagenes[1]) {
      const alt = document.createElement("img");
      alt.className = "cat-card-img cat-card-img--alt";
      alt.src = p.imagenes[1];
      alt.alt = "";
      alt.loading = "lazy";
      alt.draggable = false;
      media.appendChild(alt);
    }

    /* Categoría del producto */

    const categoria = document.createElement("span");
    categoria.className = "cat-card-categoria";
    categoria.textContent = cat.nombre;

    /* Nombre */

    const nombre = document.createElement("span");
    nombre.className = "cat-card-nombre";
    nombre.textContent = p.titulo;

    /* Precio */

    const precio = document.createElement("span");
    precio.className = "cat-card-precio";
    precio.textContent = p.precio;

    card.appendChild(media);
    card.appendChild(nombre);
    card.appendChild(categoria);
    card.appendChild(precio);

    grid.appendChild(card);

    if (observador) {
      card.classList.add("reveal");
      observador.observe(card);
    }
  });
})();
