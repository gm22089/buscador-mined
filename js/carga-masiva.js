import { FirebaseManager } from './db/FirebaseManager.js';
import { MinedAPI } from './api/MinedAPI.js';

const db = new FirebaseManager();
const api = new MinedAPI();

let mapaPorCodigo = {};
let listaCompletaExcel = []; // Todos los registros del usuario extraídos del Excel
let listaLote = [];          // Lista visible actual (filtrada por hoja o pegada manualmente)
let modoActual = "excel";    // "excel" | "pegar"

const estadoBanner = document.getElementById("estadoDiccionario");
const infoSesion = document.getElementById("infoSesionMasiva");
const inputFecha = document.getElementById("fechaLote");
const textareaCodigos = document.getElementById("textareaCodigos");
const panelLista = document.getElementById("panelListaMasiva");
const listaContenedor = document.getElementById("listaVerticalCEs");
const resumenContadores = document.getElementById("resumenContadores");
const btnGuardarLote = document.getElementById("btnGuardarLote");
const boxProgreso = document.getElementById("boxProgreso");

const filtroHojaExcel = document.getElementById("filtroHojaExcel");
const chkOcultarYaRegistrados = document.getElementById("chkOcultarYaRegistrados");

async function iniciarCargaMasiva() {
  const hoy = db.obtenerFechaLocal();
  inputFecha.max = hoy;
  inputFecha.value = hoy;
  actualizarIndicadorSesion();

  try {
    const [, catalogo] = await Promise.all([
      db.cargarEstadosIniciales(),
      api.obtenerCatalogoCompleto()
    ]);

    catalogo.forEach(ce => {
      mapaPorCodigo[ce.codigo] = ce;
    });

    estadoBanner.innerHTML = `<span class="estado-ok">✅ Catálogo sincronizado (${catalogo.length} centros). Sube tu archivo Excel o pega códigos.</span>`;
  } catch (error) {
    console.error("Error al iniciar carga masiva:", error);
    estadoBanner.innerHTML = `<span class="error">❌ Error al cargar datos iniciales: ${error.message}</span>`;
  }
}

function actualizarIndicadorSesion() {
  if (db.usuarioActual) {
    infoSesion.innerHTML = `👤 Usuario activo: <strong>${escaparHTML(db.usuarioActual)}</strong> · <a href="#" id="linkCerrarSesion" style="color:#dc2626; text-decoration:underline;">Cambiar usuario</a>`;
    document.getElementById("linkCerrarSesion")?.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("usuario_ce_mapa");
      db.usuarioActual = null;
      listaCompletaExcel = [];
      listaLote = [];
      document.getElementById("barraFiltrosExcel").style.display = "none";
      document.getElementById("nombreArchivoCargado").textContent = "";
      actualizarIndicadorSesion();
      renderListaVertical();
      mostrarToast("Sesión cerrada.");
    });
  } else {
    infoSesion.innerHTML = `🔒 Sin sesión iniciada (se pedirá tu usuario y PIN al cargar Excel o guardar)`;
  }
}

function normalizarClave(txt) {
  return String(txt || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/\s+/g, " ")
    .trim();
}

