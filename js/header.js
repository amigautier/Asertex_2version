(() => {
  let initialized = false;

  function initHeader() {
    if (initialized) return;

    const header = document.getElementById("siteHeader");
    const btn = document.getElementById("hamburgerBtn");
    const drawer = document.getElementById("mobileDrawer");

    if (!header || !btn || !drawer) return;
    initialized = true;

    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const onEnter = () => {
      if (window.innerWidth >= 961) header.classList.add("is-hover");
    };
    const onLeave = () => {
      header.classList.remove("is-hover");
    };

    header.addEventListener("mouseenter", onEnter);
    header.addEventListener("mouseleave", onLeave);

    const setDrawerOpen = (open) => {
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Cerrar menu" : "Abrir menu");
      btn.classList.toggle("is-active", open);
      header.classList.toggle("is-open", open);
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      document.body.classList.toggle("menu-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    };

    btn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const isOpen = drawer.classList.contains("is-open");
      setDrawerOpen(!isOpen);
    });

    drawer.querySelectorAll(".mobile-link").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) {
        setDrawerOpen(false);
        btn.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth <= 960) {
        header.classList.remove("is-hover");
      }
      if (window.innerWidth > 960 && drawer.classList.contains("is-open")) {
        setDrawerOpen(false);
      }
    });
  }

  document.addEventListener("includes:ready", initHeader);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHeader);
  } else {
    initHeader();
  }
})();