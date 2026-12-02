const hero = document.querySelector(".hero");
const orbit = document.getElementById("orbit");
const products = [...document.querySelectorAll(".product")];
const dots = [...document.querySelectorAll(".dot")];

const title = document.getElementById("productTitle");
const description = document.getElementById("productDescription");

const prevButton = document.getElementById("prevButton");
const nextButton = document.getElementById("nextButton");

const total = products.length;
const step = (Math.PI * 2) / total;

let activeIndex = 0;
let currentRotation = 0;
let targetRotation = 0;
let animationFrame = null;

let pointerDown = false;
let dragging = false;
let moved = false;

let pointerId = null;
let startX = 0;
let lastX = 0;
let lastTime = 0;
let dragVelocity = 0;

let wheelLocked = false;
let suppressClick = false;
let snapAfterInertia = false;
let infoTimer = null;

let lastViewportWidth = window.innerWidth;

const DRAG_THRESHOLD = 8;
const MAX_HERO_HEIGHT = 1080;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function shortestAngle(from, to) {
  return Math.atan2(
    Math.sin(to - from),
    Math.cos(to - from)
  );
}

/* Altura inicial respetando mínimos y máximos sin recalcular al ocultar barra móvil */

function syncHeroHeight() {
  if (!hero) return;

  const width = window.innerWidth;
  const isMobile = width <= 700;
  const minHeight = isMobile ? 670 : 650;

  const rawHeight = window.visualViewport
    ? Math.round(window.visualViewport.height)
    : window.innerHeight;

  const clampedHeight = clamp(rawHeight, minHeight, MAX_HERO_HEIGHT);

  hero.style.setProperty("--hero-h", `${clampedHeight}px`);
}

/* Renderizar órbita */

function renderOrbit(isFinalizing = false) {
  const width = orbit.clientWidth;
  const height = orbit.clientHeight;
  const mobile = width <= 700;

  const radiusX = Math.min(
    width * 0.34,
    mobile ? 210 : 440
  );

  const radiusY = height * (mobile ? 0.06 : 0.12);

  const centerY =
    height * 0.56 + (mobile ? 0 : 15);

  const ring = orbit.querySelector(".orbit-ring");

  if (ring) {
    ring.style.top = `${(centerY / height) * 100}%`;
  }

  products.forEach((product, index) => {
    const angle = index * step + currentRotation;

    const sin = Math.sin(angle);
    const cos = Math.cos(angle);

    const depth = (cos + 1) / 2;

    let x = sin * radiusX;
    let y = cos * radiusY;

    if (isFinalizing) {
      x = Math.round(x);
      y = Math.round(y);
    }

    const mobileCurve = Math.pow(depth, 2.2);

    const scale = mobile
      ? 0.45 + mobileCurve * 0.90
      : 0.57 + depth * 0.60;

    const opacity = mobile
      ? 0.35 + depth * 0.65
      : 0.43 + depth * 0.57;

    product.style.zIndex = Math.round(10 + depth * 100);
    product.style.opacity = opacity;

    product.style.transform =
      `translate(-50%, -50%) ` +
      `translate3d(${x}px, ${y}px, 0) ` +
      `scale(${scale})`;

    product.classList.toggle("active", index === activeIndex);

    product.setAttribute(
      "aria-pressed",
      String(index === activeIndex)
    );
  });
}

/* Animación */

function animate() {
  const difference = shortestAngle(
    currentRotation,
    targetRotation
  );

  currentRotation += difference * 0.12;

  if (Math.abs(difference) < 0.0005) {
    currentRotation = targetRotation;
    animationFrame = null;

    renderOrbit(true);

    // Cuando termina la inercia, ajustar a la card más cercana.
    if (snapAfterInertia) {
      snapAfterInertia = false;

      let bestIndex = 0;
      let bestDepth = -Infinity;

      products.forEach((product, index) => {
        const angle = index * step + currentRotation;
        const depth = Math.cos(angle);

        if (depth > bestDepth) {
          bestDepth = depth;
          bestIndex = index;
        }
      });

      goToProduct(bestIndex);
    }

    return;
  }

  renderOrbit(false);

  animationFrame = requestAnimationFrame(animate);
}

function startAnimation() {
  if (animationFrame === null) {
    animationFrame = requestAnimationFrame(animate);
  }
}

function stopAnimation() {
  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }
}

/* Selección de productos */

function goToProduct(index) {
  activeIndex = (index + total) % total;

  targetRotation = -activeIndex * step;

  updateProductInfo();
  startAnimation();
}

/* Actualizar información */

