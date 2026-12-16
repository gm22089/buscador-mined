import { FirebaseManager } from './db/FirebaseManager.js';
import { MinedAPI } from './api/MinedAPI.js';

const db = new FirebaseManager();
const api = new MinedAPI();

let catalogoNacional = [];
let mapaPorCodigo = {};
let estadosDict = {}; // Diccionario devuelto por db.cargarEstadosIniciales()
let eventosBD = [];
let eventosFiltrados = [];
let seleccionadosSet = new Set();

// Referencias DOM
const estadoBanner = document.getElementById("estadoDiccionario");
const inputInicio = document.getElementById("fechaInicio");
const inputFin = document.getElementById("fechaFin");
const selUsuario = document.getElementById("filtroUsuario");
const selTipo = document.getElementById("filtroTipo");
const selDepto = document.getElementById("filtroDepto");
const selMuni = document.getElementById("filtroMuni");
const selDistrito = document.getElementById("filtroDistrito");

const barraEdicionLote = document.getElementById("barraEdicionLote");
const contadorSeleccionados = document.getElementById("contadorSeleccionados");
const chkSeleccionarTodos = document.getElementById("chkSeleccionarTodos");
const progresoEdicionLote = document.getElementById("progresoEdicionLote");

// ==========================================
// REGLAS DE COBERTURA PRESENCIAL Y REMOTA
// ==========================================
function esCuentaVisitado(r) {
  return r.accion === "visitado" || (r.accion === "intervenido" && r.desmontado);
}

function esCuentaRemoto(r) {
  return (
    r.accion === "remoto" ||
    (r.accion === "intervenido" && !r.desmontado) ||
    r.accion === "cerrado"
  );
}