// ==========================================
// COINCIDENCIA EXCLUSIVA CON EL USUARIO ACTIVO
// ==========================================
function coincideConMiUsuario(celdaTecnicoRaw, miUsuarioOficial) {
  const textoCelda = normalizarClave(celdaTecnicoRaw);
  const textoCompacto = textoCelda.replace(/\s+/g, "");
  let miUsuario = normalizarClave(miUsuarioOficial);
  if (!textoCelda || !miUsuario) return false;

  // Si la sesión activa es USUARIO AD, equivale automáticamente a EDWIN GONZALEZ
  if (miUsuario === "USUARIO AD" || miUsuario === "USER") {
    miUsuario = "EDWIN GONZALEZ";
  }

  // Omitir explícitamente a Roberto Carlo si el usuario activo no es Roberto
  if (!miUsuario.includes("ROBERTO")) {
    const sinRoberto = textoCelda
      .replace(/ROBERTO\s+CARLO[S]?\s+LOPEZ(\s+PEREZ)?/g, "")
      .replace(/ROBERTO\s+LOPEZ/g, "")
      .trim();
    if (!sinRoberto) return false;
  }

  // Coincidencia directa o sin espacios (ej. "EDWINGONZALEZ")
  const miCompacto = miUsuario.replace(/\s+/g, "");
  if (textoCelda.includes(miUsuario) || textoCompacto.includes(miCompacto)) return true;

  // Alias reales detectados en las hojas del Excel por cada técnico:
  // 1. Edwin González
  if (miUsuario.includes("EDWIN") && (textoCelda.includes("EDWIN") || textoCompacto.includes("EDWINGONZALEZ"))) {
    return true;
  }
  // 2. Steven David Hernández Guerrero (en Excel aparece como "DAVID HERNANDEZ" o "STEVEN...")
  if ((miUsuario.includes("DAVID") || miUsuario.includes("STEVEN") || miUsuario.includes("HERNANDEZ")) &&
      (textoCelda.includes("DAVID HERNANDEZ") || textoCelda.includes("STEVEN"))) {
    return true;
  }
  // 3. José Ángel Alfaro Rubio (en Excel aparece como "ANGEL ALFARO" o "JOSE ANGEL ALFARO RUNIO")
  if ((miUsuario.includes("ANGEL") || miUsuario.includes("JOSE") || miUsuario.includes("ALFARO")) &&
      (textoCelda.includes("ANGEL ALFARO") || textoCelda.includes("JOSE ANGEL"))) {
    return true;
  }
  // 4. Oseas Javier Peñate Rosa (en Excel aparece como "OSEAS PEÑATE" o "OSEAS JAVIER...")
  if (miUsuario.includes("OSEAS") && textoCelda.includes("OSEAS")) {
    return true;
  }
  // 5. Wilfredo Salvador López Pérez (en Excel aparece como "WILFREDO LOPEZ" o "WILFREDO SALVADOR...")
  if (miUsuario.includes("WILFREDO") && textoCelda.includes("WILFREDO")) {
    return true;
  }

  // Respaldo genérico: primer nombre + apellido principal
  const tokensUsuario = miUsuario.split(" ").filter(t => t.length >= 3);
  if (tokensUsuario.length >= 2) {
    const primerNombre = tokensUsuario[0];
    const apellidoPrincipal = tokensUsuario[tokensUsuario.length - 1];
    if (textoCelda.includes(primerNombre) && textoCelda.includes(apellidoPrincipal)) {
      return true;
    }
  } else if (tokensUsuario.length === 1) {
    return textoCelda.includes(tokensUsuario[0]);
  }

  return false;
}

