"use strict";

const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const crypto = require("node:crypto");
const { MongoClient } = require("mongodb");

const ROOT = __dirname;
const SESSION_COOKIE = "felipet_admin";
const SESSION_MAX_AGE_MS = 8 * 60 * 60 * 1000;
const BODY_LIMIT_BYTES = 18 * 1024 * 1024;
const sessions = new Map();

function cargarVariablesEntorno() {
  const archivo = path.join(ROOT, ".env");
  if (!fs.existsSync(archivo)) return;
  const contenido = fs.readFileSync(archivo, "utf8");
  for (const linea of contenido.split(/\r?\n/)) {
    const limpia = linea.trim();
    if (!limpia || limpia.startsWith("#")) continue;
    const separador = limpia.indexOf("=");
    if (separador < 1) continue;
    const clave = limpia.slice(0, separador).trim();
    let valor = limpia.slice(separador + 1).trim();
    if ((valor.startsWith("\"") && valor.endsWith("\"")) || (valor.startsWith("'") && valor.endsWith("'"))) {
      valor = valor.slice(1, -1);
    }
    if (process.env[clave] === undefined) process.env[clave] = valor;
  }
}

cargarVariablesEntorno();

const HOST = process.env.HOST || "0.0.0.0";
const PORT = Number(process.env.PORT || 3000);
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/felipetshop";
const MONGODB_DB = process.env.MONGODB_DB || "felipetshop";
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";
const COOKIE_SECURE = process.env.COOKIE_SECURE === "true";
const mongoClient = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });

if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
  console.error("Falta ADMIN_USERNAME o ADMIN_PASSWORD en el archivo .env.");
  process.exit(1);
}

class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function coleccionCatalogo() {
  return mongoClient.db(MONGODB_DB).collection("catalogo");
}

function leerDatosIniciales(nombre) {
  const archivo = path.join(ROOT, "data", nombre);
  return JSON.parse(fs.readFileSync(archivo, "utf8"));
}

async function inicializarBase() {
  const documentoInicial = {
    _id: "principal",
    productos: leerDatosIniciales("productos.json"),
    categorias: leerDatosIniciales("categorias.json"),
    origen: "muestra",
    actualizadoEn: new Date().toISOString()
  };
  const resultado = await coleccionCatalogo().updateOne(
    { _id: "principal" },
    { $setOnInsert: documentoInicial },
    { upsert: true }
  );
  return { ok: true, creado: resultado.upsertedCount > 0 };
}

async function leerCatalogo() {
  const documento = await coleccionCatalogo().findOne({ _id: "principal" });
  return documento
    ? {
        productos: documento.productos || [],
        categorias: documento.categorias || [],
        origen: documento.origen || "admin"
      }
    : null;
}

async function guardarCatalogo(catalogo) {
  const documento = {
    _id: "principal",
    productos: catalogo.productos,
    categorias: catalogo.categorias,
    origen: "admin",
    actualizadoEn: new Date().toISOString()
  };
  await coleccionCatalogo().replaceOne({ _id: "principal" }, documento, { upsert: true });
  return { ok: true };
}