function updateProductInfo() {
  const product = products[activeIndex];

  title.style.opacity = "0";
  description.style.opacity = "0";

  if (infoTimer !== null) {
    clearTimeout(infoTimer);
  }

  infoTimer = setTimeout(() => {
    title.textContent = product.dataset.name;
    description.textContent = product.dataset.description;

    title.style.opacity = "1";
    description.style.opacity = "1";

    infoTimer = null;
  }, 120);

  dots.forEach((dot, index) => {
    dot.classList.toggle("active", index === activeIndex);

    if (index === activeIndex) {
      dot.setAttribute("aria-current", "true");
    } else {
      dot.removeAttribute("aria-current");
    }
  });
}

/* Navegación de las flechas */

prevButton.addEventListener("click", () => {
  goToProduct(activeIndex - 1);
});

nextButton.addEventListener("click", () => {
  goToProduct(activeIndex + 1);
});

/* Navegación de indicadores */

dots.forEach((dot, index) => {
  dot.addEventListener("click", () => {
    goToProduct(index);
  });
});

/* Navegación de las cards mediante JavaScript */

products.forEach((product) => {

  product.addEventListener("click", (event) => {

    // Si el clic procede de un arrastre, no navegar.
    if (suppressClick) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    const link = product.dataset.link;

    if (!link) {
      console.warn(
        "La card no tiene un destino configurado:",
        product.dataset.name
      );
      return;
    }

    event.preventDefault();

    window.location.assign(link);

  });

});

/* Inicio de interacción del puntero */

orbit.addEventListener("pointerdown", (event) => {

  if (event.target.closest(".controls, .pagination")) {
    return;
  }

  if (event.pointerType === "mouse" && event.button !== 0) {
    return;
  }

  if (pointerDown) return;

  pointerDown = true;
  dragging = false;
  moved = false;

  pointerId = event.pointerId;

  startX = event.clientX;
  lastX = event.clientX;
  lastTime = performance.now();

  dragVelocity = 0;

  snapAfterInertia = false;

});

/* Movimiento: solo gira cuando supera el umbral */

document.addEventListener("pointermove", (event) => {

  if (!pointerDown || event.pointerId !== pointerId) {
    return;
  }

  const totalDx = event.clientX - startX;

  // Un clic normal no inicia el movimiento.
  if (!dragging) {

    if (Math.abs(totalDx) < DRAG_THRESHOLD) {
      return;
    }

    dragging = true;
    moved = true;

    // Detener cualquier animación anterior al comenzar
    // un arrastre real.
    stopAnimation();

    targetRotation = currentRotation;

    orbit.classList.add("dragging");
  }

  const now = performance.now();

  const dx = event.clientX - lastX;
  const dt = Math.max(now - lastTime, 1);

  currentRotation += dx * 0.006;

  targetRotation = currentRotation;

  dragVelocity = dx / dt;

  lastX = event.clientX;
  lastTime = now;

  renderOrbit(false);

  if (event.cancelable) {
    event.preventDefault();
  }

}, { passive: false });

/* Finalizar arrastre */

function finishDrag(event) {

  if (!pointerDown || event.pointerId !== pointerId) {
    return;
  }

  pointerDown = false;
  pointerId = null;

  const wasDragging = dragging;

  dragging = false;

  orbit.classList.remove("dragging");

  // Si no hubo desplazamiento, dejamos actuar al clic.
  if (!wasDragging) {
    return;
  }

  // Bloquear exclusivamente el clic generado por el arrastre.
  suppressClick = true;

  setTimeout(() => {
    suppressClick = false;
  }, 0);

  // Inercia original.
  targetRotation += clamp(
    dragVelocity * 90,
    -0.6,
    0.6
  );

  // El ajuste final se realizará al terminar la animación.
  snapAfterInertia = true;

  startAnimation();
}

document.addEventListener("pointerup", finishDrag);
document.addEventListener("pointercancel", finishDrag);

/* Navegación mediante teclado */

document.addEventListener("keydown", (event) => {

  if (
    event.target.closest("input, textarea, select, a, button")
  ) {
    return;
  }

  if (event.key === "ArrowRight") {
    goToProduct(activeIndex + 1);
  }

  if (event.key === "ArrowLeft") {
    goToProduct(activeIndex - 1);
  }

});

/* Navegación mediante rueda horizontal */

orbit.addEventListener(
  "wheel",
  (event) => {

    if (
      Math.abs(event.deltaX) < Math.abs(event.deltaY) &&
      !event.shiftKey
    ) {
      return;
    }

    if (wheelLocked) return;

    wheelLocked = true;

    goToProduct(
      activeIndex + (event.deltaX > 0 ? 1 : -1)
    );

    setTimeout(() => {
      wheelLocked = false;
    }, 450);

  },
  { passive: true }
);

/* Redimensionamiento */

window.addEventListener("resize", () => {
  const currentWidth = window.innerWidth;
  const widthChanged = Math.abs(currentWidth - lastViewportWidth) > 2;

  if (widthChanged) {
    lastViewportWidth = currentWidth;
    syncHeroHeight();
  }

  renderOrbit(false);
});

/* Inicialización */

syncHeroHeight();
updateProductInfo();
renderOrbit(true);