(function () {
"use strict";
const VERSION = "1.4", NOVEDAD = "el punto de partida pide más datos y admite vuestros documentos en PDF o Word.";   // al cambiar la app: subir VERSION y escribir aquí la última novedad, en una frase
const {esc, arr, hay, TEMAS} = window.Doc, IA = window.IA, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const CLAVE = "formacep-v1", HOY = () => new Date();

/* ================= Estado ================= */
const cursoDe = d => { const y = d.getFullYear(), m = d.getMonth() + 1, a = m >= 5 ? y : y - 1; return `${a}/${a + 1}`; };   // desde mayo se prepara el curso siguiente
const nuevo = m => ({id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), modalidad: m || "", curso: cursoDe(HOY()), tema: "general", titulo: "", centro: {}, cep: "", horas: m === "gt" ? 20 : 40, horasCoord: m === "gt" ? 30 : 50, claustro: false, mrcdd: false, cualitativa: false, continuidad: false, nombres: [], ia: null, actas: [], estado: {}, hechos: {}, seg: {}, mem: {}, mod: Date.now()});
let S = {p: {}, act: null, norma: {}, ver: null};
try { const g = JSON.parse(localStorage.getItem(CLAVE) || localStorage.getItem("proyecta-v1")); if (g && g.p) S = {...S, ...g}; } catch (e) { /* sin almacenamiento: se trabaja en memoria */ }
let avisoG = false, tG;
const guarda = () => { clearTimeout(tG); tG = setTimeout(guardaYa, 250); };
const guardaYa = () => { clearTimeout(tG); if (P()) P().mod = Date.now(); try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) { if (!avisoG) { avisoG = true; toast("Este navegador no guarda los datos. Antes de salir, descarga la copia del proyecto.", 1); } } };
addEventListener("pagehide", guardaYa);
const P = () => S.p[S.act] || null;
let V = {ir: "inicio", paso: 1, dur: "calendario", ase: "que", nm: "fc", acta: null}, remota = {}, sesion = null, propuesta = null, revisada = null, quiz = {}, docNorma = null;

const get = (o, r) => r.split(".").reduce((a, k) => a == null ? undefined : a[k], o);
const MALAS = /^(__proto__|constructor|prototype)$/;
const set = (o, r, v) => { const k = r.split("."); if (k.some(x => MALAS.test(x))) return; let a = o; k.slice(0, -1).forEach((x, i) => { if (a[x] == null || typeof a[x] !== "object") a[x] = /^\d+$/.test(k[i + 1]) ? [] : {}; a = a[x]; }); a[k[k.length - 1]] = v; };

