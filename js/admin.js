/* ======================================================================
   PANEL DE ADMINISTRACIÓN - FELIPET SHOP
   Los cambios del catálogo se guardan en la API local y MongoDB.
   ====================================================================== */

const API_BASE = "/api";
const adminLogin = document.getElementById("adminLogin");
const formLogin = document.getElementById("formLogin");
const loginUsuario = document.getElementById("loginUsuario");
const loginClave = document.getElementById("loginClave");
const loginError = document.getElementById("loginError");
const adminHeader = document.querySelector(".header");
const adminMain = document.querySelector(".admin-main");
const btnCerrarSesion = document.getElementById("btnCerrarSesion");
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
const btnDescargarCategorias = document.getElementById("btnDescargarCategorias");
const btnImportarRespaldo = document.getElementById("btnImportarRespaldo");
const inputImportarRespaldo = document.getElementById("inputImportarRespaldo");
const toastAdmin = document.getElementById("toastAdmin");
const formCategoria = document.getElementById("formCategoria");
const categoriaNombre = document.getElementById("categoriaNombre");
const categoriaDescripcion = document.getElementById("categoriaDescripcion");
const categoriaColor = document.getElementById("categoriaColor");
const listaCategorias = document.getElementById("listaCategorias");

let listaProductos = [];
let imagenActualDataUrl = "";
let toastTimerAdmin = null;

adminMarcaLogo.innerHTML = '<img src="' + escaparHTML(CONFIG_NEGOCIO.logoImagen) + '" alt="Logo ' + escaparHTML(CONFIG_NEGOCIO.nombre) + '" />';
adminMarcaTexto.textContent = CONFIG_NEGOCIO.nombre + " • Admin";

async function api(ruta, opciones) {
  const config = Object.assign({ credentials: "same-origin" }, opciones || {});
  config.headers = Object.assign({}, config.headers || {});
  if (config.body && typeof config.body !== "string") {
    config.headers["Content-Type"] = "application/json";
    config.body = JSON.stringify(config.body);
  }
  const respuesta = await fetch(API_BASE + ruta, config);
  let datos = {};
  try {
    datos = await respuesta.json();
  } catch {
    datos = {};
  }
  if (!respuesta.ok) throw new Error(datos.error || "No se pudo completar la operación.");
  return datos;
}

function mostrarLogin(mensaje) {
  adminLogin.hidden = false;
  adminHeader.hidden = true;
  adminMain.hidden = true;
  loginError.textContent = mensaje || "";
}

async function mostrarPanel() {
  const catalogo = await api("/catalogo");
  listaProductos = Array.isArray(catalogo.productos) ? catalogo.productos.map(function (p) { return Object.assign({}, p); }) : [];
  if (Array.isArray(catalogo.categorias) && catalogo.categorias.length > 0) CATEGORIAS = catalogo.categorias;
  adminLogin.hidden = true;
  adminHeader.hidden = false;
  adminMain.hidden = false;
  limpiarFormulario();
  actualizarCategoriasAdmin();
  renderizarListaAdmin();
  loginError.textContent = "";
}

formLogin.addEventListener("submit", async function (evento) {
  evento.preventDefault();
  loginError.textContent = "";
  try {
    await api("/admin/login", {
      method: "POST",
      body: { usuario: loginUsuario.value.trim(), clave: loginClave.value }
    });
    loginClave.value = "";
    await mostrarPanel();
  } catch (error) {
    mostrarLogin(error.message);
  }
});

btnCerrarSesion.addEventListener("click", async function () {
  try {
    await api("/admin/logout", { method: "POST" });
  } catch (error) {
    console.warn("No se pudo cerrar la sesión en el servidor.", error);
  }
  mostrarLogin("");
  loginClave.value = "";
  loginUsuario.focus();
});

(async function iniciarPanel() {
  try {
    const sesion = await api("/admin/session");
    if (sesion.autenticado) await mostrarPanel();
    else mostrarLogin("");
  } catch (error) {
    mostrarLogin("No se pudo conectar con el servidor. Abrí iniciar.bat y verificá MongoDB.");
  }
  if (!adminLogin.hidden) loginUsuario.focus();
})();

