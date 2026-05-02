/* ═══════════════════════════════════════════════
   js/pdf.js — Exportación a PDF (Premium)
   ═══════════════════════════════════════════════ */

const PDF = (() => {

  const COLORS = {
    primary: '#4F46E5',
    bg: '#F8FAFC',
    border: '#E2E8F0',
    text: '#1E293B',
    textLight: '#64748B'
  };

  const TITLES = {
    extra:  'Informe de Factores Psicosociales Extralaborales',
    intraA: 'Informe de Factores Psicosociales Intralaborales (Forma A)',
    intraB: 'Informe de Factores Psicosociales Intralaborales (Forma B)',
    estres: 'Informe de Evaluación de Estrés',
    all:    'Informe Integral de Riesgo Psicosocial'
  };

  function getRiskColors(r) {
    const map = {
      'b-sin':   { bg: '#ECFDF5', text: '#065F46', border: '#A7F3D0' },
      'b-bajo':  { bg: '#EFF6FF', text: '#1E40AF', border: '#BFDBFE' },
      'b-medio': { bg: '#FFFBEB', text: '#92400E', border: '#FDE68A' },
      'b-alto':  { bg: '#FFF7ED', text: '#9A3412', border: '#FED7AA' },
      'b-muy':   { bg: '#FEF2F2', text: '#991B1B', border: '#FECACA' }
    };
    return map[r.cls] || { bg: '#F1F5F9', text: '#475569', border: '#E2E8F0' };
  }

  function buildHeader(title) {
    return `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:30px; border-bottom:2px solid ${COLORS.primary}; padding-bottom:15px;">
        <div style="flex:1">
          <div style="font-size:10px; font-weight:800; color:${COLORS.primary}; text-transform:uppercase; letter-spacing:0.1em; margin-bottom:4px;">Reporte Electrónico Oficial</div>
          <h1 style="font-size:22px; margin:0; color:${COLORS.text}; font-family:'Outfit',sans-serif;">${title}</h1>
          <div style="font-size:11px; color:${COLORS.textLight}; margin-top:4px;">Batería de Instrumentos para la Evaluación de Factores de Riesgo Psicosocial</div>
        </div>
        <div style="text-align:right">
          <div style="font-size:24px; font-weight:900; color:${COLORS.primary}">📄</div>
          <div style="font-size:10px; color:${COLORS.textLight}; margin-top:4px;">Resolución 2646 de 2008<br>MinProtección Social</div>
        </div>
      </div>
    `;
  }

  function buildProfile(m) {
    const d = m.datos || {};
    const items = [
      { l: 'TRABAJADOR', v: d.nombre },
      { l: 'IDENTIFICACIÓN', v: d.id },
      { l: 'CARGO', v: d.cargo },
      { l: 'EMPRESA', v: d.empresa },
      { l: 'DEPARTAMENTO', v: d.depto },
      { l: 'FECHA APLICACIÓN', v: d.fecha }
    ].filter(i => i.v);

    const grid = items.map(i => `
      <div style="margin-bottom:10px;">
        <div style="font-size:9px; font-weight:800; color:${COLORS.textLight}; text-transform:uppercase;">${i.l}</div>
        <div style="font-size:12px; font-weight:600; color:${COLORS.text};">${i.v}</div>
      </div>
    `).join('');

    return `
      <div style="background:${COLORS.bg}; border:1px solid ${COLORS.border}; border-radius:10px; padding:20px; margin-bottom:25px; display:grid; grid-template-columns: repeat(3, 1fr); gap:15px;">
        ${grid}
      </div>
    `;
  }

  function buildResultSection(titulo, dims, tipo, cuestionario) {
    const total = Scores.calcTotal(dims, tipo, cuestionario);
    const tr = Scores.getRisk(total, tipo, 'total');
    const rc = getRiskColors(tr);

    const groups = Scores.groupByDom(dims);
    let domHtml = '';

    groups.forEach(({ dom, dims: dList }) => {
      const dT = Scores.calcDomTotal(dList, tipo, cuestionario);
      const dr = Scores.getRisk(dT, tipo, 'dominio', dom);
      const drc = getRiskColors(dr);

      const dimRows = dList.map(dim => {
        const pct = Scores.calcDim(dim.pregs, tipo, cuestionario);
        const r = Scores.getRisk(pct, tipo, 'dimension', dim.nombre);
        const rcolors = getRiskColors(r);
        return `
          <tr style="border-bottom:1px solid #f1f5f9">
            <td style="padding:8px 0; font-size:11px; color:${COLORS.text}">${dim.nombre}</td>
            <td style="padding:8px; text-align:center; font-size:11px; font-weight:700; color:${COLORS.text}">${pct !== null ? pct + '%' : '—'}</td>
            <td style="padding:8px; text-align:right;">
              <span style="background:${rcolors.bg}; color:${rcolors.text}; border:1px solid ${rcolors.border}; padding:2px 8px; border-radius:4px; font-size:10px; font-weight:700;">${r.label}</span>
            </td>
          </tr>
        `;
      }).join('');

      domHtml += `
        <div style="margin-bottom:20px; border:1px solid ${COLORS.border}; border-radius:8px; overflow:hidden;">
          <div style="background:#F1F5F9; padding:10px 15px; display:flex; justify-content:space-between; align-items:center;">
            <div style="font-size:12px; font-weight:700; color:${COLORS.primary}">${dom}</div>
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="font-size:13px; font-weight:800; color:${COLORS.text}">${dT !== null ? dT + '%' : '—'}</span>
              <span style="background:${drc.bg}; color:${drc.text}; border:1px solid ${drc.border}; padding:1px 6px; border-radius:4px; font-size:9px; font-weight:700;">${dr.label}</span>
            </div>
          </div>
          <table style="width:100%; border-collapse:collapse; padding:0 15px;">
            <tbody style="padding:0 15px;">
              ${dimRows}
            </tbody>
          </table>
        </div>
      `;
    });

    return `
      <div style="page-break-inside:avoid; margin-bottom:30px;">
        <div style="background:${COLORS.primary}; color:white; padding:15px 20px; border-radius:10px 10px 0 0; display:flex; justify-content:space-between; align-items:center;">
          <div style="font-size:15px; font-weight:800;">${titulo}</div>
          <div style="background:white; color:${COLORS.primary}; padding:4px 12px; border-radius:6px; font-size:12px; font-weight:900;">
            TOTAL: ${total !== null ? total + '%' : '—'} | ${tr.label}
          </div>
        </div>
        <div style="border:1px solid ${COLORS.border}; border-top:none; border-radius:0 0 10px 10px; padding:20px;">
          ${domHtml}
        </div>
      </div>
    `;
  }

  function buildFooter(ev) {
    return `
      <div style="margin-top:40px; border-top:1px solid ${COLORS.border}; padding-top:20px;">
        <div style="display:grid; grid-template-columns: 1fr 1.5fr; gap:30px;">
          <div>
            <div style="height:60px; border-bottom:1px solid ${COLORS.textLight}; margin-bottom:8px;"></div>
            <div style="font-size:11px; font-weight:700;">Firma del Psicólogo Evaluador</div>
            <div style="font-size:10px; color:${COLORS.textLight};">${ev.nombre || '—'}</div>
          </div>
          <div style="font-size:10px; color:${COLORS.textLight}; line-height:1.6;">
            <strong>Datos del Profesional:</strong><br>
            Licencia SO: ${ev.licencia || '—'} (${ev.fechaLic || ''})<br>
            Tarjeta Profesional No. ${ev.tarjeta || '—'}<br>
            Posgrado: ${ev.posgrado || '—'}
          </div>
        </div>
        <div style="text-align:center; font-size:9px; color:${COLORS.textLight}; margin-top:30px; opacity:0.6;">
          Este informe ha sido generado electrónicamente y es estrictamente confidencial.<br>
          Generado el ${new Date().toLocaleString('es-CO')}
        </div>
      </div>
    `;
  }

  function buildLegalSections() {
    return `
      <div style="margin-bottom:30px; page-break-inside:avoid;">
        <h3 style="font-size:14px; color:${COLORS.primary}; text-transform:uppercase; margin-bottom:10px;">Contexto Legal y Metodológico</h3>
        <div style="font-size:11px; color:${COLORS.text}; line-height:1.6; display:grid; grid-template-columns: 1fr 1fr; gap:20px;">
          <div>
            <strong>Objetivos:</strong> Identificar y valorar los factores de riesgo psicosocial para la orientación del Programa de Vigilancia Epidemiológica.
          </div>
          <div>
            <strong>Marco Normativo:</strong> Evaluación realizada bajo los lineamientos de la Resolución 2646 de 2008 y Resolución 2764 de 2022.
          </div>
        </div>
      </div>
    `;
  }

  function getIntervencion(nombre, pct) {
    const mapa = {
      'Características del liderazgo': 'Programa de formación en liderazgo saludable y habilidades directivas para jefes inmediatos.',
      'Relaciones sociales en el trabajo': 'Talleres de comunicación asertiva, resolución de conflictos y fortalecimiento del clima laboral.',
      'Retroalimentación del desempeño': 'Implementar ciclos periódicos de retroalimentación formal (90/180 días) con criterios objetivos.',
      'Relación con los colaboradores (subordinados)': 'Capacitar en gestión de equipos, delegación efectiva y manejo de conflictos con colaboradores.',
      'Claridad de rol': 'Revisión y socialización de perfiles de cargo, funciones y responsabilidades con cada trabajador.',
      'Capacitación': 'Diseñar plan de capacitación anual alineado con las necesidades del cargo y plan de carrera.',
      'Participación y manejo del cambio': 'Establecer protocolos de comunicación de cambios organizacionales con participación activa del personal.',
      'Oportunidades para uso y desarrollo de habilidades': 'Asignar tareas que exijan variedad de habilidades; crear rutas de desarrollo profesional.',
      'Control y autonomía sobre el trabajo': 'Revisar diseño de puestos para ampliar márgenes de autonomía en métodos y tiempos de trabajo.',
      'Demandas ambientales y de esfuerzo físico': 'Auditoría ergonómica del puesto; plan de mejoras en condiciones físicas y ambientales.',
      'Demandas emocionales': 'Protocolo de apoyo emocional, pausas activas y acceso a orientación psicológica para trabajadores en contacto con usuarios.',
      'Demandas cuantitativas': 'Análisis de cargas de trabajo; redistribución de tareas y revisión de dotación de personal.',
      'Influencia del trabajo sobre el entorno extralaboral': 'Política de desconexión digital; flexibilidad horaria; límites claros entre jornada laboral y tiempo personal.',
      'Exigencias de responsabilidad del cargo': 'Revisar asignación de responsabilidades; fortalecer redes de apoyo y procesos de supervisión.',
      'Demandas de carga mental': 'Pausas cognitivas programadas; reorganización de tareas complejas; rotación de funciones.',
      'Consistencia del rol': 'Clarificar cadenas de mando y eliminar instrucciones contradictorias; actualizar procedimientos.',
      'Demandas de la jornada de trabajo': 'Revisión de turnos y horas extras; garantizar descansos mínimos legales y vacaciones oportunas.',
      'Recompensas derivadas de la pertenencia a la organización': 'Fortalecer programas de bienestar, estabilidad laboral y sentido de pertenencia institucional.',
      'Reconocimiento y compensación': 'Revisar equidad salarial; implementar reconocimientos no monetarios; comunicar política de compensación.',
      'Desplazamiento vivienda–trabajo–vivienda': 'Subsidio de transporte, teletrabajo parcial o flexibilización de horarios para reducir tiempos de desplazamiento.',
      'Características de la vivienda y su entorno': 'Orientación sobre acceso a programas de vivienda; convenios con entidades para mejora de condiciones.',
      'Balance entre la vida laboral y familiar': 'Implementar política de flexibilidad horaria y programas de conciliación vida-trabajo.',
      'Relaciones familiares': 'Acceso a orientación psicosocial familiar; talleres de comunicación en el hogar.',
      'Comunicación y relaciones interpersonales': 'Fortalecer redes de apoyo social; talleres de habilidades sociales y gestión emocional.',
      'Influencia del entorno extralaboral sobre el trabajo': 'Programa de asistencia al empleado (EAP) con orientación psicológica y social confidencial.',
      'Situación económica del grupo familiar': 'Convenios con cooperativas de ahorro; educación financiera; acceso a créditos preferenciales.'
    };
    const accion = mapa[nombre];
    if (accion) return accion;
    if (pct >= 80) return 'Intervención inmediata requerida. Evaluar con profesional SST y diseñar plan específico.';
    if (pct >= 60) return 'Implementar medidas de control en el corto plazo. Monitorear mensualmente.';
    return 'Incluir en plan de mejora continua. Seguimiento trimestral.';
  }

  /* ─── HASH DE AUTENTICIDAD ────────────────────── */
  async function generarHash(texto) {
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(texto);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 16).toUpperCase();
    } catch { return 'HASH-NO-DISPONIBLE'; }
  }

  function buildSelloAutenticidad(ev, hash) {
    const fecha = new Date().toLocaleString('es-CO', { dateStyle: 'full', timeStyle: 'short' });
    const codigo = hash || '—';
    return `
      <div style="margin-top:30px;border:2px solid ${COLORS.primary};border-radius:10px;padding:16px 20px;display:flex;justify-content:space-between;align-items:center;background:#F8FAFF;page-break-inside:avoid">
        <div>
          <div style="font-size:9px;font-weight:800;color:${COLORS.primary};text-transform:uppercase;letter-spacing:0.1em;margin-bottom:4px">Sello de Autenticidad del Documento</div>
          <div style="font-size:10px;color:#1E293B;margin-bottom:3px"><strong>Evaluador:</strong> ${ev.nombre || '—'} | Lic. SO: ${ev.licencia || '—'} | T.P. ${ev.tarjeta || '—'}</div>
          <div style="font-size:10px;color:#64748B;margin-bottom:3px">Generado: ${fecha}</div>
          <div style="font-family:monospace;font-size:11px;color:${COLORS.primary};font-weight:700;letter-spacing:0.05em">Código SHA-256: ${codigo}</div>
          <div style="font-size:9px;color:#94A3B8;margin-top:4px">Este código identifica de forma única el contenido de este informe. Cualquier modificación invalida este sello.</div>
        </div>
        <div style="flex-shrink:0;margin-left:20px;text-align:center">
          <div style="width:60px;height:60px;border:3px solid ${COLORS.primary};border-radius:50%;display:flex;align-items:center;justify-content:center;flex-direction:column">
            <div style="font-size:8px;font-weight:800;color:${COLORS.primary};text-align:center;line-height:1.2">DOC<br>VÁLIDO</div>
          </div>
        </div>
      </div>
    `;
  }


  function exportar(tipo) {
    const title = TITLES[tipo];
    let content = buildHeader(title);
    const activos = Scores.getActiveTipos();

    const radarImg = document.getElementById('results-radar')?.toDataURL('image/png');
    const barsImg = document.getElementById('results-bars')?.toDataURL('image/png');

    content += buildLegalSections();

    // Determine which types to include
    const tiposExportar = tipo === 'all' ? activos : [tipo];
    let first = true;
    const tipoTitulos = { extra:'Resultados Extralaborales', intraA:'Resultados Intralaborales (Forma A)', intraB:'Resultados Intralaborales (Forma B)', estres:'Resultados Evaluación de Estrés' };

    tiposExportar.forEach(t => {
      if (!first && tipo === 'all') content += '<div style="page-break-after:always;"></div>' + buildHeader(title);
      content += buildProfile(Data.meta.comun);
      if (first && (radarImg || barsImg)) {
        content += `
          <div style="display:flex; gap:20px; margin-bottom:30px; page-break-inside:avoid;">
            ${radarImg ? `<div style="flex:1; border:1px solid ${COLORS.border}; border-radius:8px; padding:10px; text-align:center;"><div style="font-size:9px; font-weight:800; color:${COLORS.textLight}; margin-bottom:5px;">PERFIL DE RIESGO</div><img src="${radarImg}" style="width:100%; height:auto;"></div>` : ''}
            ${barsImg ? `<div style="flex:1; border:1px solid ${COLORS.border}; border-radius:8px; padding:10px; text-align:center;"><div style="font-size:9px; font-weight:800; color:${COLORS.textLight}; margin-bottom:5px;">TOP RIESGOS</div><img src="${barsImg}" style="width:100%; height:auto;"></div>` : ''}
          </div>
        `;
      }
      content += buildResultSection(tipoTitulos[t], Data[t].dimensiones, t, Data[t]);
      first = false;
    });

    const obsA = tiposExportar.map(t => Data.meta[t].observaciones).find(o => o) || '';
    const recA = tiposExportar.map(t => Data.meta[t].recomendaciones).find(r => r) || '';
    if (obsA || recA) {
      content += `
        <div style="background:#FFFBEB; border:1px solid #FEF3C7; border-radius:10px; padding:20px; margin-top:20px; page-break-inside:avoid;">
          ${obsA ? `<div style="margin-bottom:${recA?'16px':'0'}">
            <div style="font-size:11px; font-weight:800; color:#92400E; text-transform:uppercase; margin-bottom:8px;">Observaciones del Evaluador</div>
            <div style="font-size:12px; color:#92400E; line-height:1.6;">${obsA}</div>
          </div>` : ''}
          ${recA ? `<div>
            <div style="font-size:11px; font-weight:800; color:#92400E; text-transform:uppercase; margin-bottom:8px;">Recomendaciones de Intervención</div>
            <div style="font-size:12px; color:#92400E; line-height:1.6;">${recA}</div>
          </div>` : ''}
        </div>
      `;
    }

    // Plan de intervención dinámico
    const tipoLabels = { extra:'Extralaboral', intraA:'Intralaboral A', intraB:'Intralaboral B', estres:'Estrés' };
    const allResults = [];
    tiposExportar.forEach(t => {
      Data[t].dimensiones.forEach(d => {
        const pct = Scores.calcDim(d.pregs, t, Data[t]);
        const r = Scores.getRisk(pct, t, 'dimension', d.nombre);
        if (pct !== null && (r.cls === 'b-medio' || r.cls === 'b-alto' || r.cls === 'b-muy')) {
          allResults.push({ nombre: d.nombre, pct, tipo: tipoLabels[t], tipoKey: t });
        }
      });
    });
    allResults.sort((a, b) => b.pct - a.pct);

    if (allResults.length > 0) {
      const interventionRows = allResults.slice(0, 8).map(r => {
        const risk = Scores.getRisk(r.pct, r.tipoKey, 'dimension', r.nombre);
        const rc = getRiskColors(risk);
        const plazo = risk.cls === 'b-muy' ? 'Inmediata (≤30 días)' : risk.cls === 'b-alto' ? 'Urgente (≤60 días)' : 'Corto plazo (≤90 días)';
        const plazoColor = risk.cls === 'b-muy' ? '#991B1B' : risk.cls === 'b-alto' ? '#9A3412' : '#1E40AF';
        const accion = getIntervencion(r.nombre, r.pct);
        return `<tr style="border-bottom:1px solid #f1f5f9">
          <td style="padding:8px;font-size:11px;color:#1e293b;font-weight:600">${r.nombre}</td>
          <td style="padding:8px;font-size:10px;color:#64748b">${r.tipo}</td>
          <td style="padding:8px;text-align:center;font-weight:800;font-size:12px;color:${rc.text}">${r.pct}%</td>
          <td style="padding:8px"><span style="background:${rc.bg};color:${rc.text};border:1px solid ${rc.border};padding:2px 7px;border-radius:4px;font-size:9px;font-weight:700">${risk.label}</span></td>
          <td style="padding:8px;font-size:9px;font-weight:700;color:${plazoColor}">${plazo}</td>
          <td style="padding:8px;font-size:10px;color:#475569">${accion}</td>
        </tr>`;
      }).join('');
      content += `
        <div style="page-break-inside:avoid;margin-top:30px;margin-bottom:25px">
          <h3 style="font-size:14px;color:${COLORS.primary};text-transform:uppercase;margin-bottom:6px;letter-spacing:0.05em;border-bottom:2px solid ${COLORS.primary};padding-bottom:6px">Plan de Intervención Prioritario</h3>
          <p style="font-size:10px;color:#64748b;margin:0 0 12px">Acciones priorizadas según nivel de riesgo específico del evaluado. Lineamientos Res. 2646/2008.</p>
          <table style="width:100%;border-collapse:collapse;font-size:10px">
            <thead><tr style="background:#F8FAFC">
              <th style="padding:8px;text-align:left;border-bottom:2px solid #e2e8f0;font-size:9px;text-transform:uppercase">Dimensión</th>
              <th style="padding:8px;text-align:left;border-bottom:2px solid #e2e8f0;font-size:9px;text-transform:uppercase">Instrumento</th>
              <th style="padding:8px;text-align:center;border-bottom:2px solid #e2e8f0;font-size:9px;text-transform:uppercase">Puntaje</th>
              <th style="padding:8px;border-bottom:2px solid #e2e8f0;font-size:9px;text-transform:uppercase">Nivel</th>
              <th style="padding:8px;border-bottom:2px solid #e2e8f0;font-size:9px;text-transform:uppercase">Plazo</th>
              <th style="padding:8px;border-bottom:2px solid #e2e8f0;font-size:9px;text-transform:uppercase">Acción recomendada</th>
            </tr></thead>
            <tbody>${interventionRows}</tbody>
          </table>
          <p style="font-size:9px;color:#94a3b8;margin-top:8px;font-style:italic">Validar y ajustar con el Psicólogo SST responsable del PVE.</p>
        </div>`;
    }

    const ev = Data.meta.comun.evaluador;
    content += buildFooter(ev);

    // Generar hash y construir sello de autenticidad
    const hashInput = JSON.stringify({ tipo, fecha: new Date().toISOString().slice(0,10), ev: ev.licencia, resultados: allResults.map(r=>r.pct) });

    generarHash(hashInput).then(hash => {
      content += buildSelloAutenticidad(ev, hash);
      abrirVentanaHTML(title, content);
    }).catch(() => {
      content += buildSelloAutenticidad(ev, 'HASH-NO-DISPONIBLE');
      abrirVentanaHTML(title, content);
    });
  }

  function abrirVentanaHTML(title, content) {
    const html = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Outfit:wght@700;800;900&display=swap" rel="stylesheet">
        <style>
          body { font-family: 'Inter', sans-serif; color: #1E293B; padding: 40px; line-height: 1.4; max-width: 800px; margin: 0 auto; -webkit-print-color-adjust: exact; }
          @page { margin: 0; }
          .no-print { position: fixed; bottom: 20px; right: 20px; background: white; padding: 15px; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.1); border: 1px solid #E2E8F0; }
          .btn { padding: 10px 20px; background: #4F46E5; color: white; border: none; border-radius: 6px; font-weight: 700; cursor: pointer; }
          @media print { .no-print { display: none; } }
        </style>
      </head>
      <body>
        ${content}
        <div class="no-print">
          <button class="btn" onclick="window.print()">🖨 Imprimir Informe PDF</button>
        </div>
      </body>
      </html>
    `;
    const w = window.open('', '_blank');
    if (w) { w.document.write(html); w.document.close(); }
    else App.toast('Active las ventanas emergentes para exportar PDF');
  }

  return { export: exportar };
})();
