/* ==========================================================================
   LÓGICA DEL PANEL ADMINISTRADOR - FELIPET SHOP
   Permite crear, editar, eliminar y exportar productos en localStorage.
   ========================================================================== */

let listaProductos = cargarProductos().map((p) => ({ ...p }));
let imagenActualDataUrl = "";

// Referencias al DOM
const adminMarcaLogo = document.getElementById("adminMarcaLogo");
const adminMarcaTexto = document.getElementById("adminMarcaTexto");
const formProducto = document.getElementById("formProducto");
const formTitulo = document.getElementById("formTitulo");
const inputId = document.getElementById("prodId");
const inputNombre = document.getElementById("prodNombre");
const selectCategoria = document.getElementById("prodCategoria");
const selectMascota = document.getElementById("prodMascota");
const inputPrecio = document.getElementById("prodPrecio");
const inputDescripcion = document.getElementById("prodDescripcion");
const inputFotoArchivo = document.getElementById("prodFotoArchivo");
const inputFotoUrl = document.getElementById("prodFotoUrl");
const previewFoto = document.getElementById("previewFoto");
const btnQuitarFoto = document.getElementById("btnQuitarFoto");
const btnCancelarEdicion = document.getElementById("btnCancelarEdicion");
const btnNuevoProducto = document.getElementById("btnNuevoProducto");
const adminListaProductos = document.getElementById("adminListaProductos");
const adminContador = document.getElementById("adminContador");
const btnRestaurarMuestra = document.getElementById("btnRestaurarMuestra");
const btnCopiarCodigo = document.getElementById("btnCopiarCodigo");
const toastAdmin = document.getElementById("toastAdmin");

// Inicializar cabecera y selectores desde variables.js
adminMarcaLogo.innerHTML = `<img src="${escaparHTML(CONFIG_NEGOCIO.logoImagen)}" alt="Logo ${escaparHTML(CONFIG_NEGOCIO.nombre)}" />`;
adminMarcaTexto.textContent = `${CONFIG_NEGOCIO.nombre} • Admin`;

selectCategoria.innerHTML = CATEGORIAS
  .map((c) => `<option value="${c.id}">${c.nombre}</option>`)
  .join("");

const formateadorAdmin = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0
});

function escaparHTML(texto) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

let toastTimerAdmin = null;
function mostrarToastAdmin(msg) {
  toastAdmin.textContent = msg;
  toastAdmin.classList.add("visible");
  clearTimeout(toastTimerAdmin);
  toastTimerAdmin = setTimeout(() => {
    toastAdmin.classList.remove("visible");
  }, 2400);
}

function guardarEnStorage() {
  try {
    localStorage.setItem(CONFIG_NEGOCIO.claveStorageAdmin, JSON.stringify(listaProductos));
    return true;
  } catch (error) {
    alert("No se pudo guardar en el navegador (la imagen puede ser muy pesada). Probá con una foto más liviana o una URL.");
    console.error(error);
    return false;
  }
}

function actualizarPreview(src) {
  if (src && src.trim() !== "") {
    previewFoto.innerHTML = `<img src="${escaparHTML(src)}" alt="Vista previa del producto" />`;
    btnQuitarFoto.hidden = false;
  } else {
    previewFoto.innerHTML = `<span>Sin foto seleccionada.<br/>Podés subir una imagen o pegar una URL.</span>`;
    btnQuitarFoto.hidden = true;
  }
}

/**
 * Redimensiona una foto subida desde archivo para que entre cómodo en localStorage.
 */
function procesarArchivoImagen(archivo) {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxAncho = 640;
        const escala = img.width > maxAncho ? maxAncho / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    lector.onerror = reject;
    lector.readAsDataURL(archivo);
  });
}

function limpiarFormulario() {
  formProducto.reset();
  inputId.value = "";
  imagenActualDataUrl = "";
  formTitulo.textContent = "Ingresar nuevo producto";
  btnCancelarEdicion.hidden = true;
  actualizarPreview("");
}

function renderizarListaAdmin() {
  adminContador.textContent = `${listaProductos.length} productos cargados`;

  if (listaProductos.length === 0) {
    adminListaProductos.innerHTML = `
      <div class="carrito-vacio">
        No hay productos cargados. Usá el formulario para agregar el primero.
      </div>
    `;
    return;
  }

  adminListaProductos.innerHTML = listaProductos.map((prod) => {
    const categoriaObj = CATEGORIAS.find((c) => c.id === prod.categoria);
    const nombreCat = categoriaObj ? categoriaObj.nombre : prod.categoria;
    const precioTxt = prod.precio !== null && prod.precio !== ""
      ? formateadorAdmin.format(Number(prod.precio))
      : "Consultar precio";
    const thumb = prod.imagen && prod.imagen.trim() !== ""
      ? `<img src="${escaparHTML(prod.imagen)}" alt="${escaparHTML(prod.nombre)}" />`
      : (ICONOS.categorias[prod.categoria] || ICONOS.categorias.accesorios);

    return `
      <article class="admin-item">
        <div class="admin-item-thumb">${thumb}</div>
        <div class="admin-item-info">
          <h3>${escaparHTML(prod.nombre)}</h3>
          <div class="admin-item-meta">
            <span class="admin-tag">${escaparHTML(nombreCat)}</span>
            <span>Mascota: ${escaparHTML(prod.mascota)}</span>
            <strong>${precioTxt}</strong>
          </div>
          <p style="font-size:0.84rem;color:var(--texto-secundario);">${escaparHTML(prod.descripcion)}</p>
        </div>
        <div class="admin-item-acciones">
          <button type="button" class="btn-admin-sm" data-editar-id="${escaparHTML(prod.id)}">Editar</button>
          <button type="button" class="btn-admin-sm peligro" data-eliminar-id="${escaparHTML(prod.id)}">Eliminar</button>
        </div>
      </article>
    `;
  }).join("");
}

