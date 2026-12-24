/* ==========================================================================
   COMPONENTES Y PLANTILLAS REUTILIZABLES - FELIPET SHOP
   Genera las partes repetidas del HTML a partir de variables.js.
   ========================================================================== */

const formateadorARS = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0
});

const coloresPorCategoria = Object.fromEntries(
  CATEGORIAS.map((cat) => [cat.id, cat.colorFondo])
);

function escaparHTML(texto) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Genera un enlace directo al WhatsApp configurado. */
function crearLinkWhatsApp(mensaje) {
  const telefonoLimpio = (CONFIG_NEGOCIO.telefonoWhatsapp || "").replace(/\D/g, "");
  if (!telefonoLimpio) return "";
  return `https://wa.me/${telefonoLimpio}?text=${encodeURIComponent(mensaje)}`;
}

/** Genera un enlace de consulta: WhatsApp si está configurado, Instagram si no. */
function crearLinkConsulta(mensaje) {
  return crearLinkWhatsApp(mensaje) || CONFIG_NEGOCIO.instagramUrl;
}

/**
 * Construye las 3 URLs de Google Maps a partir de una sucursal (o query).
 */
function crearUrlsMapa(sucursalOQuery) {
  const esObjeto = typeof sucursalOQuery === "object" && sucursalOQuery !== null;
  const query = esObjeto ? sucursalOQuery.mapaQuery : sucursalOQuery;
  const coords = esObjeto ? sucursalOQuery.coordenadas : "";
  const exacta = esObjeto ? sucursalOQuery.mapaUrlExacta : "";

  const q = encodeURIComponent(query).replace(/%20/g, "+");
  const destino = coords ? encodeURIComponent(coords) : q;

  return {
    embed: `https://maps.google.com/maps?q=${q}&t=&z=16&ie=UTF8&iwloc=&output=embed`,
    directions: `https://www.google.com/maps/dir/?api=1&destination=${destino}`,
    search: exacta || `https://www.google.com/maps/search/?api=1&query=${q}`
  };
}

function unirListaEnEspanol(items) {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;
}

function obtenerEtiquetaMascota(mascota) {
  if (mascota === "perro") return "Perros";
  if (mascota === "gato") return "Gatos";
  return "Perros y Gatos";
}

function renderizarPrecioHTML(precio) {
  if (precio === null || precio === undefined || precio === "") {
    return `<span class="badge-consultar-precio">Consultar precio</span>`;
  }
  return `<span class="tarjeta-precio">${formateadorARS.format(Number(precio))}</span>`;
}