// ==========================================
// PARSEO DE FECHAS (SOPORTA HORAS, ESPACIOS Y SERIAL DE EXCEL)
// ==========================================
function extraerFechaISO(valorCelda) {
  if (valorCelda === null || valorCelda === undefined || valorCelda === "") return null;

  // Si Excel guardó la fecha como número de serie (ej. 46265)
  if (typeof valorCelda === "number" && valorCelda > 35000 && valorCelda < 60000) {
    const fechaJS = new Date(Math.round((valorCelda - 25569) * 86400 * 1000));
    const y = fechaJS.getUTCFullYear();
    const m = String(fechaJS.getUTCMonth() + 1).padStart(2, "0");
    const d = String(fechaJS.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  // Limpiar saltos de línea y espacios extra (ej: "01 / 09 /\n2026" -> "01/09/2026", "31/08/2026\n7:20 - 11:30" -> "31/08/2026 7:20 - 11:30")
  const limpio = String(valorCelda).replace(/[\r\n]+/g, " ").trim();

  // Formato DD/MM/YYYY o DD-MM-YYYY con posibles espacios alrededor de las barras
  const matchDMY = limpio.match(/(\d{1,2})\s*[\/\-]\s*(\d{1,2})\s*[\/\-]\s*(20\d{2})/);
  if (matchDMY) {
    const dia = matchDMY[1].padStart(2, "0");
    const mes = matchDMY[2].padStart(2, "0");
    const anio = matchDMY[3];
    if (Number(mes) >= 1 && Number(mes) <= 12 && Number(dia) >= 1 && Number(dia) <= 31) {
      return `${anio}-${mes}-${dia}`;
    }
  }

  // Formato ISO YYYY-MM-DD
  const matchYMD = limpio.match(/(20\d{2})\s*[\/\-]\s*(\d{1,2})\s*[\/\-]\s*(\d{1,2})/);
  if (matchYMD) {
    const anio = matchYMD[1];
    const mes = matchYMD[2].padStart(2, "0");
    const dia = matchYMD[3].padStart(2, "0");
    return `${anio}-${mes}-${dia}`;
  }

  return null;
}

// ==========================================
// DESCOMBINAR CELDAS DEL LIBRO EXCEL EN MEMORIA
// ==========================================
function convertirHojaAMatrizDescombinada(sheet) {
  const matriz = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });
  const merges = sheet["!merges"] || [];

  merges.forEach(rango => {
    const valorOrigen = (matriz[rango.s.r] && matriz[rango.s.r][rango.s.c] !== undefined)
      ? matriz[rango.s.r][rango.s.c]
      : "";

    for (let r = rango.s.r; r <= rango.e.r; r++) {
      if (!matriz[r]) matriz[r] = [];
      for (let c = rango.s.c; c <= rango.e.c; c++) {
        if (matriz[r][c] === "" || matriz[r][c] === undefined || matriz[r][c] === null) {
          matriz[r][c] = valorOrigen;
        }
      }
    }
  });

  return matriz;
}

function detectarIndicesColumnas(matriz) {
  for (let r = 0; r < Math.min(10, matriz.length); r++) {
    const fila = matriz[r] || [];
    let idxFecha = -1, idxCod = -1, idxTec = -1, idxRes = -1, idxMod = -1;

    fila.forEach((celda, c) => {
      const txt = normalizarClave(celda);
      if (txt.includes("FECHA")) idxFecha = c;
      if (txt === "COD" || txt === "COD." || txt.includes("CODIGO")) idxCod = c;
      if (txt.includes("TECNICO")) idxTec = c;
      if (txt.includes("RESULTADO")) idxRes = c;
      if (txt.includes("REMOTO") || txt.includes("MODALIDAD") || txt.includes("PROVEEDOR")) idxMod = c;
    });

    if (idxCod !== -1 && idxTec !== -1) {
      return {
        filaHeader: r,
        idxFecha: idxFecha !== -1 ? idxFecha : 0,
        idxCod,
        idxTec,
        idxRes: idxRes !== -1 ? idxRes : 10,
        idxMod: idxMod !== -1 ? idxMod : 11
      };
    }
  }
  // Respaldo estándar de tus hojas: A=0 (Fecha), B=1 (Cod), J=9 (Técnico), K=10 (Resultado), L=11 (Remoto)
  return { filaHeader: 0, idxFecha: 0, idxCod: 1, idxTec: 9, idxRes: 10, idxMod: 11 };
}

function inferirTipoGestion(colModalidad, colResultado) {
  const mod = normalizarClave(colModalidad);
  const res = normalizarClave(colResultado);

  if (mod.includes("REMOT") || mod.includes("PROVEEDOR")) {
    return { tipo: "remoto", nota: mod };
  }
  if (mod.includes("PRESENCIAL") || mod.includes("SITIO") || mod.includes("CAMPO")) {
    return { tipo: "visitado", nota: mod };
  }
  // Si la columna L quedó vacía, revisar el resultado de la actividad
  if (res.includes("ESTANDO EN SITIO") || res.includes("SE REALIZO VISITA") || res.includes("SE HIZO LA VISITA") || res.includes("DESMONT")) {
    return { tipo: "visitado", nota: "Detectado en sitio" };
  }
  return { tipo: "remoto", nota: mod ? mod : "Columna L vacía (por defecto Remoto)" };
}

