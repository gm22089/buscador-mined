const ESTRUCTURA_TERRITORIAL = {
  "AHUACHAPAN": {
    "AHUACHAPAN NORTE": ["ATIQUIZAYA", "EL REFUGIO", "SAN LORENZO", "TURIN"],
    "AHUACHAPAN CENTRO": ["AHUACHAPAN", "APANECA", "CONCEPCION DE ATACO", "TACUBA"],
    "AHUACHAPAN SUR": ["GUAYMANGO", "JUJUTLA", "SAN FRANCISCO MENENDEZ", "SAN PEDRO PUXTLA"]
  },
  "SAN SALVADOR": {
    "SAN SALVADOR NORTE": ["AGUILARES", "EL PAISNAL", "GUAZAPA"],
    "SAN SALVADOR OESTE": ["APOPA", "NEJAPA"],
    "SAN SALVADOR ESTE": ["ILOPANGO", "SAN MARTIN", "SOYAPANGO", "TONACATEPEQUE"],
    "SAN SALVADOR CENTRO": ["AYUTUXTEPEQUE", "MEJICANOS", "SAN SALVADOR", "CUSCATANCINGO", "CIUDAD DELGADO"],
    "SAN SALVADOR SUR": ["PANCHIMALCO", "ROSARIO DE MORA", "SAN MARCOS", "SANTO TOMAS", "SANTIAGO TEXACUANGOS"]
  },
  "LA LIBERTAD": {
    "LA LIBERTAD NORTE": ["QUEZALTEPEQUE", "SAN MATIAS", "SAN PABLO TACACHICO"],
    "LA LIBERTAD CENTRO": ["SAN JUAN OPICO", "CIUDAD ARCE"],
    "LA LIBERTAD OESTE": ["COLON", "JAYAQUE", "SACACOYO", "TEPECOYO", "TALNIQUE"],
    "LA LIBERTAD ESTE": ["ANTIGUO CUSCATLAN", "HUIZUCAR", "NUEVO CUSCATLAN", "SAN JOSE VILLANUEVA", "ZARAGOZA"],
    "LA LIBERTAD COSTA": ["CHILTIUPAN", "JICALAPA", "LA LIBERTAD", "TAMANIQUE", "TEOTEPEQUE"],
    "LA LIBERTAD SUR": ["COMASAGUA", "SANTA TECLA"]
  },
  "CHALATENANGO": {
    "CHALATENANGO NORTE": ["LA PALMA", "CITALA", "SAN IGNACIO"],
    "CHALATENANGO CENTRO": ["NUEVA CONCEPCION", "TEJUTLA", "LA REINA", "AGUA CALIENTE", "DULCE NOMBRE DE MARIA", "EL PARAISO", "SAN FRANCISCO MORAZAN", "SAN RAFAEL", "SANTA RITA", "SAN FERNANDO"],
    "CHALATENANGO SUR": ["CHALATENANGO", "ARCATAO", "AZACUALPA", "COMALAPA", "CONCEPCION QUEZALTEPEQUE", "EL CARRIZAL", "LA LAGUNA", "LAS VUELTAS", "NOMBRE DE JESUS", "NUEVA TRINIDAD", "OJOS DE AGUA", "POTONICO", "SAN ANTONIO DE LA CRUZ", "SAN ANTONIO LOS RANCHOS", "SAN FRANCISCO LEMPA", "SAN ISIDRO LABRADOR", "SAN JOSE CANCASQUE", "SAN MIGUEL DE MERCEDES", "SAN JOSE LAS FLORES", "SAN LUIS DEL CARMEN"]
  },
  "CUSCATLAN": {
    "CUSCATLAN NORTE": ["SUCHITOTO", "SAN JOSE GUAYABAL", "ORATORIO DE CONCEPCION", "SAN BARTOLOME PERULAPIA", "SAN PEDRO PERULAPAN"],
    "CUSCATLAN SUR": ["COJUTEPEQUE", "SAN RAFAEL CEDROS", "CANDELARIA", "MONTE SAN JUAN", "EL CARMEN", "SAN CRISTOBAL", "SANTA CRUZ MICHAPA", "SAN RAMON", "EL ROSARIO", "SANTA CRUZ ANALQUITO", "TENANCINGO"]
  },
  "CABANAS": {
    "CABANAS ESTE": ["SENSUNTEPEQUE", "VICTORIA", "DOLORES", "GUACOTECTI", "SAN ISIDRO"],
    "CABANAS OESTE": ["ILOBASCO", "TEJUTEPEQUE", "JUTIAPA", "CINQUERA"]
  },
  "LA PAZ": {
    "LA PAZ OESTE": ["CUYULTITAN", "OLOCUILTA", "SAN JUAN TALPA", "SAN LUIS TALPA", "SAN PEDRO MASAHUAT", "TAPALHUACA", "SAN FRANCISCO CHINAMECA"],
    "LA PAZ CENTRO": ["EL ROSARIO", "JERUSALEN", "MERCEDES LA CEIBA", "PARAISO DE OSORIO", "SAN ANTONIO MASAHUAT", "SAN EMIGDIO", "SAN JUAN TEPEZONTES", "SAN LUIS LA HERRADURA", "SAN MIGUEL TEPEZONTES", "SAN PEDRO NONUALCO", "SANTA MARIA OSTUMA", "SANTIAGO NONUALCO"],
    "LA PAZ ESTE": ["SAN JUAN NONUALCO", "SAN RAFAEL OBRAJUELO", "ZACATECOLUCA"]
  },
  "LA UNION": {
    "LA UNION NORTE": ["ANAMOROS", "BOLIVAR", "CONCEPCION DE ORIENTE", "EL SAUCE", "LISLIQUE", "NUEVA ESPARTA", "PASAQUINA", "POLOROS", "SAN JOSE LA FUENTE", "SANTA ROSA DE LIMA"],
    "LA UNION SUR": ["CONCHAGUA", "EL CARMEN", "INTIPUCA", "LA UNION", "MEANGUERA DEL GOLFO", "SAN ALEJO", "YAYANTIQUE", "YUCUAIQUIN"]
  },
  "USULUTAN": {
    "USULUTAN NORTE": ["SANTIAGO DE MARIA", "ALEGRIA", "BERLIN", "MERCEDES UMANA", "JUCUAPA", "EL TRIUNFO", "ESTANZUELAS", "SAN BUENAVENTURA", "NUEVA GRANADA"],
    "USULUTAN ESTE": ["USULUTAN", "JUCUARAN", "SAN DIONISIO", "CONCEPCION BATRES", "SANTA MARIA", "OZATLAN", "TECAPAN", "SANTA ELENA", "CALIFORNIA", "EREGUAYQUIN"],
    "USULUTAN OESTE": ["JIQUILISCO", "PUERTO EL TRIUNFO", "SAN AGUSTIN", "SAN FRANCISCO JAVIER"]
  },
  "SONSONATE": {
    "SONSONATE NORTE": ["JUAYUA", "NAHUIZALCO", "SALCOATITAN", "SANTA CATARINA MASAHUAT"],
    "SONSONATE CENTRO": ["SONSONATE", "SONZACATE", "NAHULINGO", "SAN ANTONIO DEL MONTE", "SANTO DOMINGO DE GUZMAN"],
    "SONSONATE ESTE": ["IZALCO", "ARMENIA", "CALUCO", "SAN JULIAN", "CUISNAHUAT", "SANTA ISABEL ISHUATAN"],
    "SONSONATE OESTE": ["ACAJUTLA"]
  },
  "SANTA ANA": {
    "SANTA ANA NORTE": ["MASAHUAT", "METAPAN", "SANTA ROSA GUACHIPILIN", "TEXISTEPEQUE"],
    "SANTA ANA CENTRO": ["SANTA ANA"],
    "SANTA ANA ESTE": ["COATEPEQUE", "EL CONGO"],
    "SANTA ANA OESTE": ["CANDELARIA DE LA FRONTERA", "CHALCHUAPA", "EL PORVENIR", "SAN ANTONIO PAJONAL", "SAN SEBASTIAN SALITRILLO", "SANTIAGO DE LA FRONTERA"]
  },
  "SAN VICENTE": {
    "SAN VICENTE NORTE": ["APASTEPEQUE", "SANTA CLARA", "SAN ILDEFONSO", "SAN ESTEBAN CATARINA", "SAN SEBASTIAN", "SAN LORENZO", "SANTO DOMINGO"],
    "SAN VICENTE SUR": ["SAN VICENTE", "GUADALUPE", "VERAPAZ", "TEPETITAN", "TECOLUCA", "SAN CAYETANO ISTEPEQUE"]
  },
  "SAN MIGUEL": {
    "SAN MIGUEL NORTE": ["CIUDAD BARRIOS", "SESORI", "NUEVO EDEN DE SAN JUAN", "SAN GERARDO", "SAN LUIS DE LA REINA", "CAROLINA", "SAN ANTONIO DEL MOSCO", "CHAPELTIQUE"],
    "SAN MIGUEL CENTRO": ["SAN MIGUEL", "COMACARAN", "ULUAZAPA", "MONCAGUA", "QUELEPA", "CHIRILAGUA"],
    "SAN MIGUEL OESTE": ["CHINAMECA", "NUEVA GUADALUPE", "LOLOTIQUE", "SAN JORGE", "SAN RAFAEL ORIENTE", "EL TRANSITO"]
  },
  "MORAZAN": {
    "MORAZAN NORTE": ["ARAMBALA", "CACAOPERA", "CORINTO", "EL ROSARIO", "JOATECA", "JOCOAITIQUE", "MEANGUERA", "PERQUIN", "SAN FERNANDO", "SAN ISIDRO", "TOROLA"],
    "MORAZAN SUR": ["CHILANGA", "DELICIAS DE CONCEPCION", "EL DIVISADERO", "GUALOCOCTI", "GUATAJIAGUA", "JOCORO", "LOLOTIQUILLO", "OSICALA", "SAN CARLOS", "SAN FRANCISCO GOTERA", "SAN SIMON", "SENSEMBRA", "SOCIEDAD", "YAMABAL", "YOLOAIQUIN"]
  }
};

