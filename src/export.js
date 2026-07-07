// EXPORTACIÓN — JSON completo, CSV resumido y HTML imprimible.
// Todos los exports llevan la etiqueta TEMPORAL y fecha máxima de borrado.
// La exportación es SIEMPRE manual (descarga local); nada se envía a ningún sitio.

import { CONSENT_TEXTO } from './ui.jsx';
import { evidenciaDe } from './evidencia.js';

const ETIQUETA = 'ARCHIVO TEMPORAL — BORRAR TRAS GENERAR INFORME O MÁXIMO EN 7 DÍAS';

const AVISO_INFORME = 'Este informe no tiene finalidad diagnóstica, médica, psicológica ni sanitaria. Su finalidad es resumir una valoración física y funcional orientada a la adaptación del entrenamiento. Ante dolor persistente, síntomas relevantes, empeoramiento, embarazo/postparto con complicaciones o cualquier duda sanitaria, se recomienda consultar con un profesional sanitario cualificado.';

const fmt = ts => new Date(ts).toLocaleString('es-ES', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
const fmtD = ts => new Date(ts).toLocaleDateString('es-ES');

export function fechaMaxBorrado(ts, dias) {
  return fmtD(ts + dias * 24 * 3600 * 1000);
}

function download(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

const safe = s => String(s || 'cliente').normalize('NFD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '_').toLowerCase();

export function exportarJSON(ev, dias) {
  const out = {
    _ETIQUETA: ETIQUETA,
    _fechaMaximaBorrado: fechaMaxBorrado(ev.ts, dias),
    _responsable: 'Espacio KoKo S.L. · CIF B06913354 · Carretera de Carmona 110 Bajo G, 41007 Sevilla · espaciokoko@gmail.com',
    ...ev
  };
  download(JSON.stringify(out, null, 2), `TEMPORAL_${safe(ev.cliente.nombre)}_${fmtD(ev.ts).replaceAll('/','-')}.json`, 'application/json');
}

export function exportarCSV(ev, dias, bateria, cuestionarios) {
  const rows = [
    ['# ' + ETIQUETA],
    ['# Fecha máxima de borrado', fechaMaxBorrado(ev.ts, dias)],
    ['Cliente', ev.cliente.nombre],
    ['Fecha evaluación', fmt(ev.ts)],
    ['Entrenador', ev.entrenador],
    ['Tipo', ev.tipoEval],
    ['Consentimiento', ev.consent ? `Aceptado ${fmt(ev.consent.ts)} (v${ev.consent.version})` : 'NO'],
    [],
    ['Prueba', 'Resultado principal', 'Detalle', 'Interpretación no clínica']
  ];
  for (const [tid, r] of Object.entries(ev.resultados || {})) {
    const t = bateria.find(x => x.id === tid);
    const sc = r.score;
    let val = '', det = '', interp = '';
    if (sc) {
      val = sc.primary ? `${sc.primary.value ?? ''}${sc.primary.unit ? ' ' + sc.primary.unit : ''}` : '';
      det = (sc.secondary || []).map(s => `${s.label}: ${s.value ?? ''}${s.unit ? s.unit : ''}`).join(' | ');
      interp = sc.interpretation || '';
    } else {
      det = Object.entries(r.data || {}).filter(([k]) => k !== 'obs').map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join('; ') : v}`).join(' | ');
    }
    rows.push([t?.nombre || tid, val, det, interp]);
    if (r.data?.obs) rows.push(['', '', 'Obs. entrenador: ' + r.data.obs, '']);
  }
  const csv = rows.map(r => r.map(c => `"${String(c ?? '').replaceAll('"', '""')}"`).join(';')).join('\n');
  download('\ufeff' + csv, `TEMPORAL_${safe(ev.cliente.nombre)}_${fmtD(ev.ts).replaceAll('/','-')}.csv`, 'text/csv;charset=utf-8');
}

// Barra comparativa estática (misma lógica que NormBar de ui.jsx) para el informe HTML.
function normBarHTML(norm) {
  if (!norm || norm.value == null || isNaN(+norm.value) || norm.max == null) return '';
  const { min = 0, max, unit = '', zones = [], refs = [] } = norm;
  if (max <= min) return '';
  const pct = v => ((Math.max(min, Math.min(max, v)) - min) / (max - min)) * 100;
  const zonesHTML = zones.map((z, i) => {
    const from = i === 0 ? min : zones[i - 1].to;
    return `<div style="position:absolute;top:0;bottom:0;left:${pct(from)}%;width:${pct(z.to) - pct(from)}%;background:${z.color}"></div>`;
  }).join('');
  const refsHTML = refs.map(r => `<div style="position:absolute;top:-4px;bottom:-4px;left:${pct(r.v)}%;width:2px;background:#20262b;opacity:.55"></div>`).join('');
  const labelsHTML = zones.length ? `<div style="display:flex;margin-top:3px">` + zones.map((z, i) => {
    const from = i === 0 ? min : zones[i - 1].to;
    return `<div style="width:${pct(z.to) - pct(from)}%;font-size:10px;color:#5a646d;text-align:center;overflow:hidden;white-space:nowrap">${z.label || ''}</div>`;
  }).join('') + `</div>` : '';
  const legend = `<div style="font-size:12px;margin-top:5px"><b style="color:#3e4b46">▼ Cliente: ${norm.value}${unit}</b>` +
    refs.map(r => `<span style="margin-left:14px;color:#5a646d">▏${r.label}: ${r.v}${unit}</span>`).join('') + `</div>`;
  return `<div style="margin:12px 0 4px">
    <div style="font-size:11px;color:#5a646d;margin-bottom:12px;text-transform:uppercase;letter-spacing:.5px">Comparativa con valores de referencia</div>
    <div style="position:relative;height:16px;border-radius:8px;background:#eef1f3;overflow:visible">${zonesHTML}${refsHTML}
      <div style="position:absolute;top:-8px;left:${pct(+norm.value)}%;transform:translateX(-50%)">
        <div style="width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:10px solid #3e4b46"></div>
      </div>
    </div>${labelsHTML}${legend}</div>`;
}

export function exportarHTML(ev, dias, bateria) {
  const filas = Object.entries(ev.resultados || {}).map(([tid, r]) => {
    const t = bateria.find(x => x.id === tid);
    const sc = r.score;
    const evi = evidenciaDe(t, r, ev);
    const val = sc?.primary ? `${sc.primary.value ?? '—'}${sc.primary.unit ? ' ' + sc.primary.unit : ''}${sc.primary.max && !sc.primary.raw ? ' / ' + sc.primary.max : ''}` : '—';
    const sec = (sc?.secondary || []).map(s => `${s.label}: <b>${s.value ?? '—'}${s.unit || ''}</b>`).join(' &nbsp;·&nbsp; ');
    const datos = Object.entries(r.data || {}).filter(([k, v]) => k !== 'obs' && v !== '' && v != null)
      .map(([k, v]) => `${k}: <b>${Array.isArray(v) ? v.join(', ') : v}</b>`).join(' &nbsp;·&nbsp; ');
    return `<div class="prueba ${sc?.alerta ? 'alerta' : ''}">
      <h3>${t?.nombre || tid}</h3>
      ${sc?.primary ? `<p class="val">${sc.primary.label}: <strong>${val}</strong></p>` : ''}
      ${sec ? `<p class="sec">${sec}</p>` : ''}
      ${!sc && datos ? `<p class="sec">${datos}</p>` : ''}
      ${sc?.norm ? normBarHTML(sc.norm) : ''}
      ${sc?.interpretation ? `<p class="interp">${sc.interpretation}</p>` : ''}
      ${evi ? `<div class="evi"><div class="evi-t">📚 QUÉ DICE LA EVIDENCIA</div><p>${evi.texto}</p><p class="evi-f">Fuentes: ${evi.fuente}</p></div>` : ''}
      ${(r.avisos || []).map(a => `<p class="aviso ${a.nivel}">⚠ ${a.texto}</p>`).join('')}
      ${r.data?.obs ? `<p class="obs">Observación del entrenador: ${r.data.obs}</p>` : ''}
    </div>`;
  }).join('');

  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
<title>Valoración ${ev.cliente.nombre} — KoKo Trainer</title>
<style>
  body{font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#20262b;max-width:820px;margin:24px auto;padding:0 20px;line-height:1.5}
  .temporal{background:#8c1d1d;color:#fff;text-align:center;padding:10px;font-weight:700;letter-spacing:.5px;border-radius:6px}
  header{border-bottom:3px solid #BCC7C2;padding-bottom:12px;margin:18px 0}
  h1{font-size:24px;margin:8px 0 2px;color:#3e4b46} h2{font-size:16px;color:#456}
  .meta{font-size:13px;color:#556} .meta b{color:#20262b}
  .prueba{border:1px solid #d8dde2;border-radius:8px;padding:12px 16px;margin:10px 0}
  .prueba.alerta{border-color:#b45309;background:#fffbeb}
  .prueba h3{margin:0 0 6px;font-size:15px;color:#3e4b46}
  .val{font-size:15px;margin:4px 0} .sec{font-size:13px;color:#445;margin:4px 0}
  .interp{font-size:13px;font-style:italic;margin:6px 0;color:#333}
  .aviso{font-size:13px;font-weight:600;color:#92400e;margin:4px 0}
  .aviso.alerta{color:#8c1d1d}
  .obs{font-size:12px;color:#556;border-left:3px solid #cbd5e0;padding-left:8px;margin:6px 0}
  .evi{border-left:4px solid #a4b3ad;background:#f6faf7;border-radius:0 8px 8px 0;padding:10px 14px;margin:10px 0}
  .evi .evi-t{font-size:10.5px;font-weight:800;letter-spacing:.8px;color:#3e4b46;margin-bottom:4px}
  .evi p{font-size:12.5px;margin:0;line-height:1.6}
  .evi .evi-f{font-size:10.5px;color:#878787;margin-top:6px}
  footer{margin-top:28px;border-top:1px solid #d8dde2;padding-top:12px;font-size:11px;color:#667}
  .legal{background:#f1f4f2;border-radius:6px;padding:12px;font-size:12px;margin-top:16px}
  @media print{.temporal{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body>
<div class="temporal">${ETIQUETA} · Fecha máx.: ${fechaMaxBorrado(ev.ts, dias)}</div>
<header>
  <h1>Valoración física y funcional no clínica</h1>
  <h2>KoKo Trainer · Espacio KoKo S.L.</h2>
  <p class="meta">
    Cliente: <b>${ev.cliente.nombre}</b> &nbsp;·&nbsp; ${ev.cliente.edad ? `Edad: <b>${ev.cliente.edad}</b> &nbsp;·&nbsp;` : ''}
    Modalidad: <b>${ev.cliente.modalidad || '—'}</b><br>
    Fecha: <b>${fmt(ev.ts)}</b> &nbsp;·&nbsp; Tipo: <b>${ev.tipoEval}</b> &nbsp;·&nbsp; Entrenador: <b>${ev.entrenador}</b><br>
    Consentimiento: <b>${ev.consent ? `aceptado el ${fmt(ev.consent.ts)} (versión ${ev.consent.version})` : 'NO REGISTRADO'}</b>
  </p>
</header>
${ev.cliente.observaciones ? `<p class="meta">Observaciones generales: ${ev.cliente.observaciones}</p>` : ''}
${filas}
${(ev.paraCasa||[]).length ? `<div class="prueba" style="border-color:#c96f2e;background:#fdf6ee">
  <h3 style="color:#c96f2e">Pruebas señaladas para hacer en casa — pendientes de envío al cliente</h3>
  <p class="sec">Estas pruebas se señalaron durante la valoración para realizarse en casa (no se hicieron en sala). El entrenador debe enviarlas al correo del cliente${ev.cliente.email ? ` (<b>${ev.cliente.email}</b>)` : ''}:</p>
  <ul style="font-size:13px;margin:6px 0 0;padding-left:20px">${ev.paraCasa.map(id => { const t = bateria.find(x => x.id === id); return `<li>${t?.nombre || id}</li>`; }).join('')}</ul>
</div>` : ''}
<div class="legal">${AVISO_INFORME}</div>
${ev.consent ? `
<div style="page-break-before:always"></div>
<section style="border:1px solid #d8dde2;border-radius:8px;padding:16px 20px;margin-top:24px">
  <h2 style="color:#3e4b46;font-size:18px;margin:0 0 8px">Consentimiento informado firmado</h2>
  <p class="meta">Aceptado por <b>${ev.consent.nombre}</b> el <b>${fmt(ev.consent.ts)}</b> · Versión del texto: <b>${ev.consent.version}</b></p>
  <div style="background:#f4f6f8;border-radius:6px;padding:14px;font-size:12px;line-height:1.6;white-space:pre-line;margin:10px 0">${CONSENT_TEXTO}</div>
  ${ev.consent.firma ? `<p style="font-size:12px;color:#5a646d;margin:10px 0 4px">Firma del cliente:</p>
  <img src="${ev.consent.firma}" alt="Firma del cliente" style="max-width:420px;width:100%;border:1px solid #d8dde2;border-radius:8px;background:#fff" />` : ''}
</section>` : ''}
<footer>
  Responsable del tratamiento: Espacio KoKo S.L. · CIF B06913354 · Carretera de Carmona 110 Bajo G, 41007 Sevilla · espaciokoko@gmail.com<br>
  Documento base para elaborar el informe final. No compartir este archivo por mensajería. App desarrollada por sergiocrespoep@gmail.com
</footer>
</body></html>`;
  download(html, `TEMPORAL_${safe(ev.cliente.nombre)}_${fmtD(ev.ts).replaceAll('/','-')}.html`, 'text/html');
}

export function exportarAuditCSV(entries) {
  const rows = [['Fecha', 'Evento', 'Cliente', 'Entrenador', 'Extra']];
  for (const e of entries) {
    rows.push([fmt(e.ts), e.event, e.cliente || '', e.entrenador || '', e.evalId || '']);
  }
  const csv = rows.map(r => r.map(c => `"${String(c ?? '').replaceAll('"', '""')}"`).join(';')).join('\n');
  download('\ufeff' + csv, `registro_trazabilidad_koko_${fmtD(Date.now()).replaceAll('/','-')}.csv`, 'text/csv;charset=utf-8');
}
