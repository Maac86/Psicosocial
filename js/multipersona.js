/* ═══════════════════════════════════════════════
   js/multipersona.js — Modo grupal / multi-persona
   Permite registrar N evaluados y generar reportes
   estadísticos grupales (media, distribución, top).
   ═══════════════════════════════════════════════ */

const Multi = (() => {

  /* ─── STORAGE ─────────────────────────────────
     Clave única por sesión para el listado.
     Cada evaluado se guarda como:
     { id, fechaReg, meta: {extra,intraA,intraB}, R: {extra,intraA,intraB} }
  ─────────────────────────────────────────────── */
  const STORAGE_KEY = 'psico_evaluados';

  function cargarEvaluados() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch { return []; }
  }

  function guardarEvaluados(lista) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
  }

  /** Registra el evaluado actual (snapshot de Data) en la lista. */
  function registrarActual() {
    const lista = cargarEvaluados();
    const d = Data.meta.comun.datos;
    const nombre = d.nombre || 'Sin nombre';
    const id = d.id || '—';
    const ev = {
      uid: Date.now(),
      nombre, id,
      tipoEvaluacion: Data.meta.tipoEvaluacion || 'todas',
      fechaReg: new Date().toISOString(),
      meta: JSON.parse(JSON.stringify(Data.meta)),
      R:    JSON.parse(JSON.stringify(Data.R))
    };
    lista.push(ev);
    guardarEvaluados(lista);
    return ev;
  }

  /** Elimina un evaluado de la lista por uid. */
  function eliminar(uid) {
    const lista = cargarEvaluados().filter(e => e.uid !== uid);
    guardarEvaluados(lista);
  }

  /** Carga un evaluado guardado en Data para edición. */
  function cargarEvaluado(uid) {
    const ev = cargarEvaluados().find(e => e.uid === uid);
    if (!ev) return false;

    // Restaurar respuestas
    ['extra','intraA','intraB','estres'].forEach(t => {
      Object.assign(Data.R[t], ev.R[t] || {});
    });

    // Restaurar tipo de evaluación
    if (ev.tipoEvaluacion) Data.meta.tipoEvaluacion = ev.tipoEvaluacion;
    else if (ev.meta && ev.meta.tipoEvaluacion) Data.meta.tipoEvaluacion = ev.meta.tipoEvaluacion;

    // CRÍTICO: restaurar datos comunes del evaluado (nombre, cargo, empresa, etc.)
    if (ev.meta && ev.meta.comun) Data.deepMerge(Data.meta.comun, ev.meta.comun);

    // Restaurar metadatos específicos por cuestionario
    Data.deepMerge(Data.meta.extra,  ev.meta.extra  || {});
    Data.deepMerge(Data.meta.intraA, ev.meta.intraA || {});
    Data.deepMerge(Data.meta.intraB, ev.meta.intraB || {});
    Data.deepMerge(Data.meta.estres, ev.meta.estres || {});

    // CRÍTICO: activar userRegistered si el evaluado tiene nombre e ID válidos
    const d = Data.meta.comun.datos;
    if (d.nombre && d.id) Data.meta.userRegistered = true;

    Data.save();
    return true;
  }

  /* ─── ESTADÍSTICAS GRUPALES ──────────────────── */

  /**
   * Para cada dimensión, calcula media y distribución
   * de nivel de riesgo entre todos los evaluados.
   */
  function calcStats(tipo, dims) {
    const lista = cargarEvaluados();
    if (!lista.length) return null;

    // Crear un Data-like temporal para cada evaluado
    const cuest = Data[tipo]; // referencia a estructura de preguntas

    const dimStats = dims.map(d => {
      const scores = [];
      lista.forEach(ev => {
        // Parchamos temporalmente Data.R para usar Scores
        const origR = Data.R[tipo];
        Data.R[tipo] = ev.R[tipo] || {};
        const pct = Scores.calcDim(d.pregs, tipo, cuest);
        Data.R[tipo] = origR;
        if (pct !== null) scores.push(pct);
      });

      if (!scores.length) return { nombre: d.nombre, dom: d.dom, media: null, dist: {} };

      const media = Math.round(scores.reduce((a,b)=>a+b,0) / scores.length);
      const dist = { sin:0, bajo:0, medio:0, alto:0, muy:0 };
      scores.forEach(s => {
        const r = Scores.getRisk(s);
        if (r.cls === 'b-sin')   dist.sin++;
        else if (r.cls === 'b-bajo')  dist.bajo++;
        else if (r.cls === 'b-medio') dist.medio++;
        else if (r.cls === 'b-alto')  dist.alto++;
        else                          dist.muy++;
      });
      return { nombre: d.nombre, dom: d.dom, media, dist, n: scores.length };
    });

    return { n: lista.length, dims: dimStats };
  }

  /* ─── RENDER PESTAÑA GRUPAL ──────────────────── */
  function renderGrupal() {
    const lista = cargarEvaluados();
    const statsA = calcStats('intraA', Data.intraA.dimensiones);
    const statsB = calcStats('intraB', Data.intraB.dimensiones);
    const statsE = calcStats('extra',  Data.extra.dimensiones);
    const statsS = calcStats('estres', Data.estres.dimensiones);

    /* Tabla de evaluados */
    const filas = lista.map(ev => {
      const fecha = new Date(ev.fechaReg).toLocaleDateString('es-CO');
      const origR = { extra: Data.R.extra, intraA: Data.R.intraA, intraB: Data.R.intraB, estres: Data.R.estres };
      Data.R.extra  = ev.R.extra  || {};
      Data.R.intraA = ev.R.intraA || {};
      Data.R.intraB = ev.R.intraB || {};
      Data.R.estres = ev.R.estres || {};
      const te = Scores.calcTotal(Data.extra.dimensiones,  'extra',  Data.extra);
      const ta = Scores.calcTotal(Data.intraA.dimensiones, 'intraA', Data.intraA);
      const tb = Scores.calcTotal(Data.intraB.dimensiones, 'intraB', Data.intraB);
      const ts = Scores.calcTotal(Data.estres.dimensiones, 'estres', Data.estres);
      Data.R.extra  = origR.extra;
      Data.R.intraA = origR.intraA;
      Data.R.intraB = origR.intraB;
      Data.R.estres = origR.estres;
      const re = Scores.getRisk(te, 'extra', 'total'), ra = Scores.getRisk(ta, 'intraA', 'total'), rb = Scores.getRisk(tb, 'intraB', 'total'), rs = Scores.getRisk(ts, 'estres', 'total');
      const tipoEv = ev.tipoEvaluacion || ev.meta?.tipoEvaluacion || 'todas';
      const tipoLabels = { extra:'Extra', intraA:'Intra A', intraB:'Intra B', todas:'Todas' };
      return `<tr>
        <td style="padding:10px 8px;font-size:13px;font-weight:600">${ev.nombre}</td>
        <td style="padding:10px 8px;font-size:12px;color:var(--text-tertiary)">${ev.id}</td>
        <td style="padding:10px 8px;font-size:12px">${fecha}</td>
        <td style="padding:10px 8px;font-size:11px;text-align:center"><span class="badge b-bajo" style="font-size:9px">${tipoLabels[tipoEv] || 'Todas'}</span></td>
        <td style="padding:10px 8px;text-align:center"><span class="badge ${re.cls}" style="font-size:10px">${te !== null ? te+'%' : '—'}</span></td>
        <td style="padding:10px 8px;text-align:center"><span class="badge ${ra.cls}" style="font-size:10px">${ta !== null ? ta+'%' : '—'}</span></td>
        <td style="padding:10px 8px;text-align:center"><span class="badge ${rb.cls}" style="font-size:10px">${tb !== null ? tb+'%' : '—'}</span></td>
        <td style="padding:10px 8px;text-align:center"><span class="badge ${rs.cls}" style="font-size:10px">${ts !== null ? ts+'%' : '—'}</span></td>
        <td style="padding:10px 8px">
          <div style="display:flex;gap:4px">
            <button class="tbtn" style="font-size:10px;padding:4px 8px" onclick="Multi.cargarYEditar(${ev.uid})">✏️ Cargar</button>
            <button class="tbtn" style="font-size:10px;padding:4px 8px;color:var(--muy-color)" onclick="Multi.confirmarEliminar(${ev.uid},'${ev.nombre.replace(/'/g,"\\'")}')">🗑️</button>
          </div>
        </td>
      </tr>`;
    }).join('');

    /* Resumen estadístico de dimensiones de mayor riesgo */
    function topDimsHtml(stats, label) {
      if (!stats || !stats.dims.length) return '';
      const top = [...stats.dims].filter(d => d.media !== null).sort((a,b) => b.media - a.media).slice(0,5);
      if (!top.length) return '';
      const rows = top.map(d => {
        const r = Scores.getRisk(d.media);
        const total = d.dist.sin + d.dist.bajo + d.dist.medio + d.dist.alto + d.dist.muy;
        const barW = d.media || 0;
        return `<tr>
          <td style="padding:8px;font-size:12px">${d.nombre}</td>
          <td style="padding:8px;font-size:12px;text-align:center;font-weight:700;color:${r.color}">${d.media}%</td>
          <td style="padding:8px;min-width:100px">
            <div style="height:6px;background:var(--border);border-radius:3px;overflow:hidden">
              <div style="height:100%;width:${barW}%;background:${r.color};border-radius:3px"></div>
            </div>
          </td>
          <td style="padding:8px"><span class="badge ${r.cls}" style="font-size:10px">${r.label}</span></td>
          <td style="padding:8px;font-size:11px;color:var(--text-tertiary)">
            ${d.dist.alto + d.dist.muy > 0 ? `<span style="color:var(--muy-color);font-weight:700">${d.dist.alto+d.dist.muy}/${total} en riesgo alto+</span>` : `${d.n} evaluados`}
          </td>
        </tr>`;
      }).join('');
      return `<div style="margin-bottom:1.5rem">
        <div style="font-size:11px;font-weight:700;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px">${label} — Top 5 dimensiones</div>
        <table style="width:100%;border-collapse:collapse">
          <thead><tr style="background:var(--bg-secondary)">
            <th style="padding:8px;text-align:left;font-size:10px;color:var(--text-tertiary)">Dimensión</th>
            <th style="padding:8px;text-align:center;font-size:10px;color:var(--text-tertiary);width:60px">Media</th>
            <th style="padding:8px;font-size:10px;color:var(--text-tertiary)">Nivel</th>
            <th style="padding:8px;font-size:10px;color:var(--text-tertiary);width:120px">Clasificación</th>
            <th style="padding:8px;font-size:10px;color:var(--text-tertiary)">Distribución</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
    }

    const h = `
      <div class="dash-header">
        <h1 class="dash-title">Evaluación Grupal</h1>
        <p class="dash-sub">Gestión de múltiples evaluados y estadísticas poblacionales.</p>
      </div>

      <!-- Acciones -->
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:2rem">
        <button class="btn btn-primary" onclick="Multi.guardarActualEnLista()">
          ➕ Registrar evaluado actual
        </button>
        <button class="btn btn-secondary" onclick="Multi.exportarListaCSV()">
          📊 Exportar lista CSV
        </button>
        <button class="btn btn-secondary" onclick="App.limpiarParaNuevo()">
          🆕 Nuevo evaluado
        </button>
      </div>

      ${lista.length === 0 ? `
        <div class="info-banner" style="margin-bottom:2rem">
          No hay evaluados registrados. Complete un cuestionario y haga clic en <strong>"Registrar evaluado actual"</strong> para agregarlo al listado grupal.
        </div>
      ` : ''}

      <!-- Tabla de evaluados -->
      ${lista.length > 0 ? `
      <div class="card" style="margin-bottom:2rem;overflow:auto">
        <div class="card-header">
          <div>
            <div class="card-title">👥 Evaluados registrados (${lista.length})</div>
            <div class="card-subtitle">Haga clic en "Cargar" para editar o continuar una evaluación</div>
          </div>
        </div>
        <table style="width:100%;border-collapse:collapse;min-width:650px">
          <thead><tr style="background:var(--bg-secondary);border-bottom:2px solid var(--border)">
            <th style="padding:10px 8px;text-align:left;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Nombre</th>
            <th style="padding:10px 8px;text-align:left;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">ID</th>
            <th style="padding:10px 8px;text-align:left;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Registrado</th>
            <th style="padding:10px 8px;text-align:center;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Tipo</th>
            <th style="padding:10px 8px;text-align:center;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Extra</th>
            <th style="padding:10px 8px;text-align:center;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Intra A</th>
            <th style="padding:10px 8px;text-align:center;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Intra B</th>
            <th style="padding:10px 8px;text-align:center;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Estrés</th>
            <th style="padding:10px 8px;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Acciones</th>
          </tr></thead>
          <tbody style="divide-y">${filas}</tbody>
        </table>
      </div>

      <!-- Estadísticas grupales -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">📊 Estadísticas Grupales</div>
            <div class="card-subtitle">Promedios y distribución de riesgo entre los ${lista.length} evaluados registrados</div>
          </div>
        </div>
        ${topDimsHtml(statsA, 'Intralaboral Forma A')}
        ${topDimsHtml(statsB, 'Intralaboral Forma B')}
        ${topDimsHtml(statsE, 'Extralaboral')}
        ${topDimsHtml(statsS, 'Evaluación de Estrés')}
      </div>
      ` : ''}
    `;
    document.getElementById('tab-grupal').innerHTML = h;
  }

  function guardarActualEnLista() {
    const ev = registrarActual();
    App.toast(`✓ "${ev.nombre}" registrado en el listado grupal.`);
    renderGrupal();
  }

  function cargarYEditar(uid) {
    const ok = cargarEvaluado(uid);
    if (ok) {
      App.showTab('dashboard');
      App.toast('✓ Evaluado cargado. Puede continuar su evaluación.');
    } else {
      App.toast('❌ No se encontró el evaluado.');
    }
  }

  function confirmarEliminar(uid, nombre) {
    App.showModal({
      icon: '🗑️',
      title: 'Eliminar evaluado',
      body: `¿Está seguro de eliminar a <strong>${nombre}</strong> del listado grupal? Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar',
      confirmStyle: 'danger',
      onConfirm: () => { eliminar(uid); renderGrupal(); App.toast('Evaluado eliminado del listado.'); }
    });
  }

  function exportarListaCSV() {
    const lista = cargarEvaluados();
    if (!lista.length) { App.toast('No hay evaluados registrados.'); return; }
    const headers = ['Nombre','ID','Fecha Registro','Extra Total','Extra Nivel','IntraA Total','IntraA Nivel','IntraB Total','IntraB Nivel','Estrés Total','Estrés Nivel'];
    const rows = [headers];
    lista.forEach(ev => {
      const origR = { extra: Data.R.extra, intraA: Data.R.intraA, intraB: Data.R.intraB };
      Data.R.extra  = ev.R.extra  || {};
      Data.R.intraA = ev.R.intraA || {};
      Data.R.intraB = ev.R.intraB || {};
      const te = Scores.calcTotal(Data.extra.dimensiones,  'extra',  Data.extra);
      const ta = Scores.calcTotal(Data.intraA.dimensiones, 'intraA', Data.intraA);
      const tb = Scores.calcTotal(Data.intraB.dimensiones, 'intraB', Data.intraB);
      Data.R.extra  = origR.extra;
      Data.R.intraA = origR.intraA;
      Data.R.intraB = origR.intraB;
      rows.push([
        `"${ev.nombre}"`, `"${ev.id}"`,
        new Date(ev.fechaReg).toLocaleDateString('es-CO'),
        ta ?? '—', ta !== null ? Scores.getRisk(ta, 'intraA', 'total').label : '—',
        tb ?? '—', tb !== null ? Scores.getRisk(tb, 'intraB', 'total').label : '—',
        ts ?? '—', ts !== null ? Scores.getRisk(ts, 'estres', 'total').label : '—'
      ]);
    });
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `grupo_psicosocial_${new Date().toISOString().slice(0,10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
    App.toast(`✓ CSV exportado con ${lista.length} evaluados.`);
  }

  return { renderGrupal, guardarActualEnLista, cargarYEditar, confirmarEliminar, exportarListaCSV };
})();