// Alias para unificar variantes cortas/largas o errores históricos del dataset
const ALIAS_DISTRITOS = {
  "SAN BARTOLOME PERULAPAN": "SAN BARTOLOME PERULAPIA",
  "DELGADO": "CIUDAD DELGADO",
  "CANCASQUE": "SAN JOSE CANCASQUE",
  "LAS FLORES": "SAN JOSE LAS FLORES",
  "SAN JOSE": "SAN JOSE LA FUENTE",
  "SAN ANTONIO": "SAN ANTONIO DEL MOSCO"
};

// Nombres de presentación con tildes oficiales
const ETIQUETAS_OFICIALES = {
  "AHUACHAPAN": "AHUACHAPÁN",
  "AHUACHAPAN NORTE": "AHUACHAPÁN NORTE",
  "AHUACHAPAN CENTRO": "AHUACHAPÁN CENTRO",
  "AHUACHAPAN SUR": "AHUACHAPÁN SUR",
  "CABANAS": "CABAÑAS",
  "CABANAS ESTE": "CABAÑAS ESTE",
  "CABANAS OESTE": "CABAÑAS OESTE",
  "CUSCATLAN": "CUSCATLÁN",
  "CUSCATLAN NORTE": "CUSCATLÁN NORTE",
  "CUSCATLAN SUR": "CUSCATLÁN SUR",
  "LA UNION": "LA UNIÓN",
  "LA UNION NORTE": "LA UNIÓN NORTE",
  "LA UNION SUR": "LA UNIÓN SUR",
  "USULUTAN": "USULUTÁN",
  "USULUTAN NORTE": "USULUTÁN NORTE",
  "USULUTAN ESTE": "USULUTÁN ESTE",
  "USULUTAN OESTE": "USULUTÁN OESTE",
  "MORAZAN": "MORAZÁN",
  "MORAZAN NORTE": "MORAZÁN NORTE",
  "MORAZAN SUR": "MORAZÁN SUR"
};

