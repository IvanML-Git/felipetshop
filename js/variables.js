/* ==========================================================================
   VARIABLES GENERALES DEL NEGOCIO - FELIPET SHOP
   Editá este archivo para cambiar horarios, WhatsApp, zonas de envío,
   foto destacada, sucursales o categorías en toda la página al mismo tiempo.
   ========================================================================== */

const CONFIG_NEGOCIO = {
  nombre: "FeliPet Shop",
  slogan: "Amor por las mascotas",
  logoImagen: "img/logo-felipet.png",
  siluetaPerritoImagen: "img/perrito-silueta.png",
  anio: 2026,
  horario: "Lun a Sáb de 10 a 20:30 hs",
  horarioTexto: "de lunes a sábado de 10 a 20:30 hs",
  badgeEnvio: "Envíos sin cargo",

  // ========================================================================
  // WHATSAPP DEL DUEÑO / ADMINISTRADOR (IMPORTANTE PARA EL CARRITO)
  // Poné tu número con código de país y área, sin "+" ni espacios.
  // Ejemplo Argentina: "5491112345678"
  // ========================================================================
  telefonoWhatsapp: "5491176107264",
  instagramUsuario: "@felipet.shop",
  instagramUrl: "https://www.instagram.com/felipet.shop/",
  mensajeConsultaGeneral: "Hola FeliPet Shop! Quería consultar por productos y envíos sin cargo.",

  // Clave donde se guardan los productos creados desde admin.html
  claveStorageAdmin: "felipet_productos",
  // Clave donde se guardan las categorías creadas desde admin.html
  claveStorageCategorias: "felipet_categorias",
  // Clave donde se guarda el carrito del cliente
  claveStorageCarrito: "felipet_carrito"
};

/* ==========================================================================
   SECCIÓN EDITABLE: PRODUCTO DEL MOMENTO / TENDENCIA (CON ZOOM AL SCROLLEAR)
   ==========================================================================
   ¿CÓMO PONER TU FOTO ACÁ?
   1. Guardá tu imagen dentro de una carpeta (ej: "img/tendencia.jpg")
      y poné en `imagen`: "img/tendencia.jpg"
   2. O pegá directamente un enlace web (URL) de la foto entre comillas.
   3. Si lo dejás vacío (""), se muestra un diseño elegante de muestra hasta
      que cargues tu propia foto.
   ========================================================================== */
const PRODUCTO_DESTACADO = {
  etiqueta: "Producto del momento • Tendencia",
  titulo: "Lo más elegido para mimar a tu mascota",
  subtitulo: "Moda, confort y calidad pensada para acompañarlos todos los días.",
  descripcion: "Descubrí nuestro destacado de la semana. Sumalo directo a tu carrito o explorá todo el catálogo abajo.",
  precio: null, // Poné un número (ej: 24900) o null para "Consultar precio"
  imagen: "C:\\Users\\ivanm\\Downloads\\WhatsApp Image 2026-12-17 at 9.47.05 PM.jpeg",   // <-- PONÉ ACÁ LA RUTA O URL DE TU FOTO (ej: "img/producto-tendencia.jpg")
  imagenAlt: "Producto tendencia de FeliPet Shop"
};

/* ==========================================================================
   SECCIÓN EDITABLE: ZONAS DE ENVÍO DISPONIBLES
   ==========================================================================
   ¿CÓMO AGREGAR O SACAR ZONAS MANUALMENTE?
   - Para HABILITAR una zona: poné `disponible: true`
   - Para DESHABILITAR una zona (mostrará "En el momento no disponemos de
     envíos en esta zona"): poné `disponible: false`
   - Podés agregar todas las líneas que quieras copiando un bloque { ... },
   ========================================================================== */
const ZONAS_ENVIO = [
  { id: "villa-lugano", nombre: "Villa Lugano", disponible: true },
  { id: "lomas-del-mirador", nombre: "Lomas del Mirador", disponible: true },
  { id: "mataderos", nombre: "Mataderos", disponible: true },
  { id: "villa-riachuelo", nombre: "Villa Riachuelo", disponible: true },
  { id: "liniers", nombre: "Liniers", disponible: true },
  { id: "ramos-mejia", nombre: "Ramos Mejía", disponible: true },
  { id: "san-justo", nombre: "San Justo", disponible: true },
  // Ejemplos de zonas sin cobertura actual (podés cambiar true/false o borrarlas):
  { id: "zona-norte-gba", nombre: "Zona Norte (GBA)", disponible: false },
  { id: "zona-sur-gba", nombre: "Zona Sur (GBA)", disponible: false },
  { id: "otra-zona", nombre: "Otra zona / Fuera de cobertura", disponible: false }
];

const MENSAJE_ZONA_SIN_ENVIO = "En el momento no disponemos de envíos en esta zona.";

