/* ==========================================================================
   LÓGICA PRINCIPAL, CARRITO Y EFECTOS CINEMATOGRÁFICOS - FELIPET SHOP
   ========================================================================== */

// Inicializa el catálogo compartido antes de crear filtros y secciones.
async function iniciarAplicacion() {
  let catalogoInicial = null;
  try {
    const respuestaCatalogo = await fetch("/api/catalogo");
    if (!respuestaCatalogo.ok) throw new Error("HTTP " + respuestaCatalogo.status);
    catalogoInicial = await respuestaCatalogo.json();
    if (Array.isArray(catalogoInicial.categorias) && catalogoInicial.categorias.length > 0) {
      CATEGORIAS = catalogoInicial.categorias;
    }
  } catch (error) {
    console.warn("No se pudo cargar MongoDB; se muestran las categorías locales.", error);
  }
  renderizarEstructuraDesdeVariables();

// 2. Carga los productos desde la API o, si MongoDB no está disponible, desde JSON.
let productos = [];

// 3. Estado de filtros y carrito
const estadoFiltros = {
  categoria: "todas",
  mascota: "todos",
  busqueda: ""
};

let carrito = cargarCarritoGuardado();
let modalidadEntrega = "envio"; // "envio" | "retiro"

// 4. Referencias al DOM
const seccionesIds = CATEGORIAS.map((cat) => cat.id);
const botonesCategoria = document.querySelectorAll(".btn-filtro-categoria");
const botonesMascota = document.querySelectorAll(".btn-filtro-mascota");
const inputBusqueda = document.getElementById("inputBusqueda");
const contadorTotal = document.getElementById("contadorTotal");
const sinResultados = document.getElementById("sinResultados");
const btnLimpiarFiltros = document.getElementById("btnLimpiarFiltros");
const btnMenuMovil = document.getElementById("btnMenuMovil");
const menuNav = document.getElementById("menuNav");
const btnSubir = document.getElementById("btnSubir");

// Carrito DOM
const btnAbrirCarrito = document.getElementById("btnAbrirCarrito");
const btnCerrarCarrito = document.getElementById("btnCerrarCarrito");
const carritoOverlay = document.getElementById("carritoOverlay");
const carritoDrawer = document.getElementById("carritoDrawer");
const carritoContadorHeader = document.getElementById("carritoContadorHeader");
const carritoLista = document.getElementById("carritoLista");
const carritoVacio = document.getElementById("carritoVacio");
const carritoEntregaBox = document.getElementById("carritoEntregaBox");
const carritoFooter = document.getElementById("carritoFooter");
const carritoTotalTexto = document.getElementById("carritoTotalTexto");
const carritoNotaPrecio = document.getElementById("carritoNotaPrecio");
const tabEntregaEnvio = document.getElementById("tabEntregaEnvio");
const tabEntregaRetiro = document.getElementById("tabEntregaRetiro");
const bloqueEnvioZona = document.getElementById("bloqueEnvioZona");
const bloqueRetiroSucursal = document.getElementById("bloqueRetiroSucursal");
const selectZonaEnvio = document.getElementById("selectZonaEnvio");
const alertaZonaSinEnvio = document.getElementById("alertaZonaSinEnvio");
const bloqueDireccionEnvio = document.getElementById("bloqueDireccionEnvio");
const inputDireccionEnvio = document.getElementById("inputDireccionEnvio");
const selectSucursalRetiro = document.getElementById("selectSucursalRetiro");
const inputNombreCliente = document.getElementById("inputNombreCliente");
const inputNotasPedido = document.getElementById("inputNotasPedido");
const btnPagarWhatsapp = document.getElementById("btnPagarWhatsapp");
const carritoResumenFallback = document.getElementById("carritoResumenFallback");
const toastCarrito = document.getElementById("toastCarrito");

/* ==========================================================================
   CATÁLOGO Y FILTROS
   ========================================================================== */
function renderizarCatalogo() {
  const termino = estadoFiltros.busqueda.trim().toLowerCase();
  let totalVisibles = 0;

  seccionesIds.forEach((idSeccion) => {
    const seccionEl = document.getElementById(idSeccion);
    const grillaEl = document.getElementById(`grilla-${idSeccion}`);
    const contadorEl = document.getElementById(`contador-${idSeccion}`);

    if (estadoFiltros.categoria !== "todas" && estadoFiltros.categoria !== idSeccion) {
      seccionEl.classList.add("oculta");
      grillaEl.innerHTML = "";
      contadorEl.textContent = "0 productos";
      return;
    }

    const filtrados = productos.filter((prod) => {
      if (prod.categoria !== idSeccion) return false;

      const coincideMascota =
        estadoFiltros.mascota === "todos" ||
        prod.mascota === estadoFiltros.mascota ||
        prod.mascota === "ambos";

      const coincideBusqueda =
        termino === "" ||
        prod.nombre.toLowerCase().includes(termino) ||
        prod.descripcion.toLowerCase().includes(termino);

      return coincideMascota && coincideBusqueda;
    });

    if (filtrados.length > 0) {
      seccionEl.classList.remove("oculta");
      grillaEl.innerHTML = filtrados.map(crearTarjetaProducto).join("");
      contadorEl.textContent = filtrados.length === 1 ? "1 producto" : `${filtrados.length} productos`;
      totalVisibles += filtrados.length;
    } else {
      seccionEl.classList.add("oculta");
      grillaEl.innerHTML = "";
      contadorEl.textContent = "0 productos";
    }
  });

  contadorTotal.textContent = totalVisibles === 1
    ? "Mostrando 1 producto"
    : `Mostrando ${totalVisibles} productos`;

  sinResultados.classList.toggle("visible", totalVisibles === 0);
}

botonesCategoria.forEach((boton) => {
  boton.addEventListener("click", () => {
    botonesCategoria.forEach((b) => b.classList.remove("activo"));
    boton.classList.add("activo");
    estadoFiltros.categoria = boton.dataset.categoria;
    renderizarCatalogo();
  });
});

botonesMascota.forEach((boton) => {
  boton.addEventListener("click", () => {
    botonesMascota.forEach((b) => b.classList.remove("activo"));
    boton.classList.add("activo");
    estadoFiltros.mascota = boton.dataset.mascota;
    renderizarCatalogo();
  });
});

inputBusqueda.addEventListener("input", (evento) => {
  estadoFiltros.busqueda = evento.target.value;
  renderizarCatalogo();
});

btnLimpiarFiltros.addEventListener("click", () => {
  estadoFiltros.categoria = "todas";
  estadoFiltros.mascota = "todos";
  estadoFiltros.busqueda = "";
  inputBusqueda.value = "";

  botonesCategoria.forEach((b) => b.classList.toggle("activo", b.dataset.categoria === "todas"));
  botonesMascota.forEach((b) => b.classList.toggle("activo", b.dataset.mascota === "todos"));
  renderizarCatalogo();
});

/* ==========================================================================
   CARRITO DE COMPRAS Y CHECKOUT POR WHATSAPP
   ========================================================================== */
function cargarCarritoGuardado() {
  try {
    const raw = localStorage.getItem(CONFIG_NEGOCIO.claveStorageCarrito);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function guardarCarrito() {
  try {
    localStorage.setItem(CONFIG_NEGOCIO.claveStorageCarrito, JSON.stringify(carrito));
  } catch {
    // Silencioso si el almacenamiento está bloqueado
  }
}

let toastTimer = null;
function mostrarToast(texto) {
  toastCarrito.textContent = texto;
  toastCarrito.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastCarrito.classList.remove("visible");
  }, 2200);
}

function agregarAlCarrito(producto) {
  const existente = carrito.find((item) => String(item.id) === String(producto.id));
  if (existente) {
    existente.cantidad += 1;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio !== null && producto.precio !== "" ? Number(producto.precio) : null,
      cantidad: 1
    });
  }
  guardarCarrito();
  renderizarCarrito();
  mostrarToast(`Agregado: ${producto.nombre}`);
}