export class MinedAPI {
  constructor() {
    this.HEADERS_API = {
      "Accept": "application/json, text/plain, */*",
      "X-PowerBI-ResourceKey": "d959e760-42b8-4e9a-8a41-de0d6ca8f8ce",
      "Content-Type": "application/json;charset=UTF-8"
    };
    this.URL_API = "https://wabi-paas-1-scus-api.analysis.windows.net/public/reports/querydata?synchronous=true";
    this.DATASET_ID = "1286915e-8f7f-487f-bae3-73a9e488c456";
    this.REPORT_ID = "243201a2-4a9e-4f70-9997-ed23d079ba3f";
    this.MODEL_ID = 3759890;
    this.MAX_RESULTADOS = 3000;
    this.diccionarioLugares = [];
  }

  limpiarClave(txt) {
    return (txt || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toUpperCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  etiqueta(clave) {
    return ETIQUETAS_OFICIALES[clave] || clave;
  }

  // Devuelve { departamento, municipio, distrito } oficiales o null si no existe en la ley
  resolverUbicacionOficial(deptoRaw, muniRaw, distritoRaw) {
    const dep = this.limpiarClave(deptoRaw);
    const mun = this.limpiarClave(muniRaw);
    const distCrudo = this.limpiarClave(distritoRaw);

    if (!distCrudo) return null;

    // Normalizar mediante alias (excepto "SAN JOSE" si pertenece a otro departamento)
    const dist = (distCrudo === "SAN JOSE" && dep && dep !== "LA UNION")
      ? distCrudo
      : (ALIAS_DISTRITOS[distCrudo] || distCrudo);

    // 1. Buscar primero dentro del departamento reportado por la fila (desambigua distritos repetidos)
    if (ESTRUCTURA_TERRITORIAL[dep]) {
      for (const [muniOficial, distritos] of Object.entries(ESTRUCTURA_TERRITORIAL[dep])) {
        if (distritos.includes(dist)) {
          return {
            departamento: this.etiqueta(dep),
            municipio: this.etiqueta(muniOficial),
            distrito: dist
          };
        }
      }
    }

    // 2. Si el departamento venía mal digitado, buscar en todo el país si el distrito es único
    const coincidencias = [];
    for (const [depOficial, munis] of Object.entries(ESTRUCTURA_TERRITORIAL)) {
      for (const [muniOficial, distritos] of Object.entries(munis)) {
        if (distritos.includes(dist)) {
          coincidencias.push({ depOficial, muniOficial });
        }
      }
    }

    if (coincidencias.length === 1) {
      return {
        departamento: this.etiqueta(coincidencias[0].depOficial),
        municipio: this.etiqueta(coincidencias[0].muniOficial),
        distrito: dist
      };
    }

    // Si hay ambigüedad (distrito homónimo) intentar empatar por municipio
    const porMuni = coincidencias.find(c => c.muniOficial === mun);
    if (porMuni) {
      return {
        departamento: this.etiqueta(porMuni.depOficial),
        municipio: this.etiqueta(porMuni.muniOficial),
        distrito: dist
      };
    }

    // 3. Si no aparece en la estructura oficial, descartar
    return null;
  }

  // Expone la estructura oficial formateada para los selectores de estadisticas.js
  obtenerJerarquiaOficial() {
    const jerarquia = {};
    for (const [dep, munis] of Object.entries(ESTRUCTURA_TERRITORIAL)) {
      const depLabel = this.etiqueta(dep);
      jerarquia[depLabel] = {};
      for (const [mun, dists] of Object.entries(munis)) {
        jerarquia[depLabel][this.etiqueta(mun)] = [...dists].sort((a, b) => a.localeCompare(b, 'es'));
      }
    }
    return jerarquia;
  }

  async descargarZonas() {
    const CACHE_KEY = "diccionario_zonas_mined";
    const CACHE_TIME_KEY = "diccionario_zonas_time";
    const HORAS_CACHE = 24;
    const limiteTiempo = HORAS_CACHE * 60 * 60 * 1000;
    const tiempoActual = Date.now();

    try {
      const cacheGuardada = localStorage.getItem(CACHE_KEY);
      const tiempoGuardado = localStorage.getItem(CACHE_TIME_KEY);

      if (cacheGuardada && tiempoGuardado && (tiempoActual - Number(tiempoGuardado) < limiteTiempo)) {
        const parsed = JSON.parse(cacheGuardada);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.diccionarioLugares = parsed;
          return this.diccionarioLugares;
        }
      }
    } catch (e) {
      console.warn("Storage inaccesible:", e);
    }

    const bodyMunicipios = `{"version":"1.0.0","queries":[{"Query":{"Commands":[{"SemanticQueryDataShapeCommand":{"Query":{"Version":2,"From":[{"Name":"c","Entity":"CE_2024","Type":0}],"Select":[{"Column":{"Expression":{"SourceRef":{"Source":"c"}},"Property":"Municipio"},"Name":"CE_2024.Municipio"}],"OrderBy":[{"Direction":1,"Expression":{"Column":{"Expression":{"SourceRef":{"Source":"c"}},"Property":"Municipio"}}}]},"Binding":{"Primary":{"Groupings":[{"Projections":[0]}]},"DataReduction":{"DataVolume":3,"Primary":{"Top":{"Count":30000}}},"Version":1},"ExecutionMetricsKind":1}}]},"ApplicationContext":{"DatasetId":"${this.DATASET_ID}","Sources":[{"ReportId":"${this.REPORT_ID}","VisualId":"17095abaaae058a6f737"}]}}],"cancelQueries":[],"modelId":${this.MODEL_ID}}`;
    const bodyDistritos = `{"version":"1.0.0","queries":[{"Query":{"Commands":[{"SemanticQueryDataShapeCommand":{"Query":{"Version":2,"From":[{"Name":"c","Entity":"CE_2024","Type":0}],"Select":[{"Column":{"Expression":{"SourceRef":{"Source":"c"}},"Property":"Distrito"},"Name":"CE_2024.Distrito"}],"OrderBy":[{"Direction":1,"Expression":{"Column":{"Expression":{"SourceRef":{"Source":"c"}},"Property":"Distrito"}}}]},"Binding":{"Primary":{"Groupings":[{"Projections":[0]}]},"DataReduction":{"DataVolume":3,"Primary":{"Top":{"Count":30000}}},"Version":1},"ExecutionMetricsKind":1}}]},"ApplicationContext":{"DatasetId":"${this.DATASET_ID}","Sources":[{"ReportId":"${this.REPORT_ID}","VisualId":"b917b9f95449267164bb"}]}}],"cancelQueries":[],"modelId":${this.MODEL_ID}}`;

    const [respMuni, respDist] = await Promise.all([
      this.hacerPeticion(bodyMunicipios),
      this.hacerPeticion(bodyDistritos)
    ]);

    const extraidosMuni = this.extraerNombres(respMuni).map(n => ({ nombre: n, tipo: "Municipio" }));
    const extraidosDist = this.extraerNombres(respDist).map(n => ({ nombre: n, tipo: "Distrito" }));

    this.diccionarioLugares = [...extraidosMuni, ...extraidosDist];

    try {
      if (this.diccionarioLugares.length > 0) {
        localStorage.setItem(CACHE_KEY, JSON.stringify(this.diccionarioLugares));
        localStorage.setItem(CACHE_TIME_KEY, tiempoActual.toString());
      }
    } catch (e) {
      console.warn("No se pudo guardar la caché:", e);
    }

    return this.diccionarioLugares;
  }

  extraerNombres(respuesta) {
    let nombres = this.decodificarFilas(respuesta, 1)
      .map(f => (f && f[0] !== undefined && f[0] !== null) ? String(f[0]) : null)
      .filter(Boolean)
      .filter(v => !/^\d+$/.test(v));

    if (nombres.length === 0) {
      const textoCrudo = JSON.stringify(respuesta);
      const regex = /"([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ0-9 .\-]{2,45})"/g;
      const vistos = new Set();
      let m;
      while ((m = regex.exec(textoCrudo)) !== null) vistos.add(m[1].trim());
      nombres = [...vistos];
    }
    return [...new Set(nombres)].sort((a, b) => a.localeCompare(b, 'es'));
  }

  async buscarCentros(lugar) {
    const propiedadAFiltrar = lugar.tipo === "Municipio" ? "Municipio" : "Distrito";
    const body = `{"version":"1.0.0","queries":[{"Query":{"Commands":[{"SemanticQueryDataShapeCommand":{"Query":{"Version":2,"From":[{"Name":"c","Entity":"CE_2024","Type":0}],"Select":[{"Column":{"Expression":{"SourceRef":{"Source":"c"}},"Property":"Código"},"Name":"CE_2024.Codigo"},{"Column":{"Expression":{"SourceRef":{"Source":"c"}},"Property":"Nombre del Centro Educativo"},"Name":"CE_2024.Nombre"},{"Column":{"Expression":{"SourceRef":{"Source":"c"}},"Property":"Distrito"},"Name":"CE_2024.Distrito"},{"Column":{"Expression":{"SourceRef":{"Source":"c"}},"Property":"Dirección"},"Name":"CE_2024.Direccion"},{"Column":{"Expression":{"SourceRef":{"Source":"c"}},"Property":"GoogleMapsLink"},"Name":"CE_2024.GMaps"},{"Column":{"Expression":{"SourceRef":{"Source":"c"}},"Property":"WazeLink"},"Name":"CE_2024.Waze"}],"Where":[{"Condition":{"In":{"Expressions":[{"Column":{"Expression":{"SourceRef":{"Source":"c"}},"Property":"${propiedadAFiltrar}"}}],"Values":[[{"Literal":{"Value":"'${lugar.nombre.replace(/'/g, "''")}'"}}]]}}}],"OrderBy":[{"Direction":1,"Expression":{"Column":{"Expression":{"SourceRef":{"Source":"c"}},"Property":"Nombre del Centro Educativo"}}}]},"Binding":{"Primary":{"Groupings":[{"Projections":[0,1,2,3,4,5]}]},"DataReduction":{"DataVolume":3,"Primary":{"Top":{"Count":${this.MAX_RESULTADOS}}}},"Version":1},"ExecutionMetricsKind":1}}]},"ApplicationContext":{"DatasetId":"${this.DATASET_ID}","Sources":[{"ReportId":"${this.REPORT_ID}","VisualId":"0118ca5223a73939f738"}]}}],"cancelQueries":[],"modelId":${this.MODEL_ID}}`;

    const respuesta = await this.hacerPeticion(body);
    return this.decodificarFilas(respuesta, 6);
  }

  async hacerPeticion(bodyString) {
    const response = await fetch(this.URL_API, {
      headers: this.HEADERS_API,
      body: bodyString,
      method: "POST",
      mode: "cors",
      credentials: "omit"
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  }

  decodificarFilas(data, numCols) {
    try {
      const resultData = data.results[0].result.data;
      const dm0 = resultData.dsr.DS[0].PH[0].DM0;
      const valueDicts = resultData.dsr.DS[0].ValueDicts || {};
      const descriptorSelect = (resultData.descriptor && resultData.descriptor.Select) || [];

      const filas = [];
      let anterior = null;

      for (const fila of dm0) {
        let actual;
        if (fila.C) {
          if (fila.R !== undefined && anterior) {
            actual = new Array(numCols);
            let ci = 0;
            for (let i = 0; i < numCols; i++) {
              if (fila.R & (1 << i)) {
                actual[i] = anterior[i];
              } else {
                actual[i] = fila.C[ci++];
              }
            }
          } else {
            actual = fila.C.slice(0, numCols);
            while (actual.length < numCols) {
              actual.push(anterior ? anterior[actual.length] : null);
            }
          }
        } else {
          actual = anterior ? anterior.slice() : new Array(numCols).fill(null);
        }

        for (let i = 0; i < numCols; i++) {
          if (typeof actual[i] !== "number") continue;
          const desc = descriptorSelect[i];
          let dict = null;
          if (desc && desc.DictionaryIndex !== undefined) {
            dict = valueDicts["D" + desc.DictionaryIndex];
          }
          if (!dict) dict = valueDicts["D" + i];
          if (dict && dict[actual[i]] !== undefined) {
            actual[i] = dict[actual[i]];
          }
        }

        filas.push(actual);
        anterior = actual;
      }
      return filas;
    } catch (e) {
      console.error("No se pudo decodificar la respuesta de Power BI:", e);
      return [];
    }
  }

  normalizarTexto(texto) {
    if (!texto) return "";
    return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  // Descarga el catálogo completo aplicando estrictamente la estructura oficial
  async obtenerCatalogoCompleto() {
    const CACHE_KEY = "catalogo_completo_mined_v4";
    const CACHE_TIME_KEY = "catalogo_completo_time_v4";
    const limiteTiempo = 24 * 60 * 60 * 1000;
    const ahora = Date.now();

    try {
      const cache = localStorage.getItem(CACHE_KEY);
      const tiempo = localStorage.getItem(CACHE_TIME_KEY);
      if (cache && tiempo && (ahora - Number(tiempo) < limiteTiempo)) {
        const parsed = JSON.parse(cache);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn("No se pudo leer caché del catálogo:", e);
    }

    const body = `{"version":"1.0.0","queries":[{"Query":{"Commands":[{"SemanticQueryDataShapeCommand":{"Query":{"Version":2,"From":[{"Name":"c","Entity":"CE_2024","Type":0}],"Select":[{"Column":{"Expression":{"SourceRef":{"Source":"c"}},"Property":"Código"},"Name":"CE_2024.Codigo"},{"Column":{"Expression":{"SourceRef":{"Source":"c"}},"Property":"Nombre del Centro Educativo"},"Name":"CE_2024.Nombre"},{"Column":{"Expression":{"SourceRef":{"Source":"c"}},"Property":"Departamento"},"Name":"CE_2024.Departamento"},{"Column":{"Expression":{"SourceRef":{"Source":"c"}},"Property":"Municipio"},"Name":"CE_2024.Municipio"},{"Column":{"Expression":{"SourceRef":{"Source":"c"}},"Property":"Distrito"},"Name":"CE_2024.Distrito"}]},"Binding":{"Primary":{"Groupings":[{"Projections":[0,1,2,3,4]}]},"DataReduction":{"DataVolume":3,"Primary":{"Top":{"Count":30000}}},"Version":1},"ExecutionMetricsKind":1}}]},"ApplicationContext":{"DatasetId":"${this.DATASET_ID}","Sources":[{"ReportId":"${this.REPORT_ID}","VisualId":"0118ca5223a73939f738"}]}}],"cancelQueries":[],"modelId":${this.MODEL_ID}}`;

    const respuesta = await this.hacerPeticion(body);
    const filas = this.decodificarFilas(respuesta, 5);

    const catalogo = [];
    filas.forEach(f => {
      if (!f || !f[0]) return;
      const ubicacion = this.resolverUbicacionOficial(f[2], f[3], f[4]);
      // Si el registro no coincide con el listado oficial de municipios/distritos, se omite
      if (!ubicacion) return;

      catalogo.push({
        codigo: String(f[0]).trim(),
        nombre: f[1] || "Sin nombre",
        departamento: ubicacion.departamento,
        municipio: ubicacion.municipio,
        distrito: ubicacion.distrito
      });
    });

    try {
      if (catalogo.length > 0) {
        localStorage.setItem(CACHE_KEY, JSON.stringify(catalogo));
        localStorage.setItem(CACHE_TIME_KEY, ahora.toString());
      }
    } catch (e) {
      console.warn("No se pudo guardar caché del catálogo:", e);
    }

    return catalogo;
  }
}