/* ================= Normativa: incluida < publicada < la de este ordenador ================= */
const t1 = (v, n = 300) => v == null ? "" : String(v).slice(0, n);
function validaNorma(x, mod) {
 if (!x || typeof x !== "object") return null; if (x.error) throw new Error(t1(x.error));
 const b = window.NORMATIVA_BASE[mod], r = {modalidad: mod, curso: t1(x.curso, 12), fecha: t1(x.fecha, 60), nombre: t1(x.nombre), url: /^https:\/\/([\w-]+\.)*juntadeandalucia\.es\//.test(x.url) ? t1(x.url, 600) : b.url, datos: {}, plazos: [], apartados: [], requisitos: [], cualitativos: [], notas: []}, pg = p => +p > 0 ? Math.floor(+p) : 0;
 if (!/^\d{4}\/\d{4}$/.test(r.curso) || !r.nombre) return null;
 Object.keys(x.datos || {}).slice(0, 30).forEach(k => { const d = x.datos[k]; if (/^\w{1,24}$/.test(k) && !MALAS.test(k) && d && d.v !== null && d.v !== "" && !isNaN(+d.v)) r.datos[k] = {e: t1(d.e || k), v: +d.v, p: pg(d.p), cita: t1(d.cita)}; });
 arr(x.plazos).slice(0, 20).forEach(d => { const f = String((d || {}).f || "").match(/^(\d{1,2})\/(\d{1,2})/); if (f && +f[1] >= 1 && +f[1] <= 31 && +f[2] >= 1 && +f[2] <= 12) r.plazos.push({k: t1(d.k, 24) || "x", e: t1(d.e), f: f[1].padStart(2, "0") + "/" + f[2].padStart(2, "0"), quien: t1(d.quien, 80), p: pg(d.p), cita: t1(d.cita)}); });
 arr(x.apartados).slice(0, 20).forEach(d => { if (d && hay(d.t) && /^\w{1,30}$/.test(d.k || "") && !MALAS.test(d.k)) r.apartados.push({k: d.k, t: t1(d.t), p: pg(d.p), cita: t1(d.cita)}); });
 ["requisitos", "cualitativos", "notas"].forEach(c => { r[c] = arr(x[c]).slice(0, 25).map(d => typeof d === "string" ? {t: t1(d, 500), p: 0} : {t: t1((d || {}).t, 500), p: pg((d || {}).p), cita: t1((d || {}).cita)}).filter(d => hay(d.t)); });
 return r.apartados.length >= 3 && r.plazos.length ? r : null;
}
const N = m => S.norma[m] || remota[m] || window.NORMATIVA_BASE[m || "fc"];
const FB = () => (window.CONFIG || {}).databaseURL ? window.CONFIG.databaseURL.replace(/\/+$/, "") : "";
async function traeNorma() {
 try { remota = JSON.parse(localStorage.getItem(CLAVE + "-norma")) || {}; } catch (e) { remota = {}; }
 if (!FB()) return;
 try {
  const r = await fetch(FB() + "/normativa.json", {cache: "no-store"}); if (!r.ok) return; const j = await r.json() || {}, n = {};
  ["fc", "gt"].forEach(m => { try { const v = validaNorma(j[m], m); if (v) n[m] = v; } catch (e) { /* se ignora la que no valga */ } });
  remota = n; try { localStorage.setItem(CLAVE + "-norma", JSON.stringify(n)); } catch (e) { /* nada */ }
  if (V.ir !== "crear" || V.paso === 1) pinta();
 } catch (e) { /* sin conexión: vale la última conocida */ }
}

/* ================= Utilidades de interfaz ================= */
function toast(t, mal) { const d = document.createElement("div"); d.textContent = t; if (mal) d.className = "er"; $("#avisos").replaceChildren(d); setTimeout(() => d.remove(), mal ? 7500 : 3800); }
function pregunta(t, d, si, peligro) { return new Promise(ok => { const D = $("#dlg"); D.innerHTML = `<h2>${esc(t)}</h2><p>${esc(d)}</p><div class="fila" style="justify-content:flex-end"><button class="b" value="0">Cancelar</button><button class="b ${peligro ? "ro" : "pr"}" value="1">${esc(si)}</button></div>`; const fin = v => { D.onclose = null; if (D.open) D.close(); ok(v); }; D.onclose = () => fin(false); D.onclick = e => { if (e.target === D) fin(false); const b = e.target.closest("button"); if (b) fin(b.value === "1"); }; D.showModal(); }); }
async function copia(t) {
 try { await navigator.clipboard.writeText(t); return true; } catch (e) { const a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;opacity:0"; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (x) { ok = false; } a.remove(); return ok; }
}
const fichero = (t, ext) => (String(t || "Proyecto").normalize("NFC").replace(/[^\p{L}\p{N} ._-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 70) || "Proyecto") + ext;
function baja(blob, n) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }
const cargados = {};
const lib = f => cargados[f] || (cargados[f] = new Promise((ok, no) => { const s = document.createElement("script"); s.src = "lib/" + f; s.onload = ok; s.onerror = () => { delete cargados[f]; no(new Error("No se ha podido cargar una parte de la app. Comprueba la conexión y vuelve a probar.")); }; document.head.append(s); }));
function elige(ac) { return new Promise(ok => { const f = $("#fich"); f.accept = ac; f.value = ""; f.onchange = () => ok(f.files[0] || null); f.click(); }); }
const campo = (r, l, o = {}) => {
 const v = get(o.de || P(), r), id = "c-" + r.replace(/\W/g, "-"), at = `id="${id}" data-c="${r}"${o.ph ? ` placeholder="${esc(o.ph)}"` : ""}${o.ay ? ` aria-describedby="${id}-a"` : ""}`;
 return `<div class="k ${o.w ? "k" + o.w : ""}"><label class="l" for="${id}">${esc(l)}</label>${o.ay ? `<p class="ay" id="${id}-a">${esc(o.ay)}</p>` : ""}${o.t === "area" ? `<textarea ${at} rows="${o.f || 4}">${esc(Array.isArray(v) ? v.join("\n") : v)}</textarea>` : o.op ? `<select ${at}>${o.op.map(x => `<option${x === v ? " selected" : ""}>${esc(x)}</option>`).join("")}</select>` : `<input type="${o.t || "text"}" ${at} value="${esc(v)}"${o.t === "number" ? ' min="0" inputmode="numeric"' : ""}>`}</div>`;
};
const sw = (r, l, d) => `<div class="k"><label class="sw"><input type="checkbox" data-c="${r}"${get(P(), r) ? " checked" : ""}><span>${esc(l)}${d ? `<small>${esc(d)}</small>` : ""}</span></label></div>`;
const NOM = {fc: "Formación en Centro", gt: "Grupo de Trabajo"};
const pag = p => p ? ` <span class="mu">(pág. ${p})</span>` : "";
const pegar = (id, que) => `<label class="l" for="${id}">${que || "Pega aquí la respuesta de Gemini"}</label><textarea id="${id}" rows="5" placeholder="Pulsa aquí y pega (Ctrl + V)"></textarea>`;

/* ================= Vídeo ================= */
const VIDEO = "IUiQEoQvmk0";   // YouTube no se carga hasta que se pulsa
const vVideo = (t, d, s) => `<section class="c vid"><div><h2>${t}</h2><p class="mu">${d}</p><p><a class="b li" style="padding-left:0" href="https://youtu.be/${VIDEO}${s ? "?t=" + s : ""}" target="_blank" rel="noopener">Abrirlo en YouTube</a></p></div><div class="vid-m"><button data-a="video" data-s="${s}" aria-label="Reproducir el vídeo: ${t}"><img src="video.jpg" alt="" width="1280" height="720"><i aria-hidden="true"></i></button></div></section>`;

/* ================= Inicio ================= */
function vInicio() {
 const l = Object.values(S.p).sort((a, b) => b.mod - a.mod);
 return `<section class="hero"><div><h1>Del plan de mejora al aula</h1><p>Pega las propuestas de mejora de tu centro y saca un proyecto de formación bien escrito, en Word y en PDF. Después te acompaña hasta la memoria.</p>
 <div class="fila"><button class="b pr" data-a="empezar">Crear un proyecto</button><button class="b" data-a="ejemplo" data-m="fc">Ver un ejemplo</button></div></div><div aria-hidden="true">${window.Doc.motivo("general")}</div></section>
 ${l.length ? `<section class="c"><h2>Tus proyectos</h2><p class="mu pq">Están guardados solo en este navegador. Descarga una copia si vas a cambiar de ordenador.</p><div class="roll"><table class="tb"><tbody>${l.map(p => `<tr><td><b>${esc(p.titulo || (p.ia || {}).titulo || "Proyecto sin título")}</b><br><span class="mu pq">${p.modalidad ? NOM[p.modalidad] : "Sin modalidad"} · ${esc(p.curso)}${p.centro && p.centro.nombre ? " · " + esc(p.centro.nombre) : ""}</span></td><td><div class="fila" style="justify-content:flex-end"><button class="b ch pr" data-a="abrir" data-id="${p.id}">Abrir</button><button class="b ch" data-a="copiaP" data-id="${p.id}">Descargar copia</button><button class="b ch ro" data-a="borrar" data-id="${p.id}">Borrar</button></div></td></tr>`).join("")}</tbody></table></div></section>` : ""}
 <section class="g3"><div class="c"><h3>1. Cuenta lo esencial</h3><p class="mu">Las propuestas de mejora, los resultados, qué necesita el profesorado y vuestros documentos.</p></div><div class="c"><h3>2. La IA lo redacta</h3><p class="mu">La app prepara el encargo. Lo copias en Gemini y pegas la respuesta.</p></div><div class="c"><h3>3. Corrige y descarga</h3><p class="mu">Cambias cualquier frase sobre el documento y te lo llevas en Word y en PDF.</p></div></section>
 ${vVideo("Cómo se usa, en 3 minutos", "Un recorrido por la app: la parte de la asesoría y la de los centros.", 0)}
 ${V.trae ? `<section class="c" style="margin-top:18px"><h2>Traer un proyecto de Gemini</h2><p class="mu">Es para quien usa la skill o el Gem de Formacep. Copia el bloque que te da al final.</p>${pegar("respG", "Pega aquí el bloque")}<div class="fila" style="margin-top:10px"><button class="b pr" data-a="leeTrae">Montar el proyecto</button></div><div id="errG" role="alert"></div></section>` : ""}<p style="margin-top:18px"><button class="b li" data-a="trae" aria-expanded="${!!V.trae}">Traer un proyecto de Gemini</button><button class="b li" data-a="importar">Abrir una copia guardada</button><button class="b li" data-a="ejemplo" data-m="gt">Ver un ejemplo de Grupo de Trabajo</button></p>`;
}

/* ================= Crear ================= */
const PASOS = ["Modalidad", "Vuestro centro", "Punto de partida", "Redactar", "Revisar y descargar"];
function vCrear() {
 if (!P()) { S.act = null; return `<div class="c"><h2>Todavía no hay ningún proyecto abierto</h2><button class="b pr" data-a="empezar">Crear un proyecto</button></div>`; }
 const p = P(); if (!p.modalidad) V.paso = 1;
 return `<ol class="pasos">${PASOS.map((x, i) => `<li><button data-paso="${i + 1}"${V.paso === i + 1 ? ' aria-current="step"' : ""}>${i + 1}. ${x}</button></li>`).join("")}</ol>` + [p1, p2, p3, p4, p5][V.paso - 1](p);
}
const nav = (a, t) => `<div class="fila sep" style="margin-top:20px">${a > 1 ? `<button class="b" data-paso="${a - 1}">Atrás</button>` : "<span></span>"}${a < 5 ? `<button class="b pr" data-paso="${a + 1}">${t || "Continuar"}</button>` : ""}</div>`;

function p1(p) {
 const F = N("fc").datos, G = N("gt").datos, d = (o, k) => (o[k] || {}).v ?? "—", q = quiz, falta = !(q.n && q.o && q.c);
 let rec = ""; if (!falta) { const fc = (q.n === "m") * 2 + (q.o === "centro") * 2 + (q.c === "si"), m = fc >= 3 ? "fc" : "gt"; rec = `<div class="nt ok"><p><b>Os encaja más: ${NOM[m]}.</b> ${m === "fc" ? "Sois muchos y queréis cambiar cómo trabaja el centro." : "Un grupo pequeño avanza más rápido y con menos papeleo."} La decisión es vuestra.</p></div>`; }
 const Q = (k, t, op) => `<p style="margin:14px 0 6px"><b>${t}</b></p><div class="seg">${op.map(o => `<button data-q="${k}" data-v="${o[0]}" aria-pressed="${q[k] === o[0]}">${o[1]}</button>`).join("")}</div>`;
 return `<h1>¿Qué vais a hacer?</h1><div class="g2"><button class="c mod" data-mod="fc" aria-pressed="${p.modalidad === "fc"}"><h2>Formación en Centro</h2><p>Un cambio de todo el centro que sale del plan de mejora.</p><ul><li>Al menos el ${d(F, "min_pct")} % del profesorado</li><li>De ${d(F, "part_min")} a ${d(F, "part_max")} horas por participante</li><li>De ${d(F, "coord_min")} a ${d(F, "coord_max")} horas de coordinación</li></ul></button>
 <button class="c mod" data-mod="gt" aria-pressed="${p.modalidad === "gt"}"><h2>Grupo de Trabajo</h2><p>Unos cuantos docentes que quieren probar o crear algo concreto.</p><ul><li>De ${d(G, "min_per")} a ${d(G, "max_per")} personas, de uno o varios centros</li><li>Hasta ${d(G, "part_max")} horas, o ${d(G, "part_max_cual")} con valoración cualitativa</li><li>Hasta ${d(G, "coord_max")} horas de coordinación, o ${d(G, "coord_max_cual")}</li></ul></button></div>
 <details class="c" style="margin-top:18px"${Object.keys(q).length ? " open" : ""}><summary>No lo tengo claro: ayúdame a elegir</summary>${Q("n", "¿Cuántos participaríais?", [["p", "Un grupo pequeño"], ["m", "Buena parte del claustro"]])}${Q("o", "¿Qué buscáis?", [["centro", "Cambiar cómo trabaja el centro"], ["algo", "Probar o crear algo concreto"]])}${Q("c", "¿Se va a aplicar en muchos cursos?", [["si", "Sí"], ["no", "En unos pocos"]])}<div style="margin-top:14px">${rec}</div></details>
 ${p.modalidad ? nav(1) : ""}`;
}
function p2(p) {
 const gt = p.modalidad === "gt", a = +cursoDe(HOY()).slice(0, 4), cs = [...new Set([p.curso, `${a - 1}/${a}`, `${a}/${a + 1}`, `${a + 1}/${a + 2}`])].sort();
 return `<div class="c"><h2>Vuestro centro</h2><p class="mu">Nada es obligatorio: lo que falte saldrá marcado en amarillo para completarlo después.</p><div class="campos">
 ${campo("centro.nombre", "Centro", {w: 3, ph: "CEIP…"})}${campo("curso", "Curso", {w: 3, op: cs})}${campo("centro.localidad", "Localidad", {w: 2})}${campo("centro.provincia", "Provincia", {w: 2})}${campo("centro.codigo", "Código del centro", {w: 2})}
 ${campo("cep", "Centro del Profesorado", {w: 3, ph: "CEP de Granada"})}${campo("coordinacion", "Coordinación", {w: 3, ay: "Solo aparece en el documento. No se envía a la IA."})}
 ${gt ? campo("otrosCentros", "Otros centros, si los hay") : ""}
 ${campo("nPart", "Participantes, con la coordinación", {t: "number", w: gt ? 2 : 3})}${gt ? "" : campo("nClaustro", "Docentes del centro", {t: "number", w: 3})}${campo("horas", "Horas por participante", {t: "number", w: gt ? 2 : 3})}${campo("horasCoord", "Horas de coordinación", {t: "number", w: gt ? 2 : 3})}
 ${gt ? sw("cualitativa", "Pedir valoración cualitativa", `Permite certificar más horas. Hay que cumplir al menos ${(N("gt").datos.cual_min || {}).v || 4} requisitos y pedirla en la solicitud.`) : ""}
 ${sw("claustro", "Se ha informado al Claustro y al Consejo Escolar")}${sw("continuidad", "Es continuación de una actividad del curso anterior")}
 ${p.continuidad ? campo("codigoOrigen", "Código de la actividad anterior", {w: 3}) + campo("balance", "¿Qué se consiguió y qué quedó pendiente?", {t: "area", f: 3}) : ""}
 ${campo("nombres", "Nombres de participantes, uno por línea (opcional)", {t: "area", f: 3, ay: "Rellenan la tabla de compromisos del documento. No se envían a la IA. No escribas DNI: se completan en Séneca."})}</div>${nav(2)}</div>`;
}
const LARGO = 30000;   // a partir de aquí el encargo puede no caber entero en el chat
function docsBase(p) {
 const l = arr(p.docs), tot = l.reduce((a, d) => a + d.x.length, 0);
 return `<div class="k"><span class="l" style="font-weight:600">Vuestros documentos (lo más útil)</span><p class="ay">Memoria de autoevaluación, Plan de Mejora, informe de resultados… La app saca el texto y la IA lo usa para no inventar.</p>
 <div class="suelta" data-suelta="base"><p>Arrastra aquí los PDF o Word</p><button class="b" data-a="fichBase">Elegir archivos</button></div>
 ${l.map((d, i) => `<details class="docb"><summary>${esc(d.n)} <span class="mu pq">(${d.x.length.toLocaleString("es-ES")} caracteres)</span></summary><p class="mu pq">Borra los nombres de personas y lo que no tenga que ver con la formación. Los DNI, correos y teléfonos ya se han quitado.</p><textarea rows="8" data-doc="${i}" aria-label="Texto de ${esc(d.n)}">${esc(d.x)}</textarea><button class="b li ch" data-a="quitaDoc" data-i="${i}">Quitar este documento</button></details>`).join("")}
 ${l.length ? `<div class="nt av"><p><b>Antes de seguir, abre cada documento y borra los nombres.</b>${tot > LARGO ? ` Además, son ${tot.toLocaleString("es-ES")} caracteres: si Gemini no acepta el encargo entero, deja solo las partes que importan.` : ""}</p></div>` : ""}</div>`;
}
function p3(p) {
 const gt = p.modalidad === "gt", h = (t, d) => `<div class="k grupo"><h3>${t}</h3><p class="mu pq">${d}</p></div>`;
 return `<div class="c"><h2>¿De qué nace el proyecto?</h2><p class="mu">Todo es opcional, pero cuanto más cuentes aquí, menos genérico saldrá. Si algo ya está en los documentos, no hace falta repetirlo.</p><div class="campos">
 ${docsBase(p)}
 ${h("1. Por qué hace falta", "La norma pide que nazca de la autoevaluación. Los datos y las necesidades del profesorado le dan fuerza.")}
 ${campo("mejoras", "Propuestas de mejora de vuestra autoevaluación", {t: "area", f: 5, ay: "Pégalas tal cual, todas o las que tengan que ver con la formación. Los DNI, correos y teléfonos se quitan solos antes de ir a la IA.", ph: "Ejemplo: Mejorar la comprensión lectora en 3.º y 4.º…"})}
 ${campo("datos", "¿Qué resultados lo demuestran?", {t: "area", f: 3, ay: "Mejor con cifras: evaluaciones, pruebas externas, indicadores homologados. Sin nombres del alumnado.", ph: "Ejemplo: en 4.º, el 38 % no supera la comprensión lectora; el curso anterior era el 30 %"})}
 ${campo("necesidades", gt ? "¿Qué necesitáis aprender?" : "¿Qué necesita el profesorado?", {t: "area", f: 3, ay: "En qué hay inseguridad, qué formación se pide y cómo lo sabéis: encuesta, claustro, ciclos…", ph: "Ejemplo: en la encuesta, 14 de 20 docentes piden ver sesiones reales de lectura en el aula"})}
 ${h("2. De dónde partís", "Evita proponer lo que ya se probó y aprovecha lo que ya funciona.")}
 ${campo("probado", "¿Qué se ha hecho ya y qué pasó?", {t: "area", f: 3, w: 3, ph: "Qué se probó, qué funcionó y por qué no fue suficiente"})}${campo("contamos", "¿Con qué contáis?", {t: "area", f: 3, w: 3, ph: "Docentes que ya lo hacen, materiales, espacios, programas…"})}
 ${campo("centro.contexto", "Vuestro centro y vuestro alumnado", {t: "area", f: 2, ph: "Tamaño, entorno, programas, características generales de los grupos"})}
 ${h("3. Qué queréis hacer", "Si no lo tenéis claro, dejadlo en blanco y la IA propondrá una línea de trabajo.")}
 ${campo("idea", gt ? "¿Qué queréis probar o crear?" : "¿Qué queréis hacer?", {t: "area", f: 3})}
 ${campo("cursosGrupos", "Cursos y grupos en los que se aplicará", {w: 3, ph: "De Infantil a 6.º"})}${campo("titulo", "Título (opcional)", {w: 3, ay: "", ph: "La IA propone uno si no lo tenéis"})}
 <div class="k"><span class="l" style="font-weight:600">Tema: decide la portada y los colores</span><div class="temas" style="margin-top:8px">${Object.keys(TEMAS).map(k => `<button data-tema="${k}" aria-pressed="${p.tema === k}">${window.Doc.motivo(k)}${esc(TEMAS[k].n)}</button>`).join("")}</div></div></div>
 <details style="margin-top:16px"><summary>Más detalles</summary><div class="campos">${campo("herramienta", "Espacio de trabajo común", {w: 3, ph: "Colabor@, Classroom, Drive…"})}${campo("difusion", "Dónde lo vais a difundir", {w: 3, ph: "Web, redes del centro…"})}${campo("ponentes", "Formación externa que queréis pedir", {ph: "Tema y horas"})}${campo("otros", "Otras indicaciones para la IA", {t: "area", f: 2})}${sw("mrcdd", "Añadir el apartado de competencia digital docente", "Lo piden algunos CEP en su guion.")}</div></details>${nav(3)}</div>`;
}
/* Lo que hace sólido el punto de partida. Con documentos, puede estar dentro de ellos. */
function solidez(p) {
 const d = arr(p.docs).some(x => hay(x.x)), n = /\d/.test(p.datos || ""), en = "Puede estar en los documentos: compruébalo.";
 return [["Propuestas de mejora", hay(p.mejoras), d, "Pega las de vuestra autoevaluación: la norma pide partir de ahí."], ["Resultados con cifras", n, d, hay(p.datos) ? "Hay resultados, pero ninguna cifra: sin ella no se podrá comparar al final." : "Sin datos, el proyecto saldrá con huecos por completar."], [p.modalidad === "gt" ? "Lo que necesitáis aprender" : "Necesidades del profesorado", hay(p.necesidades), d, "Es un proyecto de formación: conviene decir qué necesita aprender el profesorado."], ["Lo que ya se ha probado", hay(p.probado) || (p.continuidad && hay(p.balance)), d, "Ayuda a no repetir lo que no funcionó."], ["Recursos y contexto", hay(p.contamos) || hay((p.centro || {}).contexto), d, "Así las actuaciones encajan con lo que tenéis."]].map(x => ({q: x[0], e: x[1] ? "ok" : x[2] ? "doc" : "no", t: x[1] ? "" : x[2] ? en : x[3]}));
}
const cajaSol = p => { const l = solidez(p), k = l.filter(x => x.e === "ok").length; return `<div class="c"><div class="fila sep"><h2>Vuestro punto de partida</h2><span class="chip ${k === l.length ? "ok" : ""}">${k} de ${l.length}</span></div><p class="mu pq">Es solo una ayuda: puedes seguir igualmente.</p><ul class="req">${l.map(x => `<li class="${x.e === "ok" ? "" : "v"}"><b>${x.e === "ok" ? "Está" : x.e === "doc" ? "Mira" : "Falta"}</b><span>${esc(x.q)}${x.t ? `. <span class="mu">${esc(x.t)}</span>` : ""}</span></li>`).join("")}</ul>${k < l.length ? '<p style="margin-top:10px"><button class="b ch" data-paso="3">Completar el punto de partida</button></p>' : ""}</div>`; };
function requisitos(p) {
 const n = N(p.modalidad), d = n.datos, v = k => (d[k] || {}).v, l = [], pon = (ok, t) => l.push({ok, t}), gt = p.modalidad === "gt", np = +p.nPart, h = +p.horas, hc = +p.horasCoord;
 if (n.curso !== p.curso) pon(0, `Los requisitos son del curso ${n.curso} y el proyecto es del ${p.curso}. Comprueba si hay instrucciones nuevas.`);
 if (!gt) {
  if (np && +p.nClaustro) { const x = Math.round(np / p.nClaustro * 1000) / 10; if (v("min_pct")) pon(x >= v("min_pct"), `Participa el ${String(x).replace(".", ",")} % del profesorado (mínimo ${v("min_pct")} %${x < v("min_pct") && v("min_pct_red") ? `, o ${v("min_pct_red")} % en la Red de competencia lectora o matemática` : ""}).`); if (np > +p.nClaustro) pon(0, "Hay más participantes que docentes en el centro: revisa los números."); } else pon(0, `Falta el número de participantes o de docentes para calcular el ${v("min_pct") || ""} % mínimo.`);
 } else if (np) { if (v("min_per") && np < v("min_per")) pon(0, `Sois ${np} y el mínimo es ${v("min_per")}.`); else if (v("max_per") && np > v("max_per")) pon(0, `Sois ${np}. Por encima de ${v("max_per")} hay que pedir autorización con el Anexo I antes de que acabe el plazo de solicitud.`); else pon(1, `Sois ${np} participantes.`); } else pon(0, "Falta el número de participantes.");
 const mx = gt && p.cualitativa ? v("part_max_cual") : v("part_max"), mc = gt && p.cualitativa ? v("coord_max_cual") : v("coord_max"), mi = v("part_min"), ci = v("coord_min");
 if (h) pon(!(mx && h > mx) && !(mi && h < mi), `${h} horas por participante (${mi && !gt ? `de ${mi} a ${mx}` : `máximo ${mx}`}).`); else pon(0, "Faltan las horas por participante.");
 if (hc) pon(!(mc && hc > mc) && !(ci && hc < ci), `${hc} horas de coordinación (${ci ? `de ${ci} a ${mc}` : `máximo ${mc}`}).`); else pon(0, "Faltan las horas de coordinación.");
 const ex = arr(((p.ia || {}).recursos || {}).apoyos).reduce((a, x) => a + (parseFloat(x.horas) || 0), 0); if (ex && v("ext_max")) pon(ex <= v("ext_max"), `${ex} horas de formación externa (máximo ${v("ext_max")}).`);
 pon(!!p.claustro, p.claustro ? "Claustro y Consejo Escolar informados." : "Hay que informar al Claustro y al Consejo Escolar.");
 pon(hay(p.mejoras) || hay(((p.ia || {}).partida || {}).mejora), hay(p.mejoras) || hay(((p.ia || {}).partida || {}).mejora) ? "Parte de una propuesta de mejora." : "Falta la propuesta de mejora de la que nace.");
 if (p.ia) { const o = arr(p.ia.objetivos); pon(o.some(x => arr(x.actuaciones).some(a => a.tipo === "alumnado")), o.some(x => arr(x.actuaciones).some(a => a.tipo === "alumnado")) ? "Hay actuaciones con el alumnado." : "No hay ninguna actuación con el alumnado."); if (gt && p.cualitativa) { const q = arr(p.ia.cualitativa).filter(x => hay(x.como)).length; pon(q >= (v("cual_min") || 4), `Valoración cualitativa: ${q} requisitos justificados (mínimo ${v("cual_min") || 4}).`); } }
 return l;
}
const cajaReq = p => { const l = requisitos(p), n = N(p.modalidad); return `<div class="c"><h2>Requisitos</h2><p class="mu pq">Son solo avisos: puedes seguir y descargar el proyecto igualmente. Según las instrucciones del curso ${esc(n.curso)}.</p><ul class="req">${l.map(x => `<li class="${x.ok ? "" : "v"}"><b>${x.ok ? "Bien" : "Ojo"}</b><span>${esc(x.t)}</span></li>`).join("")}</ul></div>`; };
function p4(p) {
 const n = IA.limpia([p.mejoras, p.datos, p.necesidades, p.probado, p.contamos, (p.centro || {}).contexto, p.idea, p.otros, p.balance].join("\n")).n, enc = IA.proyecto(p, N(p.modalidad));
 return `${n ? `<div class="nt av"><p>He encontrado ${n} ${n === 1 ? "dato personal" : "datos personales"} (DNI, correos o teléfonos) en lo que has pegado. No irán en el encargo. Revisa tú que tampoco haya nombres.</p></div>` : ""}
 ${cajaSol(p)}
 <div class="c"><div class="num2"><i>1</i><div><h2>Copia el encargo</h2><p class="mu">Lleva vuestros datos, lo que pide la norma y las instrucciones para que el proyecto no salga genérico.</p><div class="fila"><button class="b pr" data-a="copiaEnc">Copiar el encargo</button><a class="b" href="https://gemini.google.com/app" target="_blank" rel="noopener">Abrir Gemini</a></div><details><summary>Ver el encargo</summary><textarea readonly rows="12" aria-label="Encargo para la IA">${esc(enc)}</textarea></details>${enc.length > LARGO ? `<p class="mu pq">El encargo tiene ${enc.length.toLocaleString("es-ES")} caracteres. Si Gemini no lo acepta entero, recorta los documentos en el paso 3.</p>` : ""}</div></div>
 <hr class="sep-field"><div class="num2"><i>2</i><div><h2>Pégalo en Gemini y espera</h2><p class="mu">Usa un chat nuevo y tu cuenta g.educaand. Si puedes elegir modelo, el que razona más. Al terminar, copia la respuesta con el botón de copiar del recuadro de código.</p></div></div>
 <hr class="sep-field"><div class="num2"><i>3</i><div><h2>Trae la respuesta</h2>${pegar("resp")}<div class="fila" style="margin-top:10px"><button class="b pr" data-a="leeProy">Montar el proyecto</button><button class="b li" data-a="aMano">Prefiero escribirlo a mano</button></div><div id="err" role="alert"></div></div></div></div>
 ${cajaReq(p)}<div class="fila sep"><button class="b" data-paso="3">Atrás</button>${p.ia ? '<button class="b pr" data-paso="5">Ver el proyecto</button>' : ""}</div>`;
}
const huecos = h => (h.match(/<mark>/g) || []).length;
function p5(p) {
 if (!p.ia) return `<div class="c"><h2>Aún no hay texto</h2><p>Primero hay que redactar el proyecto con la IA o a mano.</p><button class="b pr" data-paso="4">Ir a redactar</button></div>`;
 const n = N(p.modalidad), h = window.Doc.html(window.Doc.proyecto(p, n), true), q = huecos(h), f = IA.esperadas(p, n).filter(k => !p.ia[k] || (k === "objetivos" && !p.ia.objetivos.length)), so = p.ia.solicitud || {};
 return `<div class="fila sep" style="margin-bottom:14px"><h1 style="margin:0">Tu proyecto</h1><div class="fila"><button class="b pr" data-a="word">Descargar Word</button><button class="b pr" data-a="pdf">Guardar PDF</button></div></div>
 ${f.length ? `<div class="nt av"><p><b>Faltan apartados:</b> ${esc(f.join(", "))}. Seguramente la respuesta llegó cortada.</p><div class="fila"><button class="b ch" data-a="copiaFalta">Copiar el encargo para completarlos</button><button class="b ch" data-paso="4">Pegar la respuesta</button></div></div>` : ""}
 <div class="nt in"><p><b>Pulsa sobre cualquier frase para cambiarla.</b> ${q ? `Quedan ${q} huecos en amarillo por completar.` : "No quedan huecos por completar."}</p>${arr(p.ia.revisa).length ? `<p style="margin-bottom:4px">La IA pide que compruebes:</p><ul class="lst">${p.ia.revisa.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</div>
 <details class="c"><summary>Pedir un cambio a la IA</summary>${campo("cambio", "¿Qué quieres cambiar?", {t: "area", f: 2, ph: "Haz el objetivo 2 más sencillo · Añade una actuación con familias…"})}<div class="fila" style="margin:10px 0"><button class="b" data-a="copiaCambio">Copiar el encargo del cambio</button></div>${pegar("resp2")}<div class="fila" style="margin-top:10px"><button class="b pr" data-a="leeCambio">Aplicar el cambio</button></div><div id="err2" role="alert"></div></details>
 <details class="c"><summary>Añadir o quitar objetivos y actuaciones</summary>${arr(p.ia.objetivos).map((o, i) => `<div class="act"><b>Objetivo ${i + 1}.</b> ${esc(o.texto)}<ul class="lst">${arr(o.actuaciones).map((a, j) => `<li>${esc(a.texto || "Actuación nueva")} <button class="b li ch" data-a="quitaA" data-i="${i}" data-j="${j}">Quitar</button></li>`).join("")}</ul><div class="fila"><button class="b ch" data-a="masA" data-i="${i}">Añadir actuación</button><button class="b ch ro" data-a="quitaO" data-i="${i}">Quitar objetivo</button></div></div>`).join("")}<button class="b" data-a="masO">Añadir objetivo</button></details>
 <details class="c"><summary>Textos cortos para la solicitud en Séneca</summary>${[["descripcion", p.modalidad === "gt" ? "Descripción del grupo" : "Descripción"], ["partida", "Situación de partida"], ["objetivos", "Objetivos principales"], ["repercusion", "Repercusión esperada"]].map(k => `<div style="margin-bottom:14px">${campo("ia.solicitud." + k[0], k[1], {t: "area", f: 2})}<button class="b li ch" data-a="copiaC" data-r="ia.solicitud.${k[0]}">Copiar</button></div>`).join("")}</details>
 <div class="papel"><div class="doc" id="prev">${h}</div></div><div style="margin-top:18px">${cajaReq(p)}</div>
 <div class="fila sep"><button class="b" data-paso="4">Atrás</button><button class="b pr" data-ir="curso">Seguir con el curso</button></div>`;
}

/* ================= Durante el curso ================= */
const plazos = p => { const a = +p.curso.slice(0, 4), h = HOY(); h.setHours(0, 0, 0, 0); return N(p.modalidad).plazos.map(x => { const [d, m] = x.f.split("/").map(Number), f = new Date(m >= 9 ? a : a + 1, m - 1, d); return {...x, d: f, q: Math.round((f - h) / 864e5)}; }).sort((x, y) => x.d - y.d); };
const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
function vCurso() {
 const p = P(); if (!p || !p.modalidad) return `<div class="c"><h2>Abre un proyecto para acompañarlo</h2><p>Aquí se preparan las actas, el seguimiento y la memoria a partir de lo que ya está escrito.</p><button class="b pr" data-ir="inicio">Ir a mis proyectos</button></div>`;
 const T = [["calendario", "Calendario"], ["actas", "Actas"], ["seg", "Seguimiento"], ["mem", "Memoria"]];
 return `<p class="mu" style="margin:0">${NOM[p.modalidad]} · ${esc(p.curso)}</p><h1>${esc(p.titulo || (p.ia || {}).titulo || "Proyecto sin título")}</h1><div class="seg" style="margin-bottom:18px">${T.map(t => `<button data-dur="${t[0]}" aria-pressed="${V.dur === t[0]}">${t[1]}</button>`).join("")}</div>` + ({calendario: dCal, actas: dActas, seg: dSeg, mem: dMem}[V.dur])(p);
}
function dCal(p) {
 const l = plazos(p), prox = l.find(x => x.q >= 0 && !p.hechos[x.k]), n = N(p.modalidad);
 return `<div class="c"><h2>Lo que toca</h2><ul class="tl">${l.map(x => { const e = p.hechos[x.k]; return `<li class="${x === prox ? "prox" : x.q < 0 || e ? "pas" : ""}"><span class="f">${x.d.getDate()} ${MES[x.d.getMonth()]}</span><label class="sw"><input type="checkbox" data-hecho="${esc(x.k)}"${e ? " checked" : ""}><span>${esc(x.e)}<small>${esc(x.quien)}${x.p ? " · pág. " + x.p : ""}</small></span></label><span class="chip ${e ? "ok" : x === prox ? "na" : ""}">${e ? "Hecho" : x.q < 0 ? "Fecha pasada" : x.q === 0 ? "Es hoy" : x.q === 1 ? "Mañana" : "Faltan " + x.q + " días"}</span></li>`; }).join("")}</ul></div>
 <div class="c"><h2>Conviene saber</h2><p class="mu pq">${esc(n.nombre)}. Curso ${esc(n.curso)}.</p><ul class="lst">${n.notas.map(x => `<li>${esc(x.t)}${pag(x.p)}</li>`).join("")}</ul><p style="margin-top:12px"><a class="b ch" href="${esc(n.url)}" target="_blank" rel="noopener">Ver la normativa en la web de la Junta</a></p></div>`;
}
function dActas(p) {
 const l = arr(p.actas), i = V.acta;
 if (i != null && l[i]) { const r = "actas." + i + "."; return `<div class="c"><h2>Acta</h2><div class="campos">${campo(r + "fecha", "Fecha", {t: "date", w: 2})}${campo(r + "hora", "Horario", {w: 2, ph: "16:00 a 17:30"})}${campo(r + "lugar", "Lugar", {w: 2})}${campo(r + "asistentes", "Asistentes", {t: "area", f: 2, ay: "No se envían a la IA."})}${campo(r + "notas", "Notas de la reunión", {t: "area", f: 4, ay: "Escribe como quieras: la IA mejora la forma, no el contenido."})}</div>
  <details style="margin-top:14px"><summary>Que la IA redacte las notas</summary><div class="fila" style="margin-bottom:12px"><button class="b" data-a="copiaActa">Copiar el encargo</button><a class="b" href="https://gemini.google.com/app" target="_blank" rel="noopener">Abrir Gemini</a></div>${pegar("respA")}<div class="fila" style="margin-top:10px"><button class="b pr" data-a="leeActa">Rellenar el acta</button></div><div id="errA" role="alert"></div></details>
  <div class="campos">${campo(r + "actividad", "Actividad realizada", {t: "area", f: 4})}${campo(r + "acuerdos", "Acuerdos, uno por línea", {t: "area", f: 3})}${campo(r + "proxima", "Para la próxima reunión", {t: "area", f: 2})}${campo(r + "enlaces", "Enlaces a materiales, uno por línea", {t: "area", f: 2})}</div>
  <div class="fila sep" style="margin-top:18px"><button class="b" data-a="cierraActa">Volver a las actas</button><div class="fila"><button class="b ro" data-a="borraActa">Borrar</button><button class="b" data-a="docPdf" data-d="acta">Guardar PDF</button><button class="b pr" data-a="docWord" data-d="acta">Descargar Word</button></div></div></div>`; }
 return `<div class="c"><div class="fila sep"><h2>Actas</h2><button class="b pr" data-a="nuevaActa">Nueva acta</button></div>${l.length ? `<table class="tb"><tbody>${l.map((a, k) => ({a, k})).sort((x, y) => String(x.a.fecha).localeCompare(String(y.a.fecha))).map(x => `<tr><td style="width:120px"><b>${esc(x.a.fecha ? x.a.fecha.split("-").reverse().join("/") : "Sin fecha")}</b></td><td>${esc((x.a.actividad || x.a.notas || "Acta en blanco").slice(0, 140))}</td><td style="width:90px"><button class="b ch" data-a="abreActa" data-i="${x.k}">Abrir</button></td></tr>`).join("")}</tbody></table>` : `<p class="mu">Todavía no hay ninguna. Se usarán para preparar el seguimiento y la memoria.</p>`}</div>`;
}
const estadoAct = p => arr((p.ia || {}).objetivos).map((o, i) => `<h3 style="margin-top:14px">Objetivo ${i + 1}. ${esc(o.texto)}</h3>` + arr(o.actuaciones).map((a, j) => { const k = i + "." + j, e = (p.estado || {})[k] || {}; return `<div class="act"><p style="margin-bottom:8px">${esc(a.texto)}<br><span class="mu pq">Indicador: ${esc(a.indicador)}</span></p><div class="seg" style="margin-bottom:8px">${["Hecha", "En marcha", "Sin empezar", "No se hará"].map(x => `<button data-est="${k}" data-v="${x}" aria-pressed="${e.e === x}">${x}</button>`).join("")}</div><input type="text" data-estn="${k}" value="${esc(e.n)}" placeholder="Qué se ha conseguido, dato o enlace" aria-label="Nota sobre esta actuación"></div>`; }).join("")).join("");
const sinIA = p => p.ia ? "" : `<div class="nt av"><p>Este proyecto aún no tiene texto. Puedes escribir igualmente, pero saldrá mejor si antes lo redactas en «Crear proyecto».</p></div>`;
function bloqueIA(cual, rot) { return `<div class="fila" style="margin:14px 0 12px"><button class="b" data-a="copiaDoc" data-d="${cual}">Copiar el encargo</button><a class="b" href="https://gemini.google.com/app" target="_blank" rel="noopener">Abrir Gemini</a></div>${pegar("respD")}<div class="fila" style="margin-top:10px"><button class="b pr" data-a="leeDoc" data-d="${cual}">${rot}</button></div><div id="errD" role="alert"></div>`; }
const textos = (p, base, cs) => cs.map(c => `<div style="margin-bottom:14px">${campo(base + "." + c[0], c[1], {t: "area", f: 4})}<button class="b li ch" data-a="copiaC" data-r="${base}.${c[0]}">Copiar para Séneca</button></div>`).join("");
const pieDoc = d => `<div class="fila"><button class="b pr" data-a="docWord" data-d="${d}">Descargar Word</button><button class="b pr" data-a="docPdf" data-d="${d}">Guardar PDF</button></div>`;
const CSEG = [["logros", "Logros y resultados hasta ahora"], ["dificultades", "Dificultades encontradas"], ["ajustes", "Cambios hasta el final"], ["enlaces", "Enlaces a los materiales"]];
function dSeg(p) { return `${sinIA(p)}<div class="c"><h2>1. Cómo va cada actuación</h2>${estadoAct(p) || '<p class="mu">Aparecerán aquí las del proyecto.</p>'}<div style="margin-top:14px">${campo("seg.notas", "¿Algo más que contar?", {t: "area", f: 3})}</div></div><div class="c"><h2>2. Redactar</h2>${bloqueIA("seg", "Rellenar el seguimiento")}</div><div class="c"><h2>3. Revisar y llevar a Séneca</h2>${textos(p, "seg", CSEG)}${pieDoc("seg")}</div>`; }
function dMem(p) { return `${sinIA(p)}<div class="c"><h2>1. Cómo ha terminado cada actuación</h2><p class="mu">Si un indicador no se midió, dilo: una memoria honesta sirve más que una perfecta.</p>${estadoAct(p) || '<p class="mu">Aparecerán aquí las del proyecto.</p>'}<div style="margin-top:14px">${campo("mem.notas", "¿Qué destacarías del curso?", {t: "area", f: 3})}</div></div><div class="c"><h2>2. Redactar</h2>${bloqueIA("mem", "Rellenar la memoria")}</div><div class="c"><h2>3. Revisar y llevar a Séneca</h2>${textos(p, "mem", IA.camposMem(p))}${pieDoc("mem")}</div>`; }
function docDe(p, d) {
 const T = TEMAS[p.tema] || TEMAS.general, tit = p.titulo || (p.ia || {}).titulo || "Proyecto", B = [], col = i => T.c[i % T.c.length]; let n = 0;
 const H = x => { n++; B.push({t: "h2", n, x, c: col(n - 1)}); }, lin = v => (Array.isArray(v) ? v : String(v || "").split("\n")).map(x => String(x).trim()).filter(Boolean), PS = v => { const l = lin(v); (l.length ? l : [window.Doc.HUECO]).forEach(x => B.push({t: "p", x})); };
 const pie = `${tit} · ${NOM[p.modalidad]} ${p.curso}`, sub = [p.centro.nombre, p.curso && "Curso " + p.curso].filter(Boolean).join(" · ");
 if (d === "acta") {
  const a = p.actas[V.acta], f = a.fecha ? a.fecha.split("-").reverse().join("/") : window.Doc.HUECO;
  B.push({t: "table", w: [25, 75], head: null, rows: [["Fecha", f], ["Horario", a.hora || window.Doc.HUECO], ["Lugar", a.lugar || window.Doc.HUECO], ["Asistentes", a.asistentes || window.Doc.HUECO]].map(x => [{x: x[0], b: 1}, x[1]])});
  H("Actividad realizada"); PS(a.actividad || a.notas); H("Acuerdos"); const ac = lin(a.acuerdos); if (ac.length) B.push({t: "ul", items: ac}); else B.push({t: "p", x: "No se toman acuerdos."});
  if (hay(a.proxima)) { H("Para la próxima reunión"); PS(a.proxima); } if (lin(a.enlaces).length) { H("Materiales"); B.push({t: "ul", items: lin(a.enlaces)}); }
  B.push({t: "h3", x: " "}, {t: "p", x: "Fdo.: " + (p.coordinacion || "la persona coordinadora")});
  return {cab: ["Acta de reunión · " + NOM[p.modalidad], tit, sub], bloques: B, tema: p.tema, pie, fich: `Acta ${a.fecha || ""} ${tit}`};
 }
 const cs = d === "seg" ? CSEG : IA.camposMem(p), o = p[d] || {};
 const filas = arr((p.ia || {}).objetivos).flatMap((x, i) => arr(x.actuaciones).map((a, j) => { const e = (p.estado || {})[i + "." + j] || {}; return [{x: String(i + 1), al: 1, b: 1}, a.texto, a.indicador, e.e || "—", e.n || "—"]; }));
 if (filas.length) { H("Estado de las actuaciones"); B.push({t: "table", w: [8, 32, 24, 13, 23], c: "#1B2A4A", head: ["Obj.", "Actuación", "Indicador", "Estado", "Dato o evidencia"], rows: filas}); }
 cs.forEach(c => { if (c[0] === "enlaces" && !lin(o.enlaces).length) return; H(c[1]); if (c[0] === "ajustes" || c[0] === "enlaces") { const l = lin(o[c[0]]); B.push(l.length ? {t: "ul", items: l} : {t: "p", x: window.Doc.HUECO}); } else PS(o[c[0]]); });
 return {cab: [(d === "seg" ? "Seguimiento · " : "Memoria final · ") + NOM[p.modalidad], tit, sub], bloques: B, tema: p.tema, pie, fich: `${d === "seg" ? "Seguimiento" : "Memoria"} ${tit}`};
}

/* ================= Rincón de la asesoría ================= */
/* Puerta del Rincón: evita que los centros entren por error. Aquí está la huella, no la contraseña. Lo que protege la publicación es Firebase. */
const HUELLA = "d7f0bb52b9bdaccc20c64b167dea5d71667f9880657c38607389dd47a5f5ad70";
let dentro = false; try { dentro = sessionStorage.getItem(CLAVE + "-rincon") === HUELLA; } catch (e) { /* nada */ }
const huella = async t => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("formacep·" + t.trim().toLowerCase())))].map(x => x.toString(16).padStart(2, "0")).join("");
function vAsesoria() {
 if (!dentro) return `<form class="c" id="puerta" style="max-width:460px;margin:30px auto"><h1 style="font-size:28px">Rincón de la asesoría</h1><p class="mu">Aquí la asesoría del CEP revisa los proyectos que recibe y mantiene la normativa al día. Para crear un proyecto no hace falta entrar.</p><input type="text" autocomplete="username" value="asesoria" hidden><label class="l" for="clave">Contraseña</label><input type="password" id="clave" autocomplete="current-password" required><div id="errP" role="alert"></div><div class="fila" style="margin-top:14px"><button class="b pr">Entrar</button><button type="button" class="b" data-ir="crear">Ir a crear un proyecto</button></div></form>`;
 return `<div class="fila sep"><h1>Rincón de la asesoría</h1><button class="b ch" data-a="cierraRincon">Cerrar</button></div><div class="seg" style="margin-bottom:18px"><button data-ase="que" aria-pressed="${V.ase === "que"}">Qué hay aquí</button><button data-ase="revisar" aria-pressed="${V.ase === "revisar"}">Revisar un proyecto</button><button data-ase="norma" aria-pressed="${V.ase === "norma"}">Normativa</button></div>` + ({que: aQue, revisar: aRev, norma: aNorma}[V.ase])();
}
function aQue() {
 const n = N("fc"), g = N("gt"), li = l => `<ul class="lst">${l.map(x => `<li>${x}</li>`).join("")}</ul>`;
 return `<p style="font-size:18px;max-width:42em">Dos ayudas para tu trabajo: una primera lectura de los proyectos que te llegan y la normativa siempre al día para todos los centros.</p>
 ${vVideo("Míralo en vídeo", "Empieza ya por la parte de la asesoría.", 14)}
 <div class="g2"><div class="c"><h2>Revisar un proyecto</h2><p>Sueltas el Word o el PDF que te manda el centro, aunque no lo haya hecho con Formacep, y obtienes:</p>${li(["Los <b>puntos fuertes</b>, para empezar por lo bueno", "Cada <b>apartado de la norma</b>: bien, mejorable o falta, con un comentario", "Los <b>cambios que más lo mejorarían</b>, por orden", "Un <b>borrador de respuesta</b> amable para el centro", "El <b>informe en Word</b>, por si quieres guardarlo"])}<p style="margin-top:14px"><button class="b pr" data-ase="revisar">Revisar un proyecto</button></p></div>
 <div class="c"><h2>Actualizar la normativa</h2><p>Una vez al año, cuando salgan las instrucciones nuevas. Sueltas el PDF y la app te enseña:</p>${li(["<b>Qué ha cambiado</b>: plazos, horas, participantes, apartados y requisitos", "Si cada dato <b>está de verdad en el PDF</b>, y en qué página", "Lo que conviene <b>mirar a mano</b>, señalado en amarillo o en rojo"])}<p style="margin-top:10px">Al guardarla, los avisos, el calendario y los apartados de los proyectos cambian solos.</p><p class="mu pq">Ahora se usan las del curso ${esc(n.curso)} en Formación en Centro y las del ${esc(g.curso)} en Grupos de Trabajo.</p><p style="margin-top:14px"><button class="b pr" data-ase="norma">Ver la normativa</button></p></div></div>
 <div class="c" style="margin-top:18px"><h2>Cómo se usa</h2><p>Las dos ayudas funcionan igual, con tu Gemini de siempre:</p><div class="g3"><div><h3>1. Suelta el archivo</h3><p class="mu">La app saca el texto y prepara el encargo.</p></div><div><h3>2. Llévalo a Gemini</h3><p class="mu">Copias el encargo, lo pegas en un chat nuevo y copias la respuesta.</p></div><div><h3>3. Tráelo aquí</h3><p class="mu">Pegas la respuesta y la app la ordena.</p></div></div></div>
 <div class="g2"><div class="c"><h2>Qué hacen los centros en Formacep</h2>${li(["Eligen entre Formación en Centro y Grupo de Trabajo", "Sacan el proyecto de sus propuestas de mejora, en Word y en PDF", "Preparan las actas, el seguimiento y la memoria", "Ven los requisitos como avisos: nunca les impiden terminar"])}<p style="margin-top:14px" class="fila"><button class="b" data-a="ejemplo" data-m="fc">Ejemplo de Formación en Centro</button><button class="b" data-a="ejemplo" data-m="gt">Ejemplo de Grupo de Trabajo</button></p></div>
 <div class="c"><h2>Antes de empezar</h2>${li(["<b>Los proyectos no te llegan aquí solos.</b> Cada centro lo guarda en su ordenador y te lo manda como siempre.", "<b>Los DNI, correos y teléfonos se quitan solos.</b> Los nombres no: bórralos antes de copiar el encargo.", "<b>La valoración es tuya.</b> La IA puede equivocarse: esto es una primera lectura, no un dictamen.", FB() ? "<b>Para publicar la normativa a todos los centros</b> hay que entrar con tu correo, en el apartado Normativa." : "<b>Los cambios de normativa se quedan en este ordenador</b> hasta que se conecte la publicación para todos los centros."])}</div></div><p class="mu" style="text-align:center;margin-top:26px">Para Vanesa, con agradecimiento. Víctor</p>`;
}
const selMod = () => `<div style="margin-bottom:14px"><div class="seg">${["fc", "gt"].map(m => `<button data-nm="${m}" aria-pressed="${V.nm === m}">${NOM[m]}</button>`).join("")}</div></div>`;
function aRev() {
 const r = revisada, C = {bien: ["ok", "Bien"], mejorable: ["av", "Mejorable"], falta: ["er", "Falta"]};
 return `<div class="c"><h2>1. El proyecto recibido</h2><p class="mu">Los DNI, correos y teléfonos se quitan solos. Los nombres no: bórralos tú antes de copiar el encargo.</p>${selMod()}<div class="suelta" data-suelta="rev"><p>Arrastra aquí el PDF o el Word</p><button class="b" data-a="fichRev">Elegir archivo</button></div><div style="margin-top:14px"><label class="l" for="txtRev">O pega el texto</label><textarea id="txtRev" rows="7">${esc(V.txtRev)}</textarea></div>
 <div class="fila" style="margin-top:12px"><button class="b pr" data-a="copiaRev">Copiar el encargo</button><a class="b" href="https://gemini.google.com/app" target="_blank" rel="noopener">Abrir Gemini</a></div></div>
 <div class="c"><h2>2. La revisión</h2>${pegar("respR")}<div class="fila" style="margin-top:10px"><button class="b pr" data-a="leeRev">Ver la revisión</button></div><div id="errR" role="alert"></div></div>
 ${r ? `<div class="c" id="rev"><h2>Resultado</h2><p>${esc(r.resumen)}</p><div class="nt ok"><p><b>Puntos fuertes</b></p><ul class="lst">${r.fuertes.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div><div class="nt av"><p><b>Lo que más lo mejoraría</b></p><ol class="lst">${r.prioridades.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div><div class="roll"><table class="tb"><thead><tr><th>Apartado</th><th>Estado</th><th>Comentario</th></tr></thead><tbody>${r.apartados.map(a => `<tr><td><b>${esc(a.apartado)}</b></td><td><span class="chip ${C[a.estado][0]}">${C[a.estado][1]}</span></td><td>${esc(a.comentario)}</td></tr>`).join("")}</tbody></table></div>
 <label class="l" for="correo" style="margin-top:18px">Borrador de respuesta para el centro</label><textarea id="correo" rows="9">${esc(r.correo)}</textarea><div class="fila" style="margin-top:10px"><button class="b pr" data-a="copiaCorreo">Copiar la respuesta</button><button class="b" data-a="wordRev">Descargar el informe en Word</button></div><p class="mu pq" style="margin-top:10px">Es una ayuda para la primera lectura. La valoración es tuya.</p></div>` : ""}`;
}
const cambiosN = (a, b) => {
 const l = [], ap = (g, x, y, q) => { if (String(x) !== String(y)) l.push({g, x, y, ...q}); };
 ap("Curso", a.curso, b.curso, {}); ap("Fecha de las instrucciones", a.fecha, b.fecha, {});
 new Set([...Object.keys(a.datos), ...Object.keys(b.datos)]).forEach(k => { const x = a.datos[k], y = b.datos[k]; ap((y || x).e, x ? x.v : "No estaba", y ? y.v : "Ya no aparece", y ? {p: y.p, cita: y.cita, num: y.v} : {}); });
 const pl = (n, k) => n.plazos.find(z => z.k === k); new Set([...a.plazos, ...b.plazos].map(z => z.k)).forEach(k => { const x = pl(a, k), y = pl(b, k); ap("Plazo: " + (y || x).e, x ? x.f : "No estaba", y ? y.f : "Ya no aparece", y ? {p: y.p, cita: y.cita, num: +y.f.slice(0, 2)} : {}); });
 const aa = (n, k) => n.apartados.find(z => z.k === k); new Set([...a.apartados, ...b.apartados].map(z => z.k)).forEach(k => { const x = aa(a, k), y = aa(b, k); ap("Apartado del proyecto", x ? x.t : "No estaba", y ? y.t : "Ya no se pide", y ? {p: y.p, cita: y.cita} : {}); });
 [["requisitos", "Requisito"], ["cualitativos", "Valoración cualitativa"], ["notas", "Nota"]].forEach(([c, e]) => { const A = new Set(a[c].map(z => z.t)), B = new Set(b[c].map(z => z.t)); b[c].forEach(z => { if (!A.has(z.t)) l.push({g: e, x: "—", y: z.t, p: z.p, cita: z.cita}); }); a[c].forEach(z => { if (!B.has(z.t)) l.push({g: e, x: z.t, y: "Ya no aparece"}); }); });
 return l;
};
const plano = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
function compr(c) { // ¿está de verdad la cita en esa página del PDF?
 if (!docNorma || !docNorma.pags) return ["", "Compruébalo en el documento"]; if (!hay(c.cita)) return ["av", "Sin cita: compruébalo"];
 const q = plano(c.cita); if (q.split(" ").length < 3) return ["av", "Cita muy corta: compruébalo"]; const en = docNorma.pags.map((t, i) => (" " + plano(t) + " ").includes(" " + q + " ") ? i + 1 : 0).filter(Boolean);
 const PAL = ["cero", "un", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce"];
 return !en.length ? ["er", "La cita no está en el PDF"] : c.num != null && !new RegExp(`(^| )(${c.num}${PAL[c.num] ? "|" + PAL[c.num] + (c.num === 1 ? "o|una" : "") : ""})( |$)`).test(q) ? ["er", `La cita no dice ${c.num}: corrígelo`] : c.p && !en.includes(c.p) ? ["av", "Está en la pág. " + en.join(", ")] : ["ok", "Cita encontrada, pág. " + en[0]];
}
function aNorma() {
 const m = V.nm, n = N(m), or = S.norma[m] ? "Solo en este ordenador" : remota[m] ? "Publicada para todos los centros" : "Incluida en la app";
 let h = `${selMod()}<div class="c"><div class="fila sep"><h2>Normativa que se está usando</h2><span class="chip ok">${or}</span></div><p>${esc(n.nombre)}<br><span class="mu">Curso ${esc(n.curso)}</span></p><div class="g2"><div><h3>Datos</h3><table class="tb"><tbody>${Object.values(n.datos).map(d => `<tr><td>${esc(d.e)}${pag(d.p)}</td><td><b>${esc(d.v)}</b></td></tr>`).join("")}</tbody></table></div><div><h3>Plazos</h3><table class="tb"><tbody>${n.plazos.map(d => `<tr><td>${esc(d.e)}${pag(d.p)}</td><td><b>${esc(d.f)}</b></td></tr>`).join("")}</tbody></table></div></div>${S.norma[m] ? '<p style="margin-top:12px"><button class="b ch" data-a="normaQuita">Dejar de usar la de este ordenador</button></p>' : ""}</div>
 <div class="c"><h2>Actualizarla</h2><p class="mu">Una vez al año, cuando salgan las nuevas. Mientras tanto, todo sigue funcionando con esta.</p>
 <div class="num2"><i>1</i><div><h3>Consigue el PDF</h3><div class="fila"><a class="b" href="${esc(window.NORMATIVA_BASE[m].url)}" target="_blank" rel="noopener">Página de la Junta</a><button class="b" data-a="copiaBusca">Copiar una búsqueda para Gemini</button></div></div></div><hr class="sep-field">
 <div class="num2"><i>2</i><div><h3>Suéltalo aquí</h3><div class="suelta" data-suelta="norma"><p>${docNorma ? `<b>${esc(docNorma.nombre)}</b><br>${docNorma.pags ? docNorma.pags.length + " páginas leídas" : "No tiene texto que se pueda leer: adjunta el PDF en Gemini junto con el encargo"}` : "Arrastra el PDF de las instrucciones nuevas"}</p><button class="b" data-a="fichNorma">Elegir archivo</button></div><div class="fila" style="margin-top:12px"><button class="b pr" data-a="copiaNorma"${docNorma ? "" : " disabled"}>Copiar el encargo</button><a class="b" href="https://gemini.google.com/app" target="_blank" rel="noopener">Abrir Gemini</a></div></div></div><hr class="sep-field">
 <div class="num2"><i>3</i><div><h3>Trae la respuesta</h3>${pegar("respN")}<div class="fila" style="margin-top:10px"><button class="b pr" data-a="leeNorma">Ver qué cambia</button></div><div id="errN" role="alert"></div></div></div></div>`;
 if (propuesta && propuesta.modalidad === m) {
  const l = cambiosN(n, propuesta);
  h += `<div class="c" id="cambios"><h2>${l.length ? `${l.length} ${l.length === 1 ? "cambio" : "cambios"}` : "No cambia nada"}</h2>${l.length ? `<p class="mu">La app ha buscado cada cita en el PDF. Mira con calma lo que no esté en verde.</p><div class="roll"><table class="tb"><thead><tr><th>Dato</th><th>Antes</th><th>Ahora</th><th>Comprobación</th></tr></thead><tbody>${l.map(c => { const k = compr(c); return `<tr><td>${esc(c.g)}</td><td class="mu">${esc(c.x)}</td><td><b>${esc(c.y)}</b>${c.cita ? `<br><span class="mu pq">«${esc(c.cita)}»</span>` : ""}</td><td><span class="chip ${k[0]}" style="white-space:normal">${esc(k[1])}</span></td></tr>`; }).join("")}</tbody></table></div>` : ""}
  <details><summary>Corregir un dato a mano</summary><div class="campos">${Object.keys(propuesta.datos).map(k => `<div class="k k3"><label class="l" for="nd-${k}">${esc(propuesta.datos[k].e)}</label><input type="number" id="nd-${k}" data-nd="${k}" value="${esc(propuesta.datos[k].v)}"></div>`).join("")}${propuesta.plazos.map((x, i) => `<div class="k k3"><label class="l" for="np-${i}">${esc(x.e)} (día/mes)</label><input type="text" id="np-${i}" data-np="${i}" value="${esc(x.f)}"></div>`).join("")}</div></details>
  <div class="fila"><button class="b" data-a="normaAqui">Usar solo en este ordenador</button>${FB() ? `<button class="b pr" data-a="normaPublica">Publicar para todos los centros</button>` : ""}</div>${FB() ? "" : '<p class="mu pq" style="margin-top:10px">Para publicarla a todos los centros hay que conectar Firebase. Está explicado en la guía de instalación.</p>'}</div>`;
 }
 if (FB()) h += `<div class="c"><h2>Acceso para publicar</h2>${sesion ? `<p>Has entrado como <b>${esc(sesion.email)}</b>.</p><div class="fila"><button class="b" data-a="normaVuelve">Volver a la normativa anterior</button><button class="b" data-a="sale">Salir</button></div>` : `<form id="login" class="campos"><div class="k k3"><label class="l" for="lu">Correo</label><input type="email" id="lu" autocomplete="username" required></div><div class="k k3"><label class="l" for="lc">Contraseña</label><input type="password" id="lc" autocomplete="current-password" required></div><div class="k"><button class="b pr">Entrar</button><div id="errL" role="alert"></div></div></form>`}</div>`;
 return h;
}

/* ================= Firebase (solo normativa) ================= */
async function entra(e, c) {
 const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + encodeURIComponent(window.CONFIG.apiKey), {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({email: e, password: c, returnSecureToken: true})});
 const j = await r.json(); if (!r.ok) throw new Error(/PASSWORD|EMAIL|CREDENTIAL/.test((j.error || {}).message) ? "El correo o la contraseña no son correctos." : "No se ha podido entrar. Espera un momento y vuelve a probar."); sesion = {email: j.email, t: j.idToken};
}
async function fb(ruta, met, cuerpo, q = "") {
 const r = await fetch(`${FB()}/${ruta}.json?auth=${encodeURIComponent(sesion.t)}${q}`, {method: met || "GET", body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo)});
 if (r.status === 401 || r.status === 403) { sesion = null; pinta(); throw new Error("No hay permiso o ha caducado el acceso. Vuelve a entrar."); } if (!r.ok) throw new Error("No se ha podido guardar. Vuelve a probar."); return r.json();
}
async function publica(n) { const m = n.modalidad, ant = await fb("normativa/" + m); if (ant) await fb(`historial/${m}/${Date.now()}`, "PUT", ant); await fb("normativa/" + m, "PUT", n); delete S.norma[m]; remota[m] = validaNorma(n, m); try { localStorage.setItem(CLAVE + "-norma", JSON.stringify(remota)); } catch (e) { /* nada */ } guardaYa(); }

/* ================= Leer PDF y Word ================= */
async function leePDF(f) {
 await lib("pdf.min.js"); await lib("pdf.worker.min.js");
 const d = await window.pdfjsLib.getDocument({data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false}).promise, r = [];
 for (let i = 1; i <= Math.min(d.numPages, 80); i++) { const c = await (await d.getPage(i)).getTextContent(); let y = null, s = ""; c.items.forEach(x => { if (y !== null && Math.abs(x.transform[5] - y) > 4) s += "\n"; else if (s && !/\s$/.test(s) && x.str) s += " "; s += x.str; y = x.transform[5]; }); r.push(s.replace(/[ \t]+/g, " ")); }
 return r;
}
async function leeWord(f) { await lib("jszip.min.js"); const z = await window.JSZip.loadAsync(f), d = z.file("word/document.xml"); if (!d) throw new Error("Ese archivo no parece un Word (.docx)."); const x = new DOMParser().parseFromString(await d.async("string"), "application/xml"); return [...x.getElementsByTagName("w:p")].map(p => [...p.getElementsByTagName("*")].map(t => t.nodeName === "w:t" ? t.textContent : t.nodeName === "w:tab" || t.nodeName === "w:br" ? " " : "").join("")).filter(t => t.trim()).join("\n"); }
async function recibe(f, que) {
 if (!f) return; if (f.size > 30e6) return toast("El archivo es demasiado grande.", 1); const es = /\.pdf$/i.test(f.name), ew = /\.docx$/i.test(f.name);
 if (que === "norma" && !es) return toast("Tiene que ser un PDF.", 1); if (!es && !ew) return toast("Tiene que ser un PDF o un Word (.docx).", 1);
 toast("Leyendo el archivo…");
 try {
  if (que === "norma") { const p = await leePDF(f); docNorma = {nombre: f.name, pags: p.join("").trim().length > 400 ? p : null}; propuesta = null; }
  else if (que === "base") { const p = P(); if (!p) return; const t = es ? (await leePDF(f)).join("\n") : await leeWord(f); if (t.trim().length < 100) return toast(`«${f.name}» no tiene texto que se pueda leer. Quizá está escaneado.`, 1); const l = IA.limpia(t), x = l.t.replace(/\n{3,}/g, "\n\n").trim(), MAX = 80000; p.docs = arr(p.docs); p.docs.push({n: f.name.slice(0, 90), x: x.slice(0, MAX)}); guarda(); toast(x.length > MAX ? `«${f.name}» es muy largo: solo he cogido el principio. Pega aparte lo que falte.` : l.n ? `«${f.name}»: leído. Se han quitado ${l.n} datos personales.` : `«${f.name}»: leído.`, x.length > MAX ? 1 : 0); }
  else { const t = es ? (await leePDF(f)).join("\n") : await leeWord(f); if (t.trim().length < 100) return toast("Ese archivo no tiene texto que se pueda leer. Quizá está escaneado.", 1); const l = IA.limpia(t); V.txtRev = l.t; toast(l.n ? `Leído. Se han quitado ${l.n} datos personales.` : "Leído."); }
  pinta(1);
 } catch (e) { toast(/password/i.test(e.name + e.message) ? "El PDF tiene contraseña." : "No he podido leer ese archivo.", 1); }
}

/* ================= Descargas ================= */
async function aWord(D, b) { if (b) b.disabled = true; try { await lib("docx.min.js"); baja(await window.Doc.word(D), fichero(D.fich, ".docx")); toast("Word descargado."); } catch (e) { console.error(e); toast(/cargar/.test(e.message) ? e.message : "No se ha podido crear el Word.", 1); } finally { if (b) b.disabled = false; } }
async function aPDF(D) { const t = document.title, i = $("#impreso"), st = document.createElement("style"); st.textContent = `@page{@bottom-left{content:"${String(D.pie).replace(/[^\p{L}\p{N} .,:;·/()¿?¡!«»-]/gu, "").slice(0, 110)}";font:8pt Poppins,sans-serif;color:#5F7285;white-space:nowrap}}@page portada{@bottom-left{content:""}}`; document.head.append(st); i.className = "doc"; i.innerHTML = window.Doc.html(D); document.title = fichero(D.fich, ""); try { await document.fonts.ready; await Promise.all(["400", "500", "600", "700"].map(w => document.fonts.load(w + " 12px Poppins"))); } catch (e) { /* nada */ } toast("En la ventana de impresión, elige «Guardar como PDF»."); const fin = () => { document.title = t; i.innerHTML = ""; st.remove(); removeEventListener("afterprint", fin); }; addEventListener("afterprint", fin); setTimeout(() => print(), 60); }
const docProy = p => { const D = window.Doc.proyecto(p, N(p.modalidad)); D.fich = `Proyecto ${p.modalidad === "gt" ? "GT" : "FC"} ${p.titulo || p.ia.titulo || ""} ${p.curso.replace("/", "-")}`; return D; };

/* ================= Acciones ================= */
const malo = (id, e) => { const d = $(id); if (d) d.innerHTML = `<div class="nt er" style="margin-top:12px"><p>${esc(e.message)}</p></div>`; };
const encargo = async (t, ok) => toast(await copia(t) ? ok || "Encargo copiado. Pégalo en Gemini." : "No se ha podido copiar.", 0);
const vacia = () => ({partida: {mejora: P().mejoras || "", texto: [""]}, finalidad: {texto: [""]}, objetivos: [1, 2].map(() => ({texto: "", mejora: "", resultado: "", compromiso: "", actuaciones: [{tipo: "alumnado", texto: "", indicador: "", evidencia: "", responsables: "", calendario: ""}]})), repercusion: {texto: [""]}, metodologia: {texto: [""]}, compromisos: {texto: [""], bloques: [{t: "Formación", horas: 1}, {t: "Preparación de materiales", horas: 1}, {t: "Aplicación en el aula", horas: 1}]}, difusion: {texto: [""], acciones: [""]}, evaluacion: {}, recursos: {texto: [""]}, solicitud: {}});
/* Crea un proyecto a partir de una copia o de lo que devuelve la skill de Gemini */
function recupera(j) {
 const q = j && typeof j === "object" ? j.proyecto : null; if (!q || typeof q !== "object" || !NOM[q.modalidad]) throw new Error("Esto no es un proyecto de Formacep. Pide a Gemini: «Dame el bloque para Formacep» y copia el bloque entero.");
 const n = {...nuevo(q.modalidad), ...q, id: nuevo().id, mod: Date.now()}, T = v => v == null || typeof v === "object" ? "" : String(v);
 if (!/^\d{4}\/\d{4}$/.test(q.curso)) n.curso = cursoDe(HOY()); if (!TEMAS[n.tema]) n.tema = "general";
 ["nPart", "nClaustro", "horas", "horasCoord"].forEach(k => { if (q[k] != null) n[k] = parseFloat(q[k]) || ""; });
 ["titulo", "cep", "coordinacion", "mejoras", "datos", "necesidades", "probado", "contamos", "idea", "cursosGrupos", "herramienta", "difusion", "ponentes", "otros", "balance", "codigoOrigen", "codigo", "otrosCentros"].forEach(k => { if (q[k] != null) n[k] = Array.isArray(q[k]) ? q[k].map(T).filter(Boolean).join("\n") : T(q[k]); });
 ["claustro", "continuidad", "cualitativa", "mrcdd"].forEach(k => { n[k] = q[k] === true; });
 n.centro = {}; Object.keys(q.centro && typeof q.centro === "object" ? q.centro : {}).forEach(k => { if (/^(nombre|localidad|provincia|codigo|contexto)$/.test(k)) n.centro[k] = T(q.centro[k]); });
 n.ia = q.ia && typeof q.ia === "object" ? IA.normaliza(q.ia) : null; ["estado", "hechos", "seg", "mem"].forEach(k => { if (!n[k] || typeof n[k] !== "object" || Array.isArray(n[k])) n[k] = {}; }); n.actas = arr(q.actas).filter(a => a && typeof a === "object"); n.nombres = arr(q.nombres).map(T).filter(Boolean); n.docs = arr(q.docs).filter(d => d && typeof d.x === "string").slice(0, 10).map(d => ({n: T(d.n).slice(0, 90) || "Documento", x: d.x.slice(0, 80000)}));
 S.p[n.id] = n; S.act = n.id; return n;
}
const mezcla = (p, txt) => { const r = IA.leer(txt), o = IA.normaliza(r.o); p.ia = {...(p.ia || {}), ...o}; return r.cortado; };
const A = {
 video(b) { const f = document.createElement("iframe"); f.src = `https://www.youtube-nocookie.com/embed/${VIDEO}?autoplay=1&rel=0&start=${+b.dataset.s || 0}`; f.title = "Vídeo: cómo se usa Formacep"; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin"; b.replaceWith(f); f.focus(); },
 empezar() { const n = nuevo(); S.p[n.id] = n; S.act = n.id; quiz = {}; guarda(); ir("crear", 1); },
 ejemplo(b) { const e = JSON.parse(JSON.stringify(window.EJEMPLOS[b.dataset.m])), n = {...nuevo(e.modalidad), ...e}; n.titulo = e.titulo; S.p[n.id] = n; S.act = n.id; guarda(); ir("crear", 5); toast("Es un ejemplo: cámbialo sin miedo."); },
 abrir(b) { S.act = b.dataset.id; V.acta = null; guarda(); const p = P(); ir("crear", p.ia ? 5 : p.modalidad ? 2 : 1); },
 copiaP(b) { const p = {...S.p[b.dataset.id]}; if (p.ia) delete p.docs;   // con el proyecto ya montado, los documentos del centro no salen en la copia
  baja(new Blob([JSON.stringify({formacep: 1, proyecto: p}, null, 1)], {type: "application/json"}), fichero("Copia " + (p.titulo || (p.ia || {}).titulo || "proyecto"), ".json")); },
 async borrar(b) { const p = S.p[b.dataset.id]; if (await pregunta("¿Borrar este proyecto?", `Se borra «${p.titulo || (p.ia || {}).titulo || "sin título"}» de este navegador, con sus actas y su memoria. No se puede deshacer.`, "Borrar", 1)) { delete S.p[p.id]; if (S.act === p.id) S.act = null; guardaYa(); pinta(); } },
 async importar() { const f = await elige(".json"); if (!f) return; try { recupera(JSON.parse(await f.text())); guarda(); pinta(); toast("Proyecto recuperado."); } catch (e) { toast("Ese archivo no es una copia de Formacep.", 1); } },
 trae() { V.trae = !V.trae; pinta(1); if (V.trae) $("#respG").focus(); },
 leeTrae() { try { const r = IA.leer($("#respG").value), p = recupera(r.o); V.trae = false; guarda(); ir("crear", p.ia ? 5 : 2); toast(r.cortado ? "Llegó cortado, pero he aprovechado lo que había." : "Proyecto montado. Completa el centro y los nombres en el paso 2."); } catch (e) { malo("#errG", e); } },
 copiaEnc() { encargo(IA.proyecto(P(), N(P().modalidad))); },
 leeProy() { try { const c = mezcla(P(), $("#resp").value); guarda(); ir("crear", 5); toast(c ? "La respuesta llegó cortada, pero he aprovechado lo que había." : "Proyecto montado."); } catch (e) { malo("#err", e); } },
 aMano() { const p = P(); p.ia = {...vacia(), ...(p.ia || {})}; guarda(); ir("crear", 5); },
 copiaFalta() { const p = P(), n = N(p.modalidad); encargo(IA.faltan(p, n, IA.esperadas(p, n).filter(k => !p.ia[k] || (k === "objetivos" && !p.ia.objetivos.length)))); },
 copiaCambio() { const p = P(); if (!hay(p.cambio)) return toast("Escribe antes qué quieres cambiar.", 1); encargo(IA.cambio(p, N(p.modalidad), p.cambio)); },
 leeCambio() { try { mezcla(P(), $("#resp2").value); P().cambio = ""; guarda(); pinta(); toast("Cambio aplicado."); } catch (e) { malo("#err2", e); } },
 masA(b) { P().ia.objetivos[b.dataset.i].actuaciones.push({tipo: "alumnado", texto: "", indicador: "", evidencia: "", responsables: "", calendario: ""}); guarda(); pinta(1); },
 quitaA(b) { const i = +b.dataset.i, j = +b.dataset.j, p = P(), a = p.ia.objetivos[i].actuaciones, e = p.estado || {}; a.splice(j, 1); for (let k = j; k <= a.length; k++) { if (e[i + "." + (k + 1)]) e[i + "." + k] = e[i + "." + (k + 1)]; else delete e[i + "." + k]; } guarda(); pinta(1); },
 masO() { P().ia.objetivos = arr(P().ia.objetivos); P().ia.objetivos.push(vacia().objetivos[0]); guarda(); pinta(1); },
 async quitaO(b) { const i = +b.dataset.i, p = P(); if (!await pregunta("¿Quitar este objetivo?", "Se quita con todas sus actuaciones.", "Quitar", 1)) return; p.ia.objetivos.splice(i, 1); const n = {}; Object.keys(p.estado || {}).forEach(k => { const [x, y] = k.split(".").map(Number); if (x < i) n[k] = p.estado[k]; else if (x > i) n[(x - 1) + "." + y] = p.estado[k]; }); p.estado = n; guarda(); pinta(1); },
 async copiaC(b) { const v = get(P(), b.dataset.r); toast(await copia(String(Array.isArray(v) ? v.join("\n") : v || "").replace(/\*\*/g, "")) ? "Copiado." : "No se ha podido copiar."); },
 word(b) { return aWord(docProy(P()), b); }, pdf() { return aPDF(docProy(P())); },
 docWord(b) { return aWord(docDe(P(), b.dataset.d), b); }, docPdf(b) { return aPDF(docDe(P(), b.dataset.d)); },
 nuevaActa() { const p = P(); p.actas = arr(p.actas); const d = HOY(); p.actas.push({fecha: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, asistentes: arr(p.nombres).join("\n")}); V.acta = p.actas.length - 1; guarda(); pinta(); },
 abreActa(b) { V.acta = +b.dataset.i; pinta(); }, cierraActa() { V.acta = null; pinta(); },
 async borraActa() { if (await pregunta("¿Borrar esta acta?", "No se puede deshacer.", "Borrar", 1)) { P().actas.splice(V.acta, 1); V.acta = null; guarda(); pinta(); } },
 copiaActa() { const p = P(), a = p.actas[V.acta]; if (!hay(a.notas)) return toast("Escribe antes unas notas.", 1); encargo(IA.acta(p, a)); },
 leeActa() { try { const o = IA.leer($("#respA").value).o, a = P().actas[V.acta]; if (!hay(o.actividad)) throw new Error("La respuesta no contiene un acta."); a.actividad = IA.lista(o.actividad).join("\n"); a.acuerdos = IA.lista(o.acuerdos); a.proxima = IA.lista(o.proxima).join("\n"); guarda(); pinta(1); toast("Acta rellenada. Revísala."); } catch (e) { malo("#errA", e); } },
 copiaDoc(b) { const p = P(); encargo(b.dataset.d === "seg" ? IA.seguimiento(p, N(p.modalidad)) : IA.memoria(p, N(p.modalidad))); },
 leeDoc(b) { try { const p = P(), d = b.dataset.d, o = IA.leer($("#respD").value).o, cs = d === "seg" ? CSEG.slice(0, 3) : IA.camposMem(p); let n = 0; p[d] = p[d] || {}; cs.forEach(c => { const l = IA.lista(o[c[0]]); if (l.length) { p[d][c[0]] = l; n++; } }); if (!n) throw new Error("La respuesta no contiene los apartados que esperaba. ¿Has pegado la de otro encargo?"); guarda(); pinta(1); toast("Listo. Revísalo antes de llevarlo a Séneca."); } catch (e) { malo("#errD", e); } },
 async fichBase() { const f = $("#fich"); f.multiple = true; try { const l = await new Promise(ok => { f.accept = ".pdf,.docx"; f.value = ""; f.onchange = () => ok([...f.files]); f.click(); }); for (const x of l) await recibe(x, "base"); } finally { f.multiple = false; } },
 quitaDoc(b) { P().docs.splice(+b.dataset.i, 1); guarda(); pinta(1); },
 async fichRev() { recibe(await elige(".pdf,.docx"), "rev"); }, async fichNorma() { recibe(await elige(".pdf"), "norma"); },
 copiaRev() { const l = IA.limpia(V.txtRev); if (l.t.trim().length < 100) return toast("Falta el texto del proyecto.", 1); encargo(IA.revision(N(V.nm), l.t)); },
 leeRev() { try { const o = IA.leer($("#respR").value).o, L = IA.lista; if (!Array.isArray(o.apartados)) throw new Error("La respuesta no contiene una revisión."); revisada = {resumen: L(o.resumen).join(" "), fuertes: L(o.fuertes), prioridades: L(o.prioridades), correo: L(o.correo).join("\n\n"), apartados: o.apartados.filter(a => a && a.apartado).map(a => ({apartado: String(a.apartado), estado: /^bien/i.test(a.estado) ? "bien" : /falta/i.test(a.estado) ? "falta" : "mejorable", comentario: L(a.comentario).join(" ")}))}; pinta(1); $("#rev").scrollIntoView({block: "start"}); } catch (e) { malo("#errR", e); } },
 async copiaCorreo() { toast(await copia($("#correo").value) ? "Copiado." : "No se ha podido copiar."); },
 wordRev(b) { const r = revisada, E = {bien: "Bien", mejorable: "Mejorable", falta: "Falta"}, c = TEMAS.general.c; return aWord({cab: ["Revisión de proyecto · " + NOM[V.nm], "Revisión del proyecto", "Instrucciones del curso " + N(V.nm).curso], tema: "general", pie: "Revisión del proyecto · " + NOM[V.nm], fich: "Revision del proyecto", bloques: [{t: "p", x: r.resumen}, {t: "h2", n: 1, x: "Puntos fuertes", c: c[0]}, {t: "ul", items: r.fuertes}, {t: "h2", n: 2, x: "Lo que más lo mejoraría", c: c[1]}, {t: "ul", items: r.prioridades}, {t: "h2", n: 3, x: "Apartado por apartado", c: c[2]}, {t: "table", w: [26, 14, 60], c: "#1B2A4A", head: ["Apartado", "Estado", "Comentario"], rows: r.apartados.map(a => [{x: a.apartado, b: 1}, E[a.estado], a.comentario])}]}, b); },
 copiaBusca() { encargo(IA.buscar(N(V.nm))); },
 copiaNorma() { encargo(IA.norma(N(V.nm), docNorma.pags ? docNorma.pags.map((t, i) => `[PÁGINA ${i + 1}]\n${t}`).join("\n\n") : ""), docNorma.pags ? "Encargo copiado, con el texto del PDF." : "Encargo copiado. Adjunta también el PDF en Gemini."); },
 leeNorma() { try { const r = IA.leer($("#respN").value); if (r.cortado) throw new Error("La respuesta ha llegado cortada. Pide a Gemini que la repita entera."); const v = validaNorma(r.o, V.nm); if (!v) throw new Error("La respuesta no tiene la forma de la ficha. Pide a Gemini que la repita con la misma estructura."); if (r.o.modalidad && r.o.modalidad !== V.nm) throw new Error("Esa ficha es de la otra modalidad."); propuesta = v; pinta(1); $("#cambios").scrollIntoView({block: "start"}); } catch (e) { malo("#errN", e); } },
 normaAqui() { S.norma[V.nm] = propuesta; propuesta = null; guarda(); pinta(); toast("Se usará en este ordenador."); },
 async normaQuita() { if (await pregunta("¿Dejar de usar esta normativa?", "Se volverá a la publicada o a la incluida en la app.", "Dejar de usar")) { delete S.norma[V.nm]; guarda(); pinta(); } },
 async normaPublica(b) { if (!sesion) return toast("Entra antes con tu correo, más abajo.", 1); if (!await pregunta("¿Publicar esta normativa?", `La verán todos los centros que usen la app. Es la de ${NOM[propuesta.modalidad]}, curso ${propuesta.curso}. Podrás volver a la anterior.`, "Publicar")) return; b.disabled = true; try { await publica(propuesta); propuesta = null; pinta(); toast("Publicada. Los centros la verán al abrir la app."); } catch (e) { b.disabled = false; toast(e.message, 1); } },
 async normaVuelve(b) { b.disabled = true; try { const m = V.nm, h = await fb("historial/" + m) || {}, k = Object.keys(h).sort().pop(); if (!k) { b.disabled = false; return toast("No hay ninguna anterior guardada.", 1); } if (await pregunta("¿Volver a la anterior?", `Se publicará de nuevo la del curso ${h[k].curso} (${h[k].fecha}).`, "Volver a la anterior")) { const v = validaNorma(h[k], m); if (!v) throw new Error("La versión guardada no se puede leer."); await fb("normativa/" + m, "PUT", v); await fb(`historial/${m}/${k}`, "DELETE"); remota[m] = v; pinta(); toast("Recuperada la anterior."); } } catch (e) { toast(e.message, 1); } if (b.isConnected) b.disabled = false; },
 sale() { sesion = null; pinta(); },
 cierraRincon() { dentro = false; sesion = null; try { sessionStorage.removeItem(CLAVE + "-rincon"); } catch (e) { /* nada */ } ir("inicio"); }
};

/* ================= Pintar y escuchar ================= */
const SEC = [["inicio", "Inicio", vInicio], ["crear", "Crear proyecto", vCrear], ["curso", "Durante el curso", vCurso], ["asesoria", "Rincón de la asesoría", vAsesoria]];
function pinta(quieto) {
 const y = scrollY, ab = quieto ? $$("#vista details").map(d => d.open) : null;
 $("#nav").innerHTML = SEC.map(s => `<button data-ir="${s[0]}"${V.ir === s[0] ? ' aria-current="page"' : ""}>${s[1]}</button>`).join("");
 $("#vista").innerHTML = SEC.find(s => s[0] === V.ir)[2]();
 if (quieto) { $$("#vista details").forEach((d, i) => { if (ab[i]) d.open = true; }); scrollTo({top: y, behavior: "instant"}); }
}
function ir(a, paso) { V.ir = a; if (paso) V.paso = paso; pinta(); scrollTo({top: 0, behavior: "instant"}); $("#vista").focus({preventScroll: true}); }
document.addEventListener("click", async e => {
 const b = e.target.closest("button"); if (!b || b.closest("dialog") || b.disabled) return; const d = b.dataset;
 if (d.ir) return ir(d.ir); if (d.paso) { if (!P().modalidad && +d.paso > 1) return toast("Elige antes una modalidad.", 1); return ir("crear", +d.paso); }
 if (d.mod) { const p = P(), otra = p.modalidad !== d.mod; p.modalidad = d.mod; if (otra) { const n = nuevo(d.mod); p.horas = n.horas; p.horasCoord = n.horasCoord; } guarda(); return ir("crear", 2); }
 if (d.q) { quiz[d.q] = d.v; return pinta(1); } if (d.tema) { P().tema = d.tema; guarda(); $$("[data-tema]").forEach(x => x.setAttribute("aria-pressed", x === b)); return; }
 if (d.dur) { V.dur = d.dur; V.acta = null; return pinta(); } if (d.ase) { V.ase = d.ase; return pinta(); } if (d.nm) { V.nm = d.nm; propuesta = null; docNorma = null; return pinta(1); }
 if (d.est) { const p = P(); p.estado = p.estado || {}; p.estado[d.est] = {...p.estado[d.est], e: d.v}; guarda(); $$(`[data-est="${d.est}"]`).forEach(x => x.setAttribute("aria-pressed", x === b)); return; }
 if (d.a && A[d.a]) { try { await A[d.a](b); } catch (x) { console.error(x); toast("Algo no ha salido bien. Vuelve a probar.", 1); } }
});
document.addEventListener("input", e => {
 const t = e.target, d = t.dataset, p = P();
 if (d.c && p) { let v = t.type === "checkbox" ? t.checked : t.type === "number" ? (t.value === "" ? "" : Math.max(0, +t.value)) : t.value; if (/^(nombres)$|acuerdos$/.test(d.c)) v = v.split("\n").map(x => x.trim()).filter(Boolean); set(p, d.c, v); guarda(); if (d.c === "continuidad") pinta(1); }
 else if (d.estn && p) { p.estado = p.estado || {}; p.estado[d.estn] = {...p.estado[d.estn], n: t.value}; guarda(); }
 else if (d.hecho && p) { p.hechos[d.hecho] = t.checked; guarda(); pinta(1); }
 else if (d.doc && p && p.docs[d.doc]) { p.docs[d.doc].x = t.value; guarda(); }
 else if (t.id === "txtRev") V.txtRev = t.value;
 else if (d.nd && t.value !== "") propuesta.datos[d.nd].v = +t.value;
 else if (d.np && /^\d{1,2}\/\d{1,2}$/.test(t.value)) propuesta.plazos[d.np].f = t.value.split("/").map(x => x.padStart(2, "0")).join("/");
 else if (d.path && p) { const s = lee(t); set(p, d.path, s); guarda(); $$(`#prev [data-path="${CSS.escape(d.path)}"]`).forEach(x => { if (x !== t) x.innerHTML = window.Doc.rico(s || window.Doc.HUECO); }); }
});
const lee = n => { let s = ""; n.childNodes.forEach(x => { if (x.nodeType === 3) s += x.nodeValue; else if (x.nodeName === "BR") s += "\n"; else if (/^(B|STRONG)$/.test(x.nodeName) && x.textContent.trim()) s += "**" + lee(x) + "**"; else s += (/^(DIV|P)$/.test(x.nodeName) && s ? "\n" : "") + lee(x); }); return s.replace(/\u00a0/g, " ").replace(/\n+$/, ""); };
document.addEventListener("paste", e => { if (e.target.closest && e.target.closest(".ed")) { e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData.getData("text/plain") || "").replace(/\s*\n\s*/g, " ")); } });
document.addEventListener("focusin", e => { const t = e.target; if (t.classList && t.classList.contains("ed") && /^\[Completar\]$/.test(t.textContent)) { const r = document.createRange(); r.selectNodeContents(t); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } });
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.classList && e.target.classList.contains("ed")) { e.preventDefault(); e.target.blur(); } });
document.addEventListener("submit", async e => {
 if (e.target.id === "puerta") { e.preventDefault(); const c = $("#clave"); if (await huella(c.value) === HUELLA) { dentro = true; try { sessionStorage.setItem(CLAVE + "-rincon", HUELLA); } catch (x) { /* nada */ } ir("asesoria"); } else { malo("#errP", new Error("Esa no es la contraseña.")); c.select(); } return; } if (e.target.id !== "login") return; e.preventDefault(); const b = e.target.querySelector("button"); b.disabled = true; try { await entra($("#lu").value.trim(), $("#lc").value); pinta(1); toast("Has entrado."); } catch (x) { b.disabled = false; malo("#errL", x); } });
["dragover", "dragleave", "drop"].forEach(ev => document.addEventListener(ev, e => { const s = e.target.closest && e.target.closest("[data-suelta]"); if (ev !== "dragleave") e.preventDefault(); if (!s) return; s.classList.toggle("on", ev === "dragover"); if (ev === "drop") { if (s.dataset.suelta === "base") (async l => { for (const f of l) await recibe(f, "base"); })([...e.dataTransfer.files]); else recibe(e.dataTransfer.files[0], s.dataset.suelta); } }));

pinta(); traeNorma();
if (S.ver && S.ver !== VERSION && NOVEDAD) toast("Novedad: " + NOVEDAD); if (S.ver !== VERSION) { S.ver = VERSION; try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) { /* nada */ } }
if ("serviceWorker" in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