// ==========================================
// LECTURA COMPLETA DEL ARCHIVO .XLSX
// ==========================================
async function procesarArchivoExcel(file) {
  if (!file) return;

  try {
    await db.asegurarSesion();
    actualizarIndicadorSesion();
  } catch (err) {
    alert(err.message);
    return;
  }

  const miUsuario = db.usuarioActual;
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });

  const encontrados = [];
  const hojasConDatos = new Set();
  const clavesUnicas = new Set(); // Evita duplicados exactos (misma fecha + mismo código) en una misma semana

  workbook.SheetNames.forEach(nombreHoja => {
    const sheet = workbook.Sheets[nombreHoja];
    const matriz = convertirHojaAMatrizDescombinada(sheet);
    if (!matriz || matriz.length < 2) return;

    const cols = detectarIndicesColumnas(matriz);
    let ultimaFechaValida = null;

    for (let r = cols.filaHeader + 1; r < matriz.length; r++) {
      const fila = matriz[r] || [];

      // Actualizar fecha si la celda trae una válida (si estaba combinada ya viene llena en todas sus filas)
      const fechaCelda = extraerFechaISO(fila[cols.idxFecha]);
      if (fechaCelda) {
        ultimaFechaValida = fechaCelda;
      }

      // Validar código INFRA
      const codRaw = String(fila[cols.idxCod] || "").trim();
      const matchCod = codRaw.match(/^(\d{4,6})$/);
      if (!matchCod) continue; // Ignora filas vacías, encabezados repetidos, "SEDE", "MINEDUCYT", etc.

      const codigo = matchCod[1];
      const ceOficial = mapaPorCodigo[codigo];
      if (!ceOficial) continue; // Ignora códigos que no existen en el catálogo oficial MINED

      // Filtrar EXCLUSIVAMENTE registros del usuario logueado
      const tecnicoRaw = fila[cols.idxTec];
      if (!coincideConMiUsuario(tecnicoRaw, miUsuario)) continue;

      const fechaFinal = fechaCelda || ultimaFechaValida;
      const { tipo, nota } = inferirTipoGestion(fila[cols.idxMod], fila[cols.idxRes]);

      // Evitar duplicar el mismo CE en la misma fecha si hicieron 2 actividades el mismo día
      const llaveUnica = `${fechaFinal || "SIN_FECHA"}_${codigo}_${tipo}`;
      if (clavesUnicas.has(llaveUnica)) continue;
      clavesUnicas.add(llaveUnica);

      hojasConDatos.add(nombreHoja);
      encontrados.push({
        hoja: nombreHoja,
        fecha: fechaFinal || "",
        codigo,
        nombre: ceOficial.nombre,
        ubicacion: `${ceOficial.departamento} · ${ceOficial.municipio} · ${ceOficial.distrito}`,
        notaExcel: nota,
        valido: Boolean(fechaFinal),
        tipo,
        estadoGuardado: null,
        mensajeGuardado: ""
      });
    }
  });

  listaCompletaExcel = encontrados;
  document.getElementById("nombreArchivoCargado").textContent =
    `📄 ${file.name} — ${encontrados.length} registros tuyos (${miUsuario}) en ${hojasConDatos.size} hoja(s).`;

  // Poblar selector de hojas/semanas
  filtroHojaExcel.innerHTML = `<option value="TODAS">Todas las hojas (${encontrados.length})</option>`;
  [...hojasConDatos].forEach(h => {
    const cant = encontrados.filter(x => x.hoja === h).length;
    const opt = document.createElement("option");
    opt.value = h;
    opt.textContent = `${h} (${cant})`;
    filtroHojaExcel.appendChild(opt);
  });

  document.getElementById("barraFiltrosExcel").style.display = encontrados.length > 0 ? "flex" : "none";
  aplicarFiltroVistaExcel();

  if (encontrados.length === 0) {
    mostrarToast(`No se encontraron filas asignadas a ${miUsuario} en este archivo.`);
  }
}

