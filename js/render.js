/* ═══════════════════════════════════════════════
   js/render.js — Renderizado PRO v3
   Mejoras: selector de tipo de evaluación,
   baremos oficiales, filtrado por tipo activo,
   paginación, missing indicator, radar por dominios
   ═══════════════════════════════════════════════ */

const Render = (() => {

  const DOM_ICONS = {
    'Liderazgo y relaciones sociales': '👥',
    'Control sobre el trabajo':        '🎯',
    'Demandas del trabajo':            '⚡',
    'Recompensas':                     '🏆',
    'General':                         '📋'
  };

  const RIESGO_ICONS = {
    'Sin riesgo':      '✅',
    'Riesgo bajo':     '🔵',
    'Riesgo medio':    '🟡',
    'Riesgo alto':     '🟠',
    'Riesgo muy alto': '🔴',
    'Sin respuestas':  '—'
  };

  const TIPO_LABELS = {
    extra:  'Extralaboral',
    intraA: 'Intralaboral A',
    intraB: 'Intralaboral B',
    estres: 'Estrés'
  };

  /* ─── SELECTOR DE TIPO DE EVALUACIÓN ─────────── */
  function buildTipoSelector() {
    const current = Data.meta.tipoEvaluacion || null;
    const options = [
      { val:'intraA', icon:'👔', title:'Intralaboral A + Extra + Estrés', desc:'Directivos, jefes, profesionales y técnicos.', color:'#4F46E5' },
      { val:'intraB', icon:'🔧', title:'Intralaboral B + Extra + Estrés', desc:'Auxiliares, operarios y personal sin mando.', color:'#7C3AED' },
      { val:'extra',  icon:'🏠', title:'Solo Extralaboral',              desc:'Únicamente condiciones del entorno personal.', color:'#0891B2' },
      { val:'todas',  icon:'📋', title:'Batería Completa (A+B+E+S)',     desc:'Aplicar todos los instrumentos simultáneamente.', color:'#059669' }
    ];

    const cards = options.map(o => {
      const isActive = current === o.val;
      return `<button onclick="App.setTipoEvaluacion('${o.val}')" style="
        flex:1;min-width:200px;padding:18px 16px;border-radius:14px;border:2px solid ${isActive ? o.color : 'var(--border)'};
        background:${isActive ? o.color+'10' : 'var(--bg)'};cursor:pointer;text-align:left;transition:all 0.2s;
        ${isActive ? `box-shadow:0 0 0 1px ${o.color}40, 0 4px 12px ${o.color}20;` : ''}
        position:relative;overflow:hidden;
      ">
        ${isActive ? `<div style="position:absolute;top:10px;right:10px;background:${o.color};color:#fff;font-size:9px;font-weight:800;padding:2px 8px;border-radius:4px;text-transform:uppercase;">Activo</div>` : ''}
        <div style="font-size:28px;margin-bottom:8px">${o.icon}</div>
        <div style="font-size:14px;font-weight:700;color:${isActive ? o.color : 'var(--text)'};letter-spacing:-0.01em">${o.title}</div>
        <div style="font-size:11px;color:var(--text-tertiary);margin-top:4px;line-height:1.4">${o.desc}</div>
      </button>`;
    }).join('');

    // Botón de continuar — solo visible cuando hay tipo seleccionado
    const firstTab = current === 'intraA' ? 'intraA' : current === 'intraB' ? 'intraB' : current === 'extra' ? 'extra' : current === 'todas' ? 'extra' : null;
    const btnContinuar = current ? `
      <div style="display:flex;justify-content:flex-end;margin-top:1rem">
        <button class="btn btn-primary" style="padding:12px 28px;font-size:14px" onclick="App.showTab('${firstTab}')">
          Comenzar cuestionario →
        </button>
      </div>` : `
      <div style="font-size:12px;color:var(--text-tertiary);margin-top:12px;text-align:center">
        ⬆️ Seleccione el tipo de evaluación para continuar
      </div>`;

    return `
      <div class="card" style="margin-bottom:2rem;border-top:4px solid var(--primary)">
        <div class="card-header">
          <div>
            <div class="card-title">🎯 Tipo de Evaluación</div>
            <div class="card-subtitle">Seleccione el tipo de prueba según el cargo del evaluado. Esto determina qué cuestionarios se muestran.</div>
          </div>
        </div>
        <div style="display:flex;gap:12px;flex-wrap:wrap;padding:0 0 4px 0">${cards}</div>
        <div style="font-size:11px;color:var(--text-tertiary);padding-top:8px;border-top:1px solid var(--border);margin-top:12px">
          ℹ️ <strong>Forma A</strong> se aplica a jefes, profesionales y técnicos. <strong>Forma B</strong> a auxiliares y operarios. El cuestionario <strong>Extralaboral</strong> siempre se incluye por normativa.
        </div>
        ${btnContinuar}
      </div>`;
  }

  /* ─── REGISTRO INICIAL DE USUARIO ────────────── */
  function isUserRegistered() {
    const d = Data.meta.comun.datos;
    return !!(d.nombre && d.id && d.cargo && d.empresa && d.fecha && d.sexo);
  }

  function renderRegistroInicial() {
    const d = Data.meta.comun.datos;
    const prefix = 'Data.meta.comun';
    const h = `
      <div style="max-width:640px;margin:0 auto">
        <div style="text-align:center;margin-bottom:2rem">
          <div style="font-size:48px;margin-bottom:12px">📋</div>
          <h1 style="font-size:26px;font-weight:800;color:var(--text);letter-spacing:-0.03em;margin-bottom:8px">Registro del Evaluado</h1>
          <p style="font-size:14px;color:var(--text-secondary);max-width:480px;margin:0 auto;line-height:1.6">Complete los datos del trabajador antes de iniciar la evaluación. Solo debe hacerlo una vez — no se pedirán de nuevo en cada cuestionario.</p>
        </div>

        <div class="card" style="border-top:4px solid var(--primary)">
          <div class="card-header">
            <div>
              <div class="card-title">👤 Datos del Trabajador</div>
              <div class="card-subtitle">Todos los campos son requeridos para continuar</div>
            </div>
          </div>

          <div class="field-grid" style="margin-top:0.5rem">
            <div class="field">
              <label>Nombre completo <span style="color:var(--muy-color)">*</span></label>
              <input value="${escHtml(d.nombre||'')}" oninput="${prefix}.datos.nombre=this.value;Data.saveMeta()" placeholder="Nombre del trabajador" style="${!d.nombre?'border-color:var(--medio-border)':''}"/>
            </div>
            <div class="field">
              <label>Número de identificación <span style="color:var(--muy-color)">*</span></label>
              <input value="${escHtml(d.id||'')}" oninput="${prefix}.datos.id=this.value;Data.saveMeta()" placeholder="Cédula o ID" style="${!d.id?'border-color:var(--medio-border)':''}"/>
            </div>
            <div class="field">
              <label>Cargo <span style="color:var(--muy-color)">*</span></label>
              <input value="${escHtml(d.cargo||'')}" oninput="${prefix}.datos.cargo=this.value;Data.saveMeta()" placeholder="Cargo actual" style="${!d.cargo?'border-color:var(--medio-border)':''}"/>
            </div>
            <div class="field">
              <label>Departamento / Sección</label>
              <input value="${escHtml(d.depto||'')}" oninput="${prefix}.datos.depto=this.value;Data.saveMeta()" placeholder="Área o departamento"/>
            </div>
            <div class="field">
              <label>Empresa <span style="color:var(--muy-color)">*</span></label>
              <input value="${escHtml(d.empresa||'')}" oninput="${prefix}.datos.empresa=this.value;Data.saveMeta()" placeholder="Nombre de la empresa" style="${!d.empresa?'border-color:var(--medio-border)':''}"/>
            </div>
            <div class="field">
              <label>Edad</label>
              <input value="${escHtml(d.edad||'')}" oninput="${prefix}.datos.edad=this.value;Data.saveMeta()" placeholder="Edad en años" type="number" min="18" max="99"/>
            </div>
            <div class="field">
              <label>Sexo <span style="color:var(--muy-color)">*</span></label>
              <select onchange="${prefix}.datos.sexo=this.value;Data.saveMeta()" style="${!d.sexo?'border-color:var(--medio-border)':''}">
                <option value="" ${!d.sexo?'selected':''}>Seleccionar</option>
                <option value="M" ${d.sexo==='M'?'selected':''}>Masculino</option>
                <option value="F" ${d.sexo==='F'?'selected':''}>Femenino</option>
                <option value="O" ${d.sexo==='O'?'selected':''}>Otro / No reporta</option>
              </select>
            </div>
            <div class="field">
              <label>Fecha de aplicación <span style="color:var(--muy-color)">*</span></label>
              <input type="date" value="${d.fecha||''}" oninput="${prefix}.datos.fecha=this.value;Data.saveMeta()" style="${!d.fecha?'border-color:var(--medio-border)':''}"/>
            </div>
          </div>

          <div class="info-banner" style="margin-top:0.5rem;font-size:12px">
            ℹ️ Estos datos quedan asociados a todos los cuestionarios y aparecerán automáticamente en el informe PDF.
          </div>

        <div class="card" style="border-top:4px solid var(--primary);margin-top:2rem">
          <div class="card-header">
            <div>
              <div class="card-title">📝 Datos del Evaluador Responsable</div>
              <div class="card-subtitle">Requerido para la validez legal del informe final</div>
            </div>
          </div>
          <div style="padding:0 0 1rem 0">
            ${camposEvaluador()}
          </div>
        </div>

        <div style="margin-top:2rem;display:flex;justify-content:center;margin-bottom:4rem">
          <button class="btn btn-primary" style="padding:16px 48px;font-size:16px;border-radius:14px;box-shadow:0 10px 15px -3px rgba(79, 70, 229, 0.3)" onclick="Render.confirmarRegistro()">
            Confirmar y Continuar →
          </button>
        </div>
      </div>
    `;
    document.getElementById('tab-dashboard').innerHTML = h;
  }

  function confirmarRegistro() {
    const d = Data.meta.comun.datos;
    const faltantes = [];
    if (!d.nombre)  faltantes.push('Nombre completo');
    if (!d.id)      faltantes.push('Número de identificación');
    if (!d.cargo)   faltantes.push('Cargo');
    if (!d.empresa) faltantes.push('Empresa');
    if (!d.sexo)    faltantes.push('Sexo');
    if (!d.fecha)   faltantes.push('Fecha de aplicación');

    const ev = Data.meta.comun.evaluador;
    if (faltantes.length) {
      App.toast(`⚠️ Faltan datos del trabajador: ${faltantes.join(', ')}`);
      renderRegistroInicial();
      return;
    }

    if (!ev.nombre || !ev.tarjeta || !ev.licencia) {
      App.toast(`⚠️ Complete los datos obligatorios del evaluador para continuar.`);
      renderRegistroInicial();
      return;
    }

    const yaEstaba = Data.meta.userRegistered;
    Data.meta.userRegistered = true;
    Data.saveMeta();

    // Solo redirigir a consentimiento si es un registro nuevo
    // Si ya estaba registrado (edición de perfil), volver al dashboard
    if (!yaEstaba) {
      App.showTab('consentimiento');
    } else {
      App.showTab('dashboard');
      App.toast('✓ Datos del evaluado actualizados.');
    }
  }

  /* ─── PANTALLA DE SELECCIÓN DE PRUEBA ────────── */
  function renderSeleccionEval() {
    const nombre = escHtml(Data.meta.comun.datos.nombre);
    const h = `
      <div style="max-width:800px;margin:1rem auto">
        <div style="text-align:center;margin-bottom:2rem">
          <div style="font-size:48px;margin-bottom:12px">🎯</div>
          <h1 style="font-size:26px;font-weight:800;color:var(--text);letter-spacing:-0.03em;margin-bottom:8px">Seleccione el Tipo de Evaluación</h1>
          <p style="font-size:14px;color:var(--text-secondary);max-width:480px;margin:0 auto;line-height:1.6">
            ${nombre ? `Para <strong>${nombre}</strong>, elija` : 'Elija'} el tipo de cuestionario según el nivel del cargo.
          </p>
        </div>
        ${buildTipoSelector()}
      </div>
    `;
    document.getElementById('tab-dashboard').innerHTML = h;
  }

  /* ─── DASHBOARD ──────────────────────────────── */
  function renderDashboard() {
    // Si el usuario aún no ha registrado sus datos, mostrar formulario de registro
    if (!Data.meta.userRegistered && !isUserRegistered()) {
      renderRegistroInicial();
      return;
    }
    // Si isUserRegistered() es true pero el flag no está seteado, sincronizarlo
    if (isUserRegistered() && !Data.meta.userRegistered) {
      Data.meta.userRegistered = true;
      Data.saveMeta();
    }

    // NUEVO: Si no se ha seleccionado tipo de evaluación, mostrar pantalla de selección
    if (!Data.meta.tipoEvaluacion) {
      renderSeleccionEval();
      return;
    }

    const activos = Scores.getActiveTipos();

    const allCards = [
      { id:'extra',  icon:'🏡', title:'Extralaboral',    desc:'Condiciones del entorno familiar y personal.' },
      { id:'intraA', icon:'👔', title:'Intralaboral A',  desc:'Directivos, jefes, profesionales y técnicos.' },
      { id:'intraB', icon:'🔧', title:'Intralaboral B',  desc:'Auxiliares, operarios y trabajadores sin personal a cargo.' },
      { id:'estres', icon:'🧘', title:'Estrés',           desc:'Evaluación de síntomas fisiológicos, emocionales y cognitivos de estrés.' }
    ];

    const cards = allCards.filter(c => activos.includes(c.id));
    cards.forEach(c => c.prog = Scores.countProg(c.id, Data[c.id], Data.meta[c.id]));

    const globalProg = cards.length ? Math.round(cards.reduce((a,c) => a + c.prog.pct, 0) / cards.length) : 0;
    const totalAns = cards.reduce((a,c) => a + c.prog.ans, 0);
    const totalPregs = cards.reduce((a,c) => a + c.prog.tot, 0);

    const totals = cards.map(c => Scores.calcTotal(Data[c.id].dimensiones, c.id, Data[c.id]));
    const risks = totals.filter(v => v !== null);
    const avgRisk = risks.length ? Math.round(risks.reduce((a,b)=>a+b,0)/risks.length) : null;
    const riskInfo = Scores.getRisk(avgRisk);

    const cardsHtml = cards.map(c => `
      <div class="dash-card" onclick="App.showTab('${c.id}')">
        <div style="display:flex;align-items:center;justify-content:space-between">
          <div class="dash-card-icon">${c.icon}</div>
          <span class="prog-badge ${c.prog.pct===100?'done':''}">${c.prog.pct}%</span>
        </div>
        <div style="margin-top:16px">
          <div class="dash-card-title">${c.title}</div>
          <div class="dash-card-desc">${c.desc}</div>
          <div style="margin-top:12px">
            <div style="height:4px;background:var(--border);border-radius:2px;overflow:hidden">
              <div style="height:100%;width:${c.prog.pct}%;background:${c.prog.pct===100?'#10B981':'var(--primary)'};border-radius:2px;transition:width 0.5s"></div>
            </div>
            <div style="font-size:10px;color:var(--text-tertiary);margin-top:4px">${c.prog.ans} de ${c.prog.tot} preguntas</div>
          </div>
        </div>
        <div class="dash-card-footer">
          <div class="dash-status" style="color:${c.prog.pct===100?'#10B981':'var(--text-tertiary)'}">
            ${c.prog.pct===100 ? '✓ Completado' : c.prog.pct > 0 ? 'En progreso' : 'Pendiente'}
          </div>
          <div style="font-size:12px;font-weight:700;color:var(--primary)">${c.prog.pct===100?'Ver resultados':'Continuar'} →</div>
        </div>
      </div>
    `).join('');

    const d = Data.meta.comun.datos;
    const h = `
      <div class="dash-header">
        <h1 class="dash-title">Centro de Mando</h1>
        <p class="dash-sub">Gestión integral de factores de riesgo psicosocial — Res. 2764 de 2022.</p>
      </div>

      ${!Consentimiento.tieneConsentimiento() ? `
      <div class="card" style="border-left:4px solid var(--medio-color);background:var(--medio-bg);margin-bottom:1.5rem;border-radius:var(--radius)">
        <div style="display:flex;align-items:center;gap:16px;padding:0.25rem">
          <div style="font-size:32px">✍️</div>
          <div style="flex:1">
            <div style="font-weight:700;color:var(--medio-color)">Consentimiento pendiente</div>
            <div style="font-size:12px;color:var(--text-secondary)">Debe firmar el consentimiento informado antes de que los cuestionarios estén disponibles.</div>
          </div>
          <button class="btn btn-primary" style="font-size:12px;flex-shrink:0" onclick="App.showTab('consentimiento')">Firmar ahora →</button>
        </div>
      </div>` : ''}

      <!-- Perfiles activos -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(300px, 1fr));gap:1rem;margin-bottom:1.5rem">
        <!-- Trabajador -->
        <div style="display:flex;align-items:center;justify-content:space-between;background:var(--primary-light);border:1px solid var(--primary-border);border-radius:var(--radius);padding:12px 18px">
          <div style="display:flex;align-items:center;gap:12px">
            <div style="width:36px;height:36px;border-radius:50%;background:var(--primary);color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:800;flex-shrink:0">${(d.nombre||'?')[0].toUpperCase()}</div>
            <div>
              <div style="font-weight:700;font-size:14px;color:var(--primary)">${escHtml(d.nombre||'—')}</div>
              <div style="font-size:11px;color:var(--text-secondary)">Evaluado: ${escHtml(d.cargo||'')}</div>
            </div>
          </div>
          <button class="tbtn" style="font-size:10px;padding:4px 8px" onclick="Render.editarPerfil()">✏️</button>
        </div>
        <!-- Evaluador -->
        <div style="display:flex;align-items:center;justify-content:space-between;background:#F0FDFA;border:1px solid #B7F4E8;border-radius:var(--radius);padding:12px 18px">
          <div style="display:flex;align-items:center;gap:12px">
            <div style="width:36px;height:36px;border-radius:50%;background:#0D9488;color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:800;flex-shrink:0">${(Data.meta.comun.evaluador.nombre||'E')[0].toUpperCase()}</div>
            <div>
              <div style="font-weight:700;font-size:14px;color:#0D9488">${escHtml(Data.meta.comun.evaluador.nombre||'Evaluador')}</div>
              <div style="font-size:11px;color:var(--text-secondary)">Lic. ${escHtml(Data.meta.comun.evaluador.licencia||'—')}</div>
            </div>
          </div>
          <button class="tbtn" style="font-size:10px;padding:4px 8px" onclick="Render.editarEvaluador()">✏️</button>
        </div>
      </div>

      ${buildTipoSelector()}

      <div class="dash-stats">
        <div class="stat-card">
          <div class="stat-card-label">Progreso Global</div>
          <div class="stat-card-val">${globalProg}<span class="stat-card-unit">%</span></div>
          <div class="stat-card-prog"><div class="stat-card-fill" style="width:${globalProg}%"></div></div>
        </div>
        <div class="stat-card">
          <div class="stat-card-label">Preguntas Respondidas</div>
          <div class="stat-card-val">${totalAns}<span class="stat-card-unit">/ ${totalPregs}</span></div>
          <div class="stat-card-prog"><div class="stat-card-fill" style="width:${totalPregs?Math.round(totalAns/totalPregs*100):0}%"></div></div>
        </div>
        <div class="stat-card">
          <div class="stat-card-label">Riesgo Promedio</div>
          <div class="stat-card-val">${avgRisk !== null ? avgRisk+'<span class="stat-card-unit">%</span>' : '<span style="font-size:14px">Sin datos</span>'}</div>
          <div style="font-size:11px;font-weight:700;color:${avgRisk !== null ? Scores.getRisk(avgRisk).color : 'var(--text-tertiary)'}">${riskInfo.label}</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-label">Exportar datos</div>
          <div style="display:flex;flex-direction:column;gap:6px;margin-top:4px">
            <button class="tbtn" style="font-size:11px;width:100%;justify-content:center" onclick="App.exportarPDF('all')">📄 PDF Completo</button>
            <button class="tbtn" style="font-size:11px;width:100%;justify-content:center" onclick="App.exportarCSV()">📊 Exportar CSV</button>
            <button class="tbtn" style="font-size:11px;width:100%;justify-content:center;color:var(--sin-color)" onclick="App.exportarXLSX()">📗 Excel (.xlsx)</button>
          </div>
        </div>
      </div>

      <div class="dash-grid">${cardsHtml}</div>

      <div class="card" style="margin-top:2.5rem;background:linear-gradient(to right,var(--primary-light),transparent);border-left:4px solid var(--primary)">
        <div style="display:flex;align-items:center;gap:24px">
          <div style="font-size:40px">💡</div>
          <div>
            <div style="font-weight:800;font-size:18px;color:var(--text);letter-spacing:-0.02em">Guía Técnica de Aplicación</div>
            <div style="font-size:14px;color:var(--text-secondary);margin-top:4px;max-width:600px">
              Para una aplicación válida, siga el protocolo de sensibilización y asegure el consentimiento informado de todos los participantes.
            </div>
            <button class="btn btn-primary" style="margin-top:16px" onclick="App.showTab('guia')">Leer guía técnica</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById('tab-dashboard').innerHTML = h;
  }

  /* ─── COMPONENTES REUTILIZABLES ──────────────── */

  function legend() {
    return `<div class="legend">
      <span class="legend-label">Escala:</span>
      <span class="leg-item"><span class="leg-dot" style="background:#818CF8"></span>S = Siempre</span>
      <span class="leg-item"><span class="leg-dot" style="background:#4ADE80"></span>CS = Casi siempre</span>
      <span class="leg-item"><span class="leg-dot" style="background:#FBBF24"></span>AV = Algunas veces</span>
      <span class="leg-item"><span class="leg-dot" style="background:#FB923C"></span>CN = Casi nunca</span>
      <span class="leg-item"><span class="leg-dot" style="background:#F87171"></span>N = Nunca</span>
    </div>`;
  }

  function progBar(tipo, cuestionario, mOpts) {
    const p = Scores.countProg(tipo, cuestionario, mOpts);
    return `<div class="prog-wrap">
      <div class="prog-labels">
        <span>${p.pct===100?'✓ Cuestionario completado':'Progreso'}: ${p.ans} de ${p.tot} preguntas respondidas</span>
        <span id="missing-${tipo}" style="background:${p.pct===100?'var(--sin-bg)':'var(--medio-bg)'};color:${p.pct===100?'var(--sin-color)':'var(--medio-color)'};padding:2px 8px;border-radius:6px;font-size:10px;font-weight:700">
          ${p.pct===100 ? '✓ Completo' : (p.tot-p.ans)+' pendientes'}
        </span>
      </div>
      <div class="prog-bar"><div class="prog-fill" style="width:${p.pct}%;${p.pct===100?'background:linear-gradient(90deg,#4ADE80,#22D3EE)':''}"></div></div>
    </div>`;
  }

  /* Fila de pregunta con data-qrow para actualización parcial */
  function qRow(q, tipo) {
    const sel = Data.R[tipo][q.n];
    const isEstres = tipo === 'estres';
    const optsShort = isEstres ? Scores.OPTS_ESTRES_SHORT : Scores.OPTS_SHORT;
    const optsLong  = isEstres ? Scores.OPTS_ESTRES_LONG  : Scores.OPTS_LONG;
    const optCls    = isEstres ? Scores.OPT_ESTRES_CLS    : Scores.OPT_CLS;

    const btns = optsShort.map((o, i) => {
      const cls = sel === i ? `opt ${optCls[i]}` : 'opt';
      return `<button class="${cls}" onclick="App.setR('${tipo}',${q.n},${i})" title="${optsLong[i]}">${o}</button>`;
    }).join('');
    const answered = sel !== undefined;
    return `<div class="q-row${answered?'':' q-unanswered'}" data-qrow="${tipo}-${q.n}">
      <div class="q-text"><span class="q-num">${q.n}.</span>${q.t}</div>
      <div class="q-opts">${btns}</div>
    </div>`;
  }

  function seccionPaginada(cuestionario, tipo, pageIdx, mOpts) {
    const allSecs = [...cuestionario.secciones];
    if (cuestionario.seccionesOpcionales) {
      cuestionario.seccionesOpcionales.forEach(s => {
        const active = (s.cond === 'clientes' && mOpts.atiendeclientes) ||
                       (s.cond === 'colaboradores' && mOpts.tieneColaboradores);
        if (active) allSecs.push(s);
      });
    }
    const total = allSecs.length;
    const idx = Math.max(0, Math.min(total - 1, pageIdx));
    const sec = allSecs[idx];
    const answered = sec.preguntas.filter(q => Data.R[tipo][q.n] !== undefined).length;
    const secPct = Math.round(answered / sec.preguntas.length * 100);

    const pills = allSecs.map((s, i) => {
      const ans = s.preguntas.filter(q => Data.R[tipo][q.n] !== undefined).length;
      const pct = Math.round(ans / s.preguntas.length * 100);
      const isActive = i === idx;
      const isDone = pct === 100;
      return `<button 
        onclick="App.jumpSection('${tipo}', ${i})"
        title="${s.titulo} (${pct}%)"
        style="width:28px;height:28px;border-radius:6px;border:1.5px solid ${isActive?'var(--primary)':isDone?'var(--sin-border)':'var(--border)'};
               background:${isActive?'var(--primary)':isDone?'var(--sin-bg)':'var(--bg)'};
               color:${isActive?'#fff':isDone?'var(--sin-color)':'var(--text-tertiary)'};
               font-size:10px;font-weight:700;cursor:pointer;transition:all 0.15s;flex-shrink:0"
      >${i+1}</button>`;
    }).join('');

    const activos = Scores.getActiveTipos();
    const isLastTest = activos.indexOf(tipo) === activos.length - 1;
    const isLastPage = idx === total - 1;
    const nextLabel = isLastPage ? (isLastTest ? 'Ver Resultados 📈' : 'Siguiente Cuestionario →') : 'Siguiente →';

    const navButtons = `
      <div style="background:var(--bg-secondary);border:1px solid var(--border);border-radius:var(--radius);padding:14px 16px;margin-top:1.5rem">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
          <div style="font-size:11px;font-weight:700;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.06em">
            Sección ${idx+1} de ${total}
          </div>
          <div style="font-size:11px;color:${secPct===100?'var(--sin-color)':'var(--text-secondary)'};font-weight:600">
            ${answered}/${sec.preguntas.length} respondidas en esta sección ${secPct===100?'✓':''}
          </div>
        </div>
        <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:15px">${pills}</div>
        <div style="display:flex;gap:10px">
          <button class="btn btn-secondary" style="flex:1;font-size:13px;padding:10px" 
            ${idx===0?'disabled style="opacity:0.4;cursor:not-allowed;flex:1;font-size:13px;padding:10px"':''}
            onclick="App.goSection('${tipo}',-1)">← Anterior</button>
          <button class="btn btn-primary" style="flex:1;font-size:13px;padding:10px"
            onclick="App.goSection('${tipo}',1)">${nextLabel}</button>
        </div>
      </div>`;

    return `
      <div class="sec-header">${sec.titulo}</div>
      <div style="margin-bottom:1.5rem">
        ${sec.preguntas.map(q => qRow(q, tipo)).join('')}
      </div>
      ${navButtons}
    `;
  }

  /* ─── CAMPOS DE DATOS ─────────────────────────── */
  function camposDatos(incluirLaboral = false) {
    const d = Data.meta.comun.datos;
    const prefix = 'Data.meta.comun';
    let campos = `
      <div class="field">
        <label>Nombre completo</label>
        <input value="${escHtml(d.nombre||'')}" oninput="${prefix}.datos.nombre=this.value;Data.saveMeta()" placeholder="Nombre del trabajador"/>
      </div>
      <div class="field">
        <label>Número de identificación</label>
        <input value="${escHtml(d.id||'')}" oninput="${prefix}.datos.id=this.value;Data.saveMeta()" placeholder="Cédula o ID"/>
      </div>`;

    if (incluirLaboral) {
      campos += `
      <div class="field"><label>Cargo</label><input value="${escHtml(d.cargo||'')}" oninput="${prefix}.datos.cargo=this.value;Data.saveMeta()" placeholder="Cargo actual"/></div>
      <div class="field"><label>Departamento / Sección</label><input value="${escHtml(d.depto||'')}" oninput="${prefix}.datos.depto=this.value;Data.saveMeta()" placeholder="Área o departamento"/></div>
      <div class="field"><label>Empresa</label><input value="${escHtml(d.empresa||'')}" oninput="${prefix}.datos.empresa=this.value;Data.saveMeta()" placeholder="Nombre de la empresa"/></div>
      <div class="field"><label>Edad</label><input value="${escHtml(d.edad||'')}" oninput="${prefix}.datos.edad=this.value;Data.saveMeta()" placeholder="Edad en años" type="number" min="18" max="99"/></div>
      <div class="field"><label>Sexo</label>
        <select onchange="${prefix}.datos.sexo=this.value;Data.saveMeta()">
          <option value="" ${!d.sexo?'selected':''}>Seleccionar</option>
          <option value="M" ${d.sexo==='M'?'selected':''}>Masculino</option>
          <option value="F" ${d.sexo==='F'?'selected':''}>Femenino</option>
          <option value="O" ${d.sexo==='O'?'selected':''}>Otro / No reporta</option>
        </select>
      </div>`;
    }

    campos += `
      <div class="field"><label>Fecha de aplicación</label><input type="date" value="${d.fecha||''}" oninput="${prefix}.datos.fecha=this.value;Data.saveMeta()"/></div>`;

    return `<div class="sec-header">Datos del trabajador</div>
    <div class="field-grid" style="margin-top:0.75rem">${campos}</div>`;
  }

  function camposEvaluador() {
    const ev = Data.meta.comun.evaluador;
    const prefix = 'Data.meta.comun';
    return `<div class="sec-header" style="margin-top:1.5rem">Datos del evaluador <span style="color:var(--muy-color);font-size:9px;margin-left:8px">* Campos obligatorios por normativa</span></div>
    <div class="field-grid" style="margin-top:0.75rem">
      <div class="field"><label>Nombre del evaluador *</label><input value="${escHtml(ev.nombre||'')}" oninput="${prefix}.evaluador.nombre=this.value;Data.saveMeta()" placeholder="Nombre completo"/></div>
      <div class="field"><label>Cédula (c.c.)</label><input value="${escHtml(ev.cc||'')}" oninput="${prefix}.evaluador.cc=this.value;Data.saveMeta()" placeholder="Número de identificación"/></div>
      <div class="field"><label>Profesión</label><input value="${escHtml(ev.profesion||'')}" oninput="${prefix}.evaluador.profesion=this.value;Data.saveMeta()" placeholder="Profesión"/></div>
      <div class="field"><label>Posgrado</label><input value="${escHtml(ev.posgrado||'')}" oninput="${prefix}.evaluador.posgrado=this.value;Data.saveMeta()" placeholder="Título de posgrado"/></div>
      <div class="field"><label>N° Tarjeta profesional *</label><input value="${escHtml(ev.tarjeta||'')}" oninput="${prefix}.evaluador.tarjeta=this.value;Data.saveMeta()" placeholder="No. tarjeta" style="${!ev.tarjeta?'border-color:var(--medio-border)':''}"/></div>
      <div class="field"><label>N° Licencia salud ocupacional *</label><input value="${escHtml(ev.licencia||'')}" oninput="${prefix}.evaluador.licencia=this.value;Data.saveMeta()" placeholder="No. licencia" style="${!ev.licencia?'border-color:var(--medio-border)':''}"/></div>
      <div class="field"><label>Fecha expedición licencia</label><input type="date" value="${ev.fechaLic||''}" oninput="${prefix}.evaluador.fechaLic=this.value;Data.saveMeta()"/></div>
    </div>
    <p class="field-note" style="color:var(--alto-color)">* Sin N° de licencia y tarjeta profesional el informe no tiene validez legal (Resolución 2646 de 2008).</p>`;
  }

  function camposObs(m, prefix) {
    return `<div class="sec-header" style="margin-top:0.75rem">Observaciones y recomendaciones</div>
    <div style="display:grid;gap:12px;margin-top:0.75rem;margin-bottom:0.5rem">
      <div class="field">
        <label>Observaciones del evaluador</label>
        <textarea oninput="${prefix}.observaciones=this.value;Data.saveMeta()">${escHtml(m.observaciones||'')}</textarea>
      </div>
      <div class="field">
        <label>Recomendaciones particulares</label>
        <textarea oninput="${prefix}.recomendaciones=this.value;Data.saveMeta()">${escHtml(m.recomendaciones||'')}</textarea>
      </div>
    </div>`;
  }

  function escHtml(s) {
    return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  /* ─── RENDER EXTRALABORAL ────────────────────── */
  function renderExtra(pageIdx = 0) {
    const m = Data.meta.extra;
    const h = `<div class="card">
      <div class="card-header">
        <div>
          <div class="card-title">🏠 Cuestionario de Factores Psicosociales Extralaborales</div>
          <div class="card-subtitle">Vida familiar y personal — Ministerio de la Protección Social</div>
        </div>
      </div>
      <div class="info-banner">
        Este cuestionario busca conocer su opinión sobre aspectos de su <strong>vida familiar y personal</strong>.
        Las respuestas son absolutamente confidenciales. Tiempo estimado: <strong>10 minutos</strong>.
      </div>
      ${seccionPaginada(Data.extra, 'extra', pageIdx, m)}
      <div style="margin-top:2rem">
        ${progBar('extra', Data.extra, m)}
        ${legend()}
      </div>
      ${camposObs(m, 'Data.meta.extra')}
      <div class="action-row">
        <button class="btn btn-secondary" onclick="App.showTab('dashboard')">🏠 Volver al inicio</button>
        <button class="btn btn-primary" onclick="App.showTab('resultados')">Ver resultados →</button>
      </div>
    </div>`;
    document.getElementById('tab-extra').innerHTML = h;
  }

  /* ─── RENDER INTRA A ─────────────────────────── */
  function renderIntraA(pageIdx = 0) {
    const m = Data.meta.intraA;
    const h = `<div class="card">
      <div class="card-header">
        <div>
          <div class="card-title">💼 Cuestionario Intralaboral — Forma A</div>
          <div class="card-subtitle">Directivos, jefes, profesionales y técnicos</div>
        </div>
      </div>
      <div class="info-banner">
        Explora aspectos de su <strong>trabajo</strong>. El cuestionario NO evalúa al trabajador,
        sino el trabajo asignado. Las respuestas son confidenciales. Tiempo estimado: <strong>1 hora</strong>.
      </div>
      ${progBar('intraA', Data.intraA, m)}

      <!-- Secciones opcionales con persistencia correcta -->
      <div class="sec-header" style="margin-top:0.75rem">Secciones opcionales</div>
      <div class="chk-row">
        <input type="checkbox" id="ca" ${m.atiendeclientes?'checked':''}
          onchange="Data.meta.intraA.atiendeclientes=this.checked;Data.saveMeta();App.renderCurrent()">
        <label for="ca">En mi trabajo debo brindar servicio a clientes o usuarios</label>
      </div>
      <div class="chk-row">
        <input type="checkbox" id="cc" ${m.tieneColaboradores?'checked':''}
          onchange="Data.meta.intraA.tieneColaboradores=this.checked;Data.saveMeta();App.renderCurrent()">
        <label for="cc">Soy jefe o tengo personal a cargo</label>
      </div>
      ${!m.atiendeclientes && !m.tieneColaboradores ? `<div class="info-banner" style="background:var(--medio-bg);border-color:var(--medio-border);color:var(--medio-color);margin-top:8px">
        <strong>Nota:</strong> Ninguna sección opcional está activa. Si el trabajador atiende clientes o tiene personal a cargo, active la casilla correspondiente. Las preguntas omitidas quedarán registradas como "No aplica" en el informe.
      </div>` : `<div class="info-banner" style="background:var(--sin-bg);border-color:var(--sin-border);color:var(--sin-color);margin-top:8px;font-size:12px">
        ✓ Secciones opcionales activas: ${[m.atiendeclientes && 'Clientes/usuarios', m.tieneColaboradores && 'Personal a cargo'].filter(Boolean).join(', ')}. Se incluirán en el cálculo y en el informe.
      </div>`}

      ${seccionPaginada(Data.intraA, 'intraA', pageIdx, m)}
      <div style="margin-top:2rem">
        ${progBar('intraA', Data.intraA, m)}
        ${legend()}
      </div>
      ${camposObs(m, 'Data.meta.intraA')}
      <div class="action-row">
        <button class="btn btn-secondary" onclick="App.showTab('dashboard')">🏠 Volver al inicio</button>
        <button class="btn btn-primary" onclick="App.showTab('resultados')">Ver resultados →</button>
      </div>
    </div>`;
    document.getElementById('tab-intraA').innerHTML = h;
  }

  /* ─── RENDER INTRA B ─────────────────────────── */
  function renderIntraB(pageIdx = 0) {
    const m = Data.meta.intraB;
    const h = `<div class="card">
      <div class="card-header">
        <div>
          <div class="card-title">🔧 Cuestionario Intralaboral — Forma B</div>
          <div class="card-subtitle">Auxiliares, operarios y trabajadores sin personal a cargo</div>
        </div>
      </div>
      <div class="info-banner">
        Explora aspectos de su <strong>trabajo</strong>. El cuestionario NO evalúa al trabajador,
        sino el trabajo asignado. Las respuestas son confidenciales. Tiempo estimado: <strong>1 hora</strong>.
      </div>
      ${progBar('intraB', Data.intraB, m)}

      <div class="sec-header" style="margin-top:0.75rem">Sección opcional</div>
      <div class="chk-row">
        <input type="checkbox" id="cb" ${m.atiendeclientes?'checked':''}
          onchange="Data.meta.intraB.atiendeclientes=this.checked;Data.saveMeta();App.renderCurrent()">
        <label for="cb">En mi trabajo debo brindar servicio a clientes o usuarios</label>
      </div>

      ${!m.atiendeclientes ? `<div class="info-banner" style="background:var(--medio-bg);border-color:var(--medio-border);color:var(--medio-color);margin-top:8px">
        <strong>Nota:</strong> La sección de atención a clientes no está activa. Si aplica para este trabajador, active la casilla para incluirla en el cálculo.
      </div>` : `<div class="info-banner" style="background:var(--sin-bg);border-color:var(--sin-border);color:var(--sin-color);margin-top:8px;font-size:12px">✓ Sección de clientes/usuarios activa — incluida en el cálculo.</div>`}

      ${seccionPaginada(Data.intraB, 'intraB', pageIdx, m)}
      <div style="margin-top:2rem">
        ${progBar('intraB', Data.intraB, m)}
        ${legend()}
      </div>
      ${camposObs(m, 'Data.meta.intraB')}
      <div class="action-row">
        <button class="btn btn-secondary" onclick="App.showTab('dashboard')">🏠 Volver al inicio</button>
        <button class="btn btn-primary" onclick="App.showTab('resultados')">Ver resultados →</button>
      </div>
    </div>`;
    document.getElementById('tab-intraB').innerHTML = h;
  }

  /* ─── RENDER ESTRÉS ─────────────────────────── */
  function renderEstres(pageIdx = 0) {
    const m = Data.meta.estres;
    const h = `<div class="card">
      <div class="card-header">
        <div>
          <div class="card-title">🧘 Cuestionario para la Evaluación del Estrés</div>
          <div class="card-subtitle">Tercera Versión — Ministerio de la Protección Social</div>
        </div>
      </div>
      <div class="info-banner">
        Señale con una X la casilla que indique la frecuencia con que se le han presentado los siguientes
        <strong>malestares</strong> en los últimos tres meses. Tiempo estimado: <strong>15 minutos</strong>.
      </div>
      ${seccionPaginada(Data.estres, 'estres', pageIdx, m)}
      <div style="margin-top:2rem">
        ${progBar('estres', Data.estres, m)}
        <div class="legend">
          <span class="legend-label">Escala:</span>
          <span class="leg-item"><span class="leg-dot" style="background:#F87171"></span>S = Siempre</span>
          <span class="leg-item"><span class="leg-dot" style="background:#FB923C"></span>CS = Casi siempre</span>
          <span class="leg-item"><span class="leg-dot" style="background:#FBBF24"></span>AV = A veces</span>
          <span class="leg-item"><span class="leg-dot" style="background:#4ADE80"></span>N = Nunca</span>
        </div>
      </div>
      ${camposObs(m, 'Data.meta.estres')}
      <div class="action-row">
        <button class="btn btn-secondary" onclick="App.showTab('dashboard')">🏠 Volver al inicio</button>
        <button class="btn btn-primary" onclick="App.showTab('resultados')">Ver resultados →</button>
      </div>
    </div>`;
    document.getElementById('tab-estres').innerHTML = h;
  }

  /* ─── RESULTADOS ─────────────────────────────── */
  function riskBarColor(r) {
    if (!r) return '#9CA3AF';
    const map = {
      'b-sin':  'linear-gradient(90deg,#10B981,#34D399)',
      'b-bajo': 'linear-gradient(90deg,#3B82F6,#60A5FA)',
      'b-medio':'linear-gradient(90deg,#F59E0B,#FBBF24)',
      'b-alto': 'linear-gradient(90deg,#EF4444,#F87171)',
      'b-muy':  'linear-gradient(90deg,#B91C1C,#EF4444)'
    };
    return map[r.cls] || '#9CA3AF';
  }

  function renderSociodemographic(m) {
    if (!m) return '';
    const d = m.datos || {};
    const items = [
      { label:'Nombre', val:d.nombre, icon:'👤' },
      { label:'ID', val:d.id, icon:'🆔' },
      { label:'Cargo', val:d.cargo, icon:'👔' },
      { label:'Empresa', val:d.empresa, icon:'🏢' },
      { label:'Departamento', val:d.depto, icon:'📍' },
      { label:'Edad', val:d.edad, icon:'🎂' },
      { label:'Sexo', val:d.sexo==='M'?'Masculino':d.sexo==='F'?'Femenino':d.sexo, icon:'⚧' },
      { label:'Fecha', val:d.fecha, icon:'📅' }
    ].filter(i => i.val);
    if (!items.length) return '';
    const grid = items.map(i => `<div class="prof-item">
      <div class="prof-label"><span class="prof-icon">${i.icon}</span>${i.label}</div>
      <div class="prof-val">${i.val}</div>
    </div>`).join('');
    return `<div class="prof-section"><div class="prof-header">
      <div class="prof-title">Perfil Sociodemográfico</div>
      <div class="prof-sub">Datos del trabajador registrados en la evaluación</div>
    </div><div class="prof-grid">${grid}</div></div>`;
  }

  function buildGaugeSegments(total) {
    if (total === null) return '';
    const segments = [
      { label:'Sin riesgo',cls:'seg-sin',min:0,max:20 },
      { label:'Bajo',cls:'seg-bajo',min:20,max:40 },
      { label:'Medio',cls:'seg-medio',min:40,max:60 },
      { label:'Alto',cls:'seg-alto',min:60,max:80 },
      { label:'Muy alto',cls:'seg-muy',min:80,max:101 }
    ];
    const finalIdx = segments.findIndex(s => total >= s.min && total < s.max);
    const segs = segments.map((s, i) =>
      `<div class="risk-segment ${s.cls}" style="${i===finalIdx?'flex:2;box-shadow:inset 0 0 0 2px rgba(255,255,255,0.5)':''}">
        <span>${i===finalIdx?'▼ '+total+'%':s.label}</span>
      </div>`
    ).join('');
    return `<div style="margin-bottom:1rem">
      <div style="font-size:10px;font-weight:700;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.08em;margin-bottom:6px">Posición en escala de riesgo</div>
      <div class="risk-spectrum" style="border-radius:8px;overflow:hidden">${segs}</div>
      <div class="risk-scale-labels"><span>0%</span><span>20%</span><span>40%</span><span>60%</span><span>80%</span><span>100%</span></div>
    </div>`;
  }

  function resultadosCuestionario(titulo, subtitulo, icon, dims, tipo, cuestionario) {
    const total = Scores.calcTotal(dims, tipo, cuestionario);
    const tr = Scores.getRisk(total, tipo, 'total');
    const groups = Scores.groupByDom(dims);
    const iconHtml = RIESGO_ICONS[tr.label] || '—';
    let domSections = '';
    groups.forEach(({ dom, dims: dList }) => {
      const domT = Scores.calcDomTotal(dList, tipo, cuestionario);
      const dr = Scores.getRisk(domT, tipo, 'dominio', dom);
      const domIcon = DOM_ICONS[dom] || '📋';
      const dimRows = dList.map(d => {
        const pct = Scores.calcDim(d.pregs, tipo, cuestionario);
        const r = Scores.getRisk(pct, tipo, 'dimension', d.nombre);
        const barColor = riskBarColor(r);
        return `<div class="dim-item">
          <div class="dim-name">${d.nombre}</div>
          <div class="dim-pct" style="color:${r.color||'var(--text-tertiary)'}">${pct !== null ? pct+'%' : '—'}</div>
          <div class="dim-bar-wrap"><div class="dim-bar-bg"><div class="dim-bar-fill" style="width:${pct||0}%;background:${barColor}"></div></div></div>
          <div><span class="badge ${r.cls}">${r.label}</span></div>
        </div>`;
      }).join('');
      domSections += `<div class="dom-section">
        <div class="dom-header">
          <div class="dom-header-left">
            <div class="dom-icon">${domIcon}</div>
            <div>
              <div class="dom-name">${dom}</div>
              <div class="dom-avg">${domT !== null ? 'Puntaje: '+domT+'%' : 'Sin respuestas'} · ${dList.length} dimensión${dList.length!==1?'es':''}</div>
            </div>
          </div>
          <div class="dom-header-right">
            <div class="dom-score">${domT !== null ? domT+'%' : '—'}</div>
            <span class="badge ${dr.cls}">${dr.label}</span>
          </div>
        </div>
        <div class="dim-list">${dimRows}</div>
      </div>`;
    });
    return `<div class="result-section-card">
      <div class="result-section-header">
        <div class="result-section-title-area">
          <div class="result-section-icon">${icon}</div>
          <div>
            <div class="result-section-title">${titulo}</div>
            <div class="result-section-subtitle">${subtitulo}</div>
          </div>
        </div>
        <div class="result-section-total">
          <div>
            <div style="font-size:10px;color:var(--text-tertiary);font-weight:600;text-transform:uppercase;letter-spacing:0.07em;text-align:right">Puntaje total</div>
            <div class="result-total-num">${total !== null ? total+'%' : '—'}</div>
          </div>
          <span class="badge ${tr.cls}" style="font-size:12px;padding:5px 14px">${iconHtml} ${tr.label}</span>
        </div>
      </div>
      <div style="padding:1rem 1.5rem 0">
        ${buildGaugeSegments(total)}
        ${domSections}
        <div class="total-row-card" style="border-radius:var(--radius-lg);margin-bottom:1.25rem">
          <span class="total-label">🏁 Total general del cuestionario</span>
          <div class="total-right">
            <span class="total-pct">${total !== null ? total+'%' : '—'}</span>
            <span class="badge ${tr.cls}" style="font-size:13px;padding:5px 14px">${iconHtml} ${tr.label}</span>
          </div>
        </div>
      </div>
    </div>`;
  }

  function interpTable() {
    const niveles = [
      { cls:'b-sin',  bg:'var(--sin-bg)',  color:'var(--sin-color)',  label:'Sin riesgo',     range:'Baremo oficial',  desc:'Ausencia de riesgo. Acciones de promoción de la salud.' },
      { cls:'b-bajo', bg:'var(--bajo-bg)', color:'var(--bajo-color)', label:'Riesgo bajo',    range:'Baremo oficial', desc:'Sin síntomas significativos. Mantener con intervención preventiva.' },
      { cls:'b-medio',bg:'var(--medio-bg)',color:'var(--medio-color)',label:'Riesgo medio',   range:'Baremo oficial', desc:'Estrés moderado esperado. Observación y acciones sistemáticas.' },
      { cls:'b-alto', bg:'var(--alto-bg)', color:'var(--alto-color)', label:'Riesgo alto',    range:'Baremo oficial', desc:'Alta posibilidad de estrés. Vigilancia epidemiológica.' },
      { cls:'b-muy',  bg:'var(--muy-bg)',  color:'var(--muy-color)',  label:'Riesgo muy alto',range:'Baremo oficial',  desc:'Amplia posibilidad de estrés. Intervención inmediata.' }
    ];
    return `<div class="interp-grid">${niveles.map(n =>
      `<div class="interp-card" style="background:${n.bg}">
        <div class="interp-card-level" style="color:${n.color}">${n.label}</div>
        <div class="interp-card-range" style="color:${n.color}">${n.range}</div>
        <div class="interp-card-desc" style="color:${n.color}">${n.desc}</div>
      </div>`).join('')}</div>`;
  }

  /* ─── TABLA PARA PDF ─────────────────────────── */
  function dimTable(dims, tipo, cuestionario) {
    const groups = Scores.groupByDom(dims);
    let rows = '';
    groups.forEach(({ dom, dims: dList }) => {
      const domT = Scores.calcDomTotal(dList, tipo, cuestionario);
      const dr = Scores.getRisk(domT, tipo, 'dominio', dom);
      rows += `<tr class="dom-row"><td>${dom}</td><td style="text-align:center">${domT!==null?domT+'%':'—'}</td><td></td><td><span class="badge ${dr.cls}">${dr.label}</span></td></tr>`;
      dList.forEach(d => {
        const pct = Scores.calcDim(d.pregs, tipo, cuestionario);
        const r = Scores.getRisk(pct, tipo, 'dimension', d.nombre);
        rows += `<tr class="dim-row"><td>${d.nombre}</td><td style="text-align:center;color:var(--text-tertiary);font-size:12px">${pct!==null?pct+'%':'—'}</td>
          <td><div style="background:var(--border);border-radius:3px;height:6px;min-width:70px;overflow:hidden"><div style="height:100%;border-radius:3px;width:${pct||0}%;background:${r.color}"></div></div></td>
          <td><span class="badge ${r.cls}">${r.label}</span></td></tr>`;
      });
    });
    const total = Scores.calcTotal(dims, tipo, cuestionario);
    const tr = Scores.getRisk(total, tipo, 'total');
    rows += `<tr class="total-row"><td>Total general</td><td style="text-align:center">${total!==null?total+'%':'—'}</td><td></td><td><span class="badge ${tr.cls}">${tr.label}</span></td></tr>`;
    return `<table class="res-table"><thead><tr><th>Dimensión / Dominio</th><th style="text-align:center;width:70px">Puntaje</th><th style="width:100px">Nivel</th><th style="width:140px">Clasificación</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  /* ─── RENDER RESULTADOS ──────────────────────── */
  function renderResultados() {
    const activos = Scores.getActiveTipos();
    const tipoLabel = { extra:'Extralaboral', intraA:'Intralaboral A', intraB:'Intralaboral B', estres:'Estrés' };

    const progData = {};
    const totalData = {};
    const riskData = {};
    activos.forEach(t => {
      progData[t] = Scores.countProg(t, Data[t], Data.meta[t]);
      totalData[t] = Scores.calcTotal(Data[t].dimensiones, t, Data[t]);
      riskData[t] = Scores.getRisk(totalData[t], t, 'total');
    });

    const todoCompleto = activos.some(t => progData[t].pct === 100);

    const bannerHtml = todoCompleto
      ? `<div class="completion-banner">
          <div class="completion-banner-icon">📊</div>
          <div><div class="completion-banner-title">Resultados listos para exportar</div>
          <div class="completion-banner-sub">Al menos un cuestionario completado. Puede generar el informe PDF.</div></div>
          <div style="margin-left:auto;flex-shrink:0;display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn" style="background:rgba(255,255,255,0.2);color:#fff;border-color:rgba(255,255,255,0.3);font-size:12px" onclick="App.exportarPDF('all')">📄 PDF Completo</button>
            <button class="btn" style="background:rgba(255,255,255,0.15);color:#fff;border-color:rgba(255,255,255,0.25);font-size:12px" onclick="App.exportarCSV()">📊 CSV</button>
          </div>
        </div>`
      : `<div class="info-banner" style="margin-bottom:1.5rem">Complete al menos uno de los cuestionarios para ver resultados detallados. Los puntajes se calculan con baremos oficiales.</div>`;

    const mkSummaryCard = (label, icon, t) => {
      const pct = progData[t].pct;
      const total = totalData[t];
      const risk = riskData[t];
      const barColor = riskBarColor(risk);
      return `<div class="summary-card">
        <div style="display:flex;align-items:center;justify-content:space-between">
          <div class="summary-card-label">${label}</div>
          <div class="summary-card-icon">${icon}</div>
        </div>
        <div class="summary-card-score">
          <div class="summary-card-num">${total!==null?total:'—'}</div>
          ${total!==null?'<div class="summary-card-pct">%</div>':''}
        </div>
        <div class="summary-card-badge"><span class="badge ${risk.cls}">${risk.label}</span></div>
        <div class="summary-card-progress"><div class="summary-card-progress-fill" style="width:${total||0}%;background:${barColor}"></div></div>
        <div style="font-size:10px;color:var(--text-tertiary);margin-top:2px">${pct}% respondido</div>
      </div>`;
    };

    const iconMap = { extra:'🏠', intraA:'💼', intraB:'🔧', estres:'🧘' };
    let h = bannerHtml;
    h += `<div class="summary-grid">
      ${activos.map(t => mkSummaryCard(tipoLabel[t], iconMap[t], t)).join('')}
    </div>`;

    // Informe ejecutivo
    h += `<div id="reporte-oficial" class="prof-section" style="border-top:5px solid var(--primary)">
      <div class="prof-header">
        <div class="prof-title" style="font-size:20px">Informe Ejecutivo de Resultados</div>
        <div class="prof-sub">Res. 2646 de 2008 y Res. 2764 de 2022 · Baremos oficiales</div>
      </div>
      <div style="display:grid;gap:24px">
        <div><h4 style="color:var(--primary);font-size:13px;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:8px">1. Objetivos del Diagnóstico</h4>
          <p class="q-text" style="color:var(--text-secondary)">Identificar, evaluar y valorar los factores de riesgo psicosocial de origen intralaboral y extralaboral mediante los instrumentos oficiales, para establecer el perfil de riesgo y orientar el Programa de Vigilancia Epidemiológica Psicosocial.</p>
        </div>
        <div><h4 style="color:var(--primary);font-size:13px;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:8px">2. Marco Normativo</h4>
          <p class="q-text" style="color:var(--text-secondary)">La presente evaluación se acoge a lo dispuesto en la <strong>Resolución 2646 de 2008</strong> del Ministerio de la Protección Social, y a la <strong>Resolución 2764 de 2022</strong> que adopta la batería actualizada de instrumentos.</p>
        </div>
      </div>
    </div>`;

    // Gráficas
    h += `<div class="card" style="margin-top:2rem">
      <div class="card-header"><div class="card-title">📊 Visualización de Datos</div></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:32px;padding:1.5rem">
        <div>
          <div class="prof-label" style="margin-bottom:16px">Riesgo por Dominio (Radar)</div>
          <div style="height:320px"><canvas id="results-radar"></canvas></div>
        </div>
        <div>
          <div class="prof-label" style="margin-bottom:16px">Top Dimensiones con Mayor Riesgo</div>
          <div style="height:320px"><canvas id="results-bars"></canvas></div>
        </div>
      </div>
    </div>`;

    // Narrativa
    const totArr = activos.map(t => totalData[t]).filter(v => v !== null);
    h += generarNarrativaEstatica(totArr, activos);

    // Perfil sociodemográfico
    const metaComun = Data.meta.comun;
    h += renderSociodemographic(metaComun);

    // Resultados por cuestionario activo
    const cuestionarioConfig = {
      extra:  { titulo:'Factores de Riesgo Psicosocial Extralaboral', sub:'Condiciones del entorno familiar y personal', icon:'🏠' },
      intraA: { titulo:'Factores Intralaborales — Forma A', sub:'Directivos, jefes, profesionales y técnicos', icon:'💼' },
      intraB: { titulo:'Factores Intralaborales — Forma B', sub:'Auxiliares, operarios sin personal a cargo', icon:'🔧' },
      estres: { titulo:'Evaluación de Estrés', sub:'Síntomas y manifestaciones de estrés', icon:'🧘' }
    };
    activos.forEach(t => {
      const cfg = cuestionarioConfig[t];
      h += resultadosCuestionario(cfg.titulo, cfg.sub, cfg.icon, Data[t].dimensiones, t, Data[t]);
    });

    // Observaciones
    const obs = activos.map(t => Data.meta[t].observaciones).find(o => o) || '';
    const rec = activos.map(t => Data.meta[t].recomendaciones).find(r => r) || '';
    if (obs || rec) {
      h += `<div class="card" style="margin-top:2rem;border-left:4px solid var(--primary)">
        <div class="card-header"><div class="card-title">📝 Observaciones y Recomendaciones</div></div>
        <div style="display:grid;gap:20px">
          ${obs?`<div><div class="prof-label" style="margin-bottom:8px">Observaciones del Evaluador</div><div class="q-text" style="background:var(--bg-secondary);padding:1rem;border-radius:var(--radius)">${obs}</div></div>`:''}
          ${rec?`<div><div class="prof-label" style="margin-bottom:8px">Recomendaciones de Intervención</div><div class="q-text" style="background:var(--bg-secondary);padding:1rem;border-radius:var(--radius)">${rec}</div></div>`:''}
        </div>
      </div>`;
    }

    h += `<div class="card"><div class="card-header">
        <div><div class="card-title">📋 Guía de interpretación de niveles de riesgo</div>
        <div class="card-subtitle">Resolución 2764 de 2022 — Baremos oficiales diferenciados</div></div>
      </div>${interpTable()}</div>`;

    // Botones de exportación filtrados
    h += `<div class="action-row" style="border:none;padding-top:0.5rem;margin-top:0;margin-bottom:2rem">
      ${activos.map(t => `<button class="btn btn-secondary" onclick="App.exportarPDF('${t}')">📄 PDF ${tipoLabel[t]}</button>`).join('')}
      <button class="btn btn-primary" onclick="App.exportarPDF('all')">📄 Informe completo</button>
      <button class="btn btn-secondary" onclick="App.exportarCSV()">📊 CSV</button>
      <button class="btn btn-secondary" onclick="App.exportarXLSX()" style="background:var(--sin-bg);color:var(--sin-color);border-color:var(--sin-border)">📗 Excel (.xlsx)</button>
    </div>`;

    document.getElementById('tab-resultados').innerHTML = h;
  }


  /* ─── NARRATIVA ESTÁTICA PROFESIONAL ───────── */
  function generarNarrativaEstatica(totArr, activos) {
    if (!totArr.length) return '';

    const avg = Math.round(totArr.reduce((a,b)=>a+b,0)/totArr.length);
    const rAvg = Scores.getRisk(avg);

    // Identificar dimensiones con mayor y menor riesgo (solo activos)
    const todasDims = [];
    activos.forEach(tipo => {
      Data[tipo].dimensiones.forEach(d => {
        const pct = Scores.calcDim(d.pregs, tipo, Data[tipo]);
        if (pct !== null) {
          const r = Scores.getRisk(pct, tipo, 'dimension', d.nombre);
          todasDims.push({ nombre: d.nombre, dom: d.dom, pct, cuest: TIPO_LABELS[tipo], risk: r });
        }
      });
    });

    if (!todasDims.length) return '';

    todasDims.sort((a,b) => b.pct - a.pct);
    const criticas = todasDims.filter(d => d.risk.cls === 'b-alto' || d.risk.cls === 'b-muy').slice(0,4);
    const medias   = todasDims.filter(d => d.risk.cls === 'b-medio').slice(0,3);
    const fortalezas = [...todasDims].sort((a,b)=>a.pct-b.pct).filter(d => d.risk.cls === 'b-sin' || d.risk.cls === 'b-bajo').slice(0,4);

    const resumenMap = {
      'Sin riesgo':      'La evaluación revela un perfil de riesgo psicosocial global que no supera el umbral de intervención prioritaria. Las condiciones actuales de trabajo son favorables.',
      'Riesgo bajo':     'El perfil de riesgo psicosocial es bajo. Si bien la situación es manejable, es recomendable fortalecer algunas dimensiones de manera preventiva.',
      'Riesgo medio':    'El resultado indica un nivel de riesgo psicosocial moderado que requiere atención. Existen factores identificados que, de no intervenirse, pueden evolucionar.',
      'Riesgo alto':     'El evaluado presenta un perfil de riesgo psicosocial alto. Esta situación exige la implementación de medidas de intervención en el corto plazo.',
      'Riesgo muy alto': 'Los resultados evidencian un nivel de riesgo psicosocial muy alto que requiere intervención inmediata y protocolo de atención urgente.',
      'Sin respuestas':  'No se cuenta con suficientes datos para generar un análisis completo.'
    };
    const resumen = resumenMap[rAvg.label] || '';

    const mkLi = (d) => `<li style="margin-bottom:6px"><strong>${d.nombre}</strong> <span style="color:var(--text-tertiary);font-size:12px">(${d.cuest})</span> — ${d.pct}%: <span class="badge ${d.risk.cls}" style="font-size:10px;padding:1px 6px">${d.risk.label}</span> ${interpretarDimension(d.nombre, d.pct)}</li>`;

    const criticasHtml = criticas.length
      ? `<h4 style="color:var(--muy-color);font-size:13px;margin:1rem 0 0.5rem">⚠️ Dimensiones críticas que requieren intervención</h4>
         <ul style="padding-left:20px;font-size:13px;color:var(--text);line-height:1.7">${criticas.map(mkLi).join('')}</ul>` : '';

    const mediasHtml = medias.length
      ? `<h4 style="color:var(--medio-color);font-size:13px;margin:1rem 0 0.5rem">🔶 Dimensiones en nivel medio — seguimiento preventivo</h4>
         <ul style="padding-left:20px;font-size:13px;color:var(--text);line-height:1.7">${medias.map(mkLi).join('')}</ul>` : '';

    const fortalezasHtml = fortalezas.length
      ? `<h4 style="color:var(--sin-color);font-size:13px;margin:1rem 0 0.5rem">✅ Factores protectores identificados</h4>
         <ul style="padding-left:20px;font-size:13px;color:var(--text);line-height:1.7">${fortalezas.map(d => `<li style="margin-bottom:4px"><strong>${d.nombre}</strong> — ${d.pct}%: <span class="badge ${d.risk.cls}" style="font-size:10px;padding:1px 6px">${d.risk.label}</span> Sostener y potenciar.</li>`).join('')}</ul>` : '';

    const conclusionMap = {
      'Sin riesgo':      'Se recomienda mantener las condiciones actuales y realizar seguimiento anual.',
      'Riesgo bajo':     'Se sugiere incluir en el plan de mejora continua las dimensiones identificadas.',
      'Riesgo medio':    'Es necesario diseñar un plan de intervención en los próximos 60 días con seguimiento trimestral.',
      'Riesgo alto':     'Se requiere activar el plan de intervención inmediata y reportar al Comité de SST en un plazo no mayor a 30 días.',
      'Riesgo muy alto': 'Activar protocolo de atención urgente. Notificar al Comité de SST e iniciar acompañamiento psicológico individual en un plazo no mayor a 15 días.',
      'Sin respuestas':  'Complete los cuestionarios para activar el análisis narrativo completo.'
    };

    // Build totales text
    let totalesText = '';
    activos.forEach(t => {
      const val = Scores.calcTotal(Data[t].dimensiones, t, Data[t]);
      if (val !== null) {
        const r = Scores.getRisk(val, t, 'total');
        totalesText += `El factor ${TIPO_LABELS[t]} alcanzó un ${val}% (${r.label}). `;
      }
    });

    return `<div class="card" style="margin-top:2rem;border-left:4px solid var(--primary)">
      <div class="card-header">
        <div>
          <div class="card-title">📋 Informe Narrativo de Resultados</div>
          <div class="card-subtitle">Interpretación técnica — Baremos oficiales Res. 2764/2022</div>
        </div>
        <span style="background:var(--primary-light);color:var(--primary);padding:4px 10px;border-radius:6px;font-size:11px;font-weight:700;flex-shrink:0">Análisis automático</span>
      </div>
      <div style="padding:1.5rem;display:grid;gap:0.5rem">
        <h4 style="color:var(--primary);font-size:13px;margin:0 0 0.5rem">1. Resumen Ejecutivo</h4>
        <p style="font-size:13px;color:var(--text-secondary);line-height:1.7;margin:0 0 0.5rem">${resumen}</p>
        <p style="font-size:13px;color:var(--text-secondary);line-height:1.7;margin:0">
          El puntaje promedio global obtenido es de <strong>${avg}%</strong>, correspondiente a <strong style="color:${rAvg.color}">${rAvg.label}</strong>.
          ${totalesText}
        </p>
        ${criticasHtml}
        ${mediasHtml}
        ${fortalezasHtml}
        <h4 style="color:var(--primary);font-size:13px;margin:1rem 0 0.5rem">Conclusión y seguimiento</h4>
        <p style="font-size:13px;color:var(--text-secondary);line-height:1.7;margin:0">${conclusionMap[rAvg.label] || ''}</p>
        <div style="margin-top:1rem;padding:10px 14px;background:var(--bg-secondary);border-radius:8px;font-size:11px;color:var(--text-tertiary)">
          ℹ️ Este informe usa <strong>baremos oficiales diferenciados</strong> por dimensión/dominio/cuestionario (Res. 2764/2022). Los puntos de corte varían según la dimensión evaluada. Debe ser revisado por el Psicólogo especialista en SST.
        </div>
      </div>
    </div>`;
  }

  function interpretarDimension(nombre, pct) {
    const interp = {
      'Características del liderazgo': 'Las prácticas del jefe inmediato requieren atención en comunicación y apoyo.',
      'Relaciones sociales en el trabajo': 'El clima relacional presenta áreas de mejora en convivencia laboral.',
      'Demandas cuantitativas': 'La carga de trabajo genera presión sobre el ritmo y cumplimiento.',
      'Demandas de carga mental': 'Las exigencias cognitivas requieren gestión de pausas y carga.',
      'Control y autonomía sobre el trabajo': 'La autonomía percibida requiere revisión del diseño de puesto.',
      'Demandas emocionales': 'La exposición emocional requiere estrategias de manejo y apoyo.',
      'Reconocimiento y compensación': 'La percepción de recompensa requiere revisión de política compensatoria.',
      'Claridad de rol': 'Las funciones y responsabilidades requieren mayor definición.',
      'Balance entre la vida laboral y familiar': 'La relación trabajo-familia presenta tensiones a gestionar.',
      'Situación económica del grupo familiar': 'Las dificultades económicas impactan el bienestar laboral.',
    };
    return interp[nombre] || 'Se recomienda seguimiento y medidas según nivel de riesgo.';
  }

  /* ─── GRÁFICAS (Chart.js) ──────────────────── */
  function drawCharts() {
    if (typeof Chart === 'undefined') return;
    const activos = Scores.getActiveTipos();

    // Radar por DOMINIOS
    const ctxRadar = document.getElementById('results-radar');
    if (ctxRadar) {
      if (window.myRadarChart) window.myRadarChart.destroy();

      const radarLabels = ['Liderazgo', 'Control', 'Demandas', 'Recompensas', 'Extralaboral'];
      const getAvgDom = (dom, tipo, quest) => {
        const dims = quest.dimensiones.filter(d => d.dom === dom);
        const scores = dims.map(d => Scores.calcDim(d.pregs, tipo, quest)).filter(v => v !== null);
        return scores.length ? Math.round(scores.reduce((a,b)=>a+b,0)/scores.length) : 0;
      };

      const datasetsArr = [];
      const intraADoms = ['Liderazgo y relaciones sociales','Control sobre el trabajo','Demandas del trabajo','Recompensas'];
      const extraTotal = Scores.calcTotal(Data.extra.dimensiones,'extra',Data.extra) || 0;

      if (activos.includes('intraA')) {
        const dataA = intraADoms.map(dom => getAvgDom(dom,'intraA',Data.intraA));
        dataA.push(extraTotal);
        if (dataA.some(v => v > 0)) datasetsArr.push({ label:'Intralaboral A', data:dataA, backgroundColor:'rgba(79,70,229,0.15)', borderColor:'rgba(79,70,229,0.9)', borderWidth:2, pointBackgroundColor:'rgba(79,70,229,1)' });
      }
      if (activos.includes('intraB')) {
        const dataB = intraADoms.map(dom => getAvgDom(dom,'intraB',Data.intraB));
        dataB.push(extraTotal);
        if (dataB.some(v => v > 0)) datasetsArr.push({ label:'Intralaboral B', data:dataB, backgroundColor:'rgba(139,92,246,0.15)', borderColor:'rgba(139,92,246,0.9)', borderWidth:2, pointBackgroundColor:'rgba(139,92,246,1)' });
      }
      if (activos.length === 1 && activos[0] === 'extra') {
        // Solo extralaboral: radar con dimensiones extralaborales
        const extraDims = Data.extra.dimensiones;
        const extraLabels = extraDims.map(d => d.nombre.length > 20 ? d.nombre.slice(0,18)+'…' : d.nombre);
        const extraData = extraDims.map(d => Scores.calcDim(d.pregs, 'extra', Data.extra) || 0);
        if (extraData.some(v => v > 0)) {
          window.myRadarChart = new Chart(ctxRadar, {
            type:'radar',
            data:{ labels: extraLabels, datasets: [{ label:'Extralaboral', data:extraData, backgroundColor:'rgba(8,145,178,0.15)', borderColor:'rgba(8,145,178,0.9)', borderWidth:2, pointBackgroundColor:'rgba(8,145,178,1)' }] },
            options:{ scales:{ r:{ min:0, max:100, ticks:{ stepSize:20, font:{size:9} }, pointLabels:{ font:{size:9,weight:'bold'} } } }, plugins:{ legend:{ position:'bottom', labels:{ font:{size:11} } } } }
          });
          // Skip the normal radar creation below
          drawBarChart(activos);
          return;
        }
      }

      window.myRadarChart = new Chart(ctxRadar, {
        type:'radar',
        data:{ labels: radarLabels, datasets: datasetsArr.length ? datasetsArr : [{ label:'Sin datos', data:[0,0,0,0,0], backgroundColor:'rgba(200,200,200,0.1)', borderColor:'rgba(200,200,200,0.5)', borderWidth:1 }] },
        options:{ scales:{ r:{ min:0, max:100, ticks:{ stepSize:20, font:{size:9} }, pointLabels:{ font:{size:10,weight:'bold'} } } }, plugins:{ legend:{ position:'bottom', labels:{ font:{size:11} } } } }
      });
    }

    drawBarChart(activos);
  }

  function drawBarChart(activos) {
    const ctxBar = document.getElementById('results-bars');
    if (!ctxBar) return;
    if (window.myBarChart) window.myBarChart.destroy();

    const allDims = [];
    activos.forEach(t => {
      Data[t].dimensiones.forEach(d => {
        const v = Scores.calcDim(d.pregs, t, Data[t]);
        if (v !== null) {
          const r = Scores.getRisk(v, t, 'dimension', d.nombre);
          allDims.push({ n: d.nombre, v, color: r.color });
        }
      });
    });
    allDims.sort((a,b) => b.v - a.v);
    const top = allDims.slice(0,8);

    const shortName = n => n.length > 28 ? n.slice(0,26)+'…' : n;

    window.myBarChart = new Chart(ctxBar, {
      type:'bar',
      data:{
        labels:top.map(d => shortName(d.n)),
        datasets:[{ label:'Puntaje (%)', data:top.map(d => d.v), backgroundColor:top.map(d => d.color+'CC'), borderRadius:6, borderWidth:0 }]
      },
      options:{
        indexAxis:'y',
        scales:{ x:{ min:0, max:100, ticks:{font:{size:10}} }, y:{ ticks:{font:{size:10}} } },
        plugins:{ legend:{display:false}, tooltip:{ callbacks:{ label: ctx => {
          const r = Scores.getRisk(ctx.raw);
          return ` ${ctx.raw}% — ${r.label}`;
        } } } }
      }
    });
  }

  /* ─── GUÍA TÉCNICA ───────────────────────────── */
  function renderGuia() {
    const h = `
      <div style="max-width:900px;margin:0 auto;animation:fadeIn 0.6s ease-out">
        <div class="dash-header" style="text-align:center;margin-bottom:3rem">
          <div style="font-size:56px;margin-bottom:1rem;filter:drop-shadow(0 4px 12px rgba(79,70,229,0.2))">📖</div>
          <h1 class="dash-title" style="font-size:32px;letter-spacing:-0.04em">Guía Técnica de Aplicación</h1>
          <p class="dash-sub" style="font-size:16px;max-width:600px;margin:0.5rem auto">Protocolos oficiales para la evaluación de factores de riesgo psicosocial según la normativa colombiana actual.</p>
        </div>

        <div class="card" style="padding:0;overflow:hidden;border:none;box-shadow:var(--shadow-lg);background:rgba(255,255,255,0.7);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.4)">
          <div style="background:linear-gradient(135deg, var(--primary), var(--accent));padding:2rem;color:#fff;text-align:center">
            <div class="badge" style="background:rgba(255,255,255,0.2);color:#fff;backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.3);margin-bottom:12px;font-weight:700">Normativa Vigente: Resolución 2764 de 2022</div>
            <p style="opacity:0.9;font-size:14px;max-width:500px;margin:0 auto">Siga estas directrices para asegurar la validez ética y legal de la evaluación psicosocial.</p>
          </div>

          <div style="padding:3rem;display:grid;gap:2.5rem;background:#fff">
            <div style="display:grid;grid-template-columns:auto 1fr;gap:24px">
              <div style="width:48px;height:48px;border-radius:12px;background:var(--primary-light);color:var(--primary);display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:800;flex-shrink:0">1</div>
              <section>
                <h3 style="color:var(--text);font-size:18px;margin-bottom:8px;font-weight:700">Etapa de Sensibilización</h3>
                <p style="color:var(--text-secondary);font-size:14px;line-height:1.6">Antes de iniciar, informe a la población sobre los objetivos, la confidencialidad y el uso de los resultados. Es fundamental garantizar que no habrá represalias por las respuestas dadas para asegurar la veracidad de la información.</p>
              </section>
            </div>

            <div style="display:grid;grid-template-columns:auto 1fr;gap:24px">
              <div style="width:48px;height:48px;border-radius:12px;background:var(--primary-light);color:var(--primary);display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:800;flex-shrink:0">2</div>
              <section>
                <h3 style="color:var(--text);font-size:18px;margin-bottom:8px;font-weight:700">Consentimiento Informado</h3>
                <p style="color:var(--text-secondary);font-size:14px;line-height:1.6">Todo trabajador debe firmar un consentimiento informado físico antes de proceder con el registro digital. Este documento es el soporte ético y legal de la evaluación que debe ser custodiado por el profesional.</p>
              </section>
            </div>

            <div style="display:grid;grid-template-columns:auto 1fr;gap:24px">
              <div style="width:48px;height:48px;border-radius:12px;background:var(--primary-light);color:var(--primary);display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:800;flex-shrink:0">3</div>
              <section>
                <h3 style="color:var(--text);font-size:18px;margin-bottom:8px;font-weight:700">Selección de Instrumentos</h3>
                <div style="display:grid;grid-template-columns:repeat(4, 1fr);gap:12px;margin-top:12px">
                  <div style="padding:12px;border-radius:8px;background:var(--bg-secondary);border:1px solid var(--border)">
                    <div style="font-weight:700;color:var(--primary);font-size:13px">Extralaboral</div>
                    <div style="font-size:11px;color:var(--text-tertiary)">Carga familiar y vida personal. Aplica a todos.</div>
                  </div>
                  <div style="padding:12px;border-radius:8px;background:var(--bg-secondary);border:1px solid var(--border)">
                    <div style="font-weight:700;color:var(--primary);font-size:13px">Intralaboral A</div>
                    <div style="font-size:11px;color:var(--text-tertiary)">Directivos, profesionales y técnicos.</div>
                  </div>
                  <div style="padding:12px;border-radius:8px;background:var(--bg-secondary);border:1px solid var(--border)">
                    <div style="font-weight:700;color:var(--primary);font-size:13px">Intralaboral B</div>
                    <div style="font-size:11px;color:var(--text-tertiary)">Niveles operativos y auxiliares.</div>
                  </div>
                  <div style="padding:12px;border-radius:8px;background:var(--bg-secondary);border:1px solid var(--border)">
                    <div style="font-weight:700;color:var(--primary);font-size:13px">Evaluación de Estrés</div>
                    <div style="font-size:11px;color:var(--text-tertiary)">Síntomas y manifestaciones. Tercera versión oficial.</div>
                  </div>
                </div>
              </section>
            </div>

            <div style="display:grid;grid-template-columns:auto 1fr;gap:24px">
              <div style="width:48px;height:48px;border-radius:12px;background:var(--primary-light);color:var(--primary);display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:800;flex-shrink:0">4</div>
              <section>
                <h3 style="color:var(--text);font-size:18px;margin-bottom:8px;font-weight:700">Niveles de Riesgo e Interpretación</h3>
                <p style="color:var(--text-secondary);font-size:14px;margin-bottom:1rem">El sistema emplea los baremos oficiales para clasificar los niveles de riesgo según los puntos de corte establecidos por el Ministerio:</p>
                ${interpTable()}
              </section>
            </div>
          </div>

          <div style="background:var(--bg-secondary);padding:2rem 3rem;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap">
            <div style="flex:1;min-width:300px">
              <div style="display:flex;align-items:center;gap:10px;color:var(--alto-color);font-weight:700;font-size:13px;margin-bottom:4px">
                <span style="font-size:18px">⚠️</span> Aviso Importante
              </div>
              <p style="color:var(--text-tertiary);font-size:12px;line-height:1.4">Esta herramienta es un soporte técnico. La interpretación final y el plan de intervención deben ser validados por un <strong>Psicólogo Especialista en SST</strong> con licencia vigente.</p>
            </div>
            <button class="btn btn-primary" style="padding:16px 40px;font-size:16px;border-radius:14px;box-shadow:0 10px 15px -3px rgba(79, 70, 229, 0.3)" onclick="App.showTab('dashboard')">
              Entendido, Continuar →
            </button>
          </div>
        </div>

        <div style="text-align:center;margin-top:2rem;color:var(--text-tertiary);font-size:12px">
          PsicoEval PRO v4.2 — Sistema de Gestión Psicosocial
        </div>
      </div>`;
    document.getElementById('tab-guia').innerHTML = h;
  }

  function editarPerfil() {
    Data.meta.userRegistered = false;
    Data.saveMeta();
    renderRegistroInicial();
    // Scrollear al inicio
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 50);
  }

  function editarEvaluador() {
    Data.meta.userRegistered = false;
    Data.saveMeta();
    renderRegistroInicial();
    // Enfocar el evaluador — scrollear un poco hacia abajo
    setTimeout(() => {
      const cards = document.querySelectorAll('.card');
      if (cards.length > 1) cards[1].scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }

  return {
    renderDashboard, renderExtra, renderIntraA, renderIntraB,
    renderResultados, renderGuia, drawCharts,
    renderEstres,
    dimTable, interpTable,
    confirmarRegistro, editarPerfil, editarEvaluador
  };
})();