// ==========================================
// FILTRO ESTRICTO: SOLO CENTROS EDUCATIVOS
// Excluye CBI, bodegas, sedes y departamentales
// ==========================================
function esCentroEducativoValido(ce) {
  if (!ce || !ce.codigo) return false;
  const codigo = String(ce.codigo).trim();

  // 1. Los códigos INFRA de centros educativos son solo numéricos (4 a 6 dígitos).
  // Descarta códigos administrativos como BOD_DDE02, BOD_SA_CSL, etc.
  if (!/^\d{4,6}$/.test(codigo)) return false;

  // 2. Normalizar nombre para detectar CBI, sedes, bodegas y oficinas
  const nombreNorm = (ce.nombre || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .trim();

  if (!nombreNorm) return false;

  const patronesExcluidos = [
    /^CBI\b/,                          // Empieza con CBI (ej. "CBI COLON")
    /\bC\.?\s*B\.?\s*I\.?\b/,          // C.B.I. o CBI como palabra suelta
    /\bCENTRO DE BIENESTAR INFANTIL\b/,
    /\bBODEGA\b/,
    /\bDIRECCION DEPARTAMENTAL\b/,
    /\bDDE\b/,
    /\bSEDE\b/,
    /\bOFICINA\b/,
    /\bMINEDUCYT\b/,
    /\bMINED\b/
  ];

  return !patronesExcluidos.some(rx => rx.test(nombreNorm));
}

function reconstruirEventosDesdeBD() {
  eventosBD = [];
  Object.keys(estadosDict || {}).forEach(codigo => {
    const info = db.getEstado(codigo);
    const ce = mapaPorCodigo[codigo];
    if (!ce) return;

    info.historial.forEach((item, idx) => {
      if (!item.accion || item.accion === "reiniciado" || item.accion === "normal") return;

      eventosBD.push({
        uid: `${codigo}__${idx}`,
        codigo,
        historialIndex: idx,
        nombre: ce.nombre,
        departamento: ce.departamento,
        municipio: ce.municipio,
        distrito: ce.distrito,
        accion: item.accion,
        desmontado: Boolean(item.desmontado),
        fecha: item.fecha || "",
        usuario: (item.usuario || "Sin usuario").trim(),
        registradoEn: item.registradoEn || ""
      });
    });
  });
}

async function iniciarEstadisticas() {
  try {
    const [dictCargado, catalogo] = await Promise.all([
      db.cargarEstadosIniciales(),
      api.obtenerCatalogoCompleto()
    ]);

    estadosDict = dictCargado || {};

    // Filtrar estrictamente centros educativos (fuera CBI, bodegas, sedes, departamentales)
    catalogoNacional = catalogo.filter(esCentroEducativoValido);
    mapaPorCodigo = {};
    catalogoNacional.forEach(ce => {
      mapaPorCodigo[ce.codigo] = ce;
    });

    reconstruirEventosDesdeBD();
    poblarFiltros();
    aplicarFiltros();

    estadoBanner.innerHTML = `<span class="estado-ok">✅ Datos sincronizados (${catalogoNacional.length} centros educativos reales · ${eventosBD.length} gestiones registradas).</span>`;
  } catch (error) {
    console.error("Error al iniciar estadísticas:", error);
    estadoBanner.innerHTML = `<span class="error">❌ Error al cargar estadísticas: ${error.message}</span>`;
  }
}

const jerarquiaOficial = api.obtenerJerarquiaOficial();

function poblarFiltros() {
  const valorPrevio = selUsuario.value;
  selUsuario.innerHTML = `<option value="TODOS">Todos los usuarios</option>`;

  const usuariosUnicos = [...new Set(eventosBD.map(r => r.usuario))].sort((a, b) => a.localeCompare(b, 'es'));
  usuariosUnicos.forEach(u => {
    const opt = document.createElement("option");
    opt.value = u;
    opt.textContent = u;
    selUsuario.appendChild(opt);
  });
  if (usuariosUnicos.includes(valorPrevio)) selUsuario.value = valorPrevio;

  if (selDepto.options.length <= 1) {
    const deptosOficiales = Object.keys(jerarquiaOficial).sort((a, b) => a.localeCompare(b, 'es'));
    deptosOficiales.forEach(d => {
      const opt = document.createElement("option");
      opt.value = d;
      opt.textContent = d;
      selDepto.appendChild(opt);
    });
    actualizarSelectorMunicipios();
  }
}

function actualizarSelectorMunicipios() {
  const deptoSeleccionado = selDepto.value;
  selMuni.innerHTML = `<option value="TODOS">Todos los municipios</option>`;

  let munisLista = [];
  if (deptoSeleccionado === "TODOS") {
    Object.values(jerarquiaOficial).forEach(munisObj => {
      munisLista.push(...Object.keys(munisObj));
    });
  } else if (jerarquiaOficial[deptoSeleccionado]) {
    munisLista = Object.keys(jerarquiaOficial[deptoSeleccionado]);
  }

  [...new Set(munisLista)].sort((a, b) => a.localeCompare(b, 'es')).forEach(m => {
    const opt = document.createElement("option");
    opt.value = m;
    opt.textContent = m;
    selMuni.appendChild(opt);
  });

  actualizarSelectorDistritos();
}

function actualizarSelectorDistritos() {
  const deptoSeleccionado = selDepto.value;
  const muniSeleccionado = selMuni.value;
  selDistrito.innerHTML = `<option value="TODOS">Todos los distritos</option>`;

  let distritosLista = [];
  const deptosIterar = deptoSeleccionado === "TODOS"
    ? Object.keys(jerarquiaOficial)
    : (jerarquiaOficial[deptoSeleccionado] ? [deptoSeleccionado] : []);

  deptosIterar.forEach(dep => {
    const munisObj = jerarquiaOficial[dep];
    if (muniSeleccionado === "TODOS") {
      Object.values(munisObj).forEach(dists => distritosLista.push(...dists));
    } else if (munisObj[muniSeleccionado]) {
      distritosLista.push(...munisObj[muniSeleccionado]);
    }
  });

  [...new Set(distritosLista)].sort((a, b) => a.localeCompare(b, 'es')).forEach(dist => {
    const opt = document.createElement("option");
    opt.value = dist;
    opt.textContent = dist;
    selDistrito.appendChild(opt);
  });
}

function aplicarFiltros() {
  const fInicio = inputInicio.value;
  const fFin = inputFin.value;
  const uSel = selUsuario.value;
  const tSel = selTipo.value;
  const dSel = selDepto.value;
  const mSel = selMuni.value;
  const distSel = selDistrito.value;

  seleccionadosSet.clear();
  chkSeleccionarTodos.checked = false;

  eventosFiltrados = eventosBD.filter(r => {
    if (fInicio && (!r.fecha || r.fecha < fInicio)) return false;
    if (fFin && (!r.fecha || r.fecha > fFin)) return false;
    if (uSel !== "TODOS" && r.usuario !== uSel) return false;
    if (tSel !== "TODOS") {
      if (tSel === "desmontado") {
        if (!r.desmontado) return false;
      } else if (r.accion !== tSel) {
        return false;
      }
    }
    if (dSel !== "TODOS" && r.departamento !== dSel) return false;
    if (mSel !== "TODOS" && r.municipio !== mSel) return false;
    if (distSel !== "TODOS" && r.distrito !== distSel) return false;
    return true;
  });

  const catalogoFiltrado = catalogoNacional.filter(c => {
    if (dSel !== "TODOS" && c.departamento !== dSel) return false;
    if (mSel !== "TODOS" && c.municipio !== mSel) return false;
    if (distSel !== "TODOS" && c.distrito !== distSel) return false;
    return true;
  });

  renderKPIs(catalogoFiltrado, eventosFiltrados);
  renderTablaUsuarios(eventosFiltrados);
  renderTablaDepartamentos(catalogoFiltrado, eventosFiltrados);
  renderTablaMunicipios(catalogoFiltrado, eventosFiltrados);
  renderTablaDistritos(catalogoFiltrado, eventosFiltrados);
  renderTablaDetalle(eventosFiltrados);
  actualizarBarraEdicion();
}

function renderKPIs(catalogoBase, filtrados) {
  const totalCE = catalogoBase.length;

  const eventosVisitaCob = filtrados.filter(esCuentaVisitado);
  const cesUnicosVisitados = new Set(eventosVisitaCob.map(r => r.codigo)).size;
  const pctVisitados = totalCE > 0 ? ((cesUnicosVisitados / totalCE) * 100).toFixed(2) : "0.00";

  const eventosRemotoCob = filtrados.filter(esCuentaRemoto);
  const cesUnicosRemoto = new Set(eventosRemotoCob.map(r => r.codigo)).size;
  const pctRemotos = totalCE > 0 ? ((cesUnicosRemoto / totalCE) * 100).toFixed(2) : "0.00";

  const intervenidos = filtrados.filter(r => r.accion === "intervenido").length;
  const desmontados = filtrados.filter(r => r.desmontado).length;
  const cerrados = filtrados.filter(r => r.accion === "cerrado").length;

  document.getElementById("kpiTotal").textContent = totalCE.toLocaleString();

  document.getElementById("kpiVisitados").textContent = cesUnicosVisitados.toLocaleString();
  document.getElementById("kpiVisitadosDetalle").textContent =
    `${pctVisitados}% cobertura · ${eventosVisitaCob.length} gestiones (incl. desmontados)`;

  document.getElementById("kpiRemotos").textContent = cesUnicosRemoto.toLocaleString();
  document.getElementById("kpiRemotosDetalle").textContent =
    `${pctRemotos}% cobertura · ${eventosRemotoCob.length} gestiones (incl. interv. sin desmontar y cerrados)`;

  document.getElementById("kpiOtros").textContent = intervenidos.toLocaleString();
  document.getElementById("kpiOtrosDetalle").textContent = `${desmontados} desmontados · ${cerrados} cerrados`;
}

function renderTablaUsuarios(filtrados) {
  const tbody = document.getElementById("tbodyUsuarios");
  const mapaUsuarios = {};

  filtrados.forEach(r => {
    if (!mapaUsuarios[r.usuario]) {
      mapaUsuarios[r.usuario] = {
        nombre: r.usuario,
        visitado: 0,
        remoto: 0,
        intervenido: 0,
        desmontado: 0,
        cerrado: 0,
        cesUnicos: new Set(),
        total: 0
      };
    }

    const u = mapaUsuarios[r.usuario];
    if (r.accion === "visitado") u.visitado++;
    if (r.accion === "remoto") u.remoto++;
    if (r.accion === "intervenido") u.intervenido++;
    if (r.desmontado) u.desmontado++;
    if (r.accion === "cerrado") u.cerrado++;

    u.cesUnicos.add(r.codigo);
    u.total++;
  });

  const lista = Object.values(mapaUsuarios).sort((a, b) => b.total - a.total);

  if (!lista.length) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:#64748b;">Sin registros en el rango seleccionado</td></tr>`;
    return;
  }

  tbody.innerHTML = lista.map(u => `
    <tr>
      <td><strong>${escaparHTML(u.nombre)}</strong></td>
      <td><span class="pill-estado pill-visitado">${u.visitado}</span></td>
      <td><span class="pill-estado pill-remoto">${u.remoto}</span></td>
      <td><span class="pill-estado pill-intervenido">${u.intervenido}</span></td>
      <td><span class="pill-estado pill-desmontado">${u.desmontado}</span></td>
      <td><span class="pill-estado pill-cerrado">${u.cerrado}</span></td>
      <td><strong>${u.cesUnicos.size}</strong></td>
      <td><strong>${u.total}</strong></td>
    </tr>
  `).join("");
}