function aplicarFiltroVistaExcel() {
  const hojaSel = filtroHojaExcel.value;
  const ocultarExistentes = chkOcultarYaRegistrados.checked;

  listaLote = listaCompletaExcel.filter(item => {
    if (hojaSel !== "TODAS" && item.hoja !== hojaSel) return false;
    if (ocultarExistentes && item.fecha && verificarYaRegistradoEnFecha(item.codigo, item.tipo, item.fecha)) {
      return false;
    }
    return true;
  });

  panelLista.style.display = listaLote.length > 0 ? "block" : "none";
  renderListaVertical();
}

// ==========================================
// MODO 2: PEGADO RÁPIDO POR FECHA ÚNICA
// ==========================================
function extraerCodigosDesdeTexto(texto) {
  const lineas = texto.split(/\r?\n/);
  const codigosExtraidos = [];
  const vistos = new Set(listaLote.map(item => item.codigo));
  let duplicadosOmitidos = 0;

  lineas.forEach(linea => {
    const limpia = linea.trim();
    if (!limpia) return;
    const primeraColumna = limpia.split(/\t|,|;/)[0].trim();
    const match = primeraColumna.match(/\b(\d{4,6})\b/) || limpia.match(/\b(\d{4,6})\b/);

    if (match) {
      const codigo = match[1];
      if (vistos.has(codigo)) duplicadosOmitidos++;
      else {
        vistos.add(codigo);
        codigosExtraidos.push(codigo);
      }
    }
  });

  return { codigosExtraidos, duplicadosOmitidos };
}

function procesarTextoPegado() {
  const texto = textareaCodigos.value;
  const fechaElegida = inputFecha.value;
  if (!texto.trim()) {
    mostrarToast("Pega primero los códigos de los centros educativos.");
    return;
  }

  const { codigosExtraidos, duplicadosOmitidos } = extraerCodigosDesdeTexto(texto);
  if (codigosExtraidos.length === 0) {
    mostrarToast(duplicadosOmitidos > 0 ? "Esos códigos ya estaban en la lista." : "No se detectaron códigos válidos.");
    return;
  }

  codigosExtraidos.forEach(codigo => {
    const ce = mapaPorCodigo[codigo];
    listaLote.push({
      hoja: "Pegado manual",
      fecha: fechaElegida,
      codigo,
      nombre: ce ? ce.nombre : "Código no encontrado en catálogo MINED",
      ubicacion: ce ? `${ce.departamento} · ${ce.municipio} · ${ce.distrito}` : "Verifica el número de código",
      notaExcel: "Pegado manual",
      valido: Boolean(ce && fechaElegida),
      tipo: "remoto",
      estadoGuardado: null,
      mensajeGuardado: ""
    });
  });

  textareaCodigos.value = "";
  panelLista.style.display = "block";
  renderListaVertical();
}

function verificarYaRegistradoEnFecha(codigo, tipo, fecha) {
  if (!db.usuarioActual || !fecha) return false;
  const actual = db.getEstado(codigo);
  return actual.historial.some(item =>
    item.accion === tipo &&
    item.fecha === fecha &&
    (item.usuario || "").toLowerCase() === db.usuarioActual.toLowerCase()
  );
}