function actualizarCategoriasAdmin() {
  selectCategoria.innerHTML = CATEGORIAS.map(function (categoria) {
    return '<option value="' + escaparHTML(categoria.id) + '">' + escaparHTML(categoria.nombre) + "</option>";
  }).join("");
  listaCategorias.innerHTML = CATEGORIAS.map(function (categoria) {
    return '<span class="admin-categoria-tag"><span class="admin-categoria-color" style="background:' + escaparHTML(categoria.colorFondo) + '"></span>' + escaparHTML(categoria.nombre) + "</span>";
  }).join("");
}

const formateadorAdmin = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0
});

function crearIdCategoria(nombre) {
  return nombre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "categoria-" + Date.now();
}

async function guardarCatalogo(productos, categorias) {
  await api("/admin/catalogo", {
    method: "PUT",
    body: { productos: productos, categorias: categorias }
  });
}

formCategoria.addEventListener("submit", async function (evento) {
  evento.preventDefault();
  const nombre = categoriaNombre.value.trim();
  if (!nombre) return;
  const id = crearIdCategoria(nombre);
  if (CATEGORIAS.some(function (categoria) { return categoria.id === id; })) {
    mostrarToastAdmin("Ya existe una categoría con ese nombre.");
    return;
  }
  const nuevasCategorias = CATEGORIAS.concat([{
    id: id,
    nombre: nombre,
    descripcion: categoriaDescripcion.value.trim(),
    colorFondo: categoriaColor.value
  }]);
  try {
    await guardarCatalogo(listaProductos, nuevasCategorias);
    CATEGORIAS = nuevasCategorias;
    actualizarCategoriasAdmin();
    formCategoria.reset();
    categoriaColor.value = "#fdeaf1";
    mostrarToastAdmin("Categoría guardada en MongoDB");
  } catch (error) {
    mostrarToastAdmin(error.message);
  }
});

btnDescargarCategorias.addEventListener("click", function () {
  descargarJson("categorias.json", CATEGORIAS);
  mostrarToastAdmin("Respaldo de categorías descargado");
});

function descargarJson(nombre, datos) {
  const blob = new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}