function renderCeldaCobertura(cant, total, esRemoto = false) {
  const pct = total > 0 ? ((cant / total) * 100).toFixed(1) : "0.0";
  const claseBarra = esRemoto ? "barra-progreso-fill remoto" : "barra-progreso-fill";
  return `
    <td>
      <div style="display:flex; justify-content:space-between; font-size:12px;">
        <strong>${pct}%</strong>
        <span style="color:#64748b;">${cant}/${total}</span>
      </div>
      <div class="barra-progreso"><div class="${claseBarra}" style="width:${Math.min(pct, 100)}%"></div></div>
    </td>
  `;
}

function renderTablaDepartamentos(catalogoBase, filtrados) {
  const tbody = document.getElementById("tbodyDeptos");
  const stats = {};

  catalogoBase.forEach(c => {
    if (!stats[c.departamento]) {
      stats[c.departamento] = { nombre: c.departamento, total: 0, visitadosSet: new Set(), remotosSet: new Set() };
    }
    stats[c.departamento].total++;
  });

  filtrados.forEach(r => {
    const item = stats[r.departamento];
    if (!item) return;
    if (esCuentaVisitado(r)) item.visitadosSet.add(r.codigo);
    if (esCuentaRemoto(r)) item.remotosSet.add(r.codigo);
  });

  const lista = Object.values(stats).sort((a, b) =>
    ((b.visitadosSet.size + b.remotosSet.size) / b.total) - ((a.visitadosSet.size + a.remotosSet.size) / a.total)
  );

  tbody.innerHTML = lista.map(d => `
    <tr>
      <td><strong>${escaparHTML(d.nombre)}</strong></td>
      ${renderCeldaCobertura(d.visitadosSet.size, d.total, false)}
      ${renderCeldaCobertura(d.remotosSet.size, d.total, true)}
    </tr>
  `).join("");
}

