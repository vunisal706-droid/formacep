/* Normativa incluida en la app. La asesoría puede sustituirla desde «Rincón de la asesoría»; esta queda siempre de reserva. */
window.NORMATIVA_BASE = {
 fc: {
  modalidad: "fc", curso: "2026/2027", fecha: "3 de septiembre de 2026",
  nombre: "Instrucciones de 3 de septiembre de 2026 para el desarrollo de las actividades de Formación en Centro",
  url: "https://www.juntadeandalucia.es/educacion/portales/profesorado/formacion-del-profesorado",
  datos: {
   min_pct: {e: "Profesorado mínimo del centro (%)", v: 30, p: 3},
   min_pct_red: {e: "Mínimo en la Red de competencia lectora o matemática (%)", v: 20, p: 3},
   part_min: {e: "Horas mínimas por participante", v: 30, p: 9},
   part_max: {e: "Horas máximas por participante", v: 80, p: 9},
   coord_min: {e: "Horas mínimas de coordinación", v: 40, p: 9},
   coord_max: {e: "Horas máximas de coordinación", v: 90, p: 9},
   ext_max: {e: "Horas máximas de formación externa", v: 12, p: 7}
  },
  plazos: [
   {k: "solicitud", e: "Presentar la propuesta en Séneca", f: "24/09", quien: "Coordinación", p: 4},
   {k: "aceptacion", e: "El CEP acepta la propuesta", f: "10/10", quien: "CEP", p: 4},
   {k: "proyecto", e: "Proyecto y compromisos en Séneca", f: "10/11", quien: "Coordinación y participantes", p: 5},
   {k: "aprobacion", e: "El CEP aprueba el proyecto", f: "14/11", quien: "CEP", p: 5},
   {k: "altas", e: "Último día para incorporar profesorado nuevo (con anexo)", f: "31/01", quien: "Coordinación", p: 5},
   {k: "seguimiento", e: "Formulario de seguimiento", f: "15/03", quien: "Coordinación", p: 6},
   {k: "memoria", e: "Memoria final y encuesta", f: "31/05", quien: "Coordinación y participantes", p: 6}
  ],
  apartados: [
   {k: "partida", t: "Situación de partida", p: 5},
   {k: "finalidad", t: "Finalidad del proyecto", p: 5},
   {k: "objetivos", t: "Objetivos y resultados esperados", p: 5},
   {k: "metodologia", t: "Estrategias y metodologías de trabajo colaborativo", p: 5},
   {k: "actuaciones", t: "Actuaciones en el aula o en el centro", p: 5},
   {k: "compromisos", t: "Compromisos individuales", p: 5},
   {k: "evaluacion", t: "Procedimientos, indicadores e instrumentos de valoración", p: 5}
  ],
  requisitos: [
   {t: "Nace de la autoevaluación del centro y tiene intención de cambio e innovación.", p: 11},
   {t: "Forma parte del Plan de Formación y está incluido en el Plan de Centro.", p: 11},
   {t: "Se ha informado al Claustro y al Consejo Escolar.", p: 11},
   {t: "Incluye actuaciones concretas en el aula y en el centro para mejorar los resultados del alumnado.", p: 11},
   {t: "Quien coordina no coordina otra actividad de autoformación. Cada docente participa, como máximo, en dos.", p: 9},
   {t: "Si trata sobre inteligencia artificial, solo se usan herramientas autorizadas y nunca datos de menores.", p: 0}
  ],
  cualitativos: [],
  notas: [
   {t: "El CEP no asigna dotación económica al centro.", p: 7},
   {t: "Si es continuación, se mantiene el mismo título y se indica el código de la actividad del curso anterior.", p: 4}
  ]
 },
 gt: {
  modalidad: "gt", curso: "2026/2027", fecha: "3 de septiembre de 2026",
  nombre: "Instrucciones de 3 de septiembre de 2026 para el desarrollo de Grupos de Trabajo",
  url: "https://www.juntadeandalucia.es/educacion/portales/profesorado/formacion-del-profesorado",
  datos: {
   min_per: {e: "Participantes, mínimo", v: 3, p: 3},
   max_per: {e: "Participantes, máximo sin autorización", v: 10, p: 3},
   part_min: {e: "Horas que debe poder completar cada participante", v: 20, p: 5},
   part_max: {e: "Horas máximas por participante", v: 20, p: 8},
   coord_max: {e: "Horas máximas de coordinación", v: 30, p: 8},
   part_max_cual: {e: "Horas máximas por participante, con valoración cualitativa", v: 30, p: 8},
   coord_max_cual: {e: "Horas máximas de coordinación, con valoración cualitativa", v: 40, p: 8},
   cual_min: {e: "Requisitos que cumplir para la valoración cualitativa", v: 4, p: 6}
  },
  plazos: [
   {k: "solicitud", e: "Presentar la propuesta en Séneca", f: "24/09", quien: "Coordinación", p: 4},
   {k: "aceptacion", e: "El CEP comunica la aceptación", f: "30/09", quien: "CEP", p: 4},
   {k: "proyecto", e: "Proyecto en Séneca. Después no se admiten participantes", f: "30/10", quien: "Coordinación", p: 4},
   {k: "aprobacion", e: "El CEP aprueba el grupo", f: "10/11", quien: "CEP", p: 12},
   {k: "seguimiento", e: "Formulario de seguimiento", f: "15/03", quien: "Coordinación", p: 5},
   {k: "memoria", e: "Memoria final y encuesta", f: "31/05", quien: "Coordinación y participantes", p: 5}
  ],
  apartados: [
   {k: "partida", t: "Situación de partida", p: 4},
   {k: "objetivos", t: "Objetivos formativos", p: 4},
   {k: "repercusion", t: "Repercusión esperada", p: 4},
   {k: "compromisos", t: "Compromiso individual en relación con cada objetivo", p: 4},
   {k: "difusion", t: "Plan de difusión", p: 4},
   {k: "evaluacion", t: "Estrategias e indicadores de evaluación para cada objetivo", p: 4}
  ],
  requisitos: [
   {t: "Mejora una situación de partida vinculada a la autoevaluación.", p: 2},
   {t: "Contiene propuestas concretas de intervención en el centro o en el aula.", p: 2},
   {t: "Se ha informado al Claustro y al Consejo Escolar.", p: 3},
   {t: "Si se van a elaborar documentos que ya son obligatorios, se justifica qué innovan.", p: 3},
   {t: "Los materiales se comparten con licencia libre.", p: 2},
   {t: "Quien coordina no coordina otra actividad de autoformación. Cada docente participa, como máximo, en dos.", p: 8},
   {t: "Si trata sobre inteligencia artificial, solo se usan herramientas autorizadas y nunca datos de menores.", p: 3}
  ],
  cualitativos: [
   {t: "Aportación de comentarios críticos y valoración en las redes", p: 6},
   {t: "Incidencia del trabajo realizado en la práctica educativa", p: 6},
   {t: "Producción de materiales educativos compartidos", p: 7},
   {t: "Originalidad e innovación del proyecto", p: 7},
   {t: "Relevancia de los objetivos y contenidos", p: 7},
   {t: "Revisión bibliográfica", p: 7}
  ],
  notas: [
   {t: "El texto fija el proyecto hasta el 30 de octubre (pág. 4), pero el cronograma dice 31 de octubre (pág. 11). Aquí se usa el 30, que es lo seguro.", p: 11},
   {t: "La valoración cualitativa se pide en la solicitud; después ya no se puede.", p: 6},
   {t: "Para superar el máximo de participantes hay que enviar el Anexo I antes de que acabe el plazo de solicitud.", p: 4},
   {t: "Los centros bilingües pueden pedir grupos de conversación, de 20 a 40 horas virtuales.", p: 3}
  ]
 }
};