function cambiarCantidadCarrito(id, delta) {
  const idx = carrito.findIndex((item) => String(item.id) === String(id));
  if (idx === -1) return;
  carrito[idx].cantidad += delta;
  if (carrito[idx].cantidad <= 0) {
    carrito.splice(idx, 1);
  }
  guardarCarrito();
  renderizarCarrito();
}

function quitarDelCarrito(id) {
  carrito = carrito.filter((item) => String(item.id) !== String(id));
  guardarCarrito();
  renderizarCarrito();
}

function obtenerEstadoZonaSeleccionada() {
  if (modalidadEntrega === "retiro") {
    return { valida: true, sinCobertura: false, zona: null };
  }
  const idZona = selectZonaEnvio.value;
  if (!idZona) {
    return { valida: false, sinCobertura: false, zona: null };
  }
  const zona = ZONAS_ENVIO.find((z) => z.id === idZona);
  if (!zona) {
    return { valida: false, sinCobertura: true, zona: null };
  }
  return {
    valida: Boolean(zona.disponible),
    sinCobertura: !zona.disponible,
    zona
  };
}

function actualizarUIEntrega() {
  const esEnvio = modalidadEntrega === "envio";
  tabEntregaEnvio.classList.toggle("activo", esEnvio);
  tabEntregaRetiro.classList.toggle("activo", !esEnvio);
  bloqueEnvioZona.hidden = !esEnvio;
  bloqueRetiroSucursal.hidden = esEnvio;

  const estadoZona = obtenerEstadoZonaSeleccionada();
  if (esEnvio && estadoZona.sinCobertura) {
    alertaZonaSinEnvio.hidden = false;
    alertaZonaSinEnvio.textContent = MENSAJE_ZONA_SIN_ENVIO;
    bloqueDireccionEnvio.hidden = true;
  } else {
    alertaZonaSinEnvio.hidden = true;
    bloqueDireccionEnvio.hidden = !esEnvio || !estadoZona.zona;
  }

  const hayProductos = carrito.length > 0;
  btnPagarWhatsapp.disabled = !hayProductos || (esEnvio && estadoZona.sinCobertura);
}