function renderTablaMunicipios(catalogoBase, filtrados) {
  const tbody = document.getElementById("tbodyMunicipios");
  const stats = {};

  catalogoBase.forEach(c => {
    const key = `${c.departamento}|${c.municipio}`;
    if (!stats[key]) {
      stats[key] = { municipio: c.municipio, depto: c.departamento, total: 0, visitadosSet: new Set(), remotosSet: new Set() };
    }
    stats[key].total++;
  });

  filtrados.forEach(r => {
    const key = `${r.departamento}|${r.municipio}`;
    const item = stats[key];
    if (!item) return;
    if (esCuentaVisitado(r)) item.visitadosSet.add(r.codigo);
    if (esCuentaRemoto(r)) item.remotosSet.add(r.codigo);
  });

  const lista = Object.values(stats).sort((a, b) =>
    ((b.visitadosSet.size + b.remotosSet.size) / b.total) - ((a.visitadosSet.size + a.remotosSet.size) / a.total)
  );

  tbody.innerHTML = lista.map(m => `
    <tr>
      <td><strong>${escaparHTML(m.municipio)}</strong> <span style="font-size:11px; color:#64748b;">(${escaparHTML(m.depto)})</span></td>
      ${renderCeldaCobertura(m.visitadosSet.size, m.total, false)}
      ${renderCeldaCobertura(m.remotosSet.size, m.total, true)}
    </tr>
  `).join("");
}