/* ==========================================================================
   SECCIÓN EDITABLE: RULETA DE FOTOS EN LA PORTADA (DERECHA DEL HERO)
   ==========================================================================
   Si cargás productos con foto desde admin.html o js/productos.js, también
   se suman automáticamente a la ruleta. Además podés poner fotos fijas acá:
   ========================================================================== */
const RULETA_HERO = {
  intervaloMs: 3600,
  fotosExtra: [
    // Ejemplo: { titulo: "Alimentos Premium", etiqueta: "NUTRICIÓN", imagen: "img/alimento.jpg" }
  ]
};

const NAV_LINKS = [
  { href: "#catalogo", texto: "Catálogo" },
  { href: "#tendencia", texto: "Tendencia" },
  { href: "#sucursales", texto: "Dónde estamos" },
  { href: "#opiniones", texto: "Opiniones" },
  { href: "#envios", texto: "Envíos" }
];

const SUCURSALES = [
  {
    id: "lugano",
    nombre: "Sucursal Lugano",
    nombreCorto: "Lugano",
    barrio: "Villa Lugano",
    direccion: "Cosquín 5306, Villa Lugano",
    direccionCorta: "Cosquín 5306 (Lugano)",
    mapaQuery: "Cosquín 5306, Villa Lugano, Buenos Aires, Argentina"
  },
  {
    id: "lomas",
    nombre: "Sucursal Lomas del Mirador",
    nombreCorto: "Lomas del Mirador",
    barrio: "Lomas del Mirador",
    direccion: "Av. Gral. San Martín 2738, Lomas del Mirador",
    direccionCorta: "Av. Gral. San Martín 2738 (Lomas del Mirador)",
    mapaQuery: "Av. Gral. San Martín 2738, B1752AAS Lomas del Mirador, Provincia de Buenos Aires",
    coordenadas: "-34.6633564,-58.5398034",
    mapaUrlExacta: "https://www.google.com/maps/place/Av.+Gral.+San+Mart%C3%ADn+2738,+B1752AAS+Lomas+del+Mirador,+Provincia+de+Buenos+Aires/@-34.6633564,-58.5423783,17z/data=!3m1!4b1!4m6!3m5!1s0x95bcc889d21615e1:0x41a059fa3333e46!8m2!3d-34.6633564!4d-58.5398034!16s%2Fg%2F11c3q3q600?entry=ttu"
  }
];

/* ==========================================================================
   SECCIÓN EDITABLE: OPINIONES DE GOOGLE MAPS
   ==========================================================================
   Reemplazá estos ejemplos con las reseñas reales que tus clientes dejaron
   en Google Maps (nombre, sucursal, estrellas de 1 a 5 y texto exacto).
   Cuando cargues las reales, cambiá `esMuestra: true` a `esMuestra: false`.
   ========================================================================== */
const OPINIONES_MAPS = {
  titulo: "Lo que dicen en Google Maps",
  subtitulo: "Reseñas de clientes que nos visitan en Lugano y Lomas del Mirador.",
  puntajePromedio: "5.0",
  cantidadTexto: "Opiniones de ustedes en Google Maps",
  esMuestra: true,
  items: [
    {
      autor: "Pablo G.",
      sucursal: "Lugano",
      estrellas: 5,
      hace: "3 Semanas",
      texto: "Siempre muy buena onda. Le compro un mezcladito para mis adultos mordida pequeña. Muchas gracias por la atención."
    },
    {
      autor: "Patricio Blanco",
      sucursal: "Lomas del Mirador",
      estrellas: 5,
      hace: "3 Meses",
      texto: "Buen lugar con variedad de opciones de comida y accesorios de mascotas. El dueño un tipazo."
    },
    {
      autor: "Jose Luis",
      sucursal: "Lugano",
      estrellas: 5,
      hace: "5 Meses",
      texto: "Entrega a domicilio, gran variedad de productos, buenos precios."
    }
  ]
};

let CATEGORIAS = [
  {
    id: "alimentos",
    nombre: "Alimentos",
    descripcion: "Balanceados y premios para perros y gatos.",
    colorFondo: "#fdeaf1"
  },
  {
    id: "accesorios",
    nombre: "Accesorios",
    descripcion: "Paseo, descanso y alimentación para el día a día.",
    colorFondo: "#eaf4ef"
  },
  {
    id: "juguetes",
    nombre: "Juguetes",
    descripcion: "Entretenimiento y estimulación para compartir momentos juntos.",
    colorFondo: "#f8f2e4"
  },
  {
    id: "higiene",
    nombre: "Higiene",
    descripcion: "Cuidado del pelaje y limpieza diaria de su espacio.",
    colorFondo: "#edf3f6"
  }
];

const MASCOTAS = [
  { id: "todos", label: "Todas las mascotas" },
  { id: "perro", label: "Perros" },
  { id: "gato", label: "Gatos" }
];
