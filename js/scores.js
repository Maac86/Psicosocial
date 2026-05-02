/* ═══════════════════════════════════════════════
   js/scores.js — Cálculo de puntajes y riesgo v3
   Baremos oficiales diferenciados por dimensión,
   dominio y cuestionario (Res. 2764/2022).
   ═══════════════════════════════════════════════ */

const Scores = (() => {

  const OPTS_SHORT = ['S', 'CS', 'AV', 'CN', 'N'];
  const OPTS_LONG  = ['Siempre', 'Casi siempre', 'Algunas veces', 'Casi nunca', 'Nunca'];
  const OPT_CLS    = ['s4', 's3', 's2', 's1', 's0'];
  
  const OPTS_ESTRES_SHORT = ['S', 'CS', 'AV', 'N'];
  const OPTS_ESTRES_LONG  = ['Siempre', 'Casi siempre', 'A veces', 'Nunca'];
  const OPT_ESTRES_CLS    = ['s0', 's1', 's2', 's3']; // Para síntomas: Siempre es peor (rojo)

  const DOM_ORDER = [
    'Liderazgo y relaciones sociales',
    'Control sobre el trabajo',
    'Demandas del trabajo',
    'Recompensas',
    'General'
  ];

  /* ══════════════════════════════════════════════
     BAREMOS OFICIALES
     Tablas de puntos de corte por dimensión, dominio
     y total para cada cuestionario.
     Fuente: Manual Técnico Batería de Instrumentos
     Min. Protección Social / U. Javeriana.
     Formato: [maxSinRiesgo, maxBajo, maxMedio, maxAlto]
     Todo lo que supere maxAlto = Muy Alto.
  ══════════════════════════════════════════════ */

  const BAREMOS = {
    /* ─── INTRALABORAL FORMA A ───────────────────── */
    intraA: {
      dimensiones: {
        'Características del liderazgo':                      [7.7,  19.2, 30.8, 46.2],
        'Relaciones sociales en el trabajo':                  [7.1,  14.3, 25.0, 37.5],
        'Retroalimentación del desempeño':                    [10.0, 20.0, 35.0, 50.0],
        'Relación con los colaboradores (subordinados)':      [8.3,  16.7, 25.0, 38.9],
        'Claridad de rol':                                    [3.6,  10.7, 17.9, 28.6],
        'Capacitación':                                       [0.0,  8.3,  16.7, 33.3],
        'Participación y manejo del cambio':                  [10.0, 20.0, 30.0, 45.0],
        'Oportunidades para uso y desarrollo de habilidades': [6.3,  12.5, 25.0, 37.5],
        'Control y autonomía sobre el trabajo':               [20.0, 30.0, 45.0, 60.0],
        'Demandas ambientales y de esfuerzo físico':          [16.7, 22.9, 29.2, 37.5],
        'Demandas emocionales':                               [16.7, 25.0, 33.3, 47.2],
        'Demandas cuantitativas':                             [16.7, 25.0, 41.7, 58.3],
        'Influencia del trabajo sobre el entorno extralaboral': [18.8, 25.0, 37.5, 50.0],
        'Exigencias de responsabilidad del cargo':            [35.0, 45.0, 55.0, 70.0],
        'Demandas de carga mental':                           [50.0, 58.3, 66.7, 79.2],
        'Consistencia del rol':                               [18.8, 25.0, 37.5, 56.3],
        'Demandas de la jornada de trabajo':                  [12.5, 18.8, 31.3, 43.8],
        'Recompensas derivadas de la pertenencia a la organización': [3.1, 6.3, 12.5, 21.9],
        'Reconocimiento y compensación':                      [8.3,  16.7, 33.3, 50.0]
      },
      dominios: {
        'Liderazgo y relaciones sociales': [11.2, 20.4, 29.6, 41.3],
        'Control sobre el trabajo':        [20.8, 28.8, 36.5, 46.2],
        'Demandas del trabajo':            [25.0, 30.0, 36.1, 43.8],
        'Recompensas':                     [4.5,  11.4, 20.5, 31.8]
      },
      total: [19.7, 25.8, 31.5, 38.7]
    },

    /* ─── INTRALABORAL FORMA B ───────────────────── */
    intraB: {
      dimensiones: {
        'Características del liderazgo':                      [9.6,  19.2, 30.8, 44.2],
        'Relaciones sociales en el trabajo':                  [8.3,  16.7, 25.0, 37.5],
        'Retroalimentación del desempeño':                    [10.0, 20.0, 35.0, 50.0],
        'Claridad de rol':                                    [5.0,  10.0, 20.0, 30.0],
        'Capacitación':                                       [0.0,  8.3,  16.7, 33.3],
        'Participación y manejo del cambio':                  [8.3,  16.7, 33.3, 50.0],
        'Oportunidades para uso y desarrollo de habilidades': [6.3,  12.5, 18.8, 31.3],
        'Control y autonomía sobre el trabajo':               [15.0, 25.0, 40.0, 55.0],
        'Demandas ambientales y de esfuerzo físico':          [16.7, 22.9, 29.2, 37.5],
        'Demandas emocionales':                               [13.9, 22.2, 30.6, 44.4],
        'Demandas cuantitativas':                             [16.7, 25.0, 41.7, 58.3],
        'Influencia del trabajo sobre el entorno extralaboral': [12.5, 25.0, 37.5, 50.0],
        'Demandas de carga mental':                           [45.0, 55.0, 65.0, 75.0],
        'Demandas de la jornada de trabajo':                  [12.5, 18.8, 31.3, 43.8],
        'Recompensas derivadas de la pertenencia a la organización': [3.6, 7.1, 14.3, 25.0],
        'Reconocimiento y compensación':                      [8.3,  16.7, 33.3, 50.0]
      },
      dominios: {
        'Liderazgo y relaciones sociales': [12.5, 21.4, 30.4, 42.9],
        'Control sobre el trabajo':        [17.3, 25.0, 34.6, 44.2],
        'Demandas del trabajo':            [22.2, 27.8, 34.7, 43.1],
        'Recompensas':                     [5.0,  12.5, 20.0, 32.5]
      },
      total: [20.0, 25.8, 31.3, 39.6]
    },

    /* ─── EXTRALABORAL ──────────────────────────── */
    extra: {
      dimensiones: {
        'Desplazamiento vivienda–trabajo–vivienda':              [6.3,  12.5, 25.0, 43.8],
        'Características de la vivienda y su entorno':           [2.8,  8.3,  13.9, 22.2],
        'Balance entre la vida laboral y familiar':              [6.3,  12.5, 25.0, 37.5],
        'Relaciones familiares':                                 [0.0,  12.5, 25.0, 37.5],
        'Comunicación y relaciones interpersonales':             [4.2,  8.3,  16.7, 29.2],
        'Influencia del entorno extralaboral sobre el trabajo':  [8.3,  16.7, 25.0, 41.7],
        'Situación económica del grupo familiar':                [8.3,  16.7, 33.3, 50.0]
      },
      dominios: {
        'General': [10.5, 16.1, 22.6, 32.3]
      },
      total: [10.5, 16.1, 22.6, 32.3]
    },

    /* ─── ESTRÉS (TERCERA VERSIÓN) ────────────────── */
    estres: {
      dimensiones: {
        'Síntomas de estrés': [7.8, 12.6, 17.7, 25.0]
      },
      total: [7.8, 12.6, 17.7, 25.0]
    }
  };

  /** Convierte valor 0-4 al puntaje de riesgo. */
  function scoreVal(v, inv, tipo) {
    if (tipo === 'estres') {
      // Para estrés: Siempre (0)=3, Casi siempre (1)=2, A veces (2)=1, Nunca (3)=0
      return 3 - v;
    }
    return inv ? (4 - v) : v;
  }

  /** Obtiene todas las preguntas de un cuestionario. */
  function getAllPregs(cuestionario) {
    const all = [];
    cuestionario.secciones.forEach(s => all.push(...s.preguntas));
    if (cuestionario.seccionesOpcionales) {
      cuestionario.seccionesOpcionales.forEach(s => all.push(...s.preguntas));
    }
    return all;
  }

  /**
   * Puntaje transformado (0-100) de una dimensión.
   * Usa puntaje bruto / máximo posible de las preguntas
   * respondidas. null si no hay ninguna.
   */
  function calcDim(pregs, tipo, cuestionario) {
    const allQ = getAllPregs(cuestionario);
    let bruto = 0, maxPosible = 0;
    pregs.forEach(n => {
      const q = allQ.find(q => q.n === n);
      if (q && Data.R[tipo][n] !== undefined) {
        bruto += scoreVal(Data.R[tipo][n], q.inv, tipo);
        maxPosible += (tipo === 'estres' ? 3 : 4);
      }
    });
    return maxPosible > 0 ? Math.round((bruto / maxPosible) * 100 * 10) / 10 : null;
  }

  /**
   * Puntaje total del cuestionario: suma bruta global /
   * máximo posible global (método oficial de la batería).
   * NO es promedio de dimensiones.
   */
  function calcTotal(dims, tipo, cuestionario) {
    const allQ = getAllPregs(cuestionario);
    let brutTotal = 0, maxTotal = 0;
    dims.forEach(d => {
      d.pregs.forEach(n => {
        const q = allQ.find(q => q.n === n);
        if (q && Data.R[tipo][n] !== undefined) {
          brutTotal += scoreVal(Data.R[tipo][n], q.inv, tipo);
          maxTotal  += (tipo === 'estres' ? 3 : 4);
        }
      });
    });
    return maxTotal > 0 ? Math.round((brutTotal / maxTotal) * 100 * 10) / 10 : null;
  }

  /**
   * Nivel de riesgo usando baremos oficiales.
   * @param {number|null} pct - Puntaje transformado (0-100)
   * @param {string} [tipo] - 'extra', 'intraA' o 'intraB'
   * @param {string} [nivel] - 'dimension', 'dominio' o 'total'
   * @param {string} [nombre] - Nombre de la dimensión o dominio
   */
  function getRisk(pct, tipo, nivel, nombre) {
    if (pct === null || pct === undefined) {
      return { label: 'Sin respuestas', cls: 'b-sin',  color: '#3B6D11', hex: '#EAF3DE' };
    }

    // Buscar baremos específicos si se proporcionó contexto
    let cortes = null;
    if (tipo && BAREMOS[tipo]) {
      const b = BAREMOS[tipo];
      if (nivel === 'total' && b.total) {
        cortes = b.total;
      } else if (nivel === 'dominio' && nombre && b.dominios && b.dominios[nombre]) {
        cortes = b.dominios[nombre];
      } else if (nivel === 'dimension' && nombre && b.dimensiones && b.dimensiones[nombre]) {
        cortes = b.dimensiones[nombre];
      }
    }

    // Si hay baremos específicos, usarlos
    if (cortes) {
      if (pct <= cortes[0]) return { label: 'Sin riesgo',      cls: 'b-sin',  color: '#3B6D11', hex: '#EAF3DE' };
      if (pct <= cortes[1]) return { label: 'Riesgo bajo',     cls: 'b-bajo', color: '#3C3489', hex: '#EEEDFE' };
      if (pct <= cortes[2]) return { label: 'Riesgo medio',    cls: 'b-medio',color: '#854F0B', hex: '#FAEEDA' };
      if (pct <= cortes[3]) return { label: 'Riesgo alto',     cls: 'b-alto', color: '#993C1D', hex: '#FAECE7' };
      return                        { label: 'Riesgo muy alto', cls: 'b-muy',  color: '#A32D2D', hex: '#FCEBEB' };
    }

    // Fallback: escala genérica (para contextos sin baremo específico)
    if (pct < 20)    return { label: 'Sin riesgo',      cls: 'b-sin',  color: '#3B6D11', hex: '#EAF3DE' };
    if (pct < 40)    return { label: 'Riesgo bajo',     cls: 'b-bajo', color: '#3C3489', hex: '#EEEDFE' };
    if (pct < 60)    return { label: 'Riesgo medio',    cls: 'b-medio',color: '#854F0B', hex: '#FAEEDA' };
    if (pct < 80)    return { label: 'Riesgo alto',     cls: 'b-alto', color: '#993C1D', hex: '#FAECE7' };
    return               { label: 'Riesgo muy alto',    cls: 'b-muy',  color: '#A32D2D', hex: '#FCEBEB' };
  }

  /** Progreso de respuestas, considerando opcionales activas. */
  function countProg(tipo, cuestionario, mOpts) {
    const nums = [];
    cuestionario.secciones.forEach(s => s.preguntas.forEach(q => nums.push(q.n)));
    if (cuestionario.seccionesOpcionales) {
      cuestionario.seccionesOpcionales.forEach(s => {
        const active =
          (s.cond === 'clientes'       && mOpts.atiendeclientes) ||
          (s.cond === 'colaboradores'  && mOpts.tieneColaboradores);
        if (active) s.preguntas.forEach(q => nums.push(q.n));
      });
    }
    const ans = nums.filter(n => Data.R[tipo][n] !== undefined).length;
    return { ans, tot: nums.length, pct: nums.length ? Math.round(ans / nums.length * 100) : 0 };
  }

  /** Agrupa dimensiones por dominio respetando DOM_ORDER. */
  function groupByDom(dims) {
    const grouped = {};
    dims.forEach(d => {
      const k = d.dom || 'General';
      if (!grouped[k]) grouped[k] = [];
      grouped[k].push(d);
    });
    return DOM_ORDER
      .filter(k => grouped[k])
      .map(k => ({ dom: k, dims: grouped[k] }));
  }

  /**
   * Calcula puntaje total por dominio usando método oficial
   * (bruto acumulado / máximo acumulado).
   */
  function calcDomTotal(dims, tipo, cuestionario) {
    const allQ = getAllPregs(cuestionario);
    let bruto = 0, maxP = 0;
    dims.forEach(d => {
      d.pregs.forEach(n => {
        const q = allQ.find(q => q.n === n);
        if (q && Data.R[tipo][n] !== undefined) {
          bruto += scoreVal(Data.R[tipo][n], q.inv, tipo);
          maxP  += (tipo === 'estres' ? 3 : 4);
        }
      });
    });
    return maxP > 0 ? Math.round((bruto / maxP) * 100 * 10) / 10 : null;
  }

  /**
   * Devuelve los tipos de cuestionario activos según tipoEvaluacion.
   * @returns {string[]} Array de tipos activos: ['extra'], ['extra','intraA'], etc.
   */
  function getActiveTipos() {
    const t = Data.meta.tipoEvaluacion || 'todas';
    switch (t) {
      case 'extra':  return ['extra'];
      case 'intraA': return ['intraA', 'extra', 'estres'];
      case 'intraB': return ['intraB', 'extra', 'estres'];
      case 'todas':  return ['intraA', 'intraB', 'extra', 'estres'];
      default:       return ['intraA', 'intraB', 'extra', 'estres'];
    }
  }

  return {
    OPTS_SHORT, OPTS_LONG, OPT_CLS, 
    OPTS_ESTRES_SHORT, OPTS_ESTRES_LONG, OPT_ESTRES_CLS,
    DOM_ORDER, BAREMOS,
    scoreVal, getAllPregs, calcDim, calcTotal, calcDomTotal,
    getRisk, countProg, groupByDom, getActiveTipos
  };
})();