function renderTablaDistritos(catalogoBase, filtrados) {
  const tbody = document.getElementById("tbodyDistritos");
  const stats = {};

  catalogoBase.forEach(c => {
    const key = `${c.departamento}|${c.municipio}|${c.distrito}`;
    if (!stats[key]) {
      stats[key] = { distrito: c.distrito, municipio: c.municipio, depto: c.departamento, total: 0, visitadosSet: new Set(), remotosSet: new Set() };
    }
    stats[key].total++;
  });

  filtrados.forEach(r => {
    const key = `${r.departamento}|${r.municipio}|${r.distrito}`;
    const item = stats[key];
    if (!item) return;
    if (esCuentaVisitado(r)) item.visitadosSet.add(r.codigo);
    if (esCuentaRemoto(r)) item.remotosSet.add(r.codigo);
  });

  const lista = Object.values(stats).sort((a, b) =>
    ((b.visitadosSet.size + b.remotosSet.size) / b.total) - ((a.visitadosSet.size + a.remotosSet.size) / a.total)
  );

  tbody.innerHTML = lista.map(dist => `
    <tr>
      <td><strong>${escaparHTML(dist.distrito)}</strong> <span style="font-size:11px; color:#64748b;">(${escaparHTML(dist.municipio)})</span></td>
      ${renderCeldaCobertura(dist.visitadosSet.size, dist.total, false)}
      ${renderCeldaCobertura(dist.remotosSet.size, dist.total, true)}
    </tr>
  `).join("");
}

function formatearPillGestion(r) {
  if (r.accion === "visitado") return `<span class="pill-estado pill-visitado">✓ VISITADO</span>`;
  if (r.accion === "remoto") return `<span class="pill-estado pill-remoto">💻 REMOTO</span>`;
  if (r.accion === "intervenido") return `<span class="pill-estado pill-intervenido">🟠 INTERVENIDO</span>`;
  if (r.accion === "cerrado") return `<span class="pill-estado pill-cerrado">🔴 CERRADO</span>`;
  return `<span class="pill-estado pill-normal">${escaparHTML(r.accion.toUpperCase())}</span>`;
}

function renderTablaDetalle(filtrados) {
  const tbody = document.getElementById("tbodyDetalle");
  document.getElementById("totalDetalle").textContent = filtrados.length;

  if (!filtrados.length) {
    tbody.innerHTML = `<tr><td colspan="11" style="text-align:center; color:#64748b;">No hay gestiones para los filtros seleccionados.</td></tr>`;
    return;
  }

  const ordenados = [...filtrados].sort((a, b) => {
    const cmpFecha = b.fecha.localeCompare(a.fecha);
    if (cmpFecha !== 0) return cmpFecha;
    return b.registradoEn.localeCompare(a.registradoEn);
  });

  tbody.innerHTML = ordenados.map(r => {
    const marcado = seleccionadosSet.has(r.uid);
    return `
      <tr class="${marcado ? 'fila-seleccionada' : ''}" id="fila_${r.uid}">
        <td style="text-align:center;">
          <input type="checkbox" class="chk-fila-gestion" data-uid="${r.uid}" ${marcado ? 'checked' : ''}>
        </td>
        <td><a href="index.html?ce=${encodeURIComponent(r.codigo)}" target="_blank" style="font-weight:700; color:#1b365d;">${escaparHTML(r.codigo)}</a></td>
        <td>${escaparHTML(r.nombre)}</td>
        <td>${escaparHTML(r.departamento)}</td>
        <td>${escaparHTML(r.municipio)}</td>
        <td>${escaparHTML(r.distrito)}</td>
        <td>${formatearPillGestion(r)}</td>
        <td>${r.desmontado ? `<span class="pill-estado pill-desmontado">🔧 SÍ</span>` : `<span style="color:#94a3b8;">No</span>`}</td>
        <td>${escaparHTML(r.fecha)}</td>
        <td><strong>${escaparHTML(r.usuario)}</strong></td>
        <td style="text-align:center;">
          <button type="button" class="btn-borrar-fila" onclick="window.eliminarRegistroUnico('${r.uid}')" title="Eliminar este registro">🗑️ Borrar</button>
        </td>
      </tr>
    `;
  }).join("");

  tbody.querySelectorAll(".chk-fila-gestion").forEach(chk => {
    chk.addEventListener("change", (e) => {
      const uid = e.target.dataset.uid;
      const fila = document.getElementById(`fila_${uid}`);
      if (e.target.checked) {
        seleccionadosSet.add(uid);
        fila?.classList.add("fila-seleccionada");
      } else {
        seleccionadosSet.delete(uid);
        fila?.classList.remove("fila-seleccionada");
        chkSeleccionarTodos.checked = false;
      }
      actualizarBarraEdicion();
    });
  });
}

