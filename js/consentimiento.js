/* ═══════════════════════════════════════════════
   js/consentimiento.js — Consentimiento informado
   Genera y registra el consentimiento del trabajador
   antes de aplicar el cuestionario.
   ═══════════════════════════════════════════════ */

const Consentimiento = (() => {

  const KEY = 'psico_consentimientos';

  function cargar() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
    catch { return []; }
  }

  function guardar(lista) {
    localStorage.setItem(KEY, JSON.stringify(lista));
  }

  /** Registra un consentimiento firmado digitalmente */
  function registrar(datos) {
    const lista = cargar();
    const registro = {
      uid: Date.now(),
      fecha: new Date().toISOString(),
      nombre: datos.nombre,
      id: datos.id,
      empresa: datos.empresa,
      firmaDigital: datos.firmaDigital || null,
      ipHash: datos.ipHash || '—',
      aceptado: true
    };
    lista.push(registro);
    guardar(lista);
    return registro;
  }

  /** Verifica si el trabajador actual ya tiene consentimiento */
  function tieneConsentimiento() {
    const d = Data.meta.comun.datos;
    const nombre = d.nombre;
    const id     = d.id;
    if (!nombre && !id) return false;
    return cargar().some(c => (nombre && c.nombre === nombre) || (id && c.id === id));
  }

  /* ─── RENDER ──────────────────────────────────── */
  function renderConsentimiento() {
    const lista = cargar();
    const yaFirmado = tieneConsentimiento();

    const registros = lista.map(c => {
      const fecha = new Date(c.fecha).toLocaleDateString('es-CO', { day:'2-digit', month:'long', year:'numeric' });
      const hora  = new Date(c.fecha).toLocaleTimeString('es-CO', { hour:'2-digit', minute:'2-digit' });
      return `<tr style="border-bottom:1px solid var(--border)">
        <td style="padding:10px 8px;font-size:13px;font-weight:600">${c.nombre}</td>
        <td style="padding:10px 8px;font-size:12px;color:var(--text-secondary)">${c.id}</td>
        <td style="padding:10px 8px;font-size:12px">${c.empresa || '—'}</td>
        <td style="padding:10px 8px;font-size:12px">${fecha}<br><span style="color:var(--text-tertiary)">${hora}</span></td>
        <td style="padding:10px 8px;text-align:center">
          <span class="badge b-sin" style="font-size:10px">✓ Firmado</span>
        </td>
        <td style="padding:10px 8px">
          <button class="tbtn" style="font-size:10px;padding:4px 8px" onclick="Consentimiento.imprimirConstancia(${c.uid})">🖨️ Imprimir</button>
        </td>
      </tr>`;
    }).join('');

    const h = `
      <div class="dash-header">
        <h1 class="dash-title">Consentimiento Informado</h1>
        <p class="dash-sub">Registro digital del consentimiento previo a la aplicación del instrumento (Res. 2646/2008).</p>
      </div>

      ${yaFirmado ? `
      <div class="info-banner" style="background:var(--sin-bg);border-color:var(--sin-border);color:var(--sin-color);margin-bottom:1.5rem;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
        <span>✓ El trabajador ya cuenta con consentimiento informado firmado.</span>
        <button class="btn btn-primary" style="font-size:12px" onclick="App.showTab('dashboard')">Ir al Centro de Mando →</button>
      </div>` : ''}

      <!-- Formulario de consentimiento -->
      <div class="card" style="margin-bottom:2rem">
        <div class="card-header">
          <div>
            <div class="card-title">📋 Nuevo Consentimiento Informado</div>
            <div class="card-subtitle">El trabajador debe leer y aceptar antes de iniciar la evaluación</div>
          </div>
        </div>

        <!-- Texto del consentimiento -->
        <div style="background:var(--bg-secondary);border:1px solid var(--border);border-radius:var(--radius);padding:1.5rem;margin-bottom:1.5rem;font-size:13px;color:var(--text-secondary);line-height:1.75;max-height:320px;overflow-y:auto">
          <h4 style="color:var(--text);font-size:14px;margin-bottom:12px;font-weight:700">CONSENTIMIENTO INFORMADO PARA EVALUACIÓN DE FACTORES DE RIESGO PSICOSOCIAL</h4>
          <p><strong>Fundamento legal:</strong> La presente evaluación se realiza en cumplimiento de la <strong>Resolución 2646 de 2008</strong> del Ministerio de la Protección Social y la <strong>Resolución 2764 de 2022</strong>, que establecen las disposiciones y responsabilidades para la identificación, evaluación, prevención, intervención y monitoreo permanente de la exposición a factores de riesgo psicosocial en el trabajo.</p>
          <br>
          <p><strong>Confidencialidad:</strong> Toda la información suministrada es estrictamente confidencial. Los resultados serán manejados exclusivamente por el profesional autorizado y no podrán ser usados como criterio de selección, ascenso, permanencia o cualquier decisión de gestión de personal, conforme al artículo 10 de la Resolución 2646 de 2008.</p>
          <br>
          <p><strong>Voluntariedad:</strong> Su participación es voluntaria. Sin embargo, los resultados contribuyen al mejoramiento de las condiciones de trabajo y a su bienestar. No existen respuestas correctas ni incorrectas.</p>
          <br>
          <p><strong>Uso de la información:</strong> Los datos serán utilizados únicamente para el diagnóstico de factores de riesgo psicosocial y el diseño del Programa de Vigilancia Epidemiológica en Seguridad y Salud en el Trabajo.</p>
          <br>
          <p><strong>Derechos:</strong> Tiene derecho a ser informado(a) sobre los resultados de su evaluación individual. Para cualquier inquietud, puede comunicarse con el Psicólogo Especialista en SST a cargo.</p>
        </div>

        <!-- Datos del trabajador para el consentimiento -->
        <div class="field-grid" style="margin-bottom:1.25rem">
          <div class="field">
            <label>Nombre completo del trabajador *</label>
            <input id="ci-nombre" placeholder="Nombre completo" value="${Data.meta.comun.datos.nombre || ''}"/>
          </div>
          <div class="field">
            <label>Número de identificación *</label>
            <input id="ci-id" placeholder="Cédula o ID" value="${Data.meta.comun.datos.id || ''}"/>
          </div>
          <div class="field">
            <label>Empresa</label>
            <input id="ci-empresa" placeholder="Nombre de la empresa" value="${Data.meta.comun.datos.empresa || ''}"/>
          </div>
          <div class="field">
            <label>Cargo</label>
            <input id="ci-cargo" placeholder="Cargo actual" value="${Data.meta.comun.datos.cargo || ''}"/>
          </div>
        </div>

        <!-- Firma digital (canvas) -->
        <div style="margin-bottom:1.25rem">
          <div class="field-note" style="margin-bottom:8px;font-style:normal;font-weight:600;color:var(--text-secondary)">Firma digital del trabajador:</div>
          <div style="border:1.5px solid var(--border-md);border-radius:var(--radius);background:#fff;position:relative">
            <canvas id="firma-canvas" width="600" height="140" style="display:block;width:100%;cursor:crosshair;border-radius:var(--radius)"></canvas>
            <button onclick="Consentimiento.limpiarFirma()" style="position:absolute;top:8px;right:8px;background:var(--bg-secondary);border:1px solid var(--border);border-radius:6px;padding:4px 10px;font-size:11px;cursor:pointer;font-weight:600;color:var(--text-secondary)">Limpiar</button>
          </div>
          <div style="font-size:11px;color:var(--text-tertiary);margin-top:4px">Firme con el ratón o con el dedo en pantalla táctil</div>
        </div>

        <div class="chk-row" style="margin-bottom:1rem">
          <input type="checkbox" id="ci-acepto">
          <label for="ci-acepto" style="font-size:13px;color:var(--text);font-weight:500">
            He leído y entiendo el presente consentimiento informado. Acepto voluntariamente participar en la evaluación de factores de riesgo psicosocial.
          </label>
        </div>

        <div class="action-row" style="border:none;padding-top:0;margin-top:0">
          <button class="btn btn-primary" onclick="Consentimiento.firmarYregistrar()">✓ Firmar y registrar consentimiento</button>
          <button class="btn btn-secondary" onclick="Consentimiento.imprimirFormato()">🖨️ Imprimir formato físico</button>
        </div>
      </div>

      <!-- Historial de consentimientos -->
      ${lista.length > 0 ? `
      <div class="card" style="overflow:auto">
        <div class="card-header">
          <div class="card-title">📁 Consentimientos registrados (${lista.length})</div>
        </div>
        <table style="width:100%;border-collapse:collapse;min-width:560px">
          <thead><tr style="background:var(--bg-secondary);border-bottom:2px solid var(--border)">
            <th style="padding:10px 8px;text-align:left;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Trabajador</th>
            <th style="padding:10px 8px;text-align:left;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">ID</th>
            <th style="padding:10px 8px;text-align:left;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Empresa</th>
            <th style="padding:10px 8px;text-align:left;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Fecha y hora</th>
            <th style="padding:10px 8px;text-align:center;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Estado</th>
            <th style="padding:10px 8px;font-size:10px;color:var(--text-tertiary);text-transform:uppercase">Acciones</th>
          </tr></thead>
          <tbody>${registros}</tbody>
        </table>
      </div>
      ` : ''}
    `;
    document.getElementById('tab-consentimiento').innerHTML = h;
    setTimeout(initFirmaCanvas, 50);
  }

  /* ─── CANVAS DE FIRMA ─────────────────────────── */
  function initFirmaCanvas() {
    const canvas = document.getElementById('firma-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let drawing = false;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1E293B';

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const src = e.touches ? e.touches[0] : e;
      return { x: (src.clientX - rect.left) * scaleX, y: (src.clientY - rect.top) * scaleY };
    };

    canvas.addEventListener('mousedown', (e) => { drawing = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); });
    canvas.addEventListener('mousemove', (e) => { if (!drawing) return; const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); });
    canvas.addEventListener('mouseup', () => drawing = false);
    canvas.addEventListener('mouseleave', () => drawing = false);
    canvas.addEventListener('touchstart', (e) => { e.preventDefault(); drawing = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); }, { passive: false });
    canvas.addEventListener('touchmove', (e) => { e.preventDefault(); if (!drawing) return; const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); }, { passive: false });
    canvas.addEventListener('touchend', () => drawing = false);
  }

  function limpiarFirma() {
    const canvas = document.getElementById('firma-canvas');
    if (!canvas) return;
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
  }

  function firmarYregistrar() {
    const nombre   = document.getElementById('ci-nombre')?.value?.trim();
    const id       = document.getElementById('ci-id')?.value?.trim();
    const empresa  = document.getElementById('ci-empresa')?.value?.trim();
    const aceptado = document.getElementById('ci-acepto')?.checked;
    const canvas   = document.getElementById('firma-canvas');

    if (!nombre) { App.toast('❌ Ingrese el nombre del trabajador.'); return; }
    if (!id)     { App.toast('❌ Ingrese el número de identificación.'); return; }
    if (!aceptado) { App.toast('❌ El trabajador debe marcar la casilla de aceptación.'); return; }

    // Verificar que hay firma
    const ctx = canvas?.getContext('2d');
    const pixeles = ctx?.getImageData(0, 0, canvas.width, canvas.height).data;
    const hayFirma = pixeles && Array.from(pixeles).some(v => v !== 0);
    if (!hayFirma) { App.toast('❌ Se requiere firma digital del trabajador.'); return; }

    const firmaDataURL = canvas.toDataURL('image/png');
    const reg = registrar({ nombre, id, empresa, firmaDigital: firmaDataURL });

    App.toast(`✓ Consentimiento de "${nombre}" registrado. Seleccione el tipo de evaluación.`);
    // Redirigir al dashboard que mostrará el selector de tipo si aún no está configurado,
    // o el Centro de Mando si ya estaba configurado
    setTimeout(() => App.showTab('dashboard'), 1200);
  }

  function imprimirConstancia(uid) {
    const reg = cargar().find(c => c.uid === uid);
    if (!reg) return;
    const fecha = new Date(reg.fecha).toLocaleDateString('es-CO', { day:'2-digit', month:'long', year:'numeric' });
    const hora  = new Date(reg.fecha).toLocaleTimeString('es-CO');
    const html = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Outfit:wght@700;800&display=swap" rel="stylesheet">
    <style>body{font-family:'Inter',sans-serif;padding:50px;max-width:700px;margin:0 auto;color:#1e293b;font-size:13px;line-height:1.6}
    h2{font-family:'Outfit',sans-serif;font-size:22px;margin-bottom:4px}
    .meta{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:24px 0;background:#f8fafc;padding:16px;border-radius:8px;border:1px solid #e2e8f0}
    .meta-item label{font-size:9px;font-weight:700;text-transform:uppercase;color:#94a3b8;display:block}
    .meta-item span{font-size:14px;font-weight:600}
    .firma-img{border:1px solid #e2e8f0;border-radius:8px;padding:8px;max-width:300px;margin-top:8px}
    .footer{margin-top:40px;border-top:1px solid #e2e8f0;padding-top:16px;font-size:11px;color:#94a3b8;text-align:center}
    @media print{.no-print{display:none}@page{margin:2cm}}
    </style></head><body>
    <h2>Constancia de Consentimiento Informado</h2>
    <p style="color:#64748b">Evaluación de Factores de Riesgo Psicosocial — Res. 2646 de 2008</p>
    <div class="meta">
      <div class="meta-item"><label>Trabajador</label><span>${reg.nombre}</span></div>
      <div class="meta-item"><label>Identificación</label><span>${reg.id}</span></div>
      <div class="meta-item"><label>Empresa</label><span>${reg.empresa || '—'}</span></div>
      <div class="meta-item"><label>Fecha y hora</label><span>${fecha} · ${hora}</span></div>
    </div>
    <p>El trabajador identificado arriba ha leído y aceptado voluntariamente participar en la evaluación de factores de riesgo psicosocial, en pleno conocimiento de sus derechos y de la confidencialidad de la información.</p>
    ${reg.firmaDigital ? `<div><div style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:6px">Firma digital del trabajador:</div><img src="${reg.firmaDigital}" class="firma-img" alt="Firma"></div>` : ''}
    <div class="footer">Constancia generada electrónicamente el ${fecha} · ID de registro: ${reg.uid}</div>
    <div class="no-print" style="position:fixed;bottom:20px;right:20px">
      <button onclick="window.print()" style="padding:10px 20px;background:#4F46E5;color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer">🖨️ Imprimir</button>
    </div>
    </body></html>`;
    const w = window.open('','_blank');
    if (w) { w.document.write(html); w.document.close(); }
    else App.toast('Active las ventanas emergentes para imprimir.');
  }

  function imprimirFormato() {
    const html = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Outfit:wght@700;800&display=swap" rel="stylesheet">
    <style>body{font-family:'Inter',sans-serif;padding:50px;max-width:700px;margin:0 auto;color:#1e293b;font-size:13px;line-height:1.7}
    h2{font-family:'Outfit',sans-serif;font-size:22px}
    .campo{border-bottom:1px solid #000;min-height:24px;margin-bottom:4px;padding:2px}
    .label{font-size:10px;color:#64748b;text-transform:uppercase;font-weight:700;margin-top:12px;display:block}
    .firma-box{border:1px solid #000;height:80px;margin-top:8px;border-radius:4px}
    @media print{@page{margin:2cm}}
    </style></head><body>
    <h2>Consentimiento Informado</h2>
    <p style="color:#64748b;font-size:12px">Evaluación de Factores de Riesgo Psicosocial — Ministerio de la Protección Social · Res. 2646/2008</p>
    <p style="margin-top:16px">Yo, <span class="campo" style="display:inline-block;width:280px">&nbsp;</span>, identificado(a) con cédula N° <span class="campo" style="display:inline-block;width:160px">&nbsp;</span>, trabajador(a) de la empresa <span class="campo" style="display:inline-block;width:220px">&nbsp;</span>, declaro que:</p>
    <ul style="margin:16px 0;padding-left:20px">
      <li>He sido informado(a) sobre los objetivos, la confidencialidad y el uso de los resultados de esta evaluación.</li>
      <li>Entiendo que mi participación es voluntaria y que no tendrá ninguna consecuencia negativa sobre mi relación laboral.</li>
      <li>Sé que tengo derecho a conocer mis resultados individuales.</li>
      <li>Autorizo el uso de la información exclusivamente para el Programa de Vigilancia Epidemiológica Psicosocial.</li>
    </ul>
    <span class="label">Ciudad y fecha</span><div class="campo"></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:32px">
      <div><span class="label">Firma del trabajador</span><div class="firma-box"></div><span class="label">Nombre completo</span><div class="campo"></div></div>
      <div><span class="label">Firma del evaluador (Psicólogo SST)</span><div class="firma-box"></div><span class="label">Tarjeta profesional N°</span><div class="campo"></div></div>
    </div>
    </body></html>`;
    const w = window.open('','_blank');
    if (w) { w.document.write(html); w.document.close(); }
    else App.toast('Active las ventanas emergentes para imprimir.');
  }

  return { renderConsentimiento, firmarYregistrar, limpiarFirma, imprimirConstancia, imprimirFormato, tieneConsentimiento };
})();