// ==========================================
// RENDER DE LISTA VERTICAL Y GUARDADO MASIVO
// ==========================================
function renderListaVertical() {
  if (listaLote.length === 0) {
    panelLista.style.display = "none";
    listaContenedor.innerHTML = "";
    return;
  }

  let totalRemotos = 0;
  let totalVisitados = 0;
  let totalInvalidos = 0;

  listaLote.forEach(item => {
    if (!item.valido) totalInvalidos++;
    else if (item.tipo === "visitado") totalVisitados++;
    else totalRemotos++;
  });

  resumenContadores.innerHTML = `
    <span class="pill-contador">Mostrando: ${listaLote.length}</span>
    <span class="pill-contador remoto">💻 Remotos: ${totalRemotos}</span>
    <span class="pill-contador visitado">✓ Visitados: ${totalVisitados}</span>
    ${totalInvalidos > 0 ? `<span class="pill-contador alerta">⚠️ Sin fecha/inválidos: ${totalInvalidos}</span>` : ""}
  `;

  listaContenedor.innerHTML = listaLote.map((item, idx) => {
    const yaExiste = item.valido && verificarYaRegistradoEnFecha(item.codigo, item.tipo, item.fecha);

    let claseFila = "fila-ce-masiva";
    if (!item.valido) claseFila += " no-encontrado";
    else if (item.estadoGuardado === "ok") claseFila += " guardado-ok";
    else if (item.tipo === "visitado") claseFila += " es-visitado";

    let badgeEstado = "";
    if (item.estadoGuardado === "ok") {
      badgeEstado = `<span class="tag-resultado-guardado" style="background:#dcfce7; color:#166534;">✅ Guardado</span>`;
    } else if (item.estadoGuardado === "duplicado") {
      badgeEstado = `<span class="tag-resultado-guardado" style="background:#fef3c7; color:#92400e;">⏭️ Ya existía</span>`;
    } else if (item.estadoGuardado === "error") {
      badgeEstado = `<span class="tag-resultado-guardado" style="background:#fee2e2; color:#991b1b;">❌ ${escaparHTML(item.mensajeGuardado)}</span>`;
    } else if (yaExiste) {
      badgeEstado = `<span class="tag-estado-previo">⚠️ Ya registrado en Firebase</span>`;
    }

    const fechaBadge = item.fecha
      ? `<span class="badge-fecha-item">${escaparHTML(item.fecha)}</span>`
      : `<span class="badge-fecha-item" style="background:#dc2626;">SIN FECHA</span>`;

    return `
      <div class="${claseFila}">
        <div class="info-ce-item">
          <div class="info-ce-top">
            ${fechaBadge}
            <span class="badge-cod">${escaparHTML(item.codigo)}</span>
            <span class="nombre-ce-txt">${escaparHTML(item.nombre)}</span>
            ${badgeEstado}
          </div>
          <div class="sub-ce-txt">${escaparHTML(item.ubicacion)} · <em>${escaparHTML(item.hoja)}</em></div>
        </div>
        <div class="controles-tipo">
          <button type="button"
                  class="btn-tipo ${item.tipo === 'remoto' ? 'activo-remoto' : ''}"
                  onclick="window.cambiarTipoItem(${idx}, 'remoto')">
            💻 Remoto
          </button>
          <button type="button"
                  class="btn-tipo ${item.tipo === 'visitado' ? 'activo-visitado' : ''}"
                  onclick="window.cambiarTipoItem(${idx}, 'visitado')">
            ✓ Visitado
          </button>
          <button type="button" class="btn-quitar" onclick="window.quitarItemLote(${idx})" title="Quitar de la lista">✕</button>
        </div>
      </div>
    `;
  }).join("");
}

window.cambiarTipoItem = (idx, nuevoTipo) => {
  if (!listaLote[idx]) return;
  listaLote[idx].tipo = nuevoTipo;
  listaLote[idx].estadoGuardado = null;
  renderListaVertical();
};

window.quitarItemLote = (idx) => {
  const eliminado = listaLote.splice(idx, 1)[0];
  if (eliminado && modoActual === "excel") {
    listaCompletaExcel = listaCompletaExcel.filter(x => x !== eliminado);
  }
  renderListaVertical();
};

async function guardarTodoElLote() {
  const validos = listaLote.filter(item => item.valido && item.fecha && item.estadoGuardado !== "ok");
  if (validos.length === 0) {
    alert("No hay registros válidos pendientes por guardar.");
    return;
  }

  try {
    await db.asegurarSesion();
    actualizarIndicadorSesion();
  } catch (err) {
    alert(err.message);
    return;
  }

  btnGuardarLote.disabled = true;
  boxProgreso.style.display = "block";

  let guardados = 0;
  let omitidos = 0;
  let errores = 0;

  for (let i = 0; i < validos.length; i++) {
    const item = validos[i];
    boxProgreso.textContent = `⏳ Guardando ${i + 1} de ${validos.length}: [${item.fecha}] ${item.codigo} (${item.tipo.toUpperCase()})...`;

    try {
      const opciones = item.tipo === "remoto" ? { mantenerVisitado: true } : {};
      await db.guardarEstado(item.codigo, item.tipo, item.fecha, opciones);
      item.estadoGuardado = "ok";
      guardados++;
    } catch (error) {
      const msg = error.message || "";
      if (msg.includes("Ya registraste")) {
        item.estadoGuardado = "duplicado";
        omitidos++;
      } else {
        item.estadoGuardado = "error";
        item.mensajeGuardado = msg;
        errores++;
      }
    }

    renderListaVertical();
  }

  btnGuardarLote.disabled = false;
  boxProgreso.innerHTML = `✅ Finalizado: <strong>${guardados}</strong> guardados · <strong>${omitidos}</strong> ya existían · <strong>${errores}</strong> errores.`;
  mostrarToast(`✅ ${guardados} gestiones guardadas`);
}