function actualizarBarraEdicion() {
  const cant = seleccionadosSet.size;
  if (cant > 0) {
    barraEdicionLote.classList.add("visible");
    contadorSeleccionados.textContent = `${cant} registro(s) seleccionado(s)`;
  } else {
    barraEdicionLote.classList.remove("visible");
  }
}

// ==========================================
// RECALCULAR Y GUARDAR CAMBIOS EN FIREBASE
// ==========================================
function calcularEstadoResumenDesdeHistorial(historial) {
  const activos = historial.filter(h => h.accion && h.accion !== "reiniciado" && h.accion !== "normal");
  if (activos.length === 0) {
    return {
      estado: "normal",
      desmontado: false,
      fechaVisita: null,
      usuario: db.usuarioActual || "Sistema"
    };
  }

  const ultimo = activos[activos.length - 1];
  const tieneVisitado = activos.some(h => h.accion === "visitado");
  let estadoFinal = ultimo.accion;
  if (tieneVisitado && estadoFinal === "remoto") {
    estadoFinal = "visitado";
  }

  return {
    estado: estadoFinal,
    desmontado: Boolean(ultimo.desmontado),
    fechaVisita: ultimo.fecha || null,
    usuario: ultimo.usuario || db.usuarioActual || "Sistema"
  };
}

async function ejecutarOperacionEnFirestore(uidsObjetivo, modoOperacion, opciones = {}) {
  if (!uidsObjetivo.length) return;

  try {
    await db.asegurarSesion();
  } catch (err) {
    alert(err.message);
    return;
  }

  // Agrupar índices por código de escuela para escribir 1 sola vez por CE en Firestore
  const mapaPorCE = {};
  uidsObjetivo.forEach(uid => {
    const ev = eventosBD.find(x => x.uid === uid);
    if (!ev) return;
    if (!mapaPorCE[ev.codigo]) mapaPorCE[ev.codigo] = [];
    mapaPorCE[ev.codigo].push(ev.historialIndex);
  });

  const codigosAfectados = Object.keys(mapaPorCE);
  progresoEdicionLote.style.display = "block";

  let procesados = 0;
  for (const codigo of codigosAfectados) {
    procesados++;
    progresoEdicionLote.textContent = `⏳ Actualizando Firebase (${procesados} de ${codigosAfectados.length} centros educativos)...`;

    const indices = new Set(mapaPorCE[codigo]);
    const infoActual = db.getEstado(codigo);
    let nuevoHistorial = [...infoActual.historial];

    if (modoOperacion === "eliminar") {
      nuevoHistorial = nuevoHistorial.filter((_, idx) => !indices.has(idx));
    } else if (modoOperacion === "modificar") {
      nuevoHistorial = nuevoHistorial.map((item, idx) => {
        if (!indices.has(idx)) return item;
        const actualizado = { ...item };
        if (opciones.nuevoTipo) {
          actualizado.accion = opciones.nuevoTipo;
          if (opciones.nuevoTipo !== "intervenido") actualizado.desmontado = false;
        }
        if (opciones.nuevaFecha) {
          actualizado.fecha = opciones.nuevaFecha;
        }
        return actualizado;
      });
    }

    const resumen = calcularEstadoResumenDesdeHistorial(nuevoHistorial);
    const payload = {
      estado: resumen.estado,
      desmontado: resumen.desmontado,
      fechaVisita: resumen.fechaVisita,
      usuario: resumen.usuario,
      historial: nuevoHistorial,
      ultimaActualizacion: firebase.firestore.FieldValue.serverTimestamp()
    };

    await db.db.collection("centros_educativos").doc(String(codigo)).set(payload, { merge: true });

    // Actualizar memoria y caché local inmediatamente
    db.estadosCE[codigo] = {
      estado: resumen.estado,
      desmontado: resumen.desmontado,
      fechaVisita: resumen.fechaVisita,
      usuario: resumen.usuario,
      historial: nuevoHistorial
    };
  }

  db.guardarCacheLocal();
  reconstruirEventosDesdeBD();
  poblarFiltros();
  aplicarFiltros();

  progresoEdicionLote.textContent = `✅ Operación completada en ${codigosAfectados.length} centro(s) educativo(s).`;
  setTimeout(() => { progresoEdicionLote.style.display = "none"; }, 3500);
}

