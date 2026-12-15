import { FirebaseManager } from './db/FirebaseManager.js';
import { MinedAPI } from './api/MinedAPI.js';

const db = new FirebaseManager();
const api = new MinedAPI();

let mapaPorCodigo = {};
// Estructura de cada ítem: { codigo, nombre, ubicacion, valido, tipo: 'remoto' | 'visitado', estadoGuardado: null | 'ok' | 'duplicado' | 'error', mensajeGuardado: '' }
let listaLote = [];

const estadoBanner = document.getElementById("estadoDiccionario");
const infoSesion = document.getElementById("infoSesionMasiva");
const inputFecha = document.getElementById("fechaLote");
const textareaCodigos = document.getElementById("textareaCodigos");
const panelLista = document.getElementById("panelListaMasiva");
const listaContenedor = document.getElementById("listaVerticalCEs");
const resumenContadores = document.getElementById("resumenContadores");
const btnGuardarLote = document.getElementById("btnGuardarLote");
const boxProgreso = document.getElementById("boxProgreso");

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

    estadoBanner.innerHTML = `<span class="estado-ok">✅ Listo (${catalogo.length} centros en catálogo nacional). Pega los códigos de Excel abajo.</span>`;
  } catch (error) {
    console.error("Error al iniciar carga masiva:", error);
    estadoBanner.innerHTML = `<span class="error">❌ Error al cargar datos iniciales: ${error.message}</span>`;
  }
}

function actualizarIndicadorSesion() {
  if (db.usuarioActual) {
    infoSesion.innerHTML = `👤 Sesión activa: <strong>${escaparHTML(db.usuarioActual)}</strong> · <a href="#" id="linkCerrarSesion" style="color:#dc2626; text-decoration:underline;">Cambiar usuario</a>`;
    document.getElementById("linkCerrarSesion")?.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("usuario_ce_mapa");
      db.usuarioActual = null;
      actualizarIndicadorSesion();
      renderListaVertical();
      mostrarToast("Sesión cerrada.");
    });
  } else {
    infoSesion.innerHTML = `🔒 Sin sesión iniciada (se pedirá tu usuario y PIN al guardar)`;
  }
}

// Extrae los códigos INFRA de 4 a 6 dígitos al inicio de cada línea pegada (soporta pegar 1 columna o varias columnas de Excel)
function extraerCodigosDesdeTexto(texto) {
  const lineas = texto.split(/\r?\n/);
  const codigosExtraidos = [];
  const vistos = new Set(listaLote.map(item => item.codigo));
  let duplicadosOmitidos = 0;

  lineas.forEach(linea => {
    const limpia = linea.trim();
    if (!limpia) return;

    // Toma la primera celda (separada por tabulación, coma o espacio) y busca el código numérico de 4-6 dígitos
    const primeraColumna = limpia.split(/\t|,|;/)[0].trim();
    const match = primeraColumna.match(/\b(\d{4,6})\b/) || limpia.match(/\b(\d{4,6})\b/);

    if (match) {
      const codigo = match[1];
      if (vistos.has(codigo)) {
        duplicadosOmitidos++;
      } else {
        vistos.add(codigo);
        codigosExtraidos.push(codigo);
      }
    }
  });

  return { codigosExtraidos, duplicadosOmitidos };
}

