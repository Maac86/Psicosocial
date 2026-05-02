/* ═══════════════════════════════════════════════
   js/historial.js — Historial de evaluaciones
   Permite guardar snapshots con fecha y comparar
   evaluaciones del mismo trabajador en el tiempo.
   ═══════════════════════════════════════════════ */

const Historial = (() => {

  const KEY = 'psico_historial';

  function cargar() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
    catch { return []; }
  }

  function guardar(lista) {
    localStorage.setItem(KEY, JSON.stringify(lista));
  }

  /** Guarda un snapshot de la evaluación actual. */
  function guardarSnapshot(etiqueta) {
    const lista = cargar();
    const nombre = Data.meta.comun.datos.nombre || 'Sin nombre';
    const snap = {
      uid: Date.now(),
      etiqueta: etiqueta || `Evaluación ${new Date().toLocaleDateString('es-CO')}`,
      nombre,
      tipoEvaluacion: Data.meta.tipoEvaluacion || 'todas',
      fecha: new Date().toISOString(),
      meta: JSON.parse(JSON.stringify(Data.meta)),
      R:    JSON.parse(JSON.stringify(Data.R)),
      totales: {
        extra:  Scores.calcTotal(Data.extra.dimensiones,  'extra',  Data.extra),
        intraA: Scores.calcTotal(Data.intraA.dimensiones, 'intraA', Data.intraA),
        intraB: Scores.calcTotal(Data.intraB.dimensiones, 'intraB', Data.intraB)
      }
    };
    lista.unshift(snap); // más reciente primero
    guardar(lista);
    return snap;
  }

  function eliminar(uid) {
    guardar(cargar().filter(s => s.uid !== uid));
  }

  /** Restaura un snapshot en Data. */
  function restaurar(uid) {
    const snap = cargar().find(s => s.uid === uid);
    if (!snap) return false;
    ['extra','intraA','intraB'].forEach(t => {
      Object.keys(Data.R[t]).forEach(k => delete Data.R[t][k]);
      Object.assign(Data.R[t], snap.R[t] || {});
    });
    if (snap.tipoEvaluacion) Data.meta.tipoEvaluacion = snap.tipoEvaluacion;
    else if (snap.meta && snap.meta.tipoEvaluacion) Data.meta.tipoEvaluacion = snap.meta.tipoEvaluacion;
    Data.deepMerge(Data.meta.comun,  snap.meta.comun  || {});
    Data.deepMerge(Data.meta.extra,  snap.meta.extra  || {});
    Data.deepMerge(Data.meta.intraA, snap.meta.intraA || {});
    Data.deepMerge(Data.meta.intraB, snap.meta.intraB || {});
    Data.save();
    return true;
  }

  /* ─── RENDER ──────────────────────────────────── */
  function renderHistorial() {
    const lista = cargar();

    const filas = lista.map((snap, idx) => {
      const fecha = new Date(snap.fecha).toLocaleDateString('es-CO', { day:'2-digit', month:'short', year:'numeric' });
      const hora  = new Date(snap.fecha).toLocaleTimeString('es-CO', { hour:'2-digit', minute:'2-digit' });
      const re = Scores.getRisk(snap.totales.extra, 'extra', 'total');
      const ra = Scores.getRisk(snap.totales.intraA, 'intraA', 'total');
      const rb = Scores.getRisk(snap.totales.intraB, 'intraB', 'total');

      // Indicador de tendencia vs snapshot anterior
      let tendencia = '';
      if (idx < lista.length - 1) {
        const prev = lista[idx + 1]; // el anterior en tiempo (lista está invertida)
        const curr = [snap.totales.extra, snap.totales.intraA, snap.totales.intraB].filter(v => v !== null);
        const prevT = [prev.totales.extra, prev.totales.intraA, prev.totales.intraB].filter(v => v !== null);
        if (curr.length && prevT.length) {
          const avgCurr = curr.reduce((a,b)=>a+b,0)/curr.length;
          const avgPrev = prevT.reduce((a,b)=>a+b,0)/prevT.length;
          const diff = Math.round(avgCurr - avgPrev);
          if (diff < -3) tendencia = `<span style="color:var(--sin-color);font-size:11px;font-weight:700">↓ ${Math.abs(diff)}%</span>`;
          else if (diff > 3) tendencia = `<span style="color:var(--muy-color);font-size:11px;font-weight:700">↑ ${diff}%</span>`;
          else tendencia = `<span style="color:var(--text-tertiary);font-size:11px">≈ estable</span>`;
        }
      }

      return `<tr style="border-bottom:1px solid var(--border)">
        <td style="padding:12px 8px">
          <div style="font-size:13px;font-weight:600;color:var(--text)">${snap.etiqueta}</div>
          <div style="font-size:11px;color:var(--text-tertiary)">${snap.nombre}</div>
        </td>
        <td style="padding:12px 8px;font-size:12px;color:var(--text-secondary)">${fecha}<br><span style="color:var(--text-tertiary)">${hora}</span></td>
        <td style="padding:12px 8px;text-align:center">
          <span class="badge ${re.cls}" style="font-size:10px">${snap.totales.extra !== null ? snap.totales.extra+'%' : '—'}</span>
        </td>
        <td style="padding:12px 8px;text-align:center">
          <span class="badge ${ra.cls}" style="font-size:10px">${snap.totales.intraA !== null ? snap.totales.intraA+'%' : '—'}</span>
        </td>
        <td style="padding:12px 8px;text-align:center">
          <span class="badge ${rb.cls}" style="font-size:10px">${snap.totales.intraB !== null ? snap.totales.intraB+'%' : '—'}</span>
        </td>
        <td style="padding:12px 8px;text-align:center">${tendencia}</td>
        <td style="padding:12px 8px">
          <div style="display:flex;gap:4px;flex-wrap:wrap">
            <button class="tbtn" style="font-size:10px;padding:4px 8px" onclick="Historial.restaurarYnavegar(${snap.uid})">📂 Cargar</button>
            <button class="tbtn" style="font-size:10px;padding:4px 8px" onclick="Historial.verComparacion(${snap.uid})">📊 Comparar</button>
            <button class="tbtn" style="font-size:10px;padding:4px 8px;color:var(--muy-color)" onclick="Historial.confirmarEliminar(${snap.uid},'${snap.etiqueta.replace(/'/g,"\\'")}')">🗑️</button>
          </div>
        </td>
      </tr>`;
    }).join('');

    /* Gráfico de tendencia si hay 2+ snapshots */
    const tendenciaChart = lista.length >= 2 ? `
      <div class="card" style="margin-bottom:2rem">
        <div class="card-header">
          <div class="card-title">📈 Tendencia histórica de riesgo</div>
          <div class="card-subtitle">Evolución del puntaje total por cuestionario</div>
        </div>
        <div style="height:260px;padding:1rem"><canvas id="hist-trend-chart"></canvas></div>
      </div>
    ` : '';

    const h = `
      <div class="dash-header">
        <h1 class="dash-title">Historial de Evaluaciones</h1>
        <p class="dash-sub">Compare la evolución del riesgo psicosocial en el tiempo para el mismo trabajador.</p>
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:2rem">
        <button class="btn btn-primary" onclick="Historial.solicitarEtiquetaYguardar()">
          💾 Guardar snapshot actual
        </button>
        <button class="btn btn-secondary" onclick="Historial.exportarHistorialCSV()">
          📊 Exportar historial CSV
        </button>
      </div>

      ${lista.length === 0 ? `<div class="info-banner">No hay snapshots guardados. Haga clic en <strong>"Guardar snapshot actual"</strong> para registrar el estado de la evaluación en este momento.</div>` : ''}

      ${tendenciaChart}

      ${lista.length > 0 ? `
      <div class="card" style="overflow:auto">
        <div class="card-header">
          <div>
            <div class="card-title">🕐 Registro de evaluaciones (${lista.length})</div>
            <div class="card-subtitle">La flecha de tendencia compara con el snapshot inmediatamente anterior</div>
          </div>
        </div>
        <table style="width:100%;border-collapse:collapse;min-width:700px">
          <thead><tr style="background:var(--bg-secondary);border-bottom:2px solid var(--border)">
            <th style="padding:10px 8px;text-align:left;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Etiqueta / Nombre</th>
            <th style="padding:10px 8px;text-align:left;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Fecha</th>
            <th style="padding:10px 8px;text-align:center;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Extra</th>
            <th style="padding:10px 8px;text-align:center;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Intra A</th>
            <th style="padding:10px 8px;text-align:center;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Intra B</th>
            <th style="padding:10px 8px;text-align:center;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Tendencia</th>
            <th style="padding:10px 8px;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Acciones</th>
          </tr></thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
      ` : ''}

      <!-- Div placeholder para comparación -->
      <div id="comparacion-panel"></div>
    `;

    document.getElementById('tab-historial').innerHTML = h;

    // Dibujar gráfico de tendencia si procede
    if (lista.length >= 2) {
      setTimeout(() => dibujarTendencia(lista), 100);
    }
  }

  function dibujarTendencia(lista) {
    if (typeof Chart === 'undefined') return;
    const ctx = document.getElementById('hist-trend-chart');
    if (!ctx) return;
    if (window._histChart) window._histChart.destroy();

    const ordenada = [...lista].reverse(); // cronológico
    const labels = ordenada.map(s => new Date(s.fecha).toLocaleDateString('es-CO', { day:'2-digit', month:'short' }));

    window._histChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          { label:'Extralaboral',   data: ordenada.map(s => s.totales.extra),  borderColor:'#4F46E5', backgroundColor:'rgba(79,70,229,0.1)', tension:0.4, fill:true, pointRadius:5 },
          { label:'Intralaboral A', data: ordenada.map(s => s.totales.intraA), borderColor:'#8B5CF6', backgroundColor:'rgba(139,92,246,0.05)', tension:0.4, fill:false, pointRadius:5 },
          { label:'Intralaboral B', data: ordenada.map(s => s.totales.intraB), borderColor:'#06B6D4', backgroundColor:'rgba(6,182,212,0.05)', tension:0.4, fill:false, pointRadius:5 }
        ]
      },
      options: {
        scales: {
          y: { min:0, max:100, ticks:{ callback: v => v+'%' } },
          x: { ticks:{ font:{size:10} } }
        },
        plugins: {
          legend: { position:'bottom', labels:{ font:{size:11} } },
          tooltip: { callbacks: { label: ctx => ` ${ctx.dataset.label}: ${ctx.raw}% — ${Scores.getRisk(ctx.raw).label}` } }
        }
      }
    });
  }

  function solicitarEtiquetaYguardar() {
    // Mini modal con input de texto
    App.showModal({
      icon: '💾',
      title: 'Guardar snapshot',
      body: `<div class="field" style="margin-top:8px">
        <label>Etiqueta del snapshot (opcional)</label>
        <input id="snap-label" placeholder="Ej: Evaluación inicial, Seguimiento 6 meses…" 
               style="padding:10px;border:1px solid var(--border-md);border-radius:8px;width:100%;font-size:14px;margin-top:6px"/>
      </div>`,
      confirmLabel: 'Guardar',
      confirmStyle: 'primary',
      onConfirm: () => {
        const etiqueta = document.getElementById('snap-label')?.value?.trim();
        const snap = guardarSnapshot(etiqueta);
        App.toast(`✓ Snapshot "${snap.etiqueta}" guardado.`);
        renderHistorial();
      }
    });
    setTimeout(() => document.getElementById('snap-label')?.focus(), 100);
  }

  function restaurarYnavegar(uid) {
    App.showModal({
      icon: '📂',
      title: 'Cargar snapshot',
      body: 'Se reemplazarán los datos actuales con este snapshot. Los datos actuales <strong>no guardados como snapshot</strong> se perderán.',
      confirmLabel: 'Cargar snapshot',
      confirmStyle: 'primary',
      onConfirm: () => {
        restaurar(uid);
        App.showTab('dashboard');
        App.toast('✓ Snapshot cargado correctamente.');
      }
    });
  }

  function verComparacion(uid) {
    const lista = cargar();
    const snap = lista.find(s => s.uid === uid);
    if (!snap) return;

    // Comparar snapshot seleccionado con evaluación actual
    const panel = document.getElementById('comparacion-panel');
    if (!panel) return;

    const comparar = (tipo, dims, cuest) => {
      const origR = Data.R[tipo];
      Data.R[tipo] = snap.R[tipo] || {};
      const snapScores = dims.map(d => ({ nombre: d.nombre, pct: Scores.calcDim(d.pregs, tipo, cuest) }));
      Data.R[tipo] = origR;
      const currScores = dims.map(d => ({ nombre: d.nombre, pct: Scores.calcDim(d.pregs, tipo, cuest) }));

      const filas = dims.map((d, i) => {
        const s = snapScores[i].pct, c = currScores[i].pct;
        if (s === null && c === null) return '';
        const rs = Scores.getRisk(s), rc = Scores.getRisk(c);
        const diff = (s !== null && c !== null) ? c - s : null;
        const difHtml = diff !== null
          ? `<span style="color:${diff < 0 ? 'var(--sin-color)' : diff > 0 ? 'var(--muy-color)' : 'var(--text-tertiary)'};font-weight:700">${diff > 0 ? '+' : ''}${diff}%</span>`
          : '—';
        return `<tr style="border-bottom:1px solid var(--border)">
          <td style="padding:8px;font-size:12px">${d.nombre}</td>
          <td style="padding:8px;text-align:center"><span class="badge ${rs.cls}" style="font-size:10px">${s !== null ? s+'%' : '—'}</span></td>
          <td style="padding:8px;text-align:center"><span class="badge ${rc.cls}" style="font-size:10px">${c !== null ? c+'%' : '—'}</span></td>
          <td style="padding:8px;text-align:center">${difHtml}</td>
        </tr>`;
      }).filter(Boolean).join('');

      if (!filas) return '';
      return `<div style="margin-bottom:1rem">
        <div style="font-size:11px;font-weight:700;color:var(--primary);text-transform:uppercase;margin-bottom:8px">${tipo === 'extra' ? 'Extralaboral' : tipo === 'intraA' ? 'Intralaboral A' : 'Intralaboral B'}</div>
        <table style="width:100%;border-collapse:collapse">
          <thead><tr style="background:var(--bg-secondary)">
            <th style="padding:8px;text-align:left;font-size:10px;color:var(--text-tertiary)">Dimensión</th>
            <th style="padding:8px;text-align:center;font-size:10px;color:var(--text-tertiary)">Snapshot</th>
            <th style="padding:8px;text-align:center;font-size:10px;color:var(--text-tertiary)">Actual</th>
            <th style="padding:8px;text-align:center;font-size:10px;color:var(--text-tertiary)">Δ Diferencia</th>
          </tr></thead>
          <tbody>${filas}</tbody>
        </table>
      </div>`;
    };

    panel.innerHTML = `<div class="card" style="margin-top:2rem;border-top:4px solid var(--primary)">
      <div class="card-header">
        <div>
          <div class="card-title">📊 Comparación: "${snap.etiqueta}" vs. Actual</div>
          <div class="card-subtitle">Snapshot del ${new Date(snap.fecha).toLocaleDateString('es-CO')} · Diferencias por dimensión</div>
        </div>
        <button class="tbtn" style="font-size:11px" onclick="document.getElementById('comparacion-panel').innerHTML=''">✕ Cerrar</button>
      </div>
      ${comparar('extra', Data.extra.dimensiones, Data.extra)}
      ${comparar('intraA', Data.intraA.dimensiones, Data.intraA)}
      ${comparar('intraB', Data.intraB.dimensiones, Data.intraB)}
    </div>`;
    panel.scrollIntoView({ behavior: 'smooth' });
  }

  function confirmarEliminar(uid, etiqueta) {
    App.showModal({
      icon: '🗑️',
      title: 'Eliminar snapshot',
      body: `¿Eliminar el snapshot <strong>"${etiqueta}"</strong>? Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar',
      confirmStyle: 'danger',
      onConfirm: () => { eliminar(uid); renderHistorial(); App.toast('Snapshot eliminado.'); }
    });
  }

  function exportarHistorialCSV() {
    const lista = cargar();
    if (!lista.length) { App.toast('No hay snapshots guardados.'); return; }
    const rows = [['Etiqueta','Nombre','Fecha','Extra%','ExtraNivel','IntraA%','IntraANivel','IntraB%','IntraBNivel']];
    lista.forEach(snap => {
      rows.push([
        `"${snap.etiqueta}"`, `"${snap.nombre}"`,
        new Date(snap.fecha).toLocaleDateString('es-CO'),
        snap.totales.extra  ?? '—', snap.totales.extra  !== null ? Scores.getRisk(snap.totales.extra).label  : '—',
        snap.totales.intraA ?? '—', snap.totales.intraA !== null ? Scores.getRisk(snap.totales.intraA).label : '—',
        snap.totales.intraB ?? '—', snap.totales.intraB !== null ? Scores.getRisk(snap.totales.intraB).label : '—'
      ]);
    });
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `historial_psicosocial_${new Date().toISOString().slice(0,10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
    App.toast(`✓ Historial CSV exportado.`);
  }

  return { renderHistorial, solicitarEtiquetaYguardar, restaurarYnavegar, verComparacion, confirmarEliminar, exportarHistorialCSV };
})();
