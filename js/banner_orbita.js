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

let dragging = false;
let moved = false;
let startX = 0;
let lastX = 0;
let lastTime = 0;
let dragVelocity = 0;
let wheelLocked = false;
let clickSuppressed = false;
let infoTimer = null;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function shortestAngle(from, to) {
  return Math.atan2(
    Math.sin(to - from),
    Math.cos(to - from)
  );
}

function renderOrbit(isFinalizing = false) {
  const width = orbit.clientWidth;
  const height = orbit.clientHeight;
  const mobile = width <= 700;

  const radiusX = Math.min(
    width * (mobile ? 0.34 : 0.34),
    mobile ? 210 : 440
  );

  const radiusY = height * (mobile ? 0.06 : 0.12);
  const centerY = height * (mobile ? 0.56 : 0.56) + (mobile ? 0 : 15);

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

    // Redondeo de coordenadas exactas al terminar la animación para eliminar el desenfoque por subpíxeles
    if (isFinalizing) {
      x = Math.round(x);
      y = Math.round(y);
    }

    // Curva exponencial en móvil: solo el de adelante crece fuerte, los de atrás se quedan pequeños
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
    product.setAttribute("aria-pressed", String(index === activeIndex));
  });
}

function animate() {
  const difference = shortestAngle(currentRotation, targetRotation);

  currentRotation += difference * 0.12;

  if (Math.abs(difference) < 0.0005) {
    currentRotation = targetRotation;
    animationFrame = null;

    // Renderizado final aplicando el redondeo a píxeles enteros
    renderOrbit(true);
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

function goToProduct(index) {
  activeIndex = (index + total) % total;
  targetRotation = -activeIndex * step;

  updateProductInfo();
  startAnimation();
}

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

prevButton.addEventListener("click", () => {
  goToProduct(activeIndex - 1);
});

nextButton.addEventListener("click", () => {
  goToProduct(activeIndex + 1);
});

dots.forEach((dot, index) => {
  dot.addEventListener("click", () => {
    goToProduct(index);
  });
});

products.forEach((product, index) => {
  product.addEventListener("click", () => {
    if (clickSuppressed) return;
    goToProduct(index);
  });
});

orbit.addEventListener("pointerdown", (event) => {
  if (event.target.closest(".controls, .pagination")) return;
  if (event.pointerType === "mouse" && event.button !== 0) return;

  dragging = true;
  moved = false;
  startX = event.clientX;
  lastX = event.clientX;
  lastTime = performance.now();
  dragVelocity = 0;

  orbit.classList.add("dragging");

  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }

  targetRotation = currentRotation;

  try {
    orbit.setPointerCapture(event.pointerId);
  } catch (error) {}
});

orbit.addEventListener("pointermove", (event) => {
  if (!dragging) return;

  const now = performance.now();
  const dx = event.clientX - lastX;
  const totalDx = event.clientX - startX;
  const dt = Math.max(now - lastTime, 1);

  if (Math.abs(totalDx) > 6) {
    moved = true;
  }

  currentRotation += dx * 0.006;
  targetRotation = currentRotation;
  dragVelocity = dx / dt;

  lastX = event.clientX;
  lastTime = now;

  renderOrbit(false);
});

function finishDrag() {
  if (!dragging) return;

  dragging = false;
  orbit.classList.remove("dragging");

  if (!moved) return;

  clickSuppressed = true;

  targetRotation += clamp(dragVelocity * 90, -0.6, 0.6);
  startAnimation();

  setTimeout(() => {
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
  }, 280);

  setTimeout(() => {
    clickSuppressed = false;
  }, 100);
}

orbit.addEventListener("pointerup", finishDrag);
orbit.addEventListener("pointercancel", finishDrag);
orbit.addEventListener("lostpointercapture", finishDrag);

document.addEventListener("keydown", (event) => {
  if (event.target.closest("input, textarea, select, a, button")) {
    return;
  }

  if (event.key === "ArrowRight") {
    goToProduct(activeIndex + 1);
  }

  if (event.key === "ArrowLeft") {
    goToProduct(activeIndex - 1);
  }
});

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

    goToProduct(activeIndex + (event.deltaX > 0 ? 1 : -1));

    setTimeout(() => {
      wheelLocked = false;
    }, 450);
  },
  { passive: true }
);

window.addEventListener("resize", () => renderOrbit(false));

updateProductInfo();
renderOrbit(true);