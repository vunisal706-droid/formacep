/* Motor de documentos: un solo modelo de bloques que se pinta en HTML (vista previa y PDF) y en Word. */
(function () {
"use strict";
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const HUECO = "[Completar]";
const arr = v => Array.isArray(v) ? v : (v == null || v === "" ? [] : [v]);
const hay = v => v != null && String(v).trim() !== "";

/* ---------- Temas: colores del documento (oscuros, legibles con texto blanco) y colores vivos para la portada ---------- */
const TEMAS = {
 mates:       {n: "Matemáticas", c: ["#B3261E", "#A34700", "#1558B0", "#2E7D32", "#6A1B9A"], v: ["#E53935", "#FB8C00", "#1E88E5", "#43A047", "#8E24AA", "#F9C80E"], f: "#FFFDF7"},
 lectura:     {n: "Lectura y escritura", c: ["#8A3B12", "#0F6B63", "#A0304F", "#4A5A1E", "#29539B"], v: ["#E07A3F", "#2A9D8F", "#D1495B", "#8AB17D", "#4C78C4", "#F4C95D"], f: "#FFFBF5"},
 convivencia: {n: "Convivencia y bienestar", c: ["#A0304F", "#6B3FA0", "#A34700", "#0F6B63", "#29539B"], v: ["#EF6F8F", "#9B72CF", "#F9A03F", "#35B5A6", "#5C8DE8", "#FFD166"], f: "#FFFAFB"},
 digital:     {n: "Digital e inteligencia artificial", c: ["#1558B0", "#5B3FB5", "#00696E", "#A0304F", "#3A4FA8"], v: ["#2F80ED", "#7C5CE0", "#12B5BD", "#F2609E", "#4F6BED", "#7ED6A5"], f: "#F9FBFF"},
 inclusion:   {n: "Inclusión y diversidad", c: ["#00696E", "#A34700", "#6A1B9A", "#2E7D32", "#A0304F"], v: ["#17A2A2", "#FF9F1C", "#A05CC5", "#6BBF59", "#EE5D8A", "#FFD23F"], f: "#FBFFFD"},
 ciencias:    {n: "Ciencias y STEAM", c: ["#2E7D32", "#1558B0", "#A34700", "#6A1B9A", "#00696E"], v: ["#4CAF50", "#2F80ED", "#FF9F1C", "#9B59B6", "#1ABCB4", "#F9D649"], f: "#FBFFFA"},
 idiomas:     {n: "Bilingüismo e idiomas", c: ["#29539B", "#B3261E", "#0F6B63", "#8A5A00", "#6A1B9A"], v: ["#3B6FD4", "#EA5455", "#25B39E", "#F6B93B", "#9B59B6", "#7ECBF5"], f: "#FBFCFF"},
 general:     {n: "Otro tema", c: ["#0F6B63", "#A34700", "#29539B", "#6A1B9A", "#A0304F"], v: ["#14A08F", "#FF8A3D", "#4A7FDB", "#9B72CF", "#EE5D8A", "#FFCE4A"], f: "#FBFFFE"}
};

function motivo(k) {
 const T = TEMAS[k] || TEMAS.general, v = T.v; let s = "";
 const R = (x, y, w, h, c, o = 1, r = 8) => s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" opacity="${o}"/>`;
 const C = (x, y, r, c, o = 1, e = "") => s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}" ${e}/>`;
 const P = (d, c, w = 0, o = 1) => s += w ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>` : `<path d="${d}" fill="${c}" opacity="${o}"/>`;
 if (k === "mates") {
  for (let i = 0; i < 9; i++) R(10, 268 - i * 30, (i + 1) * 54 - 4, 24, v[i % 6], .95, 6);
  C(440, 70, 34, v[5], .9); P("M424 70h32M440 54v32", "#fff", 7);
 } else if (k === "lectura") {
  P("M260 270C200 232 110 226 30 244V84c80-18 170-12 230 26z", v[0], 0, .95); P("M260 270c60-38 150-44 230-26V84c-80-18-170-12-230 26z", v[1], 0, .95);
  for (let i = 0; i < 4; i++) { P(`M66 ${122 + i * 30}c56-9 110-5 160 14`, "#fff", 6, .85); P(`M454 ${122 + i * 30}c-56-9-110-5-160 14`, "#fff", 6, .85); }
  C(150, 46, 15, v[5]); C(260, 24, 20, v[2]); C(368, 48, 13, v[4]); C(208, 66, 8, v[3]); C(316, 70, 9, v[0]);
 } else if (k === "convivencia") {
  [[150, 160, 0], [250, 120, 1], [350, 165, 3], [205, 215, 2], [300, 220, 4]].forEach(a => C(a[0], a[1], 82, v[a[2]], .72));
  C(252, 178, 26, "#fff", .95);
 } else if (k === "digital") {
  const n = [[60, 220], [130, 90], [205, 190], [270, 60], [330, 210], [400, 110], [470, 230], [470, 40]];
  [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [2, 4], [3, 5], [4, 5], [4, 6], [5, 6], [5, 7], [3, 7]].forEach(l => P(`M${n[l[0]]}L${n[l[1]]}`, v[4], 5, .35));
  n.forEach((p, i) => { C(p[0], p[1], i % 3 ? 25 : 35, v[i % 6], .95); C(p[0], p[1], i % 3 ? 9 : 13, "#fff", .9); });
 } else if (k === "inclusion") {
  const t = 86; for (let f = 0; f < 3; f++) for (let c = 0; c < 6; c++) {
   const x = c * t + 2, y = f * t + 20, a = v[(c + f * 2) % 6], b = v[(c + f * 2 + 3) % 6], m = (c * 2 + f) % 4;
   R(x, y, t - 6, t - 6, a, .2, 14); const q = t - 6;
   if (m === 0) C(x + q / 2, y + q / 2, q / 2 - 8, b); else if (m === 1) P(`M${x + 10} ${y + q - 10}h${q - 20}L${x + q / 2} ${y + 10}z`, b); else if (m === 2) R(x + 13, y + 13, q - 26, q - 26, b, 1, 12); else P(`M${x + 8} ${y + q / 2}a${q / 2 - 8} ${q / 2 - 8} 0 0 1 ${q - 16} 0z`, b);
  }
 } else if (k === "ciencias") {
  [0, 60, 120].forEach((g, i) => s += `<ellipse cx="260" cy="150" rx="215" ry="62" fill="none" stroke="${v[i]}" stroke-width="9" opacity=".75" transform="rotate(${g} 260 150)"/>`.replace("215", g ? "150" : "215"));
  C(260, 150, 44, v[5]); C(260, 150, 22, v[2]); C(472, 140, 17, v[3]); C(186, 24, 15, v[4]); C(340, 272, 16, v[0]);
 } else if (k === "idiomas") {
  const B = (x, y, w, h, c, l) => { R(x, y, w, h, c, .95, 26); P(l ? `M${x + 34} ${y + h - 6}l-14 38 48-34z` : `M${x + w - 34} ${y + h - 6}l14 38-48-34z`, c, 0, .95); };
  B(20, 60, 200, 110, v[0], 1); B(250, 20, 160, 92, v[3], 0); B(290, 150, 200, 104, v[2], 0); B(120, 200, 140, 66, v[1], 1);
  [[70, 115], [120, 115], [170, 115]].forEach(a => C(a[0], a[1], 12, "#fff")); P("M285 56h90M285 80h58", "#fff", 9); P("M326 186h128M326 214h84", "#fff", 9); P("M150 234h78", "#fff", 9);
 } else {
  P("M20 262C130 262 130 170 230 170S340 70 500 60", v[0], 26, .22); P("M20 262C130 262 130 170 230 170S340 70 500 60", v[0], 7);
  [[70, 256, 26, 2], [180, 188, 32, 1], [290, 158, 30, 3], [392, 86, 38, 4], [482, 60, 22, 5]].forEach(a => { C(a[0], a[1], a[2], v[a[3]], .96); C(a[0], a[1], a[2] * .38, "#fff", .92); });
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 300" width="1040" height="600">${s}</svg>`;
}

/* ---------- Tablas de datos comunes ---------- */
const TAREAS_COORD = [
 ["Diseño del proyecto con la asesoría de referencia", 2, "Inicio", "Borrador consensuado"],
 ["Elaboración del proyecto con todas las personas participantes", 2, "Inicio", "Proyecto grabado en Séneca"],
 ["Supervisión del desarrollo", 4, "Todo el curso", "Porcentaje de actuaciones realizadas"],
 ["Convocatoria de reuniones y actas", 3, "Todo el curso", "Actas grabadas en Séneca"],
 ["Evaluación de seguimiento", 2, "Seguimiento", "Formulario cumplimentado"],
 ["Memoria y evaluación final", 2, "Final", "Memoria cumplimentada"],
 ["Comunicación con la asesoría", 1, "Todo el curso", "Contactos realizados"]];
const MRCDD = {"1.1": "Comunicación organizativa", "1.2": "Participación, colaboración y coordinación profesional", "1.3": "Práctica reflexiva", "1.4": "Desarrollo profesional digital continuo", "1.5": "Protección de datos personales, privacidad, seguridad y bienestar digital",
 "2.1": "Búsqueda y selección de contenidos digitales", "2.2": "Creación y modificación de contenidos digitales", "2.3": "Protección, gestión y compartición de contenidos digitales", "3.1": "Enseñanza", "3.2": "Orientación y apoyo en el aprendizaje", "3.3": "Aprendizaje entre iguales", "3.4": "Aprendizaje autorregulado",
 "4.1": "Estrategias de evaluación", "4.2": "Analíticas y evidencias de aprendizaje", "4.3": "Retroalimentación y toma de decisiones", "5.1": "Accesibilidad e inclusión", "5.2": "Atención a las diferencias personales en el aprendizaje", "5.3": "Compromiso activo del alumnado con su propio aprendizaje",
 "6.1": "Alfabetización mediática y en el tratamiento de la información y de los datos", "6.2": "Comunicación, colaboración y ciudadanía digital", "6.3": "Creación de contenidos digitales", "6.4": "Uso responsable y bienestar digital", "6.5": "Resolución de problemas"};
const TIPOS = {alumnado: ["Alumnado", "#1558B0"], centro: ["Centro", "#A34700"], formativa: ["Formativa", "#6A1B9A"]};

/* Reparte un total de horas en proporción a unos pesos, en enteros que siempre suman el total */
function reparte(total, pesos) {
 const s = pesos.reduce((a, b) => a + b, 0) || 1, e = pesos.map(p => p * total / s), r = e.map(Math.floor); let f = total - r.reduce((a, b) => a + b, 0);
 e.map((x, i) => [x - r[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(p => { if (f-- > 0) r[p[1]]++; }); return r;
}

/* ---------- Modelo del proyecto ---------- */
function proyecto(P, N) {
 const ia = P.ia || {}, T = TEMAS[P.tema] || TEMAS.general, col = i => T.c[i % T.c.length], B = [], gt = P.modalidad === "gt";
 const V = (path, x) => ({x: hay(x) ? String(x) : HUECO, path: "ia." + path});
 const parrafos = (path, v) => { const l = arr(v); if (!l.length) B.push({t: "p", ...V(path + ".0", "")}); l.forEach((x, i) => B.push({t: "p", ...V(`${path}.${i}`, x)})); };
 let n = 0; const H = x => { n++; B.push({t: "h2", n, x, c: col(n - 1)}); };
 const obj = arr(ia.objetivos), c = P.centro || {};
 const horas = +P.horas || 0, horasC = +P.horasCoord || 0;

 B.push({t: "h2", n: "★", x: "Datos generales", c: "#1B2A4A"});
 B.push({t: "table", w: [30, 70], head: null, rows: [
  ["Centro", [c.nombre, c.codigo && `(${c.codigo})`].filter(Boolean).join(" ") || HUECO], ["Localidad", [c.localidad, c.provincia].filter(Boolean).join(", ") || HUECO],
  ...(hay(P.otrosCentros) ? [["Otros centros participantes", P.otrosCentros]] : []),
  ["Centro del Profesorado", P.cep || HUECO], ["Modalidad", (gt ? "Grupo de Trabajo" : "Formación en Centro") + (P.continuidad ? " · Continuación" + (hay(P.codigoOrigen) ? ` de la actividad ${P.codigoOrigen}` : "") : " · Nueva creación")],
  ["Código de la actividad", P.codigo || "Pendiente"], ["Coordinación", P.coordinacion || HUECO], ["Participantes", P.nPart ? String(P.nPart) + (!gt && P.nClaustro ? ` de ${P.nClaustro} docentes del centro (${Math.round(P.nPart / P.nClaustro * 100)} %)` : "") : HUECO],
  ["Horas", `${horas || "—"} por participante · ${horasC || "—"} de coordinación` + (gt && P.cualitativa ? " · Con valoración cualitativa" : "")]].map(f => [{x: f[0], b: 1}, f[1]])});

 const S = {
  partida() {
   const p = ia.partida || {};
   B.push({t: "card", c: col(0), titulo: "Mejora que se quiere conseguir", ...V("partida.mejora", p.mejora)});
   parrafos("partida.texto", p.texto);
   if (arr(p.evidencias).length) { B.push({t: "h3", x: "Qué dicen los datos"}); B.push({t: "table", w: [68, 32], c: "#1B2A4A", head: ["Resultado", "Fuente"], rows: arr(p.evidencias).map((x, i) => [V(`partida.evidencias.${i}.dato`, x.dato), V(`partida.evidencias.${i}.fuente`, x.fuente)])}); }
   if (arr(p.necesidades).length) { B.push({t: "h3", x: "Qué necesita el profesorado"}); B.push({t: "ul", items: arr(p.necesidades).map((x, i) => V("partida.necesidades." + i, x))}); }
   if (arr(p.proyectoEducativo).length) { B.push({t: "h3", x: "Partes del Plan de Centro en las que se interviene"}); B.push({t: "ul", items: arr(p.proyectoEducativo).map((x, i) => V("partida.proyectoEducativo." + i, x))}); }
  },
  finalidad() {
   const f = ia.finalidad || {}; parrafos("finalidad.texto", f.texto);
   if (arr(f.claves).length) B.push({t: "grid", cols: Math.min(3, arr(f.claves).length), items: arr(f.claves).map((k, i) => ({tt: V(`finalidad.claves.${i}.t`, k.t), d: V(`finalidad.claves.${i}.d`, k.d), c: col(i + 1)}))});
   if (hay(f.innovaciones)) B.push({t: "card", c: col(1), titulo: "Qué es nuevo en el centro", ...V("finalidad.innovaciones", f.innovaciones)});
  },
  objetivos() {
   if (!obj.length) B.push({t: "p", x: HUECO});
   obj.forEach((o, i) => { B.push({t: "card", c: col(i), titulo: "Objetivo " + (i + 1), ...V(`objetivos.${i}.texto`, o.texto), extra: hay(o.resultado) ? {titulo: "Resultado esperado", ...V(`objetivos.${i}.resultado`, o.resultado)} : null}); });
   if (gt) S.actuaciones(1);
  },
  actuaciones(dentro) {
   if (dentro) B.push({t: "h3", x: "Plan de trabajo"});
   if (hay(P.cursosGrupos)) B.push({t: "note", x: "Cursos y grupos en los que se aplica: " + P.cursosGrupos});
   if (!obj.length) B.push({t: "p", x: HUECO});
   obj.forEach((o, i) => {
    B.push({t: "obj", n: i + 1, c: col(i), ...V(`objetivos.${i}.texto`, o.texto)});
    B.push({t: "table", pega: 1, w: [38, 30, 17, 15], c: "#1B2A4A", head: ["Actuación", "Indicador y evidencia", "Responsables", "Calendario"], rows: arr(o.actuaciones).map((a, j) => { const q = `objetivos.${i}.actuaciones.${j}.`; return [{...V(q + "texto", a.texto), tag: TIPOS[a.tipo] || null}, {...V(q + "indicador", a.indicador), mas: hay(a.evidencia) ? {pre: "Evidencia: ", ...V(q + "evidencia", a.evidencia)} : null}, V(q + "responsables", a.responsables), V(q + "calendario", a.calendario)]; })});
   });
  },
  repercusion() {
   const r = ia.repercusion || {}; parrafos("repercusion.texto", r.texto);
   if (arr(r.puntos).length) B.push({t: "grid", cols: Math.min(3, arr(r.puntos).length), items: arr(r.puntos).map((k, i) => ({tt: V(`repercusion.puntos.${i}.t`, k.t), d: V(`repercusion.puntos.${i}.d`, k.d), c: col(i + 1)}))});
  },
  metodologia() {
   const m = ia.metodologia || {}; parrafos("metodologia.texto", m.texto);
   if (arr(m.formas).length) B.push({t: "grid", cols: 2, items: arr(m.formas).map((k, i) => ({tt: V(`metodologia.formas.${i}.t`, k.t), d: V(`metodologia.formas.${i}.d`, k.d), c: col(i)}))});
  },
  compromisos() {
   const k = ia.compromisos || {}, bl = arr(k.bloques).slice(0, 5); parrafos("compromisos.texto", k.texto);
   if (gt || obj.some(o => hay(o.compromiso))) B.push({t: "table", w: [50, 50], c: "#1B2A4A", head: ["Objetivo", "A qué se compromete cada participante"], rows: obj.map((o, i) => [{x: `${i + 1}. ${o.texto || HUECO}`}, V(`objetivos.${i}.compromiso`, o.compromiso)])});
   if (bl.length && horas) {
    const pes = bl.map(b => +b.horas > 0 ? +b.horas : 1), hp = reparte(horas, pes), hc = horasC ? Math.min(horasC, Math.max(6, Math.round(horasC * .4))) : 0, hq = reparte(Math.max(0, horasC - hc), pes);
    B.push({t: "h3", x: "Reparto de horas"});
    B.push({t: "ul", items: bl.map((b, i) => ({pre: `T${i + 1}. `, ...V(`compromisos.bloques.${i}.t`, b.t)}))});
    const nom = arr(P.nombres).filter(hay), tot = Math.min(60, Math.max(nom.length, (+P.nPart || 2) - 1, 1)), an = [40 - 0, ...bl.map(() => 60 / (bl.length + 2)), 60 / (bl.length + 2), 60 / (bl.length + 2)];
    const filas = [[{x: hay(P.coordinacion) ? P.coordinacion + " (coordinación)" : "Coordinación", b: 1}, ...hq.map(h => ({x: String(h), al: 1})), {x: String(hc), al: 1}, {x: String(horasC), al: 1, b: 1}]];
    for (let i = 0; i < tot; i++) filas.push([nom[i] || "\u00a0", ...hp.map(h => ({x: String(h), al: 1})), {x: "–", al: 1}, {x: String(horas), al: 1, b: 1}]);
    B.push({t: "table", w: an, c: "#1B2A4A", head: ["Participante", ...bl.map((_, i) => "T" + (i + 1)), "Coord.", "Total"], rows: filas});
    const ht = reparte(hc, TAREAS_COORD.map(f => f[1]));
    B.push({t: "h3", x: "Tareas de coordinación"});
    B.push({t: "table", w: [44, 10, 18, 28], c: "#1B2A4A", head: ["Tarea", "Horas", "Momento", "Indicador"], rows: TAREAS_COORD.map((f, i) => [f[0], {x: String(ht[i]), al: 1}, f[2], f[3]])});
   }
  },
  difusion() {
   const d = ia.difusion || {}; parrafos("difusion.texto", d.texto);
   if (arr(d.acciones).length) B.push({t: "ul", items: arr(d.acciones).map((x, i) => V("difusion.acciones." + i, x))});
   if (hay(P.herramienta) || hay(P.difusion)) B.push({t: "table", w: [40, 60], c: "#1B2A4A", head: ["Para qué", "Medio"], rows: [...(hay(P.herramienta) ? [["Repositorio y comunicación del grupo", P.herramienta]] : []), ...(hay(P.difusion) ? [["Difusión a la comunidad educativa", P.difusion]] : [])]});
  },
  evaluacion() {
   const e = ia.evaluacion || {};
   B.push({t: "grid", cols: 3, items: [["inicial", "Al empezar"], ["seguimiento", "A mitad de curso"], ["final", "Al terminar"]].map((k, i) => ({tt: {x: k[1]}, d: V("evaluacion." + k[0], e[k[0]]), c: col(i)}))});
   B.push({t: "h3", x: "Qué se mira en cada objetivo"});
   B.push({t: "table", w: [36, 38, 26], c: "#1B2A4A", head: ["Objetivo", "Indicadores", "Evidencias"], rows: obj.map((o, i) => [`${i + 1}. ${o.texto || HUECO}`, arr(o.actuaciones).map(a => a.indicador).filter(hay).map(x => "• " + x).join("\n") || HUECO, arr(o.actuaciones).map(a => a.evidencia).filter(hay).map(x => "• " + x).join("\n") || HUECO])});
   if (arr(e.instrumentos).length) { B.push({t: "h3", x: "Instrumentos"}); B.push({t: "pills", items: arr(e.instrumentos).map(String)}); }
  }
 };
 const orden = (N.apartados || []).slice(), puestos = new Set(orden.map(a => a.k));
 orden.forEach(a => {
  H(a.t);
  if (S[a.k]) S[a.k]();
  else { const x = (ia.extras || {})[a.k] || {}; parrafos(`extras.${a.k}.texto`, x.texto); if (arr(x.puntos).length) B.push({t: "ul", items: arr(x.puntos).map((y, i) => V(`extras.${a.k}.puntos.${i}`, y))}); }
 });
 if (!puestos.has("difusion") && ia.difusion) { H("Plan de difusión"); S.difusion(); }
 if (!puestos.has("metodologia") && ia.metodologia) { H("Cómo va a trabajar el grupo"); S.metodologia(); }
 // del plan de mejora al aula
 if (obj.length) {
  H("Del plan de mejora al aula");
  B.push({t: "note", x: "Cada objetivo nace de una propuesta de mejora y termina en algo que se ve en el aula."});
  B.push({t: "table", w: [27, 27, 27, 19], c: "#1B2A4A", head: ["Propuesta de mejora", "Objetivo", "Qué se verá en el aula", "Cómo se sabrá"], rows: obj.map((o, i) => { const a = arr(o.actuaciones).find(z => z.tipo === "alumnado") || arr(o.actuaciones)[0] || {}; return [V(`objetivos.${i}.mejora`, o.mejora), o.texto || HUECO, a.texto || HUECO, a.indicador || HUECO]; })});
 }
 H("Recursos y apoyos");
 parrafos("recursos.texto", (ia.recursos || {}).texto);
 const ap = arr((ia.recursos || {}).apoyos);
 B.push({t: "h3", x: "Formación externa que se solicita"});
 B.push({t: "table", w: [60, 15, 25], c: "#1B2A4A", head: ["Temática", "Horas", "Objetivo"], rows: ap.length ? ap.map((a, i) => [V(`recursos.apoyos.${i}.tema`, a.tema), {...V(`recursos.apoyos.${i}.horas`, a.horas), al: 1}, V(`recursos.apoyos.${i}.objetivo`, a.objetivo)]) : [["\u00a0", "\u00a0", "\u00a0"], ["\u00a0", "\u00a0", "\u00a0"]]});
 B.push({t: "h3", x: "Bibliografía que se solicita en préstamo"});
 B.push({t: "table", w: [40, 60], c: "#1B2A4A", head: ["Autoría", "Título"], rows: [["\u00a0", "\u00a0"], ["\u00a0", "\u00a0"], ["\u00a0", "\u00a0"]]});
 if (gt && P.cualitativa) {
  H("Valoración cualitativa");
  B.push({t: "note", x: `Se solicita la valoración cualitativa. Hay que cumplir al menos ${(N.datos.cual_min || {}).v || "—"} de estos requisitos y justificarlo en la memoria.`});
  const q = arr(ia.cualitativa); B.push({t: "table", w: [38, 62], c: "#1B2A4A", head: ["Requisito", "Cómo se cumplirá"], rows: q.length ? q.map((x, i) => [{x: x.requisito || HUECO, b: 1}, V(`cualitativa.${i}.como`, x.como)]) : arr(N.cualitativos).map(x => [{x: x.t, b: 1}, HUECO])});
 }
 const dd = arr(ia.mrcdd).filter(m => MRCDD[String(m.codigo).trim()]);
 if (P.mrcdd && dd.length) {
  H("Competencia digital docente");
  B.push({t: "note", x: "Competencias del Marco de Referencia de la Competencia Digital Docente que se trabajan. La asesoría concretará el nivel y los indicadores."});
  B.push({t: "table", w: [40, 60], c: "#1B2A4A", head: ["Competencia", "Cómo se trabaja"], rows: arr(ia.mrcdd).map((m, i) => MRCDD[String(m.codigo).trim()] ? [{x: `${m.codigo} ${MRCDD[String(m.codigo).trim()]}`, b: 1}, V(`mrcdd.${i}.como`, m.como)] : null).filter(Boolean)});
 }
 return {portada: {kicker: gt ? "Grupo de Trabajo" : "Formación en Centro", clase: "Proyecto", titulo: hay(P.titulo) ? P.titulo : (ia.titulo || HUECO), sub: ia.subtitulo || "", subpath: "ia.subtitulo", centro: c.nombre || HUECO, lugar: [c.localidad, c.provincia].filter(Boolean).join(" · "), coord: P.coordinacion || "", curso: P.curso, cep: P.cep || "", tema: P.tema}, bloques: B, tema: P.tema, pie: `${hay(P.titulo) ? P.titulo : (ia.titulo || "Proyecto")} · ${gt ? "Grupo de Trabajo" : "Formación en Centro"} ${P.curso}`};
}

/* ---------- HTML ---------- */
const rico = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\[Completar[^\]]*\]/g, m => `<mark>${m}</mark>`).replace(/\n/g, "<br>");
let editable = false;
const E = o => { if (typeof o === "string" || typeof o === "number") return rico(o); const h = rico(o.x); return (o.pre ? `<b>${esc(o.pre)}</b>` : "") + (editable && o.path ? `<span class="ed" contenteditable="true" spellcheck="true" role="textbox" aria-label="Texto que puedes cambiar" data-path="${esc(o.path)}">${h}</span>` : h); };
const tinte = (c, a) => { const n = parseInt(c.slice(1), 16), m = k => Math.round(((n >> k) & 255) * a + 255 * (1 - a)).toString(16).padStart(2, "0"); return "#" + m(16) + m(8) + m(0); };
function celda(o, tag, w) {
 if (typeof o !== "object") o = {x: o};
 return `<${tag}${w ? ` style="width:${w}%"` : ""}${o.al ? ' class="num"' : ""}>${o.tag ? `<span class="tag" style="background:${o.tag[1]}">${o.tag[0]}</span><br>` : ""}${o.b ? "<b>" : ""}${E(o)}${o.b ? "</b>" : ""}${o.mas ? `<div class="mas">${E(o.mas)}</div>` : ""}</${tag}>`;
}
function bloqueHTML(b) {
 switch (b.t) {
  case "h2": return `<h2><span class="n" style="background:${b.c}">${esc(b.n)}</span>${esc(b.x)}</h2>`;
  case "h3": return `<h3>${esc(b.x)}</h3>`;
  case "p": return `<p>${E(b)}</p>`;
  case "note": return `<p class="note">${rico(b.x)}</p>`;
  case "ul": return `<ul>${b.items.map(i => `<li>${E(i)}</li>`).join("")}</ul>`;
  case "pills": return `<p class="pills">${b.items.map(i => `<span>${rico(i)}</span>`).join(" ")}</p>`;
  case "card": return `<div class="card" style="border-color:${b.c};background:${tinte(b.c, .07)}"><b class="tt" style="color:${b.c}">${esc(b.titulo)}</b><div>${E(b)}</div>${b.extra ? `<div class="ex"><b>${esc(b.extra.titulo)}:</b> ${E(b.extra)}</div>` : ""}</div>`;
  case "grid": return `<div class="grid g${b.cols}">${b.items.map(i => `<div style="background:${tinte(i.c, .1)}"><b class="tt" style="color:${i.c}">${E(i.tt)}</b><div>${E(i.d)}</div></div>`).join("")}</div>`;
  case "obj": return `<div class="obj" style="background:${b.c}"><small>Objetivo ${b.n}</small>${rico(b.x)}</div>`;
  case "table": return `<table class="${b.pega ? "pega" : ""}">${b.head ? `<thead><tr>${b.head.map((h, i) => `<th style="width:${b.w[i]}%">${esc(h)}</th>`).join("")}</tr></thead>` : ""}<tbody>${b.rows.map(f => `<tr>${f.map((c, i) => celda(c, "td", b.head ? 0 : b.w[i])).join("")}</tr>`).join("")}</tbody></table>`;
 }
 return "";
}
function html(D, ed) {
 editable = !!ed; const T = TEMAS[D.tema] || TEMAS.general, p = D.portada;
 const barra = `<div class="barra">${T.v.map(c => `<i style="background:${c}"></i>`).join("")}</div>`;
 const por = p ? `<section class="portada" style="background:${T.f}"><i class="bl" style="background:${T.v[5]};width:110mm;height:110mm;top:-38mm;right:-32mm"></i><i class="bl" style="background:${T.v[2]};width:70mm;height:70mm;bottom:-22mm;left:-20mm"></i>
  <div class="k">${esc(p.kicker)}${p.cep ? " · " + esc(p.cep) : ""}</div><div class="k2">${esc(p.clase)} · Curso ${esc(p.curso)}</div>
  <h1 style="color:${T.c[0]};font-size:${p.titulo.length > 60 ? 25 : p.titulo.length > 34 ? 32 : 42}pt">${esc(p.titulo)}</h1><p class="s">${E({x: p.sub || " ", path: p.subpath})}</p>
  <div class="mot">${motivo(p.tema)}</div>
  <div class="pp"><div><b>${esc(p.centro)}</b><br>${esc(p.lugar)}</div>${p.coord ? `<div class="r"><small>Coordinación</small><br><b>${esc(p.coord)}</b></div>` : ""}</div></section>` : `${barra}<div class="cab"><small>${esc(D.cab[0])}</small><h1 style="color:${T.c[0]}">${esc(D.cab[1])}</h1><p>${esc(D.cab[2])}</p></div>`;
 // el objetivo y su tabla no se separan al imprimir
 let s = "", B = D.bloques; for (let i = 0; i < B.length; i++) { if (B[i].t === "obj" && B[i + 1] && B[i + 1].pega) { s += `<div class="junto">${bloqueHTML(B[i])}${bloqueHTML(B[++i])}</div>`; } else s += bloqueHTML(B[i]); }
 editable = false;
 return por + `<section class="cuerpo">${p ? barra : ""}${s}</section>`;
}

/* ---------- Word ---------- */
async function png(svg, w, h) {
 const u = URL.createObjectURL(new Blob([svg], {type: "image/svg+xml"}));
 try { const im = new Image(); await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = u; }); const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(im, 0, 0, w, h); return new Uint8Array(await (await new Promise(r => c.toBlob(r, "image/png"))).arrayBuffer()); } finally { URL.revokeObjectURL(u); }
}
async function word(D) {
 const d = window.docx, T = TEMAS[D.tema] || TEMAS.general, FUENTE = "Calibri", NAVY = "1B2A4A", AN = 9978, h6 = c => c.replace("#", "");
 const R = (s, o = {}) => { const out = []; String(s == null ? "" : s).split(/(\*\*.+?\*\*|\[Completar[^\]]*\]|\n)/).forEach(t => { if (!t) return; if (t === "\n") out.push(new d.TextRun({break: 1, text: ""})); else if (/^\*\*/.test(t)) out.push(new d.TextRun({...o, text: t.slice(2, -2), bold: true})); else if (/^\[Completar/.test(t)) out.push(new d.TextRun({...o, text: t, color: "7A4B00", shading: {type: d.ShadingType.CLEAR, fill: "FFE9A8"}})); else out.push(new d.TextRun({...o, text: t})); }); return out.length ? out : [new d.TextRun("")]; };
 const val = o => typeof o === "object" ? o : {x: o}, runs = (o, q = {}) => [...(o.pre ? [new d.TextRun({...q, text: o.pre, bold: true})] : []), ...R(o.x, q)];
 const PA = (ch, o = {}) => new d.Paragraph({children: ch, spacing: {after: 110, line: 276}, ...o});
 const nada = {style: d.BorderStyle.NONE, size: 0, color: "FFFFFF"}, sinB = {top: nada, bottom: nada, left: nada, right: nada, insideHorizontal: nada, insideVertical: nada};
 const lin = {style: d.BorderStyle.SINGLE, size: 4, color: "DDE4EC"};
 const mar = {top: 70, bottom: 70, left: 110, right: 110};
 const tabla = (w, filas, bor) => new d.Table({width: {size: AN, type: d.WidthType.DXA}, columnWidths: w, layout: d.TableLayoutType.FIXED, borders: bor, rows: filas});
 const sep = () => new d.Paragraph({children: [], spacing: {after: 60, line: 120}});
 const out = []; let cabObj = null;
 const anchos = w => { const s = w.reduce((a, b) => a + b, 0), r = w.map(x => Math.floor(x / s * AN)); r[0] += AN - r.reduce((a, b) => a + b, 0); return r; };
 D.bloques.forEach(b => {
  if (b.t === "h2") out.push(new d.Paragraph({heading: d.HeadingLevel.HEADING_1, keepNext: true, spacing: {before: 320, after: 130}, children: [new d.TextRun({text: ` ${b.n} `, color: "FFFFFF", bold: true, size: 26, font: b.n === "★" ? "Segoe UI Symbol" : FUENTE, shading: {type: d.ShadingType.CLEAR, fill: h6(b.c)}}), new d.TextRun({text: "  " + b.x})]}));
  else if (b.t === "h3") out.push(new d.Paragraph({heading: d.HeadingLevel.HEADING_2, keepNext: true, spacing: {before: 200, after: 90}, children: [new d.TextRun(b.x)]}));
  else if (b.t === "p") out.push(PA(runs(b)));
  else if (b.t === "note") out.push(PA(R(b.x, {size: 19, color: "546778"}), {keepNext: true}));
  else if (b.t === "ul") b.items.forEach(i => out.push(PA(runs(val(i)), {numbering: {reference: "vi", level: 0}, spacing: {after: 50, line: 270}})));
  else if (b.t === "pills") out.push(PA(R(b.items.join("  ·  "))));
  else if (b.t === "card") {
   const ch = [PA([new d.TextRun({text: b.titulo, bold: true, color: h6(b.c)})], {keepNext: true, spacing: {after: 30}}), PA(runs(b), {spacing: {after: b.extra ? 60 : 0, line: 270}})];
   if (b.extra) ch.push(PA([new d.TextRun({text: b.extra.titulo + ": ", bold: true}), ...R(b.extra.x)], {spacing: {after: 0, line: 270}}));
   out.push(tabla([AN], [new d.TableRow({cantSplit: true, children: [new d.TableCell({width: {size: AN, type: d.WidthType.DXA}, margins: {top: 100, bottom: 100, left: 170, right: 170}, shading: {type: d.ShadingType.CLEAR, fill: h6(tinte(b.c, .07))}, borders: {top: nada, bottom: nada, right: nada, left: {style: d.BorderStyle.SINGLE, size: 36, color: h6(b.c)}}, children: ch})]})], sinB), sep());
  } else if (b.t === "grid") {
   const w = anchos(Array(b.cols).fill(1)), filas = [];
   for (let i = 0; i < b.items.length; i += b.cols) { const g = b.items.slice(i, i + b.cols); while (g.length < b.cols) g.push(null);
    filas.push(new d.TableRow({cantSplit: true, children: g.map((k, j) => new d.TableCell({width: {size: w[j], type: d.WidthType.DXA}, margins: {top: 100, bottom: 100, left: 130, right: 130}, borders: {top: {style: d.BorderStyle.SINGLE, size: 24, color: "FFFFFF"}, bottom: {style: d.BorderStyle.SINGLE, size: 24, color: "FFFFFF"}, left: {style: d.BorderStyle.SINGLE, size: 24, color: "FFFFFF"}, right: {style: d.BorderStyle.SINGLE, size: 24, color: "FFFFFF"}}, shading: k ? {type: d.ShadingType.CLEAR, fill: h6(tinte(k.c, .1))} : undefined, children: k ? [PA(R(k.tt.x, {bold: true, color: h6(k.c)}), {spacing: {after: 30}}), PA(runs(k.d, {size: 20}), {spacing: {after: 0, line: 260}})] : [new d.Paragraph("")]}))})); }
   out.push(tabla(w, filas, sinB), sep());
  } else if (b.t === "obj") {
   cabObj = b;   // va como primera fila de su tabla, para que no se separen
  } else if (b.t === "table") {
   const w = anchos(b.w), filas = [];
   if (b.pega && cabObj) { const o = cabObj; cabObj = null; filas.push(new d.TableRow({cantSplit: true, children: [new d.TableCell({columnSpan: w.length, width: {size: AN, type: d.WidthType.DXA}, margins: {top: 90, bottom: 90, left: 150, right: 150}, shading: {type: d.ShadingType.CLEAR, fill: h6(o.c)}, children: [PA([new d.TextRun({text: "OBJETIVO " + o.n, size: 16, bold: true, color: "FFFFFF"})], {keepNext: true, spacing: {after: 20}}), PA(R(o.x, {bold: true, color: "FFFFFF"}), {keepNext: true, spacing: {after: 0}})]})]})); }
   if (b.head) filas.push(new d.TableRow({tableHeader: !b.pega, cantSplit: true, children: b.head.map((x, i) => new d.TableCell({width: {size: w[i], type: d.WidthType.DXA}, margins: mar, shading: {type: d.ShadingType.CLEAR, fill: NAVY}, children: [PA([new d.TextRun({text: x, bold: true, color: "FFFFFF", size: 19})], {keepNext: true, spacing: {after: 0}})]}))}));
   b.rows.forEach((f, r) => filas.push(new d.TableRow({cantSplit: true, children: f.map((c, i) => { const o = val(c), ch = []; if (o.tag) ch.push(PA([new d.TextRun({text: ` ${o.tag[0]} `, bold: true, color: "FFFFFF", size: 16, shading: {type: d.ShadingType.CLEAR, fill: h6(o.tag[1])}})], {spacing: {after: 40}})); ch.push(PA(runs(o, {size: 19, ...(o.b ? {bold: true} : {})}), {keepNext: r === 0 && b.rows.length > 1, alignment: o.al ? d.AlignmentType.CENTER : d.AlignmentType.LEFT, spacing: {after: 0, line: 252}})); if (o.mas) ch.push(PA(runs(o.mas, {size: 18, color: "46586B"}), {spacing: {before: 50, after: 0, line: 250}})); return new d.TableCell({width: {size: w[i], type: d.WidthType.DXA}, margins: mar, shading: r % 2 ? {type: d.ShadingType.CLEAR, fill: "F6F8FB"} : undefined, children: ch}); })})));
   out.push(tabla(w, filas, {top: lin, bottom: lin, left: nada, right: nada, insideHorizontal: lin, insideVertical: nada}), sep());
  }
 });
 const p = D.portada, secs = [], pag = {size: {width: 11906, height: 16838}}, pie = new d.Footer({children: [new d.Paragraph({tabStops: [{type: d.TabStopType.RIGHT, position: AN}], children: [new d.TextRun({text: D.pie, size: 16, color: "5F7285"}), new d.TextRun({text: "\t", size: 16}), new d.TextRun({children: [d.PageNumber.CURRENT], size: 16, color: "5F7285"})]})]});
 const cab = new d.Header({children: [tabla(anchos(Array(6).fill(1)), [new d.TableRow({height: {value: 90, rule: d.HeightRule.EXACT}, children: T.v.map(c => new d.TableCell({shading: {type: d.ShadingType.CLEAR, fill: h6(c)}, children: [new d.Paragraph({spacing: {line: 20, lineRule: d.LineRuleType.EXACT}, children: []})]}))})], sinB), new d.Paragraph("")]});
 if (p) {
  const img = await png(motivo(p.tema), 1560, 900), L = p.titulo.length;
  secs.push({properties: {page: {...pag, margin: {top: 1200, bottom: 900, left: 1134, right: 1134}}}, children: [
   PA([new d.TextRun({text: (p.kicker + (p.cep ? " · " + p.cep : "")).toUpperCase(), bold: true, color: "546778", size: 22, characterSpacing: 30})], {spacing: {after: 40}}),
   PA([new d.TextRun({text: `${p.clase} · Curso ${p.curso}`, color: "546778", size: 22})], {spacing: {after: 900}}),
   new d.Paragraph({spacing: {after: 200, line: 240}, children: [new d.TextRun({text: p.titulo, bold: true, color: h6(T.c[0]), size: L > 60 ? 54 : L > 34 ? 68 : 88})]}),
   PA(R(p.sub, {size: 26, color: "3E5063"}), {spacing: {after: 700, line: 300}}),
   new d.Paragraph({spacing: {before: 300, after: L > 60 ? 900 : 1900}, children: [new d.ImageRun({type: "png", data: img, transformation: {width: 620, height: 358}, altText: {title: "Portada", description: "Ilustración geométrica de portada", name: "portada"}})]}),
   tabla([AN / 2, AN / 2], [new d.TableRow({children: [new d.TableCell({borders: {top: nada, bottom: nada, left: nada, right: nada}, children: [PA([new d.TextRun({text: p.centro, bold: true, size: 28})], {spacing: {after: 20}}), PA([new d.TextRun({text: p.lugar, color: "546778"})])]}), new d.TableCell({borders: {top: nada, bottom: nada, left: nada, right: nada}, children: p.coord ? [PA([new d.TextRun({text: "COORDINACIÓN", size: 16, color: "546778"})], {alignment: d.AlignmentType.RIGHT, spacing: {after: 20}}), PA([new d.TextRun({text: p.coord, bold: true})], {alignment: d.AlignmentType.RIGHT})] : [new d.Paragraph("")]})]})], sinB)]});
 } else out.unshift(PA([new d.TextRun({text: D.cab[0].toUpperCase(), bold: true, size: 18, color: "546778"})], {spacing: {after: 20}}), new d.Paragraph({spacing: {after: 40}, children: [new d.TextRun({text: D.cab[1], bold: true, size: 40, color: h6(T.c[0])})]}), PA([new d.TextRun({text: D.cab[2], color: "546778"})], {spacing: {after: 200}}));
 secs.push({properties: {page: {...pag, margin: {top: 1000, bottom: 900, left: 964, right: 964, header: 400, footer: 400}, ...(p ? {pageNumbers: {start: 1}} : {})}}, headers: {default: cab}, footers: {default: pie}, children: out});
 const doc = new d.Document({creator: "Formacep", title: D.pie, language: {value: "es-ES"}, styles: {default: {document: {run: {font: FUENTE, size: 22, color: NAVY, language: {value: "es-ES"}}}, heading1: {run: {font: FUENTE, size: 30, bold: true, color: NAVY}}, heading2: {run: {font: FUENTE, size: 24, bold: true, color: NAVY}}}}, numbering: {config: [{reference: "vi", levels: [{level: 0, format: d.LevelFormat.BULLET, text: "•", alignment: d.AlignmentType.LEFT, style: {paragraph: {indent: {left: 380, hanging: 240}}}}]}]}, sections: secs});
 return d.Packer.toBlob(doc);
}
window.Doc = {proyecto, html, word, motivo, TEMAS, MRCDD, HUECO, esc, rico, arr, hay, reparte, tinte};
})();
