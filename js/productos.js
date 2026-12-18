/* ==========================================================================
   DATOS DEL CATÁLOGO - FELIPET SHOP
   - precio: null -> muestra "Consultar precio". Si es un número (ej: 14500),
     se formatea automáticamente en pesos argentinos ($ 14.500).
   - imagen: ""   -> muestra un ícono SVG acorde a la categoría. Si tiene URL o
     data URI, renderiza la foto real con object-fit: cover.
   ========================================================================== */

const productosPorDefecto = [
  // --- ALIMENTOS ---
  {
    id: 1,
    nombre: "Alimento Balanceado Perro Adulto",
    categoria: "alimentos",
    mascota: "perro",
    descripcion: "Nutrición completa diaria para perros adultos. Reemplazable por la marca y bolsa real en stock.",
    precio: null,
    imagen: ""
  },
  {
    id: 2,
    nombre: "Alimento Balanceado Gato",
    categoria: "alimentos",
    mascota: "gato",
    descripcion: "Fórmula pensada para el cuidado diario de tu gato. Consultanos presentaciones y sabores disponibles.",
    precio: null,
    imagen: ""
  },
  {
    id: 3,
    nombre: "Snacks y Premios",
    categoria: "alimentos",
    mascota: "ambos",
    descripcion: "Bocados ideales para premiar y mimar a tu mascota en cualquier momento del día.",
    precio: null,
    imagen: ""
  },

  // --- ACCESORIOS ---
  {
    id: 4,
    nombre: "Collar y Correa de Paseo",
    categoria: "accesorios",
    mascota: "perro",
    descripcion: "Conjunto cómodo y resistente para salir a pasear. Varios talles y colores según disponibilidad.",
    precio: null,
    imagen: ""
  },
  {
    id: 5,
    nombre: "Comedero y Bebedero",
    categoria: "accesorios",
    mascota: "ambos",
    descripcion: "Práctico y fácil de limpiar para el agua o alimento diario de perros y gatos.",
    precio: null,
    imagen: ""
  },
  {
    id: 6,
    nombre: "Cama o Colchoneta",
    categoria: "accesorios",
    mascota: "gato",
    descripcion: "Descanso suave y abrigado para tu mascota. Consultanos medidas disponibles en sucursal.",
    precio: null,
    imagen: ""
  },

  // --- JUGUETES ---
  {
    id: 7,
    nombre: "Pelota Interactiva",
    categoria: "juguetes",
    mascota: "perro",
    descripcion: "Ideal para juegos activos y ejercicio diario al aire libre o en casa.",
    precio: null,
    imagen: ""
  },
  {
    id: 8,
    nombre: "Caña con Plumas",
    categoria: "juguetes",
    mascota: "gato",
    descripcion: "Estimula el juego y el movimiento natural de tu gato de forma divertida.",
    precio: null,
    imagen: ""
  },
  {
    id: 9,
    nombre: "Mordedor Resistente",
    categoria: "juguetes",
    mascota: "perro",
    descripcion: "Juguete pensado para morder y entretenerse durante horas.",
    precio: null,
    imagen: ""
  },

  // --- HIGIENE ---
  {
    id: 10,
    nombre: "Shampoo para Mascotas",
    categoria: "higiene",
    mascota: "perro",
    descripcion: "Limpieza suave para dejar el pelaje limpio, cuidado y con buen aroma.",
    precio: null,
    imagen: ""
  },
  {
    id: 11,
    nombre: "Piedras Sanitarias",
    categoria: "higiene",
    mascota: "gato",
    descripcion: "Higiene práctica para la bandeja sanitaria de tu gato. Consultanos presentaciones.",
    precio: null,
    imagen: ""
  },
  {
    id: 12,
    nombre: "Cepillo para Pelaje",
    categoria: "higiene",
    mascota: "ambos",
    descripcion: "Ayuda a desenredar y mantener el pelo prolijo todos los días.",
    precio: null,
    imagen: ""
  }
];

/**
 * Carga los productos desde localStorage (para el futuro admin.html)
 * o devuelve los productos de muestra por defecto.
 */
function cargarProductos() {
  try {
    const guardados = localStorage.getItem(CONFIG_NEGOCIO.claveStorageAdmin);
    if (guardados) {
      const parsed = JSON.parse(guardados);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (error) {
    console.warn("No se pudieron leer productos guardados; se usan los de muestra.", error);
  }
  return productosPorDefecto;
}