// Subir foto desde archivo
inputFotoArchivo.addEventListener("change", async (e) => {
  const archivo = e.target.files[0];
  if (!archivo) return;
  try {
    imagenActualDataUrl = await procesarArchivoImagen(archivo);
    inputFotoUrl.value = "";
    actualizarPreview(imagenActualDataUrl);
  } catch {
    mostrarToastAdmin("No se pudo leer la imagen.");
  }
});

// Pegar URL de foto
inputFotoUrl.addEventListener("input", () => {
  imagenActualDataUrl = inputFotoUrl.value.trim();
  actualizarPreview(imagenActualDataUrl);
});

btnQuitarFoto.addEventListener("click", () => {
  imagenActualDataUrl = "";
  inputFotoArchivo.value = "";
  inputFotoUrl.value = "";
  actualizarPreview("");
});

btnNuevoProducto.addEventListener("click", () => {
  limpiarFormulario();
  inputNombre.focus();
  formProducto.scrollIntoView({ behavior: "smooth", block: "center" });
});

btnCancelarEdicion.addEventListener("click", limpiarFormulario);

// Guardar producto (crear o actualizar)
formProducto.addEventListener("submit", (e) => {
  e.preventDefault();
  const nombre = inputNombre.value.trim();
  if (!nombre) {
    mostrarToastAdmin("Escribí el nombre del producto.");
    return;
  }

  const precioValor = inputPrecio.value.trim();
  const precio = precioValor === "" ? null : Number(precioValor);
  const imagenFinal = (inputFotoUrl.value.trim() || imagenActualDataUrl || "").trim();

  const datosProducto = {
    id: inputId.value ? Number(inputId.value) : Date.now(),
    nombre,
    categoria: selectCategoria.value,
    mascota: selectMascota.value,
    descripcion: inputDescripcion.value.trim() || "Consultanos por disponibilidad y presentaciones.",
    precio: Number.isNaN(precio) ? null : precio,
    imagen: imagenFinal
  };

  if (inputId.value) {
    const idx = listaProductos.findIndex((p) => Number(p.id) === Number(inputId.value));
    if (idx !== -1) listaProductos[idx] = datosProducto;
  } else {
    listaProductos.unshift(datosProducto);
  }

  if (guardarEnStorage()) {
    renderizarListaAdmin();
    limpiarFormulario();
    mostrarToastAdmin("Producto guardado en el catálogo");
  }
});

// Editar o eliminar desde la lista
adminListaProductos.addEventListener("click", (e) => {
  const btnEditar = e.target.closest("[data-editar-id]");
  if (btnEditar) {
    const prod = listaProductos.find((p) => String(p.id) === String(btnEditar.dataset.editarId));
    if (!prod) return;

    inputId.value = prod.id;
    inputNombre.value = prod.nombre;
    selectCategoria.value = prod.categoria;
    selectMascota.value = prod.mascota;
    inputPrecio.value = prod.precio !== null ? prod.precio : "";
    inputDescripcion.value = prod.descripcion;
    imagenActualDataUrl = prod.imagen || "";
    inputFotoUrl.value = prod.imagen && !prod.imagen.startsWith("data:") ? prod.imagen : "";
    actualizarPreview(imagenActualDataUrl);

    formTitulo.textContent = "Editando producto";
    btnCancelarEdicion.hidden = false;
    inputNombre.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const btnEliminar = e.target.closest("[data-eliminar-id]");
  if (btnEliminar) {
    const id = btnEliminar.dataset.eliminarId;
    listaProductos = listaProductos.filter((p) => String(p.id) !== String(id));
    if (guardarEnStorage()) {
      renderizarListaAdmin();
      mostrarToastAdmin("Producto eliminado");
    }
  }
});

btnRestaurarMuestra.addEventListener("click", () => {
  listaProductos = productosPorDefecto.map((p) => ({ ...p }));
  localStorage.removeItem(CONFIG_NEGOCIO.claveStorageAdmin);
  renderizarListaAdmin();
  limpiarFormulario();
  mostrarToastAdmin("Catálogo restaurado a los productos de muestra");
});

btnCopiarCodigo.addEventListener("click", () => {
  const codigo = `const productosPorDefecto = ${JSON.stringify(listaProductos, null, 2)};`;
  navigator.clipboard?.writeText(codigo);
  mostrarToastAdmin("Código copiado para pegar en js/productos.js");
});

// Render inicial
actualizarPreview("");
renderizarListaAdmin();