function renderizarCarrito() {
  const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  carritoContadorHeader.textContent = String(totalUnidades);

  const hayProductos = carrito.length > 0;
  carritoVacio.hidden = hayProductos;
  carritoLista.hidden = !hayProductos;
  carritoEntregaBox.hidden = !hayProductos;
  carritoFooter.hidden = !hayProductos;
  carritoResumenFallback.hidden = true;

  if (!hayProductos) {
    carritoLista.innerHTML = "";
    actualizarUIEntrega();
    return;
  }

  let subtotalNumerico = 0;
  let tieneAConsultar = false;

  carritoLista.innerHTML = carrito.map((item) => {
    const tienePrecio = item.precio !== null && !Number.isNaN(Number(item.precio));
    if (tienePrecio) {
      subtotalNumerico += Number(item.precio) * item.cantidad;
    } else {
      tieneAConsultar = true;
    }

    const textoPrecio = tienePrecio
      ? `${formateadorARS.format(Number(item.precio))} c/u • Subtotal: ${formateadorARS.format(Number(item.precio) * item.cantidad)}`
      : "Precio a consultar";

    return `
      <div class="carrito-item">
        <div class="carrito-item-top">
          <div>
            <div class="carrito-item-nombre">${escaparHTML(item.nombre)}</div>
            <div class="carrito-item-precio">${textoPrecio}</div>
          </div>
          <button type="button" class="btn-quitar-item" data-quitar-id="${escaparHTML(item.id)}">Quitar</button>
        </div>
        <div class="carrito-item-controles">
          <div class="carrito-qty">
            <button type="button" data-qty-id="${escaparHTML(item.id)}" data-delta="-1" aria-label="Restar uno">-</button>
            <span>${item.cantidad}</span>
            <button type="button" data-qty-id="${escaparHTML(item.id)}" data-delta="1" aria-label="Sumar uno">+</button>
          </div>
        </div>
      </div>
    `;
  }).join("");

  carritoTotalTexto.textContent = subtotalNumerico > 0
    ? formateadorARS.format(subtotalNumerico)
    : "A consultar";

  carritoNotaPrecio.textContent = tieneAConsultar
    ? "* Incluye productos con precio a confirmar por WhatsApp."
    : "Total estimado (sujeto a confirmación de stock).";

  actualizarUIEntrega();
}

function abrirCarrito() {
  carritoOverlay.classList.add("abierto");
  carritoDrawer.classList.add("abierto");
  carritoDrawer.setAttribute("aria-hidden", "false");
}

function cerrarCarrito() {
  carritoOverlay.classList.remove("abierto");
  carritoDrawer.classList.remove("abierto");
  carritoDrawer.setAttribute("aria-hidden", "true");
}

