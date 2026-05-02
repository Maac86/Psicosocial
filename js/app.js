/* ═══════════════════════════════════════════════
   js/app.js — Orquestador de la Aplicación PRO v4
   Mejoras: selector de tipo de evaluación,
   navegación dinámica, baremos oficiales
   ═══════════════════════════════════════════════ */

const App = (() => {

  const TABS = ['dashboard','extra','intraA','intraB','estres','resultados','grupal','historial','consentimiento','guia'];
  let currentTab = 'dashboard';
  const sectionPage = { extra: 0, intraA: 0, intraB: 0, estres: 0 };

  function init() {
    Data.load();
    registrarSW();
    showTab('guia'); // Iniciar con la Guía Técnica por solicitud del usuario
    setupEvents();
    setupModal();
    startAutoSave();
    updateNavVisibility();
    console.log('PsicoEval Pro v4 inicializado.');
  }

  /* ─── SERVICE WORKER ─────────────────────────── */
  function registrarSW() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js')
        .then(() => console.log('SW registrado — modo offline activo'))
        .catch(err => console.warn('SW no disponible:', err));
    }
  }

  /* ─── AUTOSAVE REAL ──────────────────────────── */
  function startAutoSave() {
    setInterval(() => {
      Data.saveMeta();
      const status = document.getElementById('save-status');
      if (status) {
        const t = new Date().toLocaleTimeString('es-CO', { hour:'2-digit', minute:'2-digit' });
        status.innerHTML = '✓ Guardado ' + t;
        status.style.color = '#10B981';
        setTimeout(() => { status.innerHTML = 'Sistema Listo'; status.style.color = ''; }, 3000);
      }
    }, 20000);
  }

  /* ─── EVENTOS ────────────────────────────────── */
  function setupEvents() {
    const mBtn = document.getElementById('mobile-menu-btn');
    if (mBtn) mBtn.addEventListener('click', () => document.getElementById('sidebar').classList.toggle('active'));
    document.addEventListener('click', (e) => {
      const sb = document.getElementById('sidebar');
      const mb = document.getElementById('mobile-menu-btn');
      if (sb && sb.classList.contains('active') && !sb.contains(e.target) && e.target !== mb)
        sb.classList.remove('active');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeModal(); document.getElementById('sidebar')?.classList.remove('active'); }
    });
  }

  /* ─── MODAL ──────────────────────────────────── */
  function setupModal() {
    document.body.insertAdjacentHTML('beforeend', `
      <div id="app-modal" class="modal-overlay" style="display:none">
        <div class="modal-box">
          <div class="modal-icon" id="modal-icon">⚠️</div>
          <div class="modal-title" id="modal-title">Confirmar acción</div>
          <div class="modal-body" id="modal-body"></div>
          <div class="modal-actions">
            <button class="btn btn-secondary" id="modal-cancel">Cancelar</button>
            <button class="btn" id="modal-confirm">Confirmar</button>
          </div>
        </div>
      </div>
    `);
    document.getElementById('modal-cancel').addEventListener('click', closeModal);
    document.getElementById('app-modal').addEventListener('click', (e) => { if (e.target.id === 'app-modal') closeModal(); });
  }

  function showModal({ icon = '⚠️', title, body, confirmLabel = 'Confirmar', confirmStyle = 'danger', onConfirm }) {
    document.getElementById('modal-icon').textContent = icon;
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = body;
    const btn = document.getElementById('modal-confirm');
    btn.textContent = confirmLabel;
    btn.style.cssText = confirmStyle === 'danger'
      ? 'background:var(--muy-color);color:#fff;border-color:var(--muy-color)'
      : 'background:var(--primary);color:#fff;border-color:var(--primary)';
    btn.onclick = () => { closeModal(); if (onConfirm) onConfirm(); };
    document.getElementById('app-modal').style.display = 'flex';
  }

  function closeModal() {
    const m = document.getElementById('app-modal');
    if (m) m.style.display = 'none';
  }

  /* ─── VISIBILIDAD DE NAVEGACIÓN ──────────────── */
  function updateNavVisibility() {
    const activos = Scores.getActiveTipos();
    const navMap = { extra: 'nav-extra', intraA: 'nav-intraA', intraB: 'nav-intraB', estres: 'nav-estres' };

    // Cuestionarios: solo mostrar los activos para el tipo de evaluación
    Object.entries(navMap).forEach(([tipo, navId]) => {
      const el = document.getElementById(navId);
      if (el) el.style.display = activos.includes(tipo) ? '' : 'none';
    });

    // Consentimiento: siempre visible si el usuario está registrado
    const navConsent = document.getElementById('nav-consentimiento');
    if (navConsent) navConsent.style.display = Data.meta.userRegistered ? '' : 'none';

    // Tabs de análisis: solo si hay registro
    ['nav-resultados','nav-historial','nav-grupal'].forEach(navId => {
      const el = document.getElementById(navId);
      if (el) el.style.display = Data.meta.userRegistered ? '' : 'none';
    });
  }

  /* ─── CAMBIAR TIPO DE EVALUACIÓN ─────────────── */
  function setTipoEvaluacion(tipo) {
    Data.meta.tipoEvaluacion = tipo;
    Data.saveMeta();
    Data.save();
    updateNavVisibility();
    showTab('dashboard');
  }

  /* ─── TABS ───────────────────────────────────── */
  function showTab(id) {
    if (!TABS.includes(id)) id = 'dashboard';

    // PASO 1: Sin registro de usuario → solo dashboard y guia son accesibles
    const tabsRequierenRegistro = ['extra','intraA','intraB','estres','resultados','grupal','historial','consentimiento'];
    if (tabsRequierenRegistro.includes(id) && !Data.meta.userRegistered) {
      App.toast('⚠️ Complete primero los datos del evaluado.');
      id = 'dashboard';
    }

    // PASO 2: Con registro pero sin consentimiento → redirigir a consentimiento
    // (solo para tabs de cuestionarios y resultados, NO para grupal/historial/guia)
    const tabsRequierenConsentimiento = ['extra', 'intraA', 'intraB', 'estres', 'resultados'];
    if (tabsRequierenConsentimiento.includes(id) && Data.meta.userRegistered && !Consentimiento.tieneConsentimiento()) {
      App.toast('⚠️ Debe firmar el consentimiento informado antes de iniciar.');
      id = 'consentimiento';
    }

    // PASO 3: Con consentimiento pero sin tipo de evaluación → redirigir a dashboard (mostrará selector)
    const tabsRequierenTipo = ['extra','intraA','intraB','estres','resultados'];
    if (tabsRequierenTipo.includes(id) && Data.meta.userRegistered && Consentimiento.tieneConsentimiento() && !Data.meta.tipoEvaluacion) {
      id = 'dashboard';
    }

    // PASO 4: Si se intenta acceder a un cuestionario no activo, redirigir al dashboard
    const activos = Scores.getActiveTipos();
    if (['extra','intraA','intraB','estres'].includes(id) && !activos.includes(id)) {
      App.toast('⚠️ Este cuestionario no está activo en la evaluación seleccionada.');
      id = 'dashboard';
    }

    currentTab = id;
    TABS.forEach(t => {
      const pane = document.getElementById(`tab-${t}`);
      const nav  = document.getElementById(`nav-${t}`);
      if (pane) pane.style.display = (t === id) ? 'block' : 'none';
      if (nav)  nav.classList.toggle('active', t === id);
    });
    renderCurrent();
    updateProgs();
    updateNavVisibility();
    window.scrollTo(0, 0);
    document.getElementById('sidebar')?.classList.remove('active');
  }

  function renderCurrent() {
    const id = currentTab;
    if (id === 'dashboard')     Render.renderDashboard();
    if (id === 'extra')         Render.renderExtra(sectionPage.extra);
    if (id === 'intraA')        Render.renderIntraA(sectionPage.intraA);
    if (id === 'intraB')        Render.renderIntraB(sectionPage.intraB);
    if (id === 'estres')        Render.renderEstres(sectionPage.estres);
    if (id === 'resultados')    { Render.renderResultados(); setTimeout(() => Render.drawCharts(), 150); }
    if (id === 'grupal')        Multi.renderGrupal();
    if (id === 'historial')     Historial.renderHistorial();
    if (id === 'consentimiento') Consentimiento.renderConsentimiento();
    if (id === 'guia')          Render.renderGuia();
  }

  /* ─── PAGINACIÓN DE SECCIONES ─────────────────── */
  function goSection(tipo, dir) {
    const cuest = Data[tipo];
    const allSecs = [...cuest.secciones];
    if (cuest.seccionesOpcionales) {
      cuest.seccionesOpcionales.forEach(s => {
        const active = (s.cond === 'clientes' && Data.meta[tipo].atiendeclientes) ||
                       (s.cond === 'colaboradores' && Data.meta[tipo].tieneColaboradores);
        if (active) allSecs.push(s);
      });
    }

    const currentPage = sectionPage[tipo];
    const totalPages = allSecs.length;

    // Avanzar al siguiente cuestionario o resultados si es la última página
    if (dir > 1 || (dir > 0 && currentPage + dir >= totalPages)) {
      const activos = Scores.getActiveTipos();
      const currentIndex = activos.indexOf(tipo);
      if (currentIndex !== -1 && currentIndex < activos.length - 1) {
        showTab(activos[currentIndex + 1]);
        return;
      } else {
        showTab('resultados');
        return;
      }
    }

    sectionPage[tipo] = Math.max(0, Math.min(totalPages - 1, currentPage + dir));
    Data.saveMeta();
    renderCurrent();
    window.scrollTo(0, 0);
  }

  function jumpSection(tipo, idx) {
    sectionPage[tipo] = idx;
    renderCurrent();
    window.scrollTo(0, 0);
  }

  /* ─── RESPUESTAS ─────────────────────────────── */
  function setR(tipo, n, val) {
    Data.R[tipo][n] = val;
    Data.save();
    const row = document.querySelector(`[data-qrow="${tipo}-${n}"]`);
    if (row) {
      row.querySelectorAll('.opt').forEach((b, i) => {
        const isEstres = tipo === 'estres';
        const clsArr = isEstres ? ['s0','s1','s2','s3'] : ['s4','s3','s2','s1','s0'];
        b.className = 'opt' + (i === val ? ' ' + clsArr[i] : '');
      });
      row.classList.remove('q-unanswered');
    }
    updateProgs();
    updateMissingBadge(tipo);
  }

  function updateMissingBadge(tipo) {
    const el = document.getElementById(`missing-${tipo}`);
    if (!el) return;
    const prog = Scores.countProg(tipo, Data[tipo], Data.meta[tipo]);
    const m = prog.tot - prog.ans;
    el.textContent = m === 0 ? '✓ Completo' : `${m} pendientes`;
    el.style.background = m === 0 ? 'var(--sin-bg)' : 'var(--medio-bg)';
    el.style.color = m === 0 ? 'var(--sin-color)' : 'var(--medio-color)';
  }

  /* ─── PROGRESO SIDEBAR ───────────────────────── */
  function updateProgs() {
    const activos = Scores.getActiveTipos();
    [{ id:'extra',c:Data.extra,m:Data.meta.extra },
     { id:'intraA',c:Data.intraA,m:Data.meta.intraA },
     { id:'intraB',c:Data.intraB,m:Data.meta.intraB },
     { id:'estres',c:Data.estres,m:Data.meta.estres }].forEach(p => {
      const el = document.getElementById('prog-' + p.id);
      if (el) {
        if (activos.includes(p.id)) {
          const s = Scores.countProg(p.id, p.c, p.m);
          el.textContent = s.pct + '%';
          el.className = 'prog-badge' + (s.pct === 100 ? ' done' : '');
        } else {
          el.textContent = '—';
          el.className = 'prog-badge';
        }
      }
    });
  }

  /* ─── GUARDAR / CARGAR ───────────────────────── */
  function guardar() {
    Data.save();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(Data.exportAll()));
    const a = document.createElement('a');
    a.setAttribute("href", dataStr);
    a.setAttribute("download", `evaluacion_psicosocial_${new Date().toISOString().slice(0,10)}.json`);
    a.click();
    toast('✓ Datos descargados correctamente.');
  }

  function cargar(e) {
    const file = e.target?.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const json = JSON.parse(ev.target.result);
        Data.importAll(json);
        sectionPage.extra = 0; sectionPage.intraA = 0; sectionPage.intraB = 0; sectionPage.estres = 0;
        updateNavVisibility();
        showTab('dashboard');
        toast('✓ Datos cargados con éxito.');
      } catch (err) {
        toast('❌ Error al cargar el archivo.');
        console.error(err);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  /* ─── LIMPIAR ────────────────────────────────── */
  function limpiar() {
    showModal({
      icon: '🗑️', title: 'Borrar todos los datos',
      body: 'Se eliminarán <strong>todas las respuestas</strong>, metadatos y datos del evaluado actual. <u>Esta acción no se puede deshacer.</u><br><br>Los listados de evaluados grupales, historial y consentimientos se <strong>conservarán</strong>.',
      confirmLabel: 'Sí, borrar datos actuales',
      confirmStyle: 'danger',
      onConfirm: () => {
        // Borrar solo el evaluado actual, no el listado grupal ni historial
        localStorage.removeItem('psico_resps');
        localStorage.removeItem('psico_meta');
        location.reload();
      }
    });
  }

  /** Limpia datos actuales para ingresar un nuevo evaluado */
  function limpiarParaNuevo() {
    showModal({
      icon: '🆕', title: 'Nuevo evaluado',
      body: '¿Guardar primero el evaluado actual en el listado grupal antes de comenzar uno nuevo?',
      confirmLabel: 'Sí, guardar y nuevo',
      confirmStyle: 'primary',
      onConfirm: () => {
        Multi.guardarActualEnLista();
        localStorage.removeItem('psico_resps');
        localStorage.removeItem('psico_meta');
        location.reload();
      }
    });
  }

  /* ─── VALIDACIÓN Y EXPORTAR PDF ──────────────── */
  function exportarPDF(tipo) {
    const warnings = [];
    const tiposMap = { extra:'Extralaboral', intraA:'Intralaboral A', intraB:'Intralaboral B', estres:'Estrés' };
    const activos = Scores.getActiveTipos();

    // Si tipo es 'all', usar solo los activos
    const evSrc = tipo === 'all' ? activos : [tipo];
    const ev = Data.meta.comun.evaluador;
    if (!ev.nombre)   warnings.push('Nombre del evaluador');
    if (!ev.licencia) warnings.push('N° de licencia SO <em>(obligatorio — Res. 2646/2008)</em>');
    if (!ev.tarjeta)  warnings.push('N° de tarjeta profesional <em>(obligatorio — Res. 2646/2008)</em>');
    const tiposValidar = tipo === 'all' ? activos : [tipo];
    tiposValidar.forEach(t => {
      const prog = Scores.countProg(t, Data[t], Data.meta[t]);
      if (prog.ans === 0 && t !== 'estres') warnings.push(`${tiposMap[t]}: sin respuestas registradas`);
      else if (prog.ans > 0 && prog.pct < 100) warnings.push(`${tiposMap[t]}: ${prog.tot - prog.ans} pregunta(s) sin responder`);
    });
    if (warnings.length > 0) {
      showModal({
        icon: '⚠️', title: 'Advertencias antes de exportar',
        body: `<p style="margin-bottom:10px;color:var(--text-secondary);font-size:13px">El informe puede generarse, pero tiene información incompleta:</p>
               <ul style="font-size:13px;color:var(--alto-color);padding-left:18px;line-height:2">${warnings.map(w => `<li>${w}</li>`).join('')}</ul>
               <p style="margin-top:10px;font-size:12px;color:var(--text-tertiary)">Sin licencia y tarjeta el informe no tiene validez legal.</p>`,
        confirmLabel: 'Generar de todas formas', confirmStyle: 'primary',
        onConfirm: () => PDF.export(tipo)
      });
    } else {
      PDF.export(tipo);
    }
  }

  /* ─── EXPORTAR CSV ───────────────────────────── */
  function exportarCSV() {
    const activos = Scores.getActiveTipos();
    const rows = [['Cuestionario','N° Pregunta','Texto','Respuesta (0-4)','Invertida','Puntaje riesgo']];
    activos.forEach(tipo => {
      const allQ = Scores.getAllPregs(Data[tipo]);
      allQ.forEach(q => {
        const val = Data.R[tipo][q.n];
        const score = val !== undefined ? Scores.scoreVal(val, q.inv, tipo) : '';
        const label = tipo === 'extra' ? 'Extralaboral' : tipo === 'intraA' ? 'Intralaboral A' : tipo === 'intraB' ? 'Intralaboral B' : 'Estrés';
        rows.push([label, q.n, `"${q.t.replace(/"/g,'""')}"`, val !== undefined ? val : '', q.inv ? 'sí' : 'no', score]);
      });
    });
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `datos_psicosocial_${new Date().toISOString().slice(0,10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
    toast('✓ CSV exportado.');
  }

  /* ─── EXPORTAR XLSX ──────────────────────────── */
  function exportarXLSX() {
    // Carga SheetJS dinámicamente si no está disponible
    function doExport() {
      const XLSX = window.XLSX;
      const wb = XLSX.utils.book_new();
      const activos = Scores.getActiveTipos();

      // Hoja 1: Respuestas crudas
      const rawRows = [['Cuestionario','N° Pregunta','Texto pregunta','Respuesta (0-4)','Invertida','Puntaje riesgo','Opción texto']];
      const optsLabel = ['Siempre','Casi siempre','Algunas veces','Casi nunca','Nunca'];
      const optsEstres = ['Siempre','Casi siempre','A veces','Nunca'];
      activos.forEach(tipo => {
        const allQ = Scores.getAllPregs(Data[tipo]);
        allQ.forEach(q => {
          const val = Data.R[tipo][q.n];
          const score = val !== undefined ? Scores.scoreVal(val, q.inv, tipo) : '';
          const label = tipo === 'extra' ? 'Extralaboral' : tipo === 'intraA' ? 'Intralaboral A' : tipo === 'intraB' ? 'Intralaboral B' : 'Estrés';
          rawRows.push([
            label,
            q.n, q.t,
            val !== undefined ? val : '',
            q.inv ? 'Sí' : 'No',
            score,
            val !== undefined ? (tipo === 'estres' ? optsEstres[val] : optsLabel[val]) : ''
          ]);
        });
      });
      const wsRaw = XLSX.utils.aoa_to_sheet(rawRows);
      wsRaw['!cols'] = [12,10,60,14,10,14,15].map(w => ({ wch: w }));
      XLSX.utils.book_append_sheet(wb, wsRaw, 'Respuestas');

      // Hoja 2: Puntajes por dimensión
      const dimRows = [['Cuestionario','Dominio','Dimensión','Puntaje (%)','Nivel de riesgo']];
      const addDims = (dims, tipo, cuest, label) => {
        dims.forEach(d => {
          const pct = Scores.calcDim(d.pregs, tipo, cuest);
          const r = Scores.getRisk(pct, tipo, 'dimension', d.nombre);
          dimRows.push([label, d.dom || 'General', d.nombre, pct !== null ? pct : '', pct !== null ? r.label : 'Sin datos']);
        });
        const total = Scores.calcTotal(dims, tipo, cuest);
        const tr = Scores.getRisk(total, tipo, 'total');
        dimRows.push([label, '—', 'TOTAL', total !== null ? total : '', total !== null ? tr.label : 'Sin datos']);
        dimRows.push([]);
      };
      activos.forEach(tipo => {
        const label = tipo === 'extra' ? 'Extralaboral' : tipo === 'intraA' ? 'Intralaboral A' : tipo === 'intraB' ? 'Intralaboral B' : 'Estrés';
        addDims(Data[tipo].dimensiones, tipo, Data[tipo], label);
      });
      const wsDims = XLSX.utils.aoa_to_sheet(dimRows);
      wsDims['!cols'] = [16,30,55,14,18].map(w => ({ wch: w }));
      XLSX.utils.book_append_sheet(wb, wsDims, 'Dimensiones');

      // Hoja 3: Datos del evaluado
      const metaRows = [['Campo','Valor']];
      const metaSrc = Data.meta.comun;
      const fields = ['nombre','id','cargo','empresa','depto','edad','sexo','fecha'];
      fields.forEach(f => {
        if (metaSrc.datos[f]) metaRows.push([f.charAt(0).toUpperCase()+f.slice(1), metaSrc.datos[f]]);
      });
      metaRows.push([]);
      metaRows.push(['— EVALUADOR —','']);
      const ev = Data.meta.comun.evaluador;
      const evFields = ['nombre','licencia','tarjeta','profesion','posgrado'];
      evFields.forEach(f => {
        if (ev[f]) metaRows.push([f.charAt(0).toUpperCase()+f.slice(1), ev[f]]);
      });
      metaRows.push([]);
      metaRows.push(['Tipo de evaluación', Data.meta.tipoEvaluacion || 'todas']);
      const wsMeta = XLSX.utils.aoa_to_sheet(metaRows);
      wsMeta['!cols'] = [20,40].map(w => ({ wch: w }));
      XLSX.utils.book_append_sheet(wb, wsMeta, 'Datos evaluado');

      const fecha = new Date().toISOString().slice(0,10);
      XLSX.writeFile(wb, `informe_psicosocial_${fecha}.xlsx`);
      toast('✓ Archivo Excel exportado correctamente.');
    }

    if (window.XLSX) {
      doExport();
    } else {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
      script.onload = doExport;
      script.onerror = () => toast('❌ No se pudo cargar la librería Excel. Verifique su conexión.');
      document.head.appendChild(script);
      toast('Cargando librería Excel...');
    }
  }

  /* ─── TOAST ──────────────────────────────────── */
  function toast(msg, duration = 3500) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.innerHTML = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), duration);
  }

  return {
    init, showTab, renderCurrent, setR, setTipoEvaluacion,
    guardar, cargar, limpiar, limpiarParaNuevo,
    goSection, jumpSection,
    exportarPDF, exportarCSV, exportarXLSX,
    toast, showModal, closeModal, updateProgs, updateNavVisibility
  };
})();

document.addEventListener('DOMContentLoaded', App.init);