function escaparHTML(str) {
  const div = document.createElement("div");
  div.innerText = str || "";
  return div.innerHTML;
}

function mostrarToast(mensaje) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.innerText = mensaje;
  toast.className = "show";
  setTimeout(() => { toast.className = toast.className.replace("show", ""); }, 2600);
}

// ==========================================
// EVENTOS UI
// ==========================================
document.getElementById("tabModoExcel").addEventListener("click", () => {
  modoActual = "excel";
  document.getElementById("tabModoExcel").classList.add("activa");
  document.getElementById("tabModoPegar").classList.remove("activa");
  document.getElementById("seccionModoExcel").style.display = "block";
  document.getElementById("seccionModoPegar").style.display = "none";
  aplicarFiltroVistaExcel();
});

document.getElementById("tabModoPegar").addEventListener("click", () => {
  modoActual = "pegar";
  document.getElementById("tabModoPegar").classList.add("activa");
  document.getElementById("tabModoExcel").classList.remove("activa");
  document.getElementById("seccionModoExcel").style.display = "none";
  document.getElementById("seccionModoPegar").style.display = "block";
  listaLote = [];
  renderListaVertical();
});

const inputArchivoExcel = document.getElementById("inputArchivoExcel");
const zonaDrop = document.getElementById("zonaDropExcel");

document.getElementById("btnElegirExcel").addEventListener("click", () => inputArchivoExcel.click());
inputArchivoExcel.addEventListener("change", (e) => {
  if (e.target.files && e.target.files[0]) procesarArchivoExcel(e.target.files[0]);
});

zonaDrop.addEventListener("dragover", (e) => {
  e.preventDefault();
  zonaDrop.classList.add("dragover");
});
zonaDrop.addEventListener("dragleave", () => zonaDrop.classList.remove("dragover"));
zonaDrop.addEventListener("drop", (e) => {
  e.preventDefault();
  zonaDrop.classList.remove("dragover");
  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
    procesarArchivoExcel(e.dataTransfer.files[0]);
  }
});

filtroHojaExcel.addEventListener("change", aplicarFiltroVistaExcel);
chkOcultarYaRegistrados.addEventListener("change", aplicarFiltroVistaExcel);

document.getElementById("btnProcesarLista").addEventListener("click", procesarTextoPegado);
textareaCodigos.addEventListener("paste", () => setTimeout(procesarTextoPegado, 30));

inputFecha.addEventListener("change", () => {
  if (modoActual === "pegar") {
    listaLote.forEach(item => {
      item.fecha = inputFecha.value;
      item.valido = Boolean(mapaPorCodigo[item.codigo] && inputFecha.value);
    });
    renderListaVertical();
  }
});

document.getElementById("btnLimpiarTodo").addEventListener("click", () => {
  textareaCodigos.value = "";
  listaCompletaExcel = [];
  listaLote = [];
  inputArchivoExcel.value = "";
  document.getElementById("nombreArchivoCargado").textContent = "";
  document.getElementById("barraFiltrosExcel").style.display = "none";
  boxProgreso.style.display = "none";
  renderListaVertical();
});

btnGuardarLote.addEventListener("click", guardarTodoElLote);

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", iniciarCargaMasiva);
} else {
  iniciarCargaMasiva();
}