function escaparHTML(texto) {
  return String(texto === null || texto === undefined ? "" : texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function mostrarToastAdmin(mensaje) {
  toastAdmin.textContent = mensaje;
  toastAdmin.classList.add("visible");
  clearTimeout(toastTimerAdmin);
  toastTimerAdmin = setTimeout(function () {
    toastAdmin.classList.remove("visible");
  }, 2800);
}

function actualizarPreview(src) {
  if (src && src.trim() !== "") {
    previewFoto.innerHTML = '<img src="' + escaparHTML(src) + '" alt="Vista previa del producto" />';
    btnQuitarFoto.hidden = false;
  } else {
    previewFoto.innerHTML = "<span>Sin foto seleccionada.<br/>Podés subir una imagen o pegar una URL.</span>";
    btnQuitarFoto.hidden = true;
  }
}

function procesarArchivoImagen(archivo) {
  return new Promise(function (resolve, reject) {
    const lector = new FileReader();
    lector.onload = function (evento) {
      const imagen = new Image();
      imagen.onload = function () {
        const maxAncho = 960;
        const escala = imagen.width > maxAncho ? maxAncho / imagen.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(imagen.width * escala);
        canvas.height = Math.round(imagen.height * escala);
        const contexto = canvas.getContext("2d");
        contexto.drawImage(imagen, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      imagen.onerror = reject;
      imagen.src = evento.target.result;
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
  adminContador.textContent = listaProductos.length + (listaProductos.length === 1 ? " producto cargado" : " productos cargados");
  if (listaProductos.length === 0) {
    adminListaProductos.innerHTML = '<div class="carrito-vacio">No hay productos cargados. Usá el formulario para agregar el primero.</div>';
    return;
  }
  adminListaProductos.innerHTML = listaProductos.map(function (producto) {
    const categoria = CATEGORIAS.find(function (item) { return String(item.id) === String(producto.categoria); });
    const nombreCategoria = categoria ? categoria.nombre : producto.categoria;
    const precioTexto = producto.precio !== null && producto.precio !== ""
      ? formateadorAdmin.format(Number(producto.precio))
      : "Consultar precio";
    const miniatura = producto.imagen && producto.imagen.trim() !== ""
      ? '<img src="' + escaparHTML(producto.imagen) + '" alt="' + escaparHTML(producto.nombre) + '" />'
      : (ICONOS.categorias[producto.categoria] || ICONOS.categorias.accesorios);
    return '<article class="admin-item">' +
      '<div class="admin-item-thumb">' + miniatura + "</div>" +
      '<div class="admin-item-info"><h3>' + escaparHTML(producto.nombre) + "</h3>" +
      '<div class="admin-item-meta"><span class="admin-tag">' + escaparHTML(nombreCategoria) + "</span>" +
      '<span>Mascota: ' + escaparHTML(producto.mascota) + "</span><strong>" + precioTexto + "</strong></div>" +
      '<p style="font-size:0.84rem;color:var(--texto-secundario);">' + escaparHTML(producto.descripcion) + "</p></div>" +
      '<div class="admin-item-acciones"><button type="button" class="btn-admin-sm" data-editar-id="' + escaparHTML(producto.id) + '">Editar</button>' +
      '<button type="button" class="btn-admin-sm peligro" data-eliminar-id="' + escaparHTML(producto.id) + '">Eliminar</button></div></article>';
  }).join("");
}

inputFotoArchivo.addEventListener("change", async function (evento) {
  const archivo = evento.target.files[0];
  if (!archivo) return;
  try {
    imagenActualDataUrl = await procesarArchivoImagen(archivo);
    inputFotoUrl.value = "";
    actualizarPreview(imagenActualDataUrl);
  } catch {
    mostrarToastAdmin("No se pudo leer la imagen.");
  }
});

inputFotoUrl.addEventListener("input", function () {
  imagenActualDataUrl = inputFotoUrl.value.trim();
  actualizarPreview(imagenActualDataUrl);
});

btnQuitarFoto.addEventListener("click", function () {
  imagenActualDataUrl = "";
  inputFotoArchivo.value = "";
  inputFotoUrl.value = "";
  actualizarPreview("");
});

btnNuevoProducto.addEventListener("click", function () {
  limpiarFormulario();
  inputNombre.focus();
  formProducto.scrollIntoView({ behavior: "smooth", block: "center" });
});

btnCancelarEdicion.addEventListener("click", limpiarFormulario);

formProducto.addEventListener("submit", async function (evento) {
  evento.preventDefault();
  const nombre = inputNombre.value.trim();
  if (!nombre) {
    mostrarToastAdmin("Escribí el nombre del producto.");
    return;
  }
  const precioTexto = inputPrecio.value.trim();
  const precio = precioTexto === "" ? null : Number(precioTexto);
  const producto = {
    id: inputId.value ? Number(inputId.value) : Date.now(),
    nombre: nombre,
    categoria: selectCategoria.value,
    mascota: selectMascota.value,
    descripcion: inputDescripcion.value.trim() || "Consultanos por disponibilidad y presentaciones.",
    precio: Number.isNaN(precio) ? null : precio,
    imagen: (inputFotoUrl.value.trim() || imagenActualDataUrl || "").trim()
  };
  const siguientesProductos = listaProductos.slice();
  if (inputId.value) {
    const indice = siguientesProductos.findIndex(function (actual) { return String(actual.id) === String(inputId.value); });
    if (indice >= 0) siguientesProductos[indice] = producto;
  } else {
    siguientesProductos.unshift(producto);
  }
  try {
    await guardarCatalogo(siguientesProductos, CATEGORIAS);
    listaProductos = siguientesProductos;
    renderizarListaAdmin();
    limpiarFormulario();
    mostrarToastAdmin("Producto guardado en MongoDB");
  } catch (error) {
    mostrarToastAdmin(error.message);
  }
});

adminListaProductos.addEventListener("click", async function (evento) {
  const botonEditar = evento.target.closest("[data-editar-id]");
  if (botonEditar) {
    const producto = listaProductos.find(function (item) { return String(item.id) === String(botonEditar.dataset.editarId); });
    if (!producto) return;
    inputId.value = producto.id;
    inputNombre.value = producto.nombre;
    selectCategoria.value = producto.categoria;
    selectMascota.value = producto.mascota;
    inputPrecio.value = producto.precio !== null ? producto.precio : "";
    inputDescripcion.value = producto.descripcion;
    imagenActualDataUrl = producto.imagen || "";
    inputFotoUrl.value = producto.imagen && !producto.imagen.startsWith("data:") ? producto.imagen : "";
    actualizarPreview(imagenActualDataUrl);
    formTitulo.textContent = "Editando producto";
    btnCancelarEdicion.hidden = false;
    inputNombre.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  const botonEliminar = evento.target.closest("[data-eliminar-id]");
  if (!botonEliminar) return;
  const id = botonEliminar.dataset.eliminarId;
  const siguientesProductos = listaProductos.filter(function (producto) { return String(producto.id) !== String(id); });
  try {
    await guardarCatalogo(siguientesProductos, CATEGORIAS);
    listaProductos = siguientesProductos;
    renderizarListaAdmin();
    if (String(inputId.value) === String(id)) limpiarFormulario();
    mostrarToastAdmin("Producto eliminado de MongoDB");
  } catch (error) {
    mostrarToastAdmin(error.message);
  }
});

btnRestaurarMuestra.addEventListener("click", async function () {
  if (!confirm("¿Querés reemplazar los productos actuales por los productos de muestra?")) return;
  const productosMuestra = productosPorDefecto.map(function (producto) { return Object.assign({}, producto); });
  try {
    await guardarCatalogo(productosMuestra, CATEGORIAS);
    listaProductos = productosMuestra;
    renderizarListaAdmin();
    limpiarFormulario();
    mostrarToastAdmin("Catálogo de muestra guardado en MongoDB");
  } catch (error) {
    mostrarToastAdmin(error.message);
  }
});

btnCopiarCodigo.addEventListener("click", function () {
  descargarJson("productos.json", listaProductos);
  mostrarToastAdmin("Respaldo de productos descargado");
});

btnImportarRespaldo.addEventListener("click", function () {
  inputImportarRespaldo.click();
});

inputImportarRespaldo.addEventListener("change", async function () {
  const archivo = inputImportarRespaldo.files[0];
  if (!archivo) return;
  try {
    const datos = JSON.parse(await archivo.text());
    let productos = listaProductos;
    let categorias = CATEGORIAS;
    if (Array.isArray(datos)) {
      if (datos.length > 0 && datos[0] && datos[0].colorFondo !== undefined) categorias = datos;
      else productos = datos;
    } else if (datos && typeof datos === "object") {
      if (Array.isArray(datos.productos)) productos = datos.productos;
      if (Array.isArray(datos.categorias)) categorias = datos.categorias;
    } else {
      throw new Error("El archivo no contiene un respaldo válido.");
    }
    if (!confirm("El respaldo reemplazará la lista del mismo tipo que contiene el archivo. ¿Continuar?")) return;
    await guardarCatalogo(productos, categorias);
    listaProductos = productos;
    CATEGORIAS = categorias;
    actualizarCategoriasAdmin();
    renderizarListaAdmin();
    limpiarFormulario();
    mostrarToastAdmin("Respaldo importado en MongoDB");
  } catch (error) {
    mostrarToastAdmin(error.message || "No se pudo importar el respaldo.");
  } finally {
    inputImportarRespaldo.value = "";
  }
});

actualizarPreview("");