function construirMensajeWhatsappPedido() {
  const lineas = [`Hola ${CONFIG_NEGOCIO.nombre}! Quiero realizar el siguiente pedido:`, ""];
  let total = 0;
  let tieneAConsultar = false;

  carrito.forEach((item) => {
    const tienePrecio = item.precio !== null && !Number.isNaN(Number(item.precio));
    if (tienePrecio) {
      const sub = Number(item.precio) * item.cantidad;
      total += sub;
      lineas.push(`• ${item.cantidad}x ${item.nombre} (${formateadorARS.format(sub)})`);
    } else {
      tieneAConsultar = true;
      lineas.push(`• ${item.cantidad}x ${item.nombre} (Consultar precio)`);
    }
  });

  lineas.push("");
  if (total > 0) {
    lineas.push(`Total estimado: ${formateadorARS.format(total)}${tieneAConsultar ? " (+ productos a consultar)" : ""}`);
  } else {
    lineas.push("Total: A consultar");
  }

  if (modalidadEntrega === "envio") {
    const estadoZona = obtenerEstadoZonaSeleccionada();
    const dir = inputDireccionEnvio.value.trim();
    lineas.push(`Modalidad: Envío a domicilio`);
    lineas.push(`Zona: ${estadoZona.zona ? estadoZona.zona.nombre : "No especificada"}`);
    if (dir) lineas.push(`Dirección: ${dir}`);
  } else {
    const sucursal = SUCURSALES.find((s) => s.id === selectSucursalRetiro.value) || SUCURSALES[0];
    lineas.push(`Modalidad: Retiro en sucursal (${sucursal.nombre} - ${sucursal.direccion})`);
  }

  const nombre = inputNombreCliente.value.trim();
  const notas = inputNotasPedido.value.trim();
  if (nombre) lineas.push(`Cliente: ${nombre}`);
  if (notas) lineas.push(`Notas: ${notas}`);

  return lineas.join("\n");
}

// Delegación de clics para agregar al carrito desde las tarjetas del catálogo
document.getElementById("catalogoSecciones").addEventListener("click", (evento) => {
  const btn = evento.target.closest(".btn-agregar-carrito");
  if (!btn) return;
  const prod = productos.find((p) => String(p.id) === String(btn.dataset.productoId));
  if (prod) {
    agregarAlCarrito(prod);
    const rect = btn.getBoundingClientRect();
    lanzarSplashParticulas(rect.left + rect.width / 2, rect.top + rect.height / 2, 6);
  }
});

// Botón del producto tendencia / destacado
const btnAgregarDestacado = document.getElementById("btnAgregarDestacado");
if (btnAgregarDestacado) {
  btnAgregarDestacado.addEventListener("click", () => {
    agregarAlCarrito({
      id: "destacado-tendencia",
      nombre: PRODUCTO_DESTACADO.titulo,
      precio: PRODUCTO_DESTACADO.precio
    });
    const rect = btnAgregarDestacado.getBoundingClientRect();
    lanzarSplashParticulas(rect.left + rect.width / 2, rect.top + rect.height / 2, 8);
  });
}

// Controles dentro del drawer del carrito
carritoLista.addEventListener("click", (evento) => {
  const btnQty = evento.target.closest("[data-qty-id]");
  if (btnQty) {
    cambiarCantidadCarrito(btnQty.dataset.qtyId, Number(btnQty.dataset.delta));
    return;
  }
  const btnQuitar = evento.target.closest("[data-quitar-id]");
  if (btnQuitar) {
    quitarDelCarrito(btnQuitar.dataset.quitarId);
  }
});

btnAbrirCarrito.addEventListener("click", abrirCarrito);
btnCerrarCarrito.addEventListener("click", cerrarCarrito);
carritoOverlay.addEventListener("click", cerrarCarrito);

tabEntregaEnvio.addEventListener("click", () => {
  modalidadEntrega = "envio";
  actualizarUIEntrega();
});

tabEntregaRetiro.addEventListener("click", () => {
  modalidadEntrega = "retiro";
  actualizarUIEntrega();
});

selectZonaEnvio.addEventListener("change", actualizarUIEntrega);

