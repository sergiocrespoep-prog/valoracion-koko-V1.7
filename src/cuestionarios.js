// CUESTIONARIOS ÍTEM A ÍTEM — definiciones completas con puntuación automática.
// Lenguaje no clínico: interpretaciones como "observación", nunca "diagnóstico".

// Colores para las barras comparativas con valores de referencia (ver NormBar en ui.jsx)
const ZC = { ok:'#dcefe3', mid:'#fdeeda', bad:'#f9e0e0' };

const L04 = ['Ninguno','Poco','Bastante','Mucho','Muchísimo'];
const TSK = ['Totalmente en desacuerdo','En desacuerdo','De acuerdo','Totalmente de acuerdo'];
const DIF = ['Sin dificultad','Dificultad leve','Dificultad moderada','Dificultad severa','Incapaz'];
const SYM = ['Ninguno','Leve','Moderado','Grave','Muy grave'];
const SN = ['No','Sí'];

export const CUESTIONARIOS = {

par_q_version_vigente: {
  tipo: 'si_no',
  instruccion: 'Responde SÍ o NO a cada pregunta pensando en tu estado de salud actual.',
  items: [
    { id:'p1', text:'¿Te ha dicho alguna vez un médico que tienes un problema de corazón O tensión arterial alta?' },
    { id:'p2', text:'¿Sientes dolor en el pecho en reposo, durante tus actividades diarias o al hacer actividad física?' },
    { id:'p3', text:'¿Pierdes el equilibrio por mareos O has perdido el conocimiento en los últimos 12 meses?' },
    { id:'p4', text:'¿Te han diagnosticado alguna otra condición de salud crónica (aparte de corazón o tensión)?' },
    { id:'p5', text:'¿Tomas actualmente medicación prescrita para alguna condición crónica?' },
    { id:'p6', text:'¿Tienes actualmente (o has tenido en los últimos 12 meses) un problema de hueso, articulación o tejido blando que pueda empeorar con la actividad física?' },
    { id:'p7', text:'¿Te ha dicho un médico que solo deberías hacer actividad física supervisada por un profesional sanitario?' }
  ],
  score(d) {
    const yes = ['p1','p2','p3','p4','p5','p6','p7'].filter(k => d[k] === 1).length;
    return {
      primary: { label:'Respuestas "Sí"', value: yes, max: 7 },
      interpretation: yes === 0
        ? 'Sin señales que impidan empezar actividad física de forma progresiva.'
        : `Hay ${yes} respuesta(s) afirmativa(s) → completar las páginas de seguimiento del PAR-Q+ y, si procede, recomendar consulta con profesional sanitario antes de empezar o progresar. Pasar al algoritmo ACSM.`,
      alerta: yes > 0,
      higherIsWorse: true
    };
  }
},

checklist_de_banderas_rojas_dolor: {
  tipo: 'checklist',
  instruccion: 'Marcar solo las señales presentes según lo comunicado por el cliente.',
  items: [
    'Dolor nocturno que despierta y no cambia con la postura',
    'Pérdida de peso involuntaria reciente',
    'Hormigueo o pérdida de sensibilidad en brazos o piernas',
    'Pérdida de fuerza progresiva',
    'Fiebre persistente sin causa clara',
    'Antecedente de cáncer',
    'Golpe o caída importante reciente',
    'Cambios en el control de esfínteres',
    'Dolor que no mejora con reposo ni cambia con el movimiento',
    'Mareos, alteraciones visuales u otros síntomas neurológicos'
  ],
  score(d) {
    const marked = d.marcadas || [];
    return {
      primary: { label:'Señales marcadas', value: marked.length, max: 10 },
      interpretation: marked.length === 0
        ? 'Sin señales de alerta comunicadas. Se puede continuar con la valoración.'
        : `Hay ${marked.length} señal(es) de alerta → NO continuar con pruebas de la zona afectada y recomendar consulta con profesional sanitario antes de entrenar esa zona.`,
      alerta: marked.length > 0,
      detalle: marked,
      higherIsWorse: true
    };
  }
},

sarc_f_cribado_de_sarcopenia: {
  tipo: 'likert',
  instruccion: 'Pensando en su situación habitual:',
  scale: null,
  items: [
    { id:'s1', text:'¿Cuánta dificultad tiene para levantar y cargar 4,5 kg (una bolsa grande de la compra)?', scale:['Ninguna','Alguna','Mucha o incapaz'] },
    { id:'s2', text:'¿Cuánta dificultad tiene para cruzar caminando una habitación?', scale:['Ninguna','Alguna','Mucha, usa ayudas o incapaz'] },
    { id:'s3', text:'¿Cuánta dificultad tiene para levantarse de una cama o silla?', scale:['Ninguna','Alguna','Mucha o necesita ayuda'] },
    { id:'s4', text:'¿Cuánta dificultad tiene para subir un tramo de 10 escalones?', scale:['Ninguna','Alguna','Mucha o incapaz'] },
    { id:'s5', text:'¿Cuántas veces se ha caído en el último año?', scale:['Ninguna','1-3 caídas','4 o más caídas'] }
  ],
  score(d) {
    const total = ['s1','s2','s3','s4','s5'].reduce((a,k)=>a+(d[k]??0),0);
    return {
      primary: { label:'SARC-F', value: total, max: 10 },
      interpretation: total >= 4
        ? 'SARC-F ≥4: cribado positivo → hacer dinamometría de forma obligatoria y, si también sale baja, recomendar valoración médica (posible pérdida de masa muscular).'
        : 'Cribado negativo: sin señales de pérdida de masa muscular relevante.',
      alerta: total >= 4,
      higherIsWorse: true,
      norm: { value: total, min:0, max:10,
        zones:[{to:4, color:ZC.ok, label:'Sin señales'},{to:10, color:ZC.bad, label:'Cribado positivo'}],
        refs:[{v:4, label:'Punto de corte SARC-F'}] }
    };
  }
},

who_5_indice_de_bienestar: {
  tipo: 'likert',
  instruccion: 'Indique cómo se ha sentido durante las ÚLTIMAS DOS SEMANAS.',
  scale: ['En ningún momento','Alguna vez','Menos de la mitad del tiempo','Más de la mitad del tiempo','Casi siempre','Todo el tiempo'],
  items: [
    { id:'w1', text:'Me he sentido alegre y de buen humor' },
    { id:'w2', text:'Me he sentido tranquilo/a y relajado/a' },
    { id:'w3', text:'Me he sentido activo/a y con energía' },
    { id:'w4', text:'Me he despertado sintiéndome fresco/a y descansado/a' },
    { id:'w5', text:'Mi vida diaria ha estado llena de cosas que me interesan' }
  ],
  score(d) {
    const raw = ['w1','w2','w3','w4','w5'].reduce((a,k)=>a+(d[k]??0),0);
    const pct = raw * 4;
    return {
      primary: { label:'WHO-5', value: pct, max: 100, unit:'%' },
      interpretation: pct <= 50
        ? 'Bienestar percibido bajo (≤50): dato a tener en cuenta; si se mantiene, recomendable comentarlo con profesional sanitario.'
        : 'Bienestar percibido en rango adecuado.',
      alerta: pct <= 28,
      higherIsWorse: false,
      norm: { value: pct, min:0, max:100, unit:'%',
        zones:[{to:28, color:ZC.bad, label:'Muy bajo'},{to:50, color:ZC.mid, label:'Bajo'},{to:100, color:ZC.ok, label:'Adecuado'}],
        refs:[{v:70, label:'Media poblacional ≈70'}] }
    };
  }
},

eq_5d_5l: {
  tipo: 'opciones',
  instruccion: 'Marque la opción que mejor describa su estado de salud HOY.',
  nota: 'EQ-5D-5L © EuroQol Research Foundation. Uso con registro.',
  items: [
    { id:'mov', title:'MOVILIDAD', options:['No tengo problemas para caminar','Problemas leves para caminar','Problemas moderados para caminar','Problemas graves para caminar','No puedo caminar'] },
    { id:'self', title:'CUIDADO PERSONAL', options:['Sin problemas para lavarme o vestirme','Problemas leves','Problemas moderados','Problemas graves','No puedo lavarme ni vestirme'] },
    { id:'act', title:'ACTIVIDADES COTIDIANAS', options:['Sin problemas','Problemas leves','Problemas moderados','Problemas graves','No puedo realizarlas'] },
    { id:'pain', title:'DOLOR / MALESTAR', options:['Sin dolor ni malestar','Leve','Moderado','Grave','Extremo'] },
    { id:'anx', title:'ANSIEDAD / DEPRESIÓN', options:['No estoy ansioso/a ni deprimido/a','Levemente','Moderadamente','Gravemente','Extremadamente'] }
  ],
  vas: { id:'vas', label:'Termómetro (0 = peor salud imaginable, 100 = mejor salud imaginable): ¿cómo es su salud HOY?', min:0, max:100, def:50 },
  score(d) {
    const code = ['mov','self','act','pain','anx'].map(k => d[k]!=null ? d[k]+1 : '-').join('');
    const sum = ['mov','self','act','pain','anx'].reduce((a,k)=>a+((d[k]??0)+1),0);
    return {
      primary: { label:'Perfil EQ-5D-5L', value: code, raw: true },
      secondary: [
        { label:'EVA salud hoy', value: d.vas ?? '—', max: 100 },
        { label:'Suma dimensiones', value: sum, max: 25 }
      ],
      interpretation: sum >= 15 ? 'Varias dimensiones afectadas: adaptar el plan y priorizar lo que más limita su día a día.' : 'Perfil de calidad de vida sin grandes limitaciones comunicadas.',
      higherIsWorse: true,
      norm: d.vas != null ? { value: d.vas, min:0, max:100,
        zones:[{to:50, color:ZC.bad, label:'Baja'},{to:70, color:ZC.mid, label:'Media'},{to:100, color:ZC.ok, label:'Buena'}],
        refs:[{v:80, label:'Media poblacional EVA ≈80'}] } : null
    };
  }
},

womac: {
  tipo: 'likert',
  instruccion: 'Pensando en las últimas 48 horas, en su rodilla y/o cadera:',
  scale: L04,
  sections: [
    { title:'A. DOLOR — ¿cuánto dolor ha notado…?', items:[
      { id:'a1', text:'Al andar por terreno llano' },
      { id:'a2', text:'Al subir o bajar escaleras' },
      { id:'a3', text:'Por la noche en la cama' },
      { id:'a4', text:'Al estar sentado o tumbado' },
      { id:'a5', text:'Al estar de pie' }]},
    { title:'B. RIGIDEZ — ¿cuánta rigidez (no dolor) ha notado…?', items:[
      { id:'b1', text:'Al levantarse por la mañana' },
      { id:'b2', text:'Tras estar sentado, tumbado o descansando' }]},
    { title:'C. FUNCIÓN — ¿cuánta dificultad ha tenido para…?', items:[
      { id:'c1', text:'Bajar escaleras' },{ id:'c2', text:'Subir escaleras' },
      { id:'c3', text:'Levantarse tras estar sentado' },{ id:'c4', text:'Estar de pie' },
      { id:'c5', text:'Agacharse a coger algo del suelo' },{ id:'c6', text:'Andar por terreno llano' },
      { id:'c7', text:'Subir y bajar del coche' },{ id:'c8', text:'Ir de compras' },
      { id:'c9', text:'Ponerse medias o calcetines' },{ id:'c10', text:'Levantarse de la cama' },
      { id:'c11', text:'Quitarse medias o calcetines' },{ id:'c12', text:'Estar tumbado en la cama' },
      { id:'c13', text:'Entrar y salir de la ducha/bañera' },{ id:'c14', text:'Sentarse' },
      { id:'c15', text:'Sentarse y levantarse del retrete' },{ id:'c16', text:'Tareas domésticas pesadas' },
      { id:'c17', text:'Tareas domésticas ligeras' }]}
  ],
  score(d) {
    const S = ids => ids.reduce((a,k)=>a+(d[k]??0),0);
    const pain = S(['a1','a2','a3','a4','a5']), stiff = S(['b1','b2']);
    const func = S(Array.from({length:17},(_,i)=>'c'+(i+1)));
    const total = pain+stiff+func, pct = +(total/96*100).toFixed(1);
    let t = 'Molestias leves';
    if (pct>60) t='Molestias muy marcadas'; else if (pct>40) t='Molestias marcadas'; else if (pct>20) t='Molestias moderadas';
    return {
      primary: { label:'WOMAC', value: total, max: 96 },
      secondary: [{label:'Dolor',value:pain,max:20},{label:'Rigidez',value:stiff,max:8},{label:'Función',value:func,max:68},{label:'%',value:pct}],
      interpretation: t + '. Síntoma autoinformado, no diagnóstico: útil para adaptar carga y seguir evolución.',
      higherIsWorse: true,
      norm: { value: pct, min:0, max:100, unit:'%',
        zones:[{to:20, color:ZC.ok, label:'Leves'},{to:40, color:ZC.mid, label:'Moderadas'},{to:60, color:ZC.bad, label:'Marcadas'},{to:100, color:ZC.bad, label:'Muy marcadas'}] }
    };
  }
},

oswestry_odi: {
  tipo: 'opciones',
  instruccion: 'Marque en cada apartado la frase que mejor describa su situación HOY.',
  items: [
    { id:'q1', title:'1. Intensidad del dolor', options:['No tengo dolor en este momento','El dolor es muy leve','El dolor es moderado','El dolor es bastante intenso','El dolor es muy intenso','El dolor es el peor imaginable'] },
    { id:'q2', title:'2. Cuidados personales', options:['Me cuido con normalidad sin dolor','Me cuido con normalidad pero con dolor','Cuidarme me duele y voy lento','Necesito algo de ayuda','Necesito ayuda a diario','No me visto, me lavo con dificultad'] },
    { id:'q3', title:'3. Levantar peso', options:['Levanto pesos sin más dolor','Levanto pesos pero aumenta el dolor','No levanto del suelo, sí desde una mesa','Solo pesos ligeros bien colocados','Solo objetos muy ligeros','No puedo levantar nada'] },
    { id:'q4', title:'4. Andar', options:['Ando cualquier distancia','No más de 1,5 km','No más de 500 m','No más de 100 m','Solo con bastón o muletas','Estoy en cama la mayor parte del tiempo'] },
    { id:'q5', title:'5. Estar sentado', options:['En cualquier silla, sin límite','Solo en mi silla favorita, sin límite','No más de 1 hora','No más de 30 minutos','No más de 10 minutos','No puedo estar sentado'] },
    { id:'q6', title:'6. Estar de pie', options:['Sin límite y sin más dolor','Sin límite pero aumenta el dolor','No más de 1 hora','No más de 30 minutos','No más de 10 minutos','No puedo estar de pie'] },
    { id:'q7', title:'7. Dormir', options:['Duermo bien','Solo duermo con medicación','Con medicación, menos de 6 h','Con medicación, menos de 4 h','Con medicación, menos de 2 h','No puedo dormir por el dolor'] },
    { id:'q8', title:'8. Actividad sexual (opcional)', optional:true, options:['Normal, sin más dolor','Normal, pero aumenta el dolor','Casi normal pero dolorosa','Muy limitada por el dolor','Casi inexistente por el dolor','Imposible por el dolor'] },
    { id:'q9', title:'9. Vida social', options:['Normal, sin más dolor','Normal, pero aumenta el dolor','Limita solo lo más activo','Salgo menos','Limitada al hogar','No tengo vida social por el dolor'] },
    { id:'q10', title:'10. Viajar', options:['Viajo sin más dolor','Viajo pero aumenta el dolor','Aguanto más de 2 horas','Menos de 1 hora','Solo trayectos cortos necesarios','Solo para recibir atención'] }
  ],
  score(d) {
    let sum=0,n=0;
    for (let i=1;i<=10;i++){ const v=d['q'+i]; if(v!=null){sum+=v;n++;} }
    const pct = n>0 ? +(sum/(n*5)*100).toFixed(1) : 0;
    let t='Limitación mínima';
    if (pct>60) t='Limitación muy marcada'; else if (pct>40) t='Limitación marcada'; else if (pct>20) t='Limitación moderada';
    return {
      primary: { label:'ODI', value: pct, max: 100, unit:'%' },
      secondary: [{label:'Ítems respondidos', value:n, max:10}],
      interpretation: t + ' por la molestia lumbar comunicada.',
      higherIsWorse: true,
      norm: { value: pct, min:0, max:100, unit:'%',
        zones:[{to:20, color:ZC.ok, label:'Mínima'},{to:40, color:ZC.mid, label:'Moderada'},{to:60, color:ZC.bad, label:'Marcada'},{to:100, color:ZC.bad, label:'Muy marcada'}] }
    };
  }
},

quickdash: {
  tipo: 'likert',
  instruccion: 'Pensando en la ÚLTIMA SEMANA:',
  scale: DIF,
  sections: [
    { title:'A. ¿Qué dificultad tuvo para…?', items:[
      { id:'d1', text:'Abrir un tarro nuevo o apretado' },
      { id:'d2', text:'Tareas domésticas pesadas (fregar paredes, suelos)' },
      { id:'d3', text:'Cargar una bolsa de la compra o un maletín' },
      { id:'d4', text:'Lavarse la espalda' },
      { id:'d5', text:'Cortar comida con cuchillo' },
      { id:'d6', text:'Actividades de ocio con fuerza o impacto en el brazo' }]},
    { title:'B. ¿En qué grado interfirió el problema…?', items:[
      { id:'d7', text:'Con sus actividades sociales', scale:['Nada','Ligeramente','Moderadamente','Bastante','Extremadamente'] },
      { id:'d8', text:'Con su trabajo o actividades cotidianas', scale: DIF }]},
    { title:'C. Gravedad de los síntomas', items:[
      { id:'d9', text:'Dolor en brazo, hombro o mano', scale: SYM },
      { id:'d10', text:'Hormigueo o calambres en brazo, hombro o mano', scale: SYM },
      { id:'d11', text:'Dificultad para dormir por el dolor', scale:['Ninguna','Leve','Moderada','Grave','No puedo dormir'] }]}
  ],
  score(d) {
    let sum=0,n=0;
    for (let i=1;i<=11;i++){ const v=d['d'+i]; if(v!=null){sum+=v+1;n++;} }
    if (n<10) return { primary:{label:'QuickDASH',value:null,unit:'%'}, interpretation:`Faltan ítems: mínimo 10 de 11 (respondidos ${n}).`, higherIsWorse:true };
    const score = +(((sum/n)-1)*25).toFixed(1);
    let t='Limitación leve';
    if (score>60) t='Limitación muy marcada'; else if (score>40) t='Limitación marcada'; else if (score>20) t='Limitación moderada';
    return {
      primary: { label:'QuickDASH', value: score, max: 100, unit:'%' },
      interpretation: t + ' de la extremidad superior.',
      higherIsWorse: true,
      norm: { value: score, min:0, max:100, unit:'%',
        zones:[{to:20, color:ZC.ok, label:'Leve'},{to:40, color:ZC.mid, label:'Moderada'},{to:60, color:ZC.bad, label:'Marcada'},{to:100, color:ZC.bad, label:'Muy marcada'}],
        refs:[{v:11, label:'Media población general ≈11'}] }
    };
  }
},

tsk_11_kinesiofobia: {
  tipo: 'likert',
  instruccion: 'Indique su grado de acuerdo con cada frase.',
  scale: TSK,
  items: [
    { id:'t1', text:'Tengo miedo de lesionarme si hago ejercicio' },
    { id:'t2', text:'Si intentara superarlo, mi dolor aumentaría' },
    { id:'t3', text:'Mi cuerpo me dice que algo anda peligrosamente mal' },
    { id:'t4', text:'La gente no se toma mi estado con suficiente seriedad' },
    { id:'t5', text:'Mi problema ha puesto mi cuerpo en riesgo para el resto de mi vida' },
    { id:'t6', text:'El dolor siempre significa que me he hecho daño' },
    { id:'t7', text:'Tengo miedo de lesionarme sin querer' },
    { id:'t8', text:'Lo más seguro para evitar que el dolor empeore es no hacer movimientos innecesarios' },
    { id:'t9', text:'No tendría tanto dolor si no pasara algo potencialmente peligroso en mi cuerpo' },
    { id:'t10', text:'El dolor me avisa de cuándo parar para no lesionarme' },
    { id:'t11', text:'No es seguro para alguien como yo ser físicamente activo' }
  ],
  score(d) {
    const total = Array.from({length:11},(_,i)=>'t'+(i+1)).reduce((a,k)=>a+((d[k]??0)+1),0);
    let t='Miedo al movimiento bajo';
    if (total>=34) t='Miedo al movimiento elevado: trabajar exposición gradual y confianza; el ejercicio bien dosificado es seguro';
    else if (total>=25) t='Miedo al movimiento moderado: acompañar con educación y progresión visible';
    return {
      primary: { label:'TSK-11', value: total, max: 44 },
      interpretation: t + '.',
      alerta: total>=34,
      higherIsWorse: true,
      norm: { value: total, min:11, max:44,
        zones:[{to:25, color:ZC.ok, label:'Bajo'},{to:34, color:ZC.mid, label:'Moderado'},{to:44, color:ZC.bad, label:'Elevado'}],
        refs:[{v:34, label:'Corte miedo elevado'}] }
    };
  }
},

tug_timed_up_and_go: {
  tipo: 'medida',
  protocolo: 'Sentado en silla con respaldo (43-45 cm). A la señal: levantarse, caminar 3 m a paso normal y seguro, girar, volver y sentarse. Cronometrar desde "ya" hasta apoyar la espalda. 1 intento de práctica + 1 medido.',
  fields: [
    { id:'time', label:'Tiempo', type:'number', unit:'s', min:0, max:60, step:0.1, required:true },
    { id:'aid', label:'Ayuda técnica', type:'select', options:['Ninguna','Bastón','Andador','Otro'] }
  ],
  score(d) {
    const t = +(d.time ?? 0);
    let msg;
    if (!t) msg='Sin dato';
    else if (t<10) msg='Movilidad normal.';
    else if (t<12) msg='Movilidad razonable; vigilar evolución.';
    else if (t<20) msg='≥12 s: riesgo de caídas aumentado → priorizar fuerza de piernas y equilibrio; recomendable comentarlo con profesional sanitario.';
    else msg='Movilidad muy comprometida → trabajo supervisado y recomendación de valoración sanitaria.';
    return { primary:{label:'TUG',value:t,unit:'s'}, interpretation: msg, alerta: t>=12, higherIsWorse:true,
      norm: t ? { value: t, min:0, max:20, unit:' s',
        zones:[{to:10, color:ZC.ok, label:'Normal'},{to:12, color:ZC.mid, label:'Vigilar'},{to:20, color:ZC.bad, label:'Riesgo aumentado'}],
        refs:[{v:12, label:'Corte de riesgo 12 s'}] } : null };
  }
},

sts_30_sentadillas_en_30_s: {
  tipo: 'medida',
  protocolo: 'Silla 43 cm sin brazos contra pared. Brazos cruzados al pecho. Repeticiones completas (levantarse del todo y sentarse) en 30 segundos.',
  fields: [
    { id:'reps', label:'Repeticiones en 30 s', type:'number', min:0, max:50, required:true },
    { id:'edad', label:'Edad', type:'number', min:18, max:100, required:true },
    { id:'sexo', label:'Sexo', type:'select', options:['Mujer','Hombre'], required:true }
  ],
  score(d) {
    const W={60:12,65:11,70:10,75:10,80:9,85:8,90:4}, M={60:14,65:12,70:12,75:11,80:10,85:8,90:7};
    const reps=+(d.reps??0), edad=+(d.edad??0), tbl=d.sexo==='Hombre'?M:W;
    let thr=null;
    if (edad>=60) { const ks=Object.keys(tbl).map(Number).sort((a,b)=>b-a); for(const k of ks){ if(edad>=k){thr=tbl[k];break;} } }
    let msg;
    if (edad<60) msg = reps>=15?'Fuerza funcional de piernas adecuada.':reps>=10?'Fuerza de piernas mejorable: prioridad del programa.':'Fuerza de piernas muy limitada: base del trabajo inicial.';
    else msg = thr==null?'Sin referencia disponible.':(reps<thr?`Por debajo de la referencia de riesgo (${thr}): priorizar fuerza de piernas.`:`Por encima de la referencia (${thr}).`);
    const norm = edad<60
      ? { value: reps, min:0, max:25,
          zones:[{to:10, color:ZC.bad, label:'Muy limitada'},{to:15, color:ZC.mid, label:'Mejorable'},{to:25, color:ZC.ok, label:'Adecuada'}],
          refs:[{v:15, label:'Referencia ≥15 (adultos <60)'}] }
      : (thr!=null ? { value: reps, min:0, max:25,
          zones:[{to:thr, color:ZC.bad, label:'Bajo referencia'},{to:25, color:ZC.ok, label:'En rango o superior'}],
          refs:[{v:thr, label:`Referencia poblacional edad/sexo (${thr})`}] } : null);
    return { primary:{label:'Repeticiones',value:reps}, secondary: thr?[{label:'Referencia',value:thr}]:[], interpretation: msg, alerta: thr!=null&&reps<thr, higherIsWorse:false, norm };
  }
},

dinamometria_manual_fuerza_prensil: {
  tipo: 'medida',
  protocolo: 'Sentado, hombro pegado al tronco, codo a 90°, muñeca neutra, brazo sin apoyar. 3 intentos por mano ALTERNANDO, 30 s de descanso. Misma frase de ánimo siempre. Se registra el MÁXIMO.',
  fields: [
    { id:'dominante', label:'Mano dominante', type:'select', options:['Derecha','Izquierda'], required:true },
    { id:'d1', label:'Dominante 1', type:'number', unit:'kg', min:0, max:90, step:0.5 },
    { id:'d2', label:'Dominante 2', type:'number', unit:'kg', min:0, max:90, step:0.5 },
    { id:'d3', label:'Dominante 3', type:'number', unit:'kg', min:0, max:90, step:0.5 },
    { id:'n1', label:'No dominante 1', type:'number', unit:'kg', min:0, max:90, step:0.5 },
    { id:'n2', label:'No dominante 2', type:'number', unit:'kg', min:0, max:90, step:0.5 },
    { id:'n3', label:'No dominante 3', type:'number', unit:'kg', min:0, max:90, step:0.5 },
    { id:'sexo', label:'Sexo', type:'select', options:['Mujer','Hombre'], required:true }
  ],
  score(d) {
    const mx = a => { const v=a.filter(x=>x!=null&&x!==''&&!isNaN(x)).map(Number); return v.length?Math.max(...v):0; };
    const dom = mx([d.d1,d.d2,d.d3]), nd = mx([d.n1,d.n2,d.n3]);
    const corte = d.sexo==='Hombre'?27:16;
    const asim = dom>0&&nd>0 ? +((Math.abs(dom-nd)/dom*100).toFixed(1)) : null;
    let msg;
    if (!dom) msg='Sin dato.';
    else if (dom<corte) msg=`Por debajo del punto de corte EWGSOP2 (${corte} kg) → recomendar valoración médica (posible pérdida de masa muscular) y priorizar fuerza.`;
    else msg='Dentro del rango esperable. La fuerza de agarre es uno de los mejores indicadores de salud general: mantenerla es objetivo del programa.';
    return {
      primary:{label:'Máx. dominante',value:dom,unit:'kg'},
      secondary:[{label:'Máx. no dominante',value:nd,unit:'kg'},{label:'Asimetría',value:asim!=null?asim:'—',unit:'%'},{label:'Corte EWGSOP2',value:corte,unit:'kg'}],
      interpretation: msg, alerta: dom>0&&dom<corte, higherIsWorse:false,
      norm: dom ? { value: dom, min:0, max:60, unit:' kg',
        zones:[{to:corte, color:ZC.bad, label:'Bajo corte'},{to:60, color:ZC.ok, label:'Rango esperable'}],
        refs:[{v:corte, label:'Corte EWGSOP2'},{v: d.sexo==='Hombre'?46:30, label:'Media poblacional aprox.'}] } : null
    };
  }
}
};