function procesarTextoPegado() {
  const texto = textareaCodigos.value;
  if (!texto.trim()) {
    mostrarToast("Pega primero los códigos de los centros educativos.");
    return;
  }

  const { codigosExtraidos, duplicadosOmitidos } = extraerCodigosDesdeTexto(texto);

  if (codigosExtraidos.length === 0) {
    if (duplicadosOmitidos > 0) {
      mostrarToast(`Esos ${duplicadosOmitidos} códigos ya estaban en la lista.`);
    } else {
      mostrarToast("No se detectaron códigos INFRA válidos (4 a 6 dígitos).");
    }
    return;
  }

  codigosExtraidos.forEach(codigo => {
    const ce = mapaPorCodigo[codigo];
    listaLote.push({
      codigo,
      nombre: ce ? ce.nombre : "Código no encontrado en catálogo MINED",
      ubicacion: ce ? `${ce.departamento} · ${ce.municipio} · ${ce.distrito}` : "Verifica el número de código",
      valido: Boolean(ce),
      tipo: "remoto", // Por defecto siempre remoto
      estadoGuardado: null,
      mensajeGuardado: ""
    });
  });

  textareaCodigos.value = "";
  panelLista.style.display = "block";
  renderListaVertical();

  const avisoDup = duplicadosOmitidos > 0 ? ` (${duplicadosOmitidos} repetidos omitidos)` : "";
  mostrarToast(`✅ ${codigosExtraidos.length} centros agregados${avisoDup}`);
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

function renderListaVertical() {
  if (listaLote.length === 0) {
    panelLista.style.display = "none";
    listaContenedor.innerHTML = "";
    return;
  }

  const fechaSeleccionada = inputFecha.value;
  let totalRemotos = 0;
  let totalVisitados = 0;
  let totalInvalidos = 0;

  listaLote.forEach(item => {
    if (!item.valido) totalInvalidos++;
    else if (item.tipo === "visitado") totalVisitados++;
    else totalRemotos++;
  });

  resumenContadores.innerHTML = `
    <span class="pill-contador">Total: ${listaLote.length}</span>
    <span class="pill-contador remoto">💻 Remotos: ${totalRemotos}</span>
    <span class="pill-contador visitado">✓ Visitados: ${totalVisitados}</span>
    ${totalInvalidos > 0 ? `<span class="pill-contador alerta">⚠️ No válidos: ${totalInvalidos}</span>` : ""}
  `;

  listaContenedor.innerHTML = listaLote.map((item, idx) => {
    const yaExiste = item.valido && verificarYaRegistradoEnFecha(item.codigo, item.tipo, fechaSeleccionada);

    let claseFila = "fila-ce-masiva";
    if (!item.valido) claseFila += " no-encontrado";
    else if (item.estadoGuardado === "ok") claseFila += " guardado-ok";
    else if (item.tipo === "visitado") claseFila += " es-visitado";

    let badgeEstado = "";
    if (item.estadoGuardado === "ok") {
      badgeEstado = `<span class="tag-resultado-guardado" style="background:#dcfce7; color:#166534;">✅ Guardado</span>`;
    } else if (item.estadoGuardado === "duplicado") {
      badgeEstado = `<span class="tag-resultado-guardado" style="background:#fef3c7; color:#92400e;">⏭️ Ya existía en esa fecha</span>`;
    } else if (item.estadoGuardado === "error") {
      badgeEstado = `<span class="tag-resultado-guardado" style="background:#fee2e2; color:#991b1b;">❌ ${escaparHTML(item.mensajeGuardado)}</span>`;
    } else if (yaExiste) {
      badgeEstado = `<span class="tag-estado-previo">⚠️ Ya registrado por ti el ${escaparHTML(fechaSeleccionada)}</span>`;
    }

    const controlesHTML = item.valido ? `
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
    ` : `
      <div class="controles-tipo">
        <button type="button" class="btn-quitar" onclick="window.quitarItemLote(${idx})" title="Quitar código inválido">✕ Quitar</button>
      </div>
    `;

    return `
      <div class="${claseFila}">
        <div class="info-ce-item">
          <div class="info-ce-top">
            <span class="badge-cod">${escaparHTML(item.codigo)}</span>
            <span class="nombre-ce-txt">${escaparHTML(item.nombre)}</span>
            ${badgeEstado}
          </div>
          <div class="sub-ce-txt">${escaparHTML(item.ubicacion)}</div>
        </div>
        ${controlesHTML}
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
  listaLote.splice(idx, 1);
  renderListaVertical();
};

async function guardarTodoElLote() {
  const fechaElegida = inputFecha.value;
  if (!fechaElegida) {
    alert("Selecciona una fecha antes de guardar.");
    return;
  }

  const validos = listaLote.filter(item => item.valido && item.estadoGuardado !== "ok");
  if (validos.length === 0) {
    alert("No hay centros válidos pendientes por guardar.");
    return;
  }

  try {
    // Asegura sesión una sola vez antes de empezar el bucle masivo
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
    boxProgreso.textContent = `⏳ Guardando ${i + 1} de ${validos.length}: ${item.codigo} (${item.tipo.toUpperCase()})...`;

    try {
      // Mantiene compatible al 100% con FirebaseManager.guardarEstado
      const opciones = item.tipo === "remoto" ? { mantenerVisitado: true } : {};
      await db.guardarEstado(item.codigo, item.tipo, fechaElegida, opciones);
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
  boxProgreso.innerHTML = `✅ Proceso finalizado para la fecha <strong>${escaparHTML(fechaElegida)}</strong>: <strong>${guardados}</strong> guardados · <strong>${omitidos}</strong> ya existían · <strong>${errores}</strong> errores.`;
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

// Eventos
document.getElementById("btnProcesarLista").addEventListener("click", procesarTextoPegado);

// Auto-procesar inmediatamente al pegar desde Excel en el textarea
textareaCodigos.addEventListener("paste", () => {
  setTimeout(procesarTextoPegado, 30);
});

inputFecha.addEventListener("change", renderListaVertical);

document.getElementById("btnTodosRemoto").addEventListener("click", () => {
  listaLote.forEach(item => {
    if (item.valido) {
      item.tipo = "remoto";
      item.estadoGuardado = null;
    }
  });
  renderListaVertical();
});

document.getElementById("btnLimpiarTodo").addEventListener("click", () => {
  textareaCodigos.value = "";
  listaLote = [];
  boxProgreso.style.display = "none";
  renderListaVertical();
});

btnGuardarLote.addEventListener("click", guardarTodoElLote);

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", iniciarCargaMasiva);
} else {
  iniciarCargaMasiva();
}