function normalizarCatalogo(entrada) {
  if (!entrada || !Array.isArray(entrada.productos) || !Array.isArray(entrada.categorias)) {
    throw new HttpError(400, "El catálogo enviado no tiene el formato esperado.");
  }
  if (entrada.productos.length > 3000 || entrada.categorias.length > 200) {
    throw new HttpError(400, "El catálogo supera la cantidad permitida de elementos.");
  }
  if (entrada.categorias.length === 0) {
    throw new HttpError(400, "El catálogo debe conservar al menos una categoría.");
  }

  const categorias = entrada.categorias.map(function (categoria) {
    const id = String(categoria && categoria.id || "").trim();
    const nombre = String(categoria && categoria.nombre || "").trim();
    const color = String(categoria && categoria.colorFondo || "#fdeaf1");
    if (!/^[a-z0-9-]{1,80}$/i.test(id) || !nombre || nombre.length > 80) {
      throw new HttpError(400, "Hay una categoría con datos inválidos.");
    }
    return {
      id: id,
      nombre: nombre,
      descripcion: String(categoria.descripcion || "").trim().slice(0, 500),
      colorFondo: /^#[0-9a-f]{6}$/i.test(color) ? color : "#fdeaf1"
    };
  });

  const idsCategorias = new Set();
  for (const categoria of categorias) {
    if (idsCategorias.has(categoria.id)) throw new HttpError(400, "Hay categorías repetidas.");
    idsCategorias.add(categoria.id);
  }

  const idsProductos = new Set();
  const productos = entrada.productos.map(function (producto) {
    const id = producto && (typeof producto.id === "number" ? producto.id : String(producto.id || "").trim());
    const nombre = String(producto && producto.nombre || "").trim();
    const categoria = String(producto && producto.categoria || "").trim();
    const mascota = String(producto && producto.mascota || "ambos");
    const precio = producto && producto.precio !== "" && producto.precio !== null && producto.precio !== undefined
      ? Number(producto.precio)
      : null;
    const imagen = String(producto && producto.imagen || "");
    if ((typeof id !== "number" && !id) || (typeof id === "number" && !Number.isFinite(id))) {
      throw new HttpError(400, "Hay un producto sin un identificador válido.");
    }
    if (!nombre || nombre.length > 180 || !categoria || !idsCategorias.has(categoria)) {
      throw new HttpError(400, "Hay un producto con nombre o categoría inválidos.");
    }
    if (!new Set(["perro", "gato", "ambos"]).has(mascota)) {
      throw new HttpError(400, "Hay un producto con una mascota inválida.");
    }
    if (precio !== null && (!Number.isFinite(precio) || precio < 0)) {
      throw new HttpError(400, "Hay un precio inválido.");
    }
    if (imagen.length > 12 * 1024 * 1024) {
      throw new HttpError(400, "Una imagen supera el tamaño permitido.");
    }
    const claveId = String(id);
    if (idsProductos.has(claveId)) throw new HttpError(400, "Hay productos repetidos.");
    idsProductos.add(claveId);
    return {
      id: id,
      nombre: nombre,
      categoria: categoria,
      mascota: mascota,
      descripcion: String(producto.descripcion || "").trim().slice(0, 4000),
      precio: precio,
      imagen: imagen
    };
  });

  return { productos: productos, categorias: categorias };
}

async function leerCuerpoJson(request) {
  let total = 0;
  const partes = [];
  for await (const parte of request) {
    total += parte.length;
    if (total > BODY_LIMIT_BYTES) throw new HttpError(413, "El archivo enviado es demasiado grande.");
    partes.push(parte);
  }
  if (total === 0) return {};
  try {
    return JSON.parse(Buffer.concat(partes).toString("utf8"));
  } catch {
    throw new HttpError(400, "El cuerpo de la solicitud no es JSON válido.");
  }
}

function enviarJson(response, statusCode, value, extraHeaders) {
  const headers = Object.assign({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  }, extraHeaders || {});
  response.writeHead(statusCode, headers);
  response.end(JSON.stringify(value));
}

function leerCookies(request) {
  const salida = {};
  const texto = request.headers.cookie || "";
  for (const parte of texto.split(";")) {
    const posicion = parte.indexOf("=");
    if (posicion < 0) continue;
    const clave = parte.slice(0, posicion).trim();
    const valor = parte.slice(posicion + 1).trim();
    try {
      salida[clave] = decodeURIComponent(valor);
    } catch {
      salida[clave] = "";
    }
  }
  return salida;
}

function sesionValida(request) {
  const token = leerCookies(request)[SESSION_COOKIE];
  if (!token) return false;
  const vence = sessions.get(token);
  if (!vence) return false;
  if (vence < Date.now()) {
    sessions.delete(token);
    return false;
  }
  sessions.set(token, Date.now() + SESSION_MAX_AGE_MS);
  return true;
}

function compararSecretos(a, b) {
  const primero = Buffer.from(String(a));
  const segundo = Buffer.from(String(b));
  return primero.length === segundo.length && crypto.timingSafeEqual(primero, segundo);
}

function requireAdmin(request) {
  if (!sesionValida(request)) throw new HttpError(401, "La sesión de administración venció.");
}