window.eliminarRegistroUnico = async (uid) => {
  const ev = eventosBD.find(x => x.uid === uid);
  if (!ev) return;
  const confirmar = confirm(`¿Eliminar el registro [${ev.accion.toUpperCase()}] del ${ev.fecha} en ${ev.codigo} - ${ev.nombre}?`);
  if (!confirmar) return;

  await ejecutarOperacionEnFirestore([uid], "eliminar");
};

document.getElementById("btnEliminarSeleccionados").addEventListener("click", async () => {
  const uids = [...seleccionadosSet];
  if (!uids.length) return;
  const confirmar = confirm(`¿Seguro que deseas ELIMINAR PERMANENTEMENTE ${uids.length} registro(s) seleccionado(s) de Firebase?`);
  if (!confirmar) return;

  await ejecutarOperacionEnFirestore(uids, "eliminar");
});

document.getElementById("btnAplicarCambiosLote").addEventListener("click", async () => {
  const uids = [...seleccionadosSet];
  if (!uids.length) return;

  const nuevoTipo = document.getElementById("selectNuevoTipoLote").value;
  const nuevaFecha = document.getElementById("inputNuevaFechaLote").value;

  if (!nuevoTipo && !nuevaFecha) {
    alert("Selecciona un nuevo tipo de gestión o una nueva fecha para aplicar.");
    return;
  }

  const confirmar = confirm(`¿Actualizar ${uids.length} registro(s) seleccionado(s) en Firebase?`);
  if (!confirmar) return;

  await ejecutarOperacionEnFirestore(uids, "modificar", { nuevoTipo, nuevaFecha });
  document.getElementById("selectNuevoTipoLote").value = "";
  document.getElementById("inputNuevaFechaLote").value = "";
});

chkSeleccionarTodos.addEventListener("change", (e) => {
  const marcar = e.target.checked;
  seleccionadosSet.clear();
  if (marcar) {
    eventosFiltrados.forEach(r => seleccionadosSet.add(r.uid));
  }
  renderTablaDetalle(eventosFiltrados);
  actualizarBarraEdicion();
});

function exportarCSV() {
  if (!eventosFiltrados.length) return alert("No hay datos filtrados para exportar.");

  const headers = ["INFRA", "Centro Educativo", "Departamento", "Municipio", "Distrito", "Gestion", "Desmontado", "Fecha", "Tecnico"];
  const filas = eventosFiltrados.map(r => [
    r.codigo,
    `"${r.nombre.replace(/"/g, '""')}"`,
    `"${r.departamento}"`,
    `"${r.municipio}"`,
    `"${r.distrito}"`,
    r.accion.toUpperCase(),
    r.desmontado ? "SI" : "NO",
    r.fecha,
    `"${r.usuario}"`
  ].join(","));

  const csv = "\uFEFF" + [headers.join(","), ...filas].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `estadisticas_mined_${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function escaparHTML(str) {
  const div = document.createElement("div");
  div.innerText = str || "";
  return div.innerHTML;
}

selDepto.addEventListener("change", () => {
  actualizarSelectorMunicipios();
  aplicarFiltros();
});
selMuni.addEventListener("change", () => {
  actualizarSelectorDistritos();
  aplicarFiltros();
});
selDistrito.addEventListener("change", aplicarFiltros);
selTipo.addEventListener("change", aplicarFiltros);
selUsuario.addEventListener("change", aplicarFiltros);

document.getElementById("btnFiltrar").addEventListener("click", aplicarFiltros);
document.getElementById("btnLimpiar").addEventListener("click", () => {
  inputInicio.value = "";
  inputFin.value = "";
  selUsuario.value = "TODOS";
  selTipo.value = "TODOS";
  selDepto.value = "TODOS";
  actualizarSelectorMunicipios();
  aplicarFiltros();
});
document.getElementById("btnExportarCSV").addEventListener("click", exportarCSV);

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", iniciarEstadisticas);
} else {
  iniciarEstadisticas();
}