btnPagarWhatsapp.addEventListener("click", () => {
  if (carrito.length === 0) return;

  if (modalidadEntrega === "envio") {
    const estadoZona = obtenerEstadoZonaSeleccionada();
    if (!estadoZona.zona) {
      mostrarToast("Seleccioná una zona de envío.");
      selectZonaEnvio.focus();
      return;
    }
    if (estadoZona.sinCobertura) {
      actualizarUIEntrega();
      return;
    }
    if (inputDireccionEnvio.value.trim() === "") {
      mostrarToast("Ingresá tu dirección para el envío.");
      inputDireccionEnvio.focus();
      return;
    }
  }

  const mensaje = construirMensajeWhatsappPedido();
  const telefonoLimpio = CONFIG_NEGOCIO.telefonoWhatsapp.trim();

  if (telefonoLimpio !== "") {
    const url = `https://wa.me/${telefonoLimpio}?text=${encodeURIComponent(mensaje)}`;
    window.open(url, "_blank", "noopener");
  } else {
    carritoResumenFallback.hidden = false;
    carritoResumenFallback.innerHTML = `
      <strong>Falta cargar el WhatsApp del dueño en <code>js/variables.js</code> (<code>telefonoWhatsapp</code>).</strong>
      <pre>${escaparHTML(mensaje)}</pre>
      <button type="button" class="btn-secundario" id="btnCopiarPedido" style="width:100%;padding:8px 12px;font-size:0.84rem;">Copiar detalle del pedido</button>
    `;
    document.getElementById("btnCopiarPedido").addEventListener("click", () => {
      navigator.clipboard?.writeText(mensaje);
      mostrarToast("Detalle copiado al portapapeles");
    });
  }
});

/* ==========================================================================
   MENÚ MÓVIL Y EFECTOS CINEMATOGRÁFICOS AL SCROLLEAR
   ========================================================================== */
btnMenuMovil.addEventListener("click", () => {
  const abierto = menuNav.classList.toggle("abierto");
  btnMenuMovil.setAttribute("aria-expanded", String(abierto));
});

menuNav.querySelectorAll("a").forEach((enlace) => {
  enlace.addEventListener("click", () => {
    menuNav.classList.remove("abierto");
    btnMenuMovil.setAttribute("aria-expanded", "false");
  });
});

btnSubir.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/**
 * Genera partículas radiales (huellitas, brillos y corazones) para hacer splash.
 */
function lanzarSplashParticulas(origenX, origenY, cantidad = 9) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const simbolos = ["🐾", "💖", "✨", "🐶", "🐱", "🤍"];

  for (let i = 0; i < cantidad; i++) {
    const particula = document.createElement("span");
    particula.className = "particula-splash";
    particula.textContent = simbolos[i % simbolos.length];

    const angulo = (Math.PI * 2 * i) / cantidad + (Math.random() - 0.5) * 0.45;
    const distancia = 44 + Math.random() * 48;
    const tx = `${Math.cos(angulo) * distancia}px`;
    const ty = `${Math.sin(angulo) * distancia}px`;
    const rot = `${Math.round((Math.random() - 0.5) * 90)}deg`;

    particula.style.left = `${origenX}px`;
    particula.style.top = `${origenY}px`;
    particula.style.setProperty("--tx", tx);
    particula.style.setProperty("--ty", ty);
    particula.style.setProperty("--rot", rot);

    document.body.appendChild(particula);
    setTimeout(() => particula.remove(), 780);
  }
}

function iniciarSplashEnLogos() {
  const dispararEnElemento = (el, cantidad = 10) => {
    if (!el) return;
    let ultimoSplash = 0;
    el.addEventListener("mouseenter", () => {
      const ahora = Date.now();
      if (ahora - ultimoSplash < 350) return;
      ultimoSplash = ahora;
      const rect = el.getBoundingClientRect();
      lanzarSplashParticulas(rect.left + rect.width / 2, rect.top + rect.height / 2, cantidad);
    });
  };

  dispararEnElemento(document.querySelector(".marca-logo"), 10);
  dispararEnElemento(document.getElementById("splashLogo"), 10);
}

/* ==========================================================================
   RULETA AUTOMÁTICA DE PRODUCTOS EN PORTADA
   ========================================================================== */