function renderizarMediaHTML(producto) {
  if (producto.imagen && producto.imagen.trim() !== "") {
    return `<img src="${escaparHTML(producto.imagen)}" alt="${escaparHTML(producto.nombre)}" loading="lazy" />`;
  }
  const icono = ICONOS.categorias[producto.categoria] || ICONOS.categorias.accesorios;
  return `
    <div class="tarjeta-placeholder">
      ${icono}
      <span>Foto próximamente</span>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   Plantillas de tarjetas y secciones
   -------------------------------------------------------------------------- */
function crearTarjetaProducto(producto) {
  const categoriaActual = CATEGORIAS.find((categoria) => String(categoria.id) === String(producto.categoria));
  const colorFondo = (categoriaActual && categoriaActual.colorFondo) || coloresPorCategoria[producto.categoria] || "#faf5ee";

  return `
    <article class="tarjeta-producto">
      <div class="tarjeta-media" style="background-color: ${colorFondo};">
        <span class="etiqueta-mascota">${obtenerEtiquetaMascota(producto.mascota)}</span>
        ${renderizarMediaHTML(producto)}
      </div>
      <div class="tarjeta-cuerpo">
        <h4 class="tarjeta-titulo">${escaparHTML(producto.nombre)}</h4>
        <p class="tarjeta-descripcion">${escaparHTML(producto.descripcion)}</p>
        <div class="tarjeta-pie">
          ${renderizarPrecioHTML(producto.precio)}
          <button type="button" class="btn-consultar btn-agregar-carrito" data-producto-id="${escaparHTML(producto.id)}">
            ${ICONOS.carrito(15)}
            Agregar
          </button>
        </div>
      </div>
    </article>
  `;
}

function crearTarjetaSucursal(sucursal) {
  const urls = crearUrlsMapa(sucursal);

  return `
    <article class="sucursal-card">
      <div class="sucursal-header">
        <div class="sucursal-titulo-wrap">
          <span class="sucursal-pin">${ICONOS.pin(22)}</span>
          <div>
            <h3>${escaparHTML(sucursal.nombre)}</h3>
            <p class="sucursal-direccion">${escaparHTML(sucursal.direccion)}</p>
          </div>
        </div>
        <span class="sucursal-horario-badge">
          ${ICONOS.reloj(13, 2.2)}
          ${escaparHTML(CONFIG_NEGOCIO.horario)}
        </span>
      </div>

      <div class="mapa-contenedor">
        <iframe
          title="Mapa de ${escaparHTML(CONFIG_NEGOCIO.nombre)} ${escaparHTML(sucursal.nombre)}"
          src="${urls.embed}"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
          allowfullscreen
        ></iframe>
      </div>

      <div class="sucursal-acciones">
        <a href="${urls.directions}" target="_blank" rel="noopener" class="btn-mapa-primario">
          ${ICONOS.navegacion}
          Cómo llegar
        </a>
        <a href="${urls.search}" target="_blank" rel="noopener" class="btn-mapa-secundario">
          ${ICONOS.externo}
          Ver en Maps
        </a>
      </div>
    </article>
  `;
}

function crearTarjetaOpinion(opinion) {
  const estrellas = Math.min(Math.max(Number(opinion.estrellas) || 5, 1), 5);
  const estrellasStr = "★".repeat(estrellas) + "☆".repeat(5 - estrellas);
  const inicial = (opinion.autor || "C").trim().charAt(0).toUpperCase();

  return `
    <article class="opinion-card">
      <div class="opinion-top">
        <div class="opinion-autor-wrap">
          <span class="opinion-avatar" aria-hidden="true">${escaparHTML(inicial)}</span>
          <div>
            <div class="opinion-autor">${escaparHTML(opinion.autor)}</div>
            <div class="opinion-hace">${escaparHTML(opinion.hace)}</div>
          </div>
        </div>
        <span class="opinion-sucursal-tag">${escaparHTML(opinion.sucursal)}</span>
      </div>
      <div class="opinion-estrellas" aria-label="${estrellas} de 5 estrellas">${estrellasStr}</div>
      <p class="opinion-texto">“${escaparHTML(opinion.texto)}”</p>
      <div class="opinion-pie">
        ${ICONOS.pin(14)}
        <span>Opinión de cliente</span>
      </div>
    </article>
  `;
}

function crearSeccionCategoria(categoria) {
  return `
    <section class="seccion-categoria" id="${categoria.id}" data-seccion="${categoria.id}">
      <div class="seccion-encabezado">
        <div>
          <h3>${escaparHTML(categoria.nombre)}</h3>
          <p>${escaparHTML(categoria.descripcion)}</p>
        </div>
        <span class="seccion-contador" id="contador-${categoria.id}">0 productos</span>
      </div>
      <div class="grilla-productos" id="grilla-${categoria.id}"></div>
    </section>
  `;
}

/* --------------------------------------------------------------------------
   Renderizado de secciones base desde variables.js
   -------------------------------------------------------------------------- */
function renderizarEstructuraDesdeVariables() {
  // 1. Cabecera
  const logoHTML = `<img src="${escaparHTML(CONFIG_NEGOCIO.logoImagen)}" alt="Logo ${escaparHTML(CONFIG_NEGOCIO.nombre)}" />`;
  document.getElementById("marcaLogo").innerHTML = logoHTML;
  document.getElementById("marcaTexto").textContent = CONFIG_NEGOCIO.nombre;
  document.getElementById("menuNav").innerHTML = NAV_LINKS
    .map((item) => `<a href="${item.href}">${escaparHTML(item.texto)}</a>`)
    .join("");

  const btnIgHeader = document.getElementById("btnIgHeader");
  btnIgHeader.href = CONFIG_NEGOCIO.instagramUrl;
  btnIgHeader.innerHTML = `${ICONOS.instagram}<span>${escaparHTML(CONFIG_NEGOCIO.instagramUsuario)}</span>`;

  const btnWhatsappFlotante = document.getElementById("btnWhatsappFlotante");
  const enlaceWhatsapp = crearLinkWhatsApp(CONFIG_NEGOCIO.mensajeConsultaGeneral);
  if (enlaceWhatsapp) {
    btnWhatsappFlotante.href = enlaceWhatsapp;
  } else {
    btnWhatsappFlotante.hidden = true;
  }

  document.getElementById("btnCarritoIcono").innerHTML = ICONOS.carrito(17);

  // 2. Portada Hero (Izquierda: logo splash + texto grande + direcciones)
  document.getElementById("splashLogo").innerHTML = logoHTML;
  document.getElementById("heroEstadoTexto").textContent = CONFIG_NEGOCIO.badgeEnvio.toUpperCase();

  const direccionesHero = SUCURSALES.map((s) => s.direccionCorta).join(" • ");
  document.getElementById("heroPortadaMeta").innerHTML = `
    <span class="hero-meta-item">${ICONOS.pin(16)} ${escaparHTML(direccionesHero)}</span>
    <span class="hero-meta-item">${ICONOS.reloj(16, 2.1)} ${escaparHTML(CONFIG_NEGOCIO.horario)}</span>
  `;

  // 4. Sección Producto del Momento / Tendencia (Zoom a toda pantalla al scrollear)
  const mediaTendencia = PRODUCTO_DESTACADO.imagen && PRODUCTO_DESTACADO.imagen.trim() !== ""
    ? `<img src="${escaparHTML(PRODUCTO_DESTACADO.imagen)}" alt="${escaparHTML(PRODUCTO_DESTACADO.imagenAlt)}" />`
    : `
      <div class="tendencia-arte-default">
        <div class="tendencia-arte-huella">${ICONOS.huella}</div>
        <span class="tendencia-arte-tip">
          Poné tu foto real en <code>PRODUCTO_DESTACADO.imagen</code> (archivo <code>js/variables.js</code>)
        </span>
      </div>
    `;

  const precioTendenciaHTML = PRODUCTO_DESTACADO.precio !== null && PRODUCTO_DESTACADO.precio !== ""
    ? `<span class="tendencia-precio">${formateadorARS.format(Number(PRODUCTO_DESTACADO.precio))}</span>`
    : "";

  document.getElementById("tendenciaMarco").innerHTML = `
    <div class="tendencia-zoom-target" id="tendenciaZoomTarget">
      ${mediaTendencia}
    </div>
    <div class="tendencia-scrim"></div>
    <div class="tendencia-cuerpo-overlay">
      <span class="tendencia-etiqueta">${escaparHTML(PRODUCTO_DESTACADO.etiqueta)}</span>
      <h2>${escaparHTML(PRODUCTO_DESTACADO.titulo)}</h2>
      <p class="tendencia-subtitulo">${escaparHTML(PRODUCTO_DESTACADO.subtitulo)}</p>
      <p class="tendencia-descripcion">${escaparHTML(PRODUCTO_DESTACADO.descripcion)}</p>
      <div class="tendencia-pie">
        ${precioTendenciaHTML}
        <button type="button" class="btn-primario" id="btnAgregarDestacado">
          ${ICONOS.carrito(17)}
          Sumar al carrito
        </button>
        <a href="#catalogo" class="btn-secundario">Ver catálogo</a>
      </div>
    </div>
  `;

  // Patitas chiquititas por todos lados para acompañar todo el scroll
  const huellasConfig = [
    { top: 8, left: 4, size: 22, rot: -18, speed: 0.08, tipo: "" },
    { top: 15, left: 22, size: 18, rot: 14, speed: 0.12, tipo: "verde" },
    { top: 12, left: 44, size: 20, rot: -8, speed: 0.07, tipo: "oscura" },
    { top: 18, left: 68, size: 24, rot: 22, speed: 0.11, tipo: "" },
    { top: 10, left: 91, size: 20, rot: -20, speed: 0.09, tipo: "verde" },
    { top: 28, left: 11, size: 26, rot: 16, speed: 0.14, tipo: "oscura" },
    { top: 32, left: 33, size: 18, rot: -24, speed: 0.08, tipo: "" },
    { top: 26, left: 56, size: 22, rot: 12, speed: 0.13, tipo: "verde" },
    { top: 34, left: 79, size: 19, rot: -14, speed: 0.1, tipo: "" },
    { top: 30, left: 95, size: 24, rot: 24, speed: 0.15, tipo: "oscura" },
    { top: 46, left: 3, size: 20, rot: 18, speed: 0.11, tipo: "verde" },
    { top: 50, left: 26, size: 25, rot: -16, speed: 0.09, tipo: "" },
    { top: 45, left: 49, size: 17, rot: 20, speed: 0.14, tipo: "oscura" },
    { top: 52, left: 72, size: 22, rot: -22, speed: 0.08, tipo: "verde" },
    { top: 48, left: 89, size: 26, rot: 10, speed: 0.12, tipo: "" },
    { top: 64, left: 8, size: 22, rot: -12, speed: 0.13, tipo: "oscura" },
    { top: 68, left: 36, size: 19, rot: 25, speed: 0.09, tipo: "verde" },
    { top: 62, left: 61, size: 24, rot: -18, speed: 0.11, tipo: "" },
    { top: 70, left: 84, size: 18, rot: 15, speed: 0.14, tipo: "oscura" },
    { top: 82, left: 14, size: 24, rot: 20, speed: 0.1, tipo: "verde" },
    { top: 86, left: 42, size: 20, rot: -15, speed: 0.12, tipo: "" },
    { top: 80, left: 65, size: 22, rot: 12, speed: 0.08, tipo: "oscura" },
    { top: 88, left: 92, size: 26, rot: -22, speed: 0.13, tipo: "verde" },
    { top: 94, left: 28, size: 18, rot: 16, speed: 0.11, tipo: "" }
  ];
  document.getElementById("pawsParallax").innerHTML = huellasConfig
    .map((h) => `
      <div
        class="paw-deco ${h.tipo}"
        data-top="${h.top}"
        data-speed="${h.speed}"
        data-rot="${h.rot}"
        style="top:${h.top}vh;left:${h.left}%;width:${h.size}px;height:${h.size}px;transform:rotate(${h.rot}deg);"
      >
        <svg viewBox="0 0 64 64" fill="currentColor" width="100%" height="100%">
          <circle cx="18" cy="25" r="5.8"/>
          <circle cx="28" cy="15.5" r="5.8"/>
          <circle cx="40" cy="16.5" r="5.8"/>
          <circle cx="48" cy="27" r="5.8"/>
          <path d="M32 28.5c-8.8 0-15.5 7.8-15.5 14.8 0 5.6 4.7 9.2 10 9.2 2.3 0 3.8-.8 5.5-.8s3.2.8 5.5.8c5.3 0 10-3.6 10-9.2 0-7-6.7-14.8-15.5-14.8z"/>
        </svg>
      </div>
    `).join("");

  // 5. Catálogo: botones de filtros y secciones por categoría
  document.getElementById("filtrosCategorias").innerHTML = `
    <span class="filtro-label">Categoría:</span>
    <button type="button" class="btn-filtro btn-filtro-categoria activo" data-categoria="todas">Todos</button>
    ${CATEGORIAS.map(
      (c) => `<button type="button" class="btn-filtro btn-filtro-categoria" data-categoria="${c.id}">${escaparHTML(c.nombre)}</button>`
    ).join("")}
  `;

  document.getElementById("filtrosMascotas").innerHTML = `
    <span class="filtro-label">Mascota:</span>
    ${MASCOTAS.map(
      (m, idx) => `<button type="button" class="btn-filtro btn-filtro-mascota${idx === 0 ? " activo" : ""}" data-mascota="${m.id}">${escaparHTML(m.label)}</button>`
    ).join("")}
  `;

  const avisoMuestraLink = document.getElementById("avisoMuestraLink");
  avisoMuestraLink.href = CONFIG_NEGOCIO.instagramUrl;
  avisoMuestraLink.textContent = CONFIG_NEGOCIO.instagramUsuario;

  document.getElementById("catalogoSecciones").innerHTML = CATEGORIAS
    .map(crearSeccionCategoria)
    .join("");

  // 6. Dónde estamos (Silueta de perro PNG + direcciones + horario al costado) + Sucursales
  const direccionesBannerHTML = SUCURSALES.map((s) => `
    <div class="donde-estamos-dir-item">
      ${ICONOS.pin(18)}
      <span><strong>${escaparHTML(s.nombreCorto)}:</strong> ${escaparHTML(s.direccion)}</span>
    </div>
  `).join("");

  document.getElementById("dondeEstamosBanner").innerHTML = `
    <div class="donde-estamos-silueta">
      <img src="${escaparHTML(CONFIG_NEGOCIO.siluetaPerritoImagen)}" alt="Silueta de perrito FeliPet Shop" />
    </div>
    <div class="donde-estamos-info">
      <h2>Dónde estamos</h2>
      <div class="donde-estamos-direcciones">${direccionesBannerHTML}</div>
    </div>
    <div class="donde-estamos-horario-box">
      <span class="donde-estamos-horario-titulo">${ICONOS.reloj(15, 2.2)} Horarios de atención</span>
      <span class="donde-estamos-horario-valor">${escaparHTML(CONFIG_NEGOCIO.horario)}</span>
      <a href="${CONFIG_NEGOCIO.instagramUrl}" target="_blank" rel="noopener" class="donde-estamos-ig-link">
        ${ICONOS.instagram}
        ${escaparHTML(CONFIG_NEGOCIO.instagramUsuario)}
      </a>
    </div>
  `;

  document.getElementById("sucursalesGrilla").innerHTML = SUCURSALES
    .map(crearTarjetaSucursal)
    .join("");

  // 7. Opiniones de clientes
  document.getElementById("opinionesCabecera").innerHTML = `
    <div>
      <h2>${escaparHTML(OPINIONES_CLIENTES.titulo)}</h2>
      <p>${escaparHTML(OPINIONES_CLIENTES.subtitulo)}</p>
    </div>
    <div class="opiniones-rating-pill">
      <span class="opiniones-puntaje">${escaparHTML(OPINIONES_CLIENTES.puntajePromedio)}</span>
      <div>
        <span class="opiniones-estrellas-fila" aria-hidden="true">★★★★★</span>
        <span class="opiniones-sub-count">${escaparHTML(OPINIONES_CLIENTES.cantidadTexto)}</span>
      </div>
    </div>
  `;

  const opinionesAviso = document.getElementById("opinionesAviso");
  if (OPINIONES_CLIENTES.esMuestra) {
    opinionesAviso.hidden = false;
    opinionesAviso.innerHTML = `
      <strong>Opiniones de ejemplo:</strong> editá el bloque <code>OPINIONES_CLIENTES</code> dentro de <code>js/variables.js</code> para cargar los comentarios reales de tus clientes.
    `;
  }

  document.getElementById("opinionesGrilla").innerHTML = OPINIONES_CLIENTES.items
    .map(crearTarjetaOpinion)
    .join("");

  // 8. Banner Envíos
  document.getElementById("enviosIconoCaja").innerHTML = ICONOS.camion(32, "#ffffff", 2);
  document.getElementById("enviosDescripcion").textContent =
    `Consultanos por disponibilidad de productos y hacé tu pedido para recibirlo sin cargo. Atención ${CONFIG_NEGOCIO.horarioTexto}.`;
  document.getElementById("btnConsultaEnvios").href = crearLinkConsulta(
    CONFIG_NEGOCIO.mensajeConsultaGeneral
  );

  // 9. Selectores del Carrito (Zonas de envío y Sucursales de retiro)
  const selectZona = document.getElementById("selectZonaEnvio");
  selectZona.innerHTML = `<option value="">-- Seleccioná tu zona --</option>` + ZONAS_ENVIO
    .map((z) => `<option value="${escaparHTML(z.id)}">${escaparHTML(z.nombre)}</option>`)
    .join("");

  const selectSucursal = document.getElementById("selectSucursalRetiro");
  selectSucursal.innerHTML = SUCURSALES
    .map((s) => `<option value="${escaparHTML(s.id)}">${escaparHTML(s.nombre)} — ${escaparHTML(s.direccion)}</option>`)
    .join("");

  // 10. Footer: título gigante "Amor por las mascotas" arriba de FeliPet Shop, Sucursales y Horarios
  const footerAmorTitulo = document.getElementById("footerAmorTitulo");
  if (footerAmorTitulo) {
    footerAmorTitulo.textContent = CONFIG_NEGOCIO.slogan;
  }

  const linksFooterSucursales = SUCURSALES.map((s) => {
    const urls = crearUrlsMapa(s);
    return `
      <div>
        <a href="${urls.search}" target="_blank" rel="noopener" class="footer-link-mapa">
          ${ICONOS.pin(15)}
          ${escaparHTML(s.direccion)}
        </a>
      </div>
    `;
  }).join("");

  document.getElementById("footerGrilla").innerHTML = `
    <div class="footer-col">
      <h3>${escaparHTML(CONFIG_NEGOCIO.nombre)}</h3>
      <p>${escaparHTML(CONFIG_NEGOCIO.slogan)}.</p>
      <span class="footer-badge-envio">${escaparHTML(CONFIG_NEGOCIO.badgeEnvio)}</span>
      <br />
      <a href="${CONFIG_NEGOCIO.instagramUrl}" target="_blank" rel="noopener" class="btn-footer-ig">
        Seguinos en ${escaparHTML(CONFIG_NEGOCIO.instagramUsuario)}
      </a>
    </div>
    <div class="footer-col">
      <h3>Sucursales</h3>
      ${linksFooterSucursales}
    </div>
    <div class="footer-col">
      <h3>Horarios</h3>
      <p>${escaparHTML(CONFIG_NEGOCIO.horario)}</p>
      <p style="margin-top: 14px;"><a href="#catalogo" class="footer-link-simple">Ver catálogo</a></p>
      <p><a href="#sucursales" class="footer-link-simple">Cómo llegar</a></p>
    </div>
  `;

  document.getElementById("footerCopy").textContent = `© ${CONFIG_NEGOCIO.anio} ${CONFIG_NEGOCIO.nombre}`;
}
