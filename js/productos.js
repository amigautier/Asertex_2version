const PRODUCTOS = [
  {
    id: "extintor-abc-10",
    titulo: "Extintor ABC 10 lb",
    url: "producto.html?id=extintor-abc-10",
    precio: "$120.000",
    categoria: "Extintores",
    icono: "extintor",
    claves: ["extintor", "abc", "10", "polvo", "contra incendio"],
    descripcion: "Extintor multipropósito para fuegos A, B y C. Ideal para hogares, oficinas y vehículos. Incluye soporte y señalización.",
    imagenes: [
      "images/productos/extintores/abc-10/1.jpg",
      "images/productos/extintores/abc-10/2.jpg",
      "images/productos/extintores/abc-10/3.jpg"
    ]
  },
  {
    id: "extintor-co2-5",
    titulo: "Extintor CO2 5 lb",
    url: "/productos/producto.html?id=extintor-co2-5",
    precio: "$150.000",
    categoria: "Extintores",
    icono: "extintor",
    claves: ["extintor", "co2", "5", "dióxido", "gas"],
    descripcion: "Extintor de dióxido de carbono para fuegos tipo B y C. Ideal para equipos eléctricos y laboratorios.",
    imagenes: [
      "/productos/extintores/co2-5/1.jpg"
    ]
  },
  {
    id: "extintor-tipo-k",
    titulo: "Extintor tipo K",
    url: "/productos/producto.html?id=extintor-tipo-k",
    precio: "$140.000",
    categoria: "Extintores",
    icono: "extintor",
    claves: ["extintor", "k", "cocina", "grasa"],
    descripcion: "Extintor especial para cocinas industriales y fuegos de grasa. Ideal para restaurantes y cocinas comerciales.",
    imagenes: [
      "/productos/extintores/tipo-k/1.jpg"
    ]
  },
  {
    id: "dotacion-industrial",
    titulo: "Dotación industrial",
    url: "/productos/producto.html?id=dotacion-industrial",
    precio: "$95.000",
    categoria: "Dotación",
    icono: "ropa",
    claves: ["dotacion", "uniforme", "industrial", "ropa"],
    descripcion: "Conjunto de dotación industrial en tela resistente. Incluye camisa y pantalón. Disponible en varias tallas.",
    imagenes: [
      "/productos/dotacion/industrial/1.jpg",
      "/productos/dotacion/industrial/2.jpg",
      "/productos/dotacion/industrial/3.jpg"
    ]
  },
  {
    id: "botas-seguridad",
    titulo: "Botas de seguridad",
    url: "/productos/producto.html?id=botas-seguridad",
    precio: "$110.000",
    categoria: "Dotación",
    icono: "ropa",
    claves: ["botas", "calzado", "seguridad", "punta"],
    descripcion: "Botas de seguridad con puntera reforzada y suela antideslizante. Ideales para obra y industria.",
    imagenes: [
      "/productos/dotacion/botas/1.jpg"
    ]
  },
  {
    id: "casco-seguridad",
    titulo: "Casco de seguridad",
    url: "/productos/producto.html?id=casco-seguridad",
    precio: "$45.000",
    categoria: "EPP",
    icono: "epp",
    claves: ["casco", "epp", "cabeza", "proteccion"],
    descripcion: "Casco de seguridad con suspensión ajustable y barbuquejo. Certificado para uso industrial.",
    imagenes: [
      "/productos/epp/casco/1.jpg"
    ]
  },
  {
    id: "guantes-nitrilo",
    titulo: "Guantes de nitrilo",
    url: "/productos/producto.html?id=guantes-nitrilo",
    precio: "$25.000",
    categoria: "EPP",
    icono: "epp",
    claves: ["guantes", "nitrilo", "epp", "manos"],
    descripcion: "Guantes de nitrilo resistentes a químicos y abrasión. Disponibles en varias tallas.",
    imagenes: [
      "/productos/epp/guantes/1.jpg"
    ]
  },
  {
    id: "gafas-proteccion",
    titulo: "Gafas de protección",
    url: "/productos/producto.html?id=gafas-proteccion",
    precio: "$35.000",
    categoria: "EPP",
    icono: "epp",
    claves: ["gafas", "lentes", "epp", "ojos"],
    descripcion: "Gafas de protección con lentes antiimpacto y tratamiento antivaho. Ideales para talleres y laboratorios.",
    imagenes: [
      "/productos/epp/gafas/1.jpg"
    ]
  },
  {
    id: "botiquin-primeros-auxilios",
    titulo: "Botiquín de primeros auxilios",
    url: "/productos/producto.html?id=botiquin-primeros-auxilios",
    precio: "$85.000",
    categoria: "Primeros Auxilios",
    icono: "primeros-auxilios",
    claves: ["botiquin", "primeros", "auxilios", "curitas"],
    descripcion: "Botiquín completo con elementos básicos de primeros auxilios. Ideal para hogar, oficina y vehículo.",
    imagenes: [
      "/productos/primeros-auxilios/botiquin/1.jpg",
      "/productos/primeros-auxilios/botiquin/2.jpg"
    ]
  },
  {
    id: "vendas-gasas",
    titulo: "Vendas y gasas",
    url: "/productos/producto.html?id=vendas-gasas",
    precio: "$15.000",
    categoria: "Primeros Auxilios",
    icono: "primeros-auxilios",
    claves: ["vendas", "gasas", "curacion", "heridas"],
    descripcion: "Pack de vendas y gasas estériles para curaciones. Presentación en caja.",
    imagenes: [
      "/productos/primeros-auxilios/vendas/1.jpg"
    ]
  },
  {
    id: "senalizacion-seguridad",
    titulo: "Señalización de seguridad",
    url: "/productos/producto.html?id=senalizacion-seguridad",
    precio: "$20.000",
    categoria: "Extintores",
    icono: "extintor",
    claves: ["señal", "señalizacion", "letrero", "emergencia"],
    descripcion: "Señalización fotoluminiscente para rutas de evacuación y equipos de emergencia. Varias medidas disponibles.",
    imagenes: [
      "/productos/extintores/senalizacion/1.jpg"
    ]
  },
  {
    id: "detector-humo",
    titulo: "Detector de humo",
    url: "/productos/producto.html?id=detector-humo",
    precio: "$65.000",
    categoria: "Extintores",
    icono: "extintor",
    claves: ["detector", "humo", "alarma", "incendio"],
    descripcion: "Detector de humo fotoléctrico con alarma sonora. Fácil instalación en techos y paredes.",
    imagenes: [
      "/productos/extintores/detector/1.jpg"
    ]
  }
];