function iniciarRuletaHero() {
  const ruletaSlidesEl = document.getElementById("ruletaSlides");
  const ruletaDotsEl = document.getElementById("ruletaDots");
  const ruletaCaja = document.getElementById("ruletaCaja");
  const btnPrev = document.getElementById("ruletaPrev");
  const btnNext = document.getElementById("ruletaNext");
  if (!ruletaSlidesEl || !ruletaDotsEl) return;

  const extras = Array.isArray(RULETA_HERO?.fotosExtra) ? RULETA_HERO.fotosExtra : [];
  const conFoto = productos.filter((p) => p.imagen && p.imagen.trim() !== "");
  const sinFoto = productos.filter((p) => !p.imagen || p.imagen.trim() === "");

  // Prioriza fotos extra y todos los productos con foto; si aún no cargaron fotos, muestra los de muestra
  const itemsRuleta = [
    ...extras.map((e) => ({
      titulo: e.titulo || "Producto destacado",
      etiqueta: e.etiqueta || e.titulo || "Destacado",
      descripcion: e.descripcion || "",
      categoria: "alimentos",
      imagen: e.imagen || ""
    })),
    ...conFoto.map((p) => ({
      titulo: p.nombre,
      etiqueta: p.nombre,
      descripcion: p.descripcion,
      categoria: p.categoria,
      imagen: p.imagen
    })),
    ...(conFoto.length === 0 && extras.length === 0
      ? sinFoto.slice(0, 6).map((p) => ({
          titulo: p.nombre,
          etiqueta: p.nombre,
          descripcion: p.descripcion,
          categoria: p.categoria,
          imagen: ""
        }))
      : [])
  ];

  if (itemsRuleta.length === 0) return;

  ruletaSlidesEl.innerHTML = itemsRuleta.map((item, idx) => {
    const media = item.imagen
      ? `<img src="${escaparHTML(item.imagen)}" alt="${escaparHTML(item.titulo)}" />`
      : `
        <div class="ruleta-slide-arte">
          <div class="ruleta-slide-icono">${ICONOS.categorias[item.categoria] || ICONOS.categorias.alimentos}</div>
          <h3>${escaparHTML(item.titulo)}</h3>
          <p>${escaparHTML(item.descripcion)}</p>
        </div>
      `;

    return `
      <div class="ruleta-slide${idx === 0 ? " activo" : ""}" data-slide="${idx}">
        ${media}
        <div class="ruleta-slide-scrim"></div>
        <span class="ruleta-pill">${escaparHTML(item.etiqueta)}</span>
      </div>
    `;
  }).join("");

  ruletaDotsEl.innerHTML = itemsRuleta.map((_, idx) => `
    <button
      type="button"
      class="ruleta-dot${idx === 0 ? " activo" : ""}"
      data-dot="${idx}"
      aria-label="Ver producto ${idx + 1}"
    ></button>
  `).join("");

  let indiceActual = 0;
  const slides = ruletaSlidesEl.querySelectorAll(".ruleta-slide");
  const dots = ruletaDotsEl.querySelectorAll(".ruleta-dot");

  function irASlide(nuevoIndice) {
    indiceActual = (nuevoIndice + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("activo", i === indiceActual));
    dots.forEach((d, i) => d.classList.toggle("activo", i === indiceActual));
  }

  let timer = setInterval(() => irASlide(indiceActual + 1), RULETA_HERO?.intervaloMs || 3600);
  function reiniciarTimer() {
    clearInterval(timer);
    timer = setInterval(() => irASlide(indiceActual + 1), RULETA_HERO?.intervaloMs || 3600);
  }

  btnPrev?.addEventListener("click", () => {
    irASlide(indiceActual - 1);
    reiniciarTimer();
  });

  btnNext?.addEventListener("click", () => {
    irASlide(indiceActual + 1);
    reiniciarTimer();
  });

  ruletaDotsEl.addEventListener("click", (e) => {
    const dot = e.target.closest("[data-dot]");
    if (!dot) return;
    irASlide(Number(dot.dataset.dot));
    reiniciarTimer();
  });

  ruletaCaja?.addEventListener("mouseenter", () => clearInterval(timer));
  ruletaCaja?.addEventListener("mouseleave", reiniciarTimer);
}