async function atenderApi(request, response, url) {
  const ruta = url.pathname;

  if (ruta === "/api/catalogo" && request.method === "GET") {
    const catalogo = await leerCatalogo();
    if (!catalogo) throw new HttpError(503, "El catálogo todavía no está inicializado en MongoDB.");
    enviarJson(response, 200, { productos: catalogo.productos, categorias: catalogo.categorias });
    return;
  }

  if (ruta === "/api/admin/session" && request.method === "GET") {
    enviarJson(response, 200, { autenticado: sesionValida(request) });
    return;
  }

  if (ruta === "/api/admin/login" && request.method === "POST") {
    const datos = await leerCuerpoJson(request);
    const usuarioValido = compararSecretos(datos.usuario || "", ADMIN_USERNAME);
    const claveValida = compararSecretos(datos.clave || "", ADMIN_PASSWORD);
    if (!usuarioValido || !claveValida) throw new HttpError(401, "Usuario o contraseña incorrectos.");
    const token = crypto.randomBytes(32).toString("base64url");
    sessions.set(token, Date.now() + SESSION_MAX_AGE_MS);
    const cookie = SESSION_COOKIE + "=" + encodeURIComponent(token) + "; HttpOnly; SameSite=Strict; Path=/; Max-Age=" + Math.floor(SESSION_MAX_AGE_MS / 1000) + (COOKIE_SECURE ? "; Secure" : "");
    enviarJson(response, 200, { ok: true }, { "Set-Cookie": cookie });
    return;
  }

  if (ruta === "/api/admin/logout" && request.method === "POST") {
    const token = leerCookies(request)[SESSION_COOKIE];
    if (token) sessions.delete(token);
    enviarJson(response, 200, { ok: true }, {
      "Set-Cookie": SESSION_COOKIE + "=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0" + (COOKIE_SECURE ? "; Secure" : "")
    });
    return;
  }

  if (ruta === "/api/admin/catalogo" && request.method === "PUT") {
    requireAdmin(request);
    const catalogo = normalizarCatalogo(await leerCuerpoJson(request));
    await guardarCatalogo(catalogo);
    enviarJson(response, 200, { ok: true });
    return;
  }

  if (ruta.startsWith("/api/")) throw new HttpError(404, "No se encontró esa operación de la API.");
  return false;
}

const tiposMime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

async function atenderArchivo(request, response, pathname) {
  let rutaSolicitada;
  try {
    rutaSolicitada = decodeURIComponent(pathname);
  } catch {
    throw new HttpError(400, "La dirección solicitada no es válida.");
  }
  if (rutaSolicitada.includes("\\") || rutaSolicitada.split("/").some(function (parte) { return parte.startsWith("."); })) {
    throw new HttpError(404, "No se encontró el archivo.");
  }
  const relativa = rutaSolicitada === "/" ? "index.html" : rutaSolicitada.replace(/^\/+/, "");
  const archivo = path.resolve(ROOT, relativa);
  if (archivo !== ROOT && !archivo.startsWith(ROOT + path.sep)) throw new HttpError(403, "Acceso denegado.");
  const extension = path.extname(archivo).toLowerCase();
  const tipo = tiposMime[extension];
  if (!tipo) throw new HttpError(404, "No se encontró el archivo.");
  let contenido;
  try {
    contenido = await fs.promises.readFile(archivo);
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "EISDIR") throw new HttpError(404, "No se encontró el archivo.");
    throw error;
  }
  response.writeHead(200, {
    "Content-Type": tipo,
    "Content-Length": contenido.length,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  if (request.method === "HEAD") response.end();
  else response.end(contenido);
}

const server = http.createServer(async function (request, response) {
  try {
    const url = new URL(request.url, "http://" + (request.headers.host || "localhost"));
    if (url.pathname.startsWith("/api/")) {
      const resultado = await atenderApi(request, response, url);
      if (resultado === false) await atenderArchivo(request, response, url.pathname);
      return;
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      throw new HttpError(405, "Método no permitido.");
    }
    await atenderArchivo(request, response, url.pathname);
  } catch (error) {
    const statusCode = error instanceof HttpError ? error.statusCode : 500;
    const mensaje = error instanceof HttpError ? error.message : "No se pudo completar la operación.";
    if (statusCode >= 500) console.error(error);
    if (!response.headersSent) enviarJson(response, statusCode, { error: mensaje });
    else response.destroy();
  }
});

server.listen(PORT, HOST, function () {
  console.log("FeliPet Shop listo en http://" + HOST + ":" + PORT);
  console.log("Panel de administración: http://" + HOST + ":" + PORT + "/admin.html");
  console.log("Base de datos MongoDB: " + MONGODB_DB);
});

inicializarBase()
  .then(function (inicializacion) {
    console.log(inicializacion.creado
      ? "MongoDB inicializada con los productos y categorías de muestra."
      : "Conexión con MongoDB lista; se conservó el catálogo existente.");
  })
  .catch(function (error) {
    console.error("No se pudo inicializar MongoDB. El servidor seguirá activo para mostrar el catálogo JSON.");
    console.error(error.message);
  });