function iniciarEfectosCinematograficos() {
  const tendenciaSection = document.getElementById("tendencia");
  const tendenciaMarco = document.getElementById("tendenciaMarco");
  const tendenciaZoomTarget = document.getElementById("tendenciaZoomTarget");
  const pawsParallax = document.querySelectorAll(".paw-deco");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let rafPendiente = false;
  let ultimoYHuella = window.scrollY;
  let ladoHuella = 1;

  function crearHuellaAlScrollear(direccion) {
    const paw = document.createElement("span");
    const esVerde = Math.random() > 0.55;
    paw.className = `paw-paso-scroll${esVerde ? " verde" : ""}`;

    const x = 4 + Math.random() * 92;
    const yPos = 12 + Math.random() * 78;
    const size = 14 + Math.random() * 11;
    const rot = (direccion > 0 ? 155 : -15) + ladoHuella * (14 + Math.random() * 16);
    ladoHuella *= -1;

    paw.style.left = `${x.toFixed(1)}vw`;
    paw.style.top = `${yPos.toFixed(1)}vh`;
    paw.style.width = `${size.toFixed(0)}px`;
    paw.style.height = `${size.toFixed(0)}px`;
    paw.style.setProperty("--paw-rot", `${rot.toFixed(0)}deg`);
    paw.innerHTML = `
      <svg viewBox="0 0 64 64" fill="currentColor" width="100%" height="100%" aria-hidden="true">
        <circle cx="18" cy="25" r="5.8"/>
        <circle cx="28" cy="15.5" r="5.8"/>
        <circle cx="40" cy="16.5" r="5.8"/>
        <circle cx="48" cy="27" r="5.8"/>
        <path d="M32 28.5c-8.8 0-15.5 7.8-15.5 14.8 0 5.6 4.7 9.2 10 9.2 2.3 0 3.8-.8 5.5-.8s3.2.8 5.5.8c5.3 0 10-3.6 10-9.2 0-7-6.7-14.8-15.5-14.8z"/>
      </svg>
    `;

    document.body.appendChild(paw);
    setTimeout(() => paw.remove(), 1380);
  }

  function actualizarScrollCine() {
    rafPendiente = false;
    const y = window.scrollY;
    btnSubir.classList.toggle("visible", y > 360);

    if (reduceMotion) return;

    // 1. Patitas chiquititas apareciendo al deslizar
    if (Math.abs(y - ultimoYHuella) >= 65) {
      const dir = y >= ultimoYHuella ? 1 : -1;
      crearHuellaAlScrollear(dir);
      if (Math.random() > 0.35) crearHuellaAlScrollear(dir);
      ultimoYHuella = y;
    }

    // 2. Zoom A TODA PANTALLA en el Producto del Momento / Tendencia al scrollear
    if (tendenciaSection && tendenciaMarco && tendenciaZoomTarget) {
      const rect = tendenciaSection.getBoundingClientRect();
      const recorridoTotal = Math.max(tendenciaSection.offsetHeight - window.innerHeight, 1);
      const progreso = Math.min(Math.max((-rect.top + window.innerHeight * 0.35) / (recorridoTotal + window.innerHeight * 0.35), 0), 1);

      const expansion = Math.min(progreso / 0.55, 1);
      const ancho = 88 + expansion * 12;
      const alto = 78 + expansion * 22;
      const radio = (1 - expansion) * 32;

      tendenciaMarco.style.width = `${ancho.toFixed(2)}%`;
      tendenciaMarco.style.height = `${alto.toFixed(2)}%`;
      tendenciaMarco.style.borderRadius = `${radio.toFixed(1)}px`;

      const zoomEscala = 1 + progreso * 0.28;
      tendenciaZoomTarget.style.transform = `scale(${zoomEscala.toFixed(3)})`;
    }

    // 3. Huellitas flotantes de fondo con parallax continuo
    pawsParallax.forEach((paw) => {
      const topBase = Number(paw.dataset.top) || 50;
      const speed = Number(paw.dataset.speed) || 0.1;
      const rot = Number(paw.dataset.rot) || 0;
      const offsetVh = (y * speed * 0.14) % 110;
      const posVh = ((topBase - offsetVh + 110) % 110) - 5;
      paw.style.top = `${posVh.toFixed(1)}vh`;
      paw.style.transform = `rotate(${(rot + (y * 0.04)).toFixed(1)}deg)`;
    });
  }

  window.addEventListener("scroll", () => {
    if (!rafPendiente) {
      rafPendiente = true;
      requestAnimationFrame(actualizarScrollCine);
    }
  }, { passive: true });

  actualizarScrollCine();
}

// Renderizado inicial
async function iniciarCatalogo() {
  productos = catalogoInicial && Array.isArray(catalogoInicial.productos)
    ? catalogoInicial.productos
    : await cargarProductosDesdeJson();
  renderizarCatalogo();
  renderizarCarrito();
  iniciarRuletaHero();
  iniciarSplashEnLogos();
  iniciarEfectosCinematograficos();
}

iniciarCatalogo();
}

iniciarAplicacion();