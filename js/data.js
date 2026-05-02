/* ═══════════════════════════════════════════════
   js/data.js — Cuestionarios y dimensiones
   ═══════════════════════════════════════════════ */

const Data = (() => {

  /* ── Respuestas (estado mutable) ── */
  const R = { extra: {}, intraA: {}, intraB: {}, estres: {} };

  /* ── Metadatos y datos de evaluadores ── */
  const meta = {
    /* Tipo de evaluación: 'extra', 'intraA', 'intraB', 'todas' o null si no se ha elegido */
    tipoEvaluacion: null,
    userRegistered: false,
    comun: {
      datos: { nombre: '', id: '', cargo: '', depto: '', edad: '', sexo: '', empresa: '', fecha: '' },
      evaluador: { nombre: '', cc: '', profesion: '', posgrado: '', tarjeta: '', licencia: '', fechaLic: '' }
    },
    extra: {
      // datos y evaluador heredados de comun
      observaciones: '', recomendaciones: ''
    },
    intraA: {
      observaciones: '', recomendaciones: '',
      atiendeclientes: false, tieneColaboradores: false
    },
    intraB: {
      observaciones: '', recomendaciones: '',
      atiendeclientes: false
    },
    estres: {
      observaciones: '', recomendaciones: ''
    }
  };

  /* ══════════════════════════════════════════════
     EXTRALABORAL
  ══════════════════════════════════════════════ */
  const extra = {
    secciones: [
      {
        titulo: 'Condiciones de la zona donde vive',
        preguntas: [
          { n: 1,  t: 'Es fácil trasportarme entre mi casa y el trabajo',                             inv: true  },
          { n: 2,  t: 'Tengo que tomar varios medios de transporte para llegar a mi lugar de trabajo', inv: false },
          { n: 3,  t: 'Paso mucho tiempo viajando de ida y regreso al trabajo',                        inv: false },
          { n: 4,  t: 'Me trasporto cómodamente entre mi casa y el trabajo',                           inv: true  },
          { n: 5,  t: 'La zona donde vivo es segura',                                                  inv: true  },
          { n: 6,  t: 'En la zona donde vivo se presentan hurtos y mucha delincuencia',                inv: false },
          { n: 7,  t: 'Desde donde vivo me es fácil llegar al centro médico donde me atienden',        inv: true  },
          { n: 8,  t: 'Cerca a mi vivienda las vías están en buenas condiciones',                      inv: true  },
          { n: 9,  t: 'Cerca a mi vivienda encuentro fácilmente transporte',                           inv: true  },
          { n: 10, t: 'Las condiciones de mi vivienda son buenas',                                     inv: true  },
          { n: 11, t: 'En mi vivienda hay servicios de agua y luz',                                    inv: true  },
          { n: 12, t: 'Las condiciones de mi vivienda me permiten descansar cuando lo requiero',       inv: true  },
          { n: 13, t: 'Las condiciones de mi vivienda me permiten sentirme cómodo',                    inv: true  }
        ]
      },
      {
        titulo: 'Balance entre la vida laboral y familiar',
        preguntas: [
          { n: 14, t: 'Tengo tiempo para actividades de esparcimiento',                                                 inv: true  },
          { n: 15, t: 'Tengo tiempo suficiente para descansar',                                                         inv: true  },
          { n: 16, t: 'Mi trabajo me permite tener disponibilidad para atender compromisos personales y familiares',    inv: true  },
          { n: 17, t: 'Tengo tiempo para compartir con mi familia o amigos',                                            inv: true  },
          { n: 18, t: 'Tengo buena comunicación con las personas cercanas',                                             inv: true  },
          { n: 19, t: 'Las relaciones con mis amigos son buenas',                                                       inv: true  },
          { n: 20, t: 'Converso con personas cercanas sobre diferentes temas',                                          inv: true  },
          { n: 21, t: 'Mis amigos están dispuestos a escucharme cuando tengo problemas',                                inv: true  },
          { n: 22, t: 'Cuento con el apoyo de mi familia cuando tengo problemas',                                       inv: true  },
          { n: 23, t: 'Puedo hablar con personas cercanas sobre las cosas que me pasan',                                inv: true  },
          { n: 24, t: 'Mis problemas personales o familiares afectan mi trabajo',                                       inv: false },
          { n: 25, t: 'La relación con mi familia cercana es cordial',                                                  inv: true  },
          { n: 26, t: 'Mis problemas personales o familiares me quitan la energía que necesito para trabajar',          inv: false },
          { n: 27, t: 'Los problemas con mis familiares los resolvemos de manera amistosa',                             inv: true  },
          { n: 28, t: 'Mis problemas personales o familiares afectan mis relaciones en el trabajo',                     inv: false },
          { n: 29, t: 'El dinero que ganamos en el hogar alcanza para cubrir los gastos básicos',                       inv: true  },
          { n: 30, t: 'Tengo otros compromisos económicos que afectan mucho el presupuesto familiar',                   inv: false },
          { n: 31, t: 'En mi hogar tenemos deudas difíciles de pagar',                                                  inv: false }
        ]
      }
    ],
    dimensiones: [
      { nombre: 'Desplazamiento vivienda–trabajo–vivienda',          dom: 'General', pregs: [1,2,3,4]                 },
      { nombre: 'Características de la vivienda y su entorno',       dom: 'General', pregs: [5,6,7,8,9,10,11,12,13]  },
      { nombre: 'Balance entre la vida laboral y familiar',          dom: 'General', pregs: [14,15,16,17]             },
      { nombre: 'Relaciones familiares',                             dom: 'General', pregs: [25,27]                   },
      { nombre: 'Comunicación y relaciones interpersonales',         dom: 'General', pregs: [18,19,20,21,22,23]       },
      { nombre: 'Influencia del entorno extralaboral sobre el trabajo', dom: 'General', pregs: [24,26,28]             },
      { nombre: 'Situación económica del grupo familiar',            dom: 'General', pregs: [29,30,31]                }
    ]
  };

  /* ══════════════════════════════════════════════
     INTRALABORAL FORMA A
  ══════════════════════════════════════════════ */
  const intraA = {
    secciones: [
      {
        titulo: 'Condiciones ambientales',
        preguntas: [
          { n: 1,  t: 'El ruido en el lugar donde trabajo es molesto',                                                inv: false },
          { n: 2,  t: 'En el lugar donde trabajo hace mucho frío',                                                    inv: false },
          { n: 3,  t: 'En el lugar donde trabajo hace mucho calor',                                                   inv: false },
          { n: 4,  t: 'El aire en el lugar donde trabajo es fresco y agradable',                                      inv: true  },
          { n: 5,  t: 'La luz del sitio donde trabajo es agradable',                                                  inv: true  },
          { n: 6,  t: 'El espacio donde trabajo es cómodo',                                                           inv: true  },
          { n: 7,  t: 'En mi trabajo me preocupa estar expuesto a sustancias químicas que afecten mi salud',          inv: false },
          { n: 8,  t: 'Mi trabajo me exige hacer mucho esfuerzo físico',                                              inv: false },
          { n: 9,  t: 'Los equipos o herramientas con los que trabajo son cómodos',                                   inv: true  },
          { n: 10, t: 'En mi trabajo me preocupa estar expuesto a microbios, animales o plantas que afecten mi salud',inv: false },
          { n: 11, t: 'Me preocupa accidentarme en mi trabajo',                                                       inv: false },
          { n: 12, t: 'El lugar donde trabajo es limpio y ordenado',                                                  inv: true  }
        ]
      },
      {
        titulo: 'Carga de trabajo',
        preguntas: [
          { n: 13, t: 'Por la cantidad de trabajo que tengo debo quedarme tiempo adicional', inv: false },
          { n: 14, t: 'Me alcanza el tiempo de trabajo para tener al día mis deberes',       inv: true  },
          { n: 15, t: 'Por la cantidad de trabajo que tengo debo trabajar sin parar',        inv: false }
        ]
      },
      {
        titulo: 'Esfuerzo mental',
        preguntas: [
          { n: 16, t: 'Mi trabajo me exige hacer mucho esfuerzo mental',                    inv: false },
          { n: 17, t: 'Mi trabajo me exige estar muy concentrado',                           inv: false },
          { n: 18, t: 'Mi trabajo me exige memorizar mucha información',                     inv: false },
          { n: 19, t: 'En mi trabajo tengo que tomar decisiones difíciles muy rápido',       inv: false },
          { n: 20, t: 'Mi trabajo me exige atender a muchos asuntos al mismo tiempo',        inv: false },
          { n: 21, t: 'Mi trabajo requiere que me fije en pequeños detalles',                inv: false }
        ]
      },
      {
        titulo: 'Responsabilidades del cargo',
        preguntas: [
          { n: 22, t: 'En mi trabajo respondo por cosas de mucho valor',                                                          inv: false },
          { n: 23, t: 'En mi trabajo respondo por dinero de la empresa',                                                          inv: false },
          { n: 24, t: 'Como parte de mis funciones debo responder por la seguridad de otros',                                     inv: false },
          { n: 25, t: 'Respondo ante mi jefe por los resultados de toda mi área de trabajo',                                      inv: false },
          { n: 26, t: 'Mi trabajo me exige cuidar la salud de otras personas',                                                    inv: false },
          { n: 27, t: 'En el trabajo me dan órdenes contradictorias',                                                             inv: false },
          { n: 28, t: 'En mi trabajo me piden hacer cosas innecesarias',                                                          inv: false },
          { n: 29, t: 'En mi trabajo se presentan situaciones en las que debo pasar por alto normas o procedimientos',            inv: false },
          { n: 30, t: 'En mi trabajo tengo que hacer cosas que se podrían hacer de una forma más práctica',                       inv: false }
        ]
      },
      {
        titulo: 'Jornada de trabajo',
        preguntas: [
          { n: 31, t: 'Trabajo en horario de noche',                                                          inv: false },
          { n: 32, t: 'En mi trabajo es posible tomar pausas para descansar',                                 inv: true  },
          { n: 33, t: 'Mi trabajo me exige laborar en días de descanso, festivos o fines de semana',          inv: false },
          { n: 34, t: 'En mi trabajo puedo tomar fines de semana o días de descanso al mes',                  inv: true  },
          { n: 35, t: 'Cuando estoy en casa sigo pensando en el trabajo',                                     inv: false },
          { n: 36, t: 'Discuto con mi familia o amigos por causa de mi trabajo',                              inv: false },
          { n: 37, t: 'Debo atender asuntos de trabajo cuando estoy en casa',                                 inv: false },
          { n: 38, t: 'Por mi trabajo el tiempo que paso con mi familia y amigos es muy poco',                inv: false }
        ]
      },
      {
        titulo: 'Control y autonomía',
        preguntas: [
          { n: 39, t: 'Mi trabajo me permite desarrollar mis habilidades',                          inv: true  },
          { n: 40, t: 'Mi trabajo me permite aplicar mis conocimientos',                            inv: true  },
          { n: 41, t: 'Mi trabajo me permite aprender nuevas cosas',                                inv: true  },
          { n: 42, t: 'Me asignan el trabajo teniendo en cuenta mis capacidades',                   inv: true  },
          { n: 43, t: 'Puedo tomar pausas cuando las necesito',                                     inv: true  },
          { n: 44, t: 'Puedo decidir cuánto trabajo hago en el día',                                inv: true  },
          { n: 45, t: 'Puedo decidir la velocidad a la que trabajo',                                inv: true  },
          { n: 46, t: 'Puedo cambiar el orden de las actividades en mi trabajo',                    inv: true  },
          { n: 47, t: 'Puedo parar un momento mi trabajo para atender algún asunto personal',       inv: true  }
        ]
      },
      {
        titulo: 'Cambios en el trabajo',
        preguntas: [
          { n: 48, t: 'Los cambios en mi trabajo han sido beneficiosos',                                              inv: true  },
          { n: 49, t: 'Me explican claramente los cambios que ocurren en mi trabajo',                                 inv: true  },
          { n: 50, t: 'Puedo dar sugerencias sobre los cambios que ocurren en mi trabajo',                            inv: true  },
          { n: 51, t: 'Cuando se presentan cambios en mi trabajo se tienen en cuenta mis ideas y sugerencias',        inv: true  },
          { n: 52, t: 'Los cambios que se presentan en mi trabajo dificultan mi labor',                               inv: false }
        ]
      },
      {
        titulo: 'Información sobre el trabajo',
        preguntas: [
          { n: 53, t: 'Me informan con claridad cuáles son mis funciones',                                    inv: true  },
          { n: 54, t: 'Me informan cuáles son las decisiones que puedo tomar en mi trabajo',                  inv: true  },
          { n: 55, t: 'Me explican claramente los resultados que debo lograr en mi trabajo',                  inv: true  },
          { n: 56, t: 'Me explican claramente el efecto de mi trabajo en la empresa',                         inv: true  },
          { n: 57, t: 'Me explican claramente los objetivos de mi trabajo',                                   inv: true  },
          { n: 58, t: 'Me informan claramente quién me puede orientar para hacer mi trabajo',                 inv: true  },
          { n: 59, t: 'Me informan claramente con quién puedo resolver los asuntos de trabajo',               inv: true  }
        ]
      },
      {
        titulo: 'Formación y capacitación',
        preguntas: [
          { n: 60, t: 'La empresa me permite asistir a capacitaciones relacionadas con mi trabajo', inv: true },
          { n: 61, t: 'Recibo capacitación útil para hacer mi trabajo',                            inv: true },
          { n: 62, t: 'Recibo capacitación que me ayuda a hacer mejor mi trabajo',                 inv: true }
        ]
      },
      {
        titulo: 'Relación con el jefe',
        preguntas: [
          { n: 63, t: 'Mi jefe me da instrucciones claras',                                            inv: true },
          { n: 64, t: 'Mi jefe ayuda a organizar mejor el trabajo',                                    inv: true },
          { n: 65, t: 'Mi jefe tiene en cuenta mis puntos de vista y opiniones',                       inv: true },
          { n: 66, t: 'Mi jefe me anima para hacer mejor mi trabajo',                                  inv: true },
          { n: 67, t: 'Mi jefe distribuye las tareas de forma que me facilita el trabajo',             inv: true },
          { n: 68, t: 'Mi jefe me comunica a tiempo la información relacionada con el trabajo',        inv: true },
          { n: 69, t: 'La orientación que me da mi jefe me ayuda a hacer mejor el trabajo',            inv: true },
          { n: 70, t: 'Mi jefe me ayuda a progresar en el trabajo',                                    inv: true },
          { n: 71, t: 'Mi jefe me ayuda a sentirme bien en el trabajo',                                inv: true },
          { n: 72, t: 'Mi jefe ayuda a solucionar los problemas que se presentan en el trabajo',       inv: true },
          { n: 73, t: 'Siento que puedo confiar en mi jefe',                                           inv: true },
          { n: 74, t: 'Mi jefe me escucha cuando tengo problemas de trabajo',                          inv: true },
          { n: 75, t: 'Mi jefe me brinda su apoyo cuando lo necesito',                                 inv: true }
        ]
      },
      {
        titulo: 'Relaciones con compañeros',
        preguntas: [
          { n: 76, t: 'Me agrada el ambiente de mi grupo de trabajo',                                      inv: true  },
          { n: 77, t: 'En mi grupo de trabajo me tratan de forma respetuosa',                              inv: true  },
          { n: 78, t: 'Siento que puedo confiar en mis compañeros de trabajo',                             inv: true  },
          { n: 79, t: 'Me siento a gusto con mis compañeros de trabajo',                                   inv: true  },
          { n: 80, t: 'En mi grupo de trabajo algunas personas me maltratan',                              inv: false },
          { n: 81, t: 'Entre compañeros solucionamos los problemas de forma respetuosa',                   inv: true  },
          { n: 82, t: 'Hay integración en mi grupo de trabajo',                                            inv: true  },
          { n: 83, t: 'Mi grupo de trabajo es muy unido',                                                  inv: true  },
          { n: 84, t: 'Las personas en mi trabajo me hacen sentir parte del grupo',                        inv: true  },
          { n: 85, t: 'Cuando tenemos que realizar trabajo de grupo los compañeros colaboran',             inv: true  },
          { n: 86, t: 'Es fácil poner de acuerdo al grupo para hacer el trabajo',                         inv: true  },
          { n: 87, t: 'Mis compañeros de trabajo me ayudan cuando tengo dificultades',                     inv: true  },
          { n: 88, t: 'En mi trabajo las personas nos apoyamos unos a otros',                              inv: true  },
          { n: 89, t: 'Algunos compañeros de trabajo me escuchan cuando tengo problemas',                  inv: true  }
        ]
      },
      {
        titulo: 'Retroalimentación del desempeño',
        preguntas: [
          { n: 90, t: 'Me informan sobre lo que hago bien en mi trabajo',                              inv: true },
          { n: 91, t: 'Me informan sobre lo que debo mejorar en mi trabajo',                           inv: true },
          { n: 92, t: 'La información que recibo sobre mi rendimiento en el trabajo es clara',         inv: true },
          { n: 93, t: 'La forma como evalúan mi trabajo en la empresa me ayuda a mejorar',             inv: true },
          { n: 94, t: 'Me informan a tiempo sobre lo que debo mejorar en el trabajo',                  inv: true }
        ]
      },
      {
        titulo: 'Reconocimiento y recompensas',
        preguntas: [
          { n: 95,  t: 'En la empresa confían en mi trabajo',                                               inv: true },
          { n: 96,  t: 'En la empresa me pagan a tiempo mi salario',                                        inv: true },
          { n: 97,  t: 'El pago que recibo es el que me ofreció la empresa',                                inv: true },
          { n: 98,  t: 'El pago que recibo es el que merezco por el trabajo que realizo',                   inv: true },
          { n: 99,  t: 'En mi trabajo tengo posibilidades de progresar',                                    inv: true },
          { n: 100, t: 'Las personas que hacen bien el trabajo pueden progresar en la empresa',             inv: true },
          { n: 101, t: 'La empresa se preocupa por el bienestar de los trabajadores',                       inv: true },
          { n: 102, t: 'Mi trabajo en la empresa es estable',                                               inv: true },
          { n: 103, t: 'El trabajo que hago me hace sentir bien',                                           inv: true },
          { n: 104, t: 'Siento orgullo de trabajar en esta empresa',                                        inv: true },
          { n: 105, t: 'Hablo bien de la empresa con otras personas',                                       inv: true }
        ]
      }
    ],
    seccionesOpcionales: [
      {
        titulo: 'Atención a clientes y usuarios', cond: 'clientes',
        preguntas: [
          { n: 106, t: 'Atiendo clientes o usuarios muy enojados',                                       inv: false },
          { n: 107, t: 'Atiendo clientes o usuarios muy preocupados',                                    inv: false },
          { n: 108, t: 'Atiendo clientes o usuarios muy tristes',                                        inv: false },
          { n: 109, t: 'Mi trabajo me exige atender personas muy enfermas',                              inv: false },
          { n: 110, t: 'Mi trabajo me exige atender personas muy necesitadas de ayuda',                  inv: false },
          { n: 111, t: 'Atiendo clientes o usuarios que me maltratan',                                   inv: false },
          { n: 112, t: 'Para hacer mi trabajo debo demostrar sentimientos distintos a los míos',         inv: false },
          { n: 113, t: 'Mi trabajo me exige atender situaciones de violencia',                           inv: false },
          { n: 114, t: 'Mi trabajo me exige atender situaciones muy tristes o dolorosas',                inv: false }
        ]
      },
      {
        titulo: 'Personas bajo su supervisión', cond: 'colaboradores',
        preguntas: [
          { n: 115, t: 'Tengo colaboradores que comunican tarde los asuntos de trabajo',                 inv: false },
          { n: 116, t: 'Tengo colaboradores que tienen comportamientos irrespetuosos',                   inv: false },
          { n: 117, t: 'Tengo colaboradores que dificultan la organización del trabajo',                 inv: false },
          { n: 118, t: 'Tengo colaboradores que guardan silencio cuando les piden opiniones',            inv: false },
          { n: 119, t: 'Tengo colaboradores que dificultan el logro de los resultados del trabajo',     inv: false },
          { n: 120, t: 'Tengo colaboradores que expresan de forma irrespetuosa sus desacuerdos',        inv: false },
          { n: 121, t: 'Tengo colaboradores que cooperan poco cuando se necesita',                       inv: false },
          { n: 122, t: 'Tengo colaboradores que me preocupan por su desempeño',                         inv: false },
          { n: 123, t: 'Tengo colaboradores que ignoran las sugerencias para mejorar su trabajo',       inv: false }
        ]
      }
    ],
    dimensiones: [
      { nombre: 'Características del liderazgo',                          dom: 'Liderazgo y relaciones sociales', pregs: [63,64,65,66,67,68,69,70,71,72,73,74,75] },
      { nombre: 'Relaciones sociales en el trabajo',                      dom: 'Liderazgo y relaciones sociales', pregs: [76,77,78,79,80,81,82,83,84,85,86,87,88,89] },
      { nombre: 'Retroalimentación del desempeño',                        dom: 'Liderazgo y relaciones sociales', pregs: [90,91,92,93,94] },
      { nombre: 'Relación con los colaboradores (subordinados)',           dom: 'Liderazgo y relaciones sociales', pregs: [115,116,117,118,119,120,121,122,123] },
      { nombre: 'Claridad de rol',                                        dom: 'Control sobre el trabajo',        pregs: [53,54,55,56,57,58,59] },
      { nombre: 'Capacitación',                                           dom: 'Control sobre el trabajo',        pregs: [60,61,62] },
      { nombre: 'Participación y manejo del cambio',                      dom: 'Control sobre el trabajo',        pregs: [48,49,50,51,52] },
      { nombre: 'Oportunidades para uso y desarrollo de habilidades',     dom: 'Control sobre el trabajo',        pregs: [39,40,41,42] },
      { nombre: 'Control y autonomía sobre el trabajo',                   dom: 'Control sobre el trabajo',        pregs: [43,44,45,46,47] },
      { nombre: 'Demandas ambientales y de esfuerzo físico',              dom: 'Demandas del trabajo',            pregs: [1,2,3,4,5,6,7,8,9,10,11,12] },
      { nombre: 'Demandas emocionales',                                   dom: 'Demandas del trabajo',            pregs: [106,107,108,109,110,111,112,113,114] },
      { nombre: 'Demandas cuantitativas',                                 dom: 'Demandas del trabajo',            pregs: [13,14,15] },
      { nombre: 'Influencia del trabajo sobre el entorno extralaboral',   dom: 'Demandas del trabajo',            pregs: [35,36,37,38] },
      { nombre: 'Exigencias de responsabilidad del cargo',                dom: 'Demandas del trabajo',            pregs: [22,23,24,25,26] },
      { nombre: 'Demandas de carga mental',                               dom: 'Demandas del trabajo',            pregs: [16,17,18,19,20,21] },
      { nombre: 'Consistencia del rol',                                   dom: 'Demandas del trabajo',            pregs: [27,28,29,30] },
      { nombre: 'Demandas de la jornada de trabajo',                      dom: 'Demandas del trabajo',            pregs: [31,32,33,34] },
      { nombre: 'Recompensas derivadas de la pertenencia a la organización', dom: 'Recompensas',                 pregs: [95,99,100,101,102,103,104,105] },
      { nombre: 'Reconocimiento y compensación',                          dom: 'Recompensas',                     pregs: [96,97,98] }
    ]
  };

  /* ══════════════════════════════════════════════
     INTRALABORAL FORMA B
  ══════════════════════════════════════════════ */
  const intraB = {
    secciones: [
      {
        titulo: 'Condiciones ambientales',
        preguntas: [
          { n: 1,  t: 'El ruido en el lugar donde trabajo es molesto',                                                inv: false },
          { n: 2,  t: 'En el lugar donde trabajo hace mucho frío',                                                    inv: false },
          { n: 3,  t: 'En el lugar donde trabajo hace mucho calor',                                                   inv: false },
          { n: 4,  t: 'El aire en el lugar donde trabajo es fresco y agradable',                                      inv: true  },
          { n: 5,  t: 'La luz del sitio donde trabajo es agradable',                                                  inv: true  },
          { n: 6,  t: 'El espacio donde trabajo es cómodo',                                                           inv: true  },
          { n: 7,  t: 'En mi trabajo me preocupa estar expuesto a sustancias químicas que afecten mi salud',          inv: false },
          { n: 8,  t: 'Mi trabajo me exige hacer mucho esfuerzo físico',                                              inv: false },
          { n: 9,  t: 'Los equipos o herramientas con los que trabajo son cómodos',                                   inv: true  },
          { n: 10, t: 'En mi trabajo me preocupa estar expuesto a microbios, animales o plantas que afecten mi salud',inv: false },
          { n: 11, t: 'Me preocupa accidentarme en mi trabajo',                                                       inv: false },
          { n: 12, t: 'El lugar donde trabajo es limpio y ordenado',                                                  inv: true  }
        ]
      },
      {
        titulo: 'Carga de trabajo',
        preguntas: [
          { n: 13, t: 'Por la cantidad de trabajo que tengo debo quedarme tiempo adicional', inv: false },
          { n: 14, t: 'Me alcanza el tiempo de trabajo para tener al día mis deberes',       inv: true  },
          { n: 15, t: 'Por la cantidad de trabajo que tengo debo trabajar sin parar',        inv: false }
        ]
      },
      {
        titulo: 'Esfuerzo mental',
        preguntas: [
          { n: 16, t: 'Mi trabajo me exige hacer mucho esfuerzo mental',         inv: false },
          { n: 17, t: 'Mi trabajo me exige estar muy concentrado',                inv: false },
          { n: 18, t: 'Mi trabajo me exige memorizar mucha información',          inv: false },
          { n: 19, t: 'En mi trabajo tengo que hacer cálculos matemáticos',       inv: false },
          { n: 20, t: 'Mi trabajo requiere que me fije en pequeños detalles',     inv: false }
        ]
      },
      {
        titulo: 'Jornada de trabajo',
        preguntas: [
          { n: 21, t: 'Trabajo en horario de noche',                                                          inv: false },
          { n: 22, t: 'En mi trabajo es posible tomar pausas para descansar',                                 inv: true  },
          { n: 23, t: 'Mi trabajo me exige laborar en días de descanso, festivos o fines de semana',          inv: false },
          { n: 24, t: 'En mi trabajo puedo tomar fines de semana o días de descanso al mes',                  inv: true  },
          { n: 25, t: 'Cuando estoy en casa sigo pensando en el trabajo',                                     inv: false },
          { n: 26, t: 'Discuto con mi familia o amigos por causa de mi trabajo',                              inv: false },
          { n: 27, t: 'Debo atender asuntos de trabajo cuando estoy en casa',                                 inv: false },
          { n: 28, t: 'Por mi trabajo el tiempo que paso con mi familia y amigos es muy poco',                inv: false }
        ]
      },
      {
        titulo: 'Control y autonomía',
        preguntas: [
          { n: 29, t: 'En mi trabajo puedo hacer cosas nuevas',                                     inv: true },
          { n: 30, t: 'Mi trabajo me permite desarrollar mis habilidades',                          inv: true },
          { n: 31, t: 'Mi trabajo me permite aplicar mis conocimientos',                            inv: true },
          { n: 32, t: 'Mi trabajo me permite aprender nuevas cosas',                                inv: true },
          { n: 33, t: 'Puedo tomar pausas cuando las necesito',                                     inv: true },
          { n: 34, t: 'Puedo decidir cuánto trabajo hago en el día',                                inv: true },
          { n: 35, t: 'Puedo decidir la velocidad a la que trabajo',                                inv: true },
          { n: 36, t: 'Puedo cambiar el orden de las actividades en mi trabajo',                    inv: true },
          { n: 37, t: 'Puedo parar un momento mi trabajo para atender algún asunto personal',       inv: true }
        ]
      },
      {
        titulo: 'Cambios en el trabajo',
        preguntas: [
          { n: 38, t: 'Me explican claramente los cambios que ocurren en mi trabajo',                                 inv: true },
          { n: 39, t: 'Puedo dar sugerencias sobre los cambios que ocurren en mi trabajo',                            inv: true },
          { n: 40, t: 'Cuando se presentan cambios en mi trabajo se tienen en cuenta mis ideas y sugerencias',        inv: true }
        ]
      },
      {
        titulo: 'Información sobre el trabajo',
        preguntas: [
          { n: 41, t: 'Me informan con claridad cuáles son mis funciones',                                    inv: true },
          { n: 42, t: 'Me informan cuáles son las decisiones que puedo tomar en mi trabajo',                  inv: true },
          { n: 43, t: 'Me explican claramente los resultados que debo lograr en mi trabajo',                  inv: true },
          { n: 44, t: 'Me explican claramente los objetivos de mi trabajo',                                   inv: true },
          { n: 45, t: 'Me informan claramente con quién puedo resolver los asuntos de trabajo',               inv: true }
        ]
      },
      {
        titulo: 'Formación y capacitación',
        preguntas: [
          { n: 46, t: 'La empresa me permite asistir a capacitaciones relacionadas con mi trabajo', inv: true },
          { n: 47, t: 'Recibo capacitación útil para hacer mi trabajo',                             inv: true },
          { n: 48, t: 'Recibo capacitación que me ayuda a hacer mejor mi trabajo',                  inv: true }
        ]
      },
      {
        titulo: 'Relación con el jefe',
        preguntas: [
          { n: 49, t: 'Mi jefe ayuda a organizar mejor el trabajo',                                    inv: true },
          { n: 50, t: 'Mi jefe tiene en cuenta mis puntos de vista y opiniones',                       inv: true },
          { n: 51, t: 'Mi jefe me anima para hacer mejor mi trabajo',                                  inv: true },
          { n: 52, t: 'Mi jefe distribuye las tareas de forma que me facilita el trabajo',             inv: true },
          { n: 53, t: 'Mi jefe me comunica a tiempo la información relacionada con el trabajo',        inv: true },
          { n: 54, t: 'La orientación que me da mi jefe me ayuda a hacer mejor el trabajo',            inv: true },
          { n: 55, t: 'Mi jefe me ayuda a progresar en el trabajo',                                    inv: true },
          { n: 56, t: 'Mi jefe me ayuda a sentirme bien en el trabajo',                                inv: true },
          { n: 57, t: 'Mi jefe ayuda a solucionar los problemas que se presentan en el trabajo',       inv: true },
          { n: 58, t: 'Mi jefe me trata con respeto',                                                  inv: true },
          { n: 59, t: 'Siento que puedo confiar en mi jefe',                                           inv: true },
          { n: 60, t: 'Mi jefe me escucha cuando tengo problemas de trabajo',                          inv: true },
          { n: 61, t: 'Mi jefe me brinda su apoyo cuando lo necesito',                                 inv: true }
        ]
      },
      {
        titulo: 'Relaciones con compañeros',
        preguntas: [
          { n: 62, t: 'Me agrada el ambiente de mi grupo de trabajo',                                      inv: true  },
          { n: 63, t: 'En mi grupo de trabajo me tratan de forma respetuosa',                              inv: true  },
          { n: 64, t: 'Siento que puedo confiar en mis compañeros de trabajo',                             inv: true  },
          { n: 65, t: 'Me siento a gusto con mis compañeros de trabajo',                                   inv: true  },
          { n: 66, t: 'En mi grupo de trabajo algunas personas me maltratan',                              inv: false },
          { n: 67, t: 'Entre compañeros solucionamos los problemas de forma respetuosa',                   inv: true  },
          { n: 68, t: 'Mi grupo de trabajo es muy unido',                                                  inv: true  },
          { n: 69, t: 'Cuando tenemos que realizar trabajo de grupo los compañeros colaboran',             inv: true  },
          { n: 70, t: 'Es fácil poner de acuerdo al grupo para hacer el trabajo',                         inv: true  },
          { n: 71, t: 'Mis compañeros de trabajo me ayudan cuando tengo dificultades',                     inv: true  },
          { n: 72, t: 'En mi trabajo las personas nos apoyamos unos a otros',                              inv: true  },
          { n: 73, t: 'Algunos compañeros de trabajo me escuchan cuando tengo problemas',                  inv: true  }
        ]
      },
      {
        titulo: 'Retroalimentación del desempeño',
        preguntas: [
          { n: 74, t: 'Me informan sobre lo que hago bien en mi trabajo',                              inv: true },
          { n: 75, t: 'Me informan sobre lo que debo mejorar en mi trabajo',                           inv: true },
          { n: 76, t: 'La información que recibo sobre mi rendimiento en el trabajo es clara',         inv: true },
          { n: 77, t: 'La forma como evalúan mi trabajo en la empresa me ayuda a mejorar',             inv: true },
          { n: 78, t: 'Me informan a tiempo sobre lo que debo mejorar en el trabajo',                  inv: true }
        ]
      },
      {
        titulo: 'Reconocimiento y recompensas',
        preguntas: [
          { n: 79, t: 'En la empresa me pagan a tiempo mi salario',                                         inv: true },
          { n: 80, t: 'El pago que recibo es el que me ofreció la empresa',                                 inv: true },
          { n: 81, t: 'El pago que recibo es el que merezco por el trabajo que realizo',                    inv: true },
          { n: 82, t: 'En mi trabajo tengo posibilidades de progresar',                                     inv: true },
          { n: 83, t: 'Las personas que hacen bien el trabajo pueden progresar en la empresa',              inv: true },
          { n: 84, t: 'La empresa se preocupa por el bienestar de los trabajadores',                        inv: true },
          { n: 85, t: 'Mi trabajo en la empresa es estable',                                                inv: true },
          { n: 86, t: 'El trabajo que hago me hace sentir bien',                                            inv: true },
          { n: 87, t: 'Siento orgullo de trabajar en esta empresa',                                         inv: true },
          { n: 88, t: 'Hablo bien de la empresa con otras personas',                                        inv: true }
        ]
      }
    ],
    seccionesOpcionales: [
      {
        titulo: 'Atención a clientes y usuarios', cond: 'clientes',
        preguntas: [
          { n: 89, t: 'Atiendo clientes o usuarios muy enojados',                                       inv: false },
          { n: 90, t: 'Atiendo clientes o usuarios muy preocupados',                                    inv: false },
          { n: 91, t: 'Atiendo clientes o usuarios muy tristes',                                        inv: false },
          { n: 92, t: 'Mi trabajo me exige atender personas muy enfermas',                              inv: false },
          { n: 93, t: 'Mi trabajo me exige atender personas muy necesitadas de ayuda',                  inv: false },
          { n: 94, t: 'Atiendo clientes o usuarios que me maltratan',                                   inv: false },
          { n: 95, t: 'Mi trabajo me exige atender situaciones de violencia',                           inv: false },
          { n: 96, t: 'Mi trabajo me exige atender situaciones muy tristes o dolorosas',                inv: false },
          { n: 97, t: 'Puedo expresar tristeza o enojo frente a las personas que atiendo',             inv: true  }
        ]
      }
    ],
    dimensiones: [
      { nombre: 'Características del liderazgo',                        dom: 'Liderazgo y relaciones sociales', pregs: [49,50,51,52,53,54,55,56,57,58,59,60,61] },
      { nombre: 'Relaciones sociales en el trabajo',                    dom: 'Liderazgo y relaciones sociales', pregs: [62,63,64,65,66,67,68,69,70,71,72,73] },
      { nombre: 'Retroalimentación del desempeño',                      dom: 'Liderazgo y relaciones sociales', pregs: [74,75,76,77,78] },
      { nombre: 'Claridad de rol',                                      dom: 'Control sobre el trabajo',        pregs: [41,42,43,44,45] },
      { nombre: 'Capacitación',                                         dom: 'Control sobre el trabajo',        pregs: [46,47,48] },
      { nombre: 'Participación y manejo del cambio',                    dom: 'Control sobre el trabajo',        pregs: [38,39,40] },
      { nombre: 'Oportunidades para uso y desarrollo de habilidades',   dom: 'Control sobre el trabajo',        pregs: [29,30,31,32] },
      { nombre: 'Control y autonomía sobre el trabajo',                 dom: 'Control sobre el trabajo',        pregs: [33,34,35,36,37] },
      { nombre: 'Demandas ambientales y de esfuerzo físico',            dom: 'Demandas del trabajo',            pregs: [1,2,3,4,5,6,7,8,9,10,11,12] },
      { nombre: 'Demandas emocionales',                                 dom: 'Demandas del trabajo',            pregs: [89,90,91,92,93,94,95,96,97] },
      { nombre: 'Demandas cuantitativas',                               dom: 'Demandas del trabajo',            pregs: [13,14,15] },
      { nombre: 'Influencia del trabajo sobre el entorno extralaboral', dom: 'Demandas del trabajo',            pregs: [25,26,27,28] },
      { nombre: 'Demandas de carga mental',                             dom: 'Demandas del trabajo',            pregs: [16,17,18,19,20] },
      { nombre: 'Demandas de la jornada de trabajo',                    dom: 'Demandas del trabajo',            pregs: [21,22,23,24] },
      { nombre: 'Recompensas derivadas de la pertenencia a la organización', dom: 'Recompensas',              pregs: [82,83,84,85,86,87,88] },
      { nombre: 'Reconocimiento y compensación',                        dom: 'Recompensas',                     pregs: [79,80,81] }
    ]
  };
  
  /* ══════════════════════════════════════════════
     CUESTIONARIO DE ESTRÉS (TERCERA VERSIÓN)
  ══════════════════════════════════════════════ */
  const estres = {
    secciones: [
      {
        titulo: 'Sintomatología de Estrés',
        preguntas: [
          { n: 1,  t: 'Dolores en el cuello y espalda o tensión muscular.', inv: false },
          { n: 2,  t: 'Problemas gastrointestinales, úlcera péptica, acidez, problemas digestivos o del colon.', inv: false },
          { n: 3,  t: 'Problemas respiratorios.', inv: false },
          { n: 4,  t: 'Dolor de cabeza.', inv: false },
          { n: 5,  t: 'Trastornos del sueño como somnolencia durante el día o desvelo en la noche.', inv: false },
          { n: 6,  t: 'Palpitaciones en el pecho o problemas cardíacos.', inv: false },
          { n: 7,  t: 'Cambios fuertes del apetito.', inv: false },
          { n: 8,  t: 'Problemas relacionados con la función de los órganos genitales (impotencia, frigidez).', inv: false },
          { n: 9,  t: 'Dificultad en las relaciones familiares.', inv: false },
          { n: 10, t: 'Dificultad para permanecer quieto o dificultad para iniciar actividades.', inv: false },
          { n: 11, t: 'Dificultad en las relaciones con otras personas.', inv: false },
          { n: 12, t: 'Sensación de aislamiento y desinterés.', inv: false },
          { n: 13, t: 'Sentimiento de sobrecarga de trabajo.', inv: false },
          { n: 14, t: 'Dificultad para concentrarse, olvidos frecuentes.', inv: false },
          { n: 15, t: 'Aumento en el número de accidentes de trabajo.', inv: false },
          { n: 16, t: 'Sentimiento de frustración, de no haber hecho lo que se quería en la vida.', inv: false },
          { n: 17, t: 'Cansancio, tedio o desgano.', inv: false },
          { n: 18, t: 'Disminución del rendimiento en el trabajo o poca creatividad.', inv: false },
          { n: 19, t: 'Deseo de no asistir al trabajo.', inv: false },
          { n: 20, t: 'Bajo compromiso o poco interés con lo que se hace.', inv: false },
          { n: 21, t: 'Dificultad para tomar decisiones.', inv: false },
          { n: 22, t: 'Deseo de cambiar de empleo.', inv: false },
          { n: 23, t: 'Sentimiento de soledad y miedo.', inv: false },
          { n: 24, t: 'Sentimiento de irritabilidad, actitudes y pensamientos negativos.', inv: false },
          { n: 25, t: 'Sentimiento de angustia, preocupación o tristeza.', inv: false },
          { n: 26, t: 'Consumo de drogas para aliviar la tensión o los nervios.', inv: false },
          { n: 27, t: 'Sentimientos de que "no vale nada", o " no sirve para nada".', inv: false },
          { n: 28, t: 'Consumo de bebidas alcohólicas o café o cigarrillo.', inv: false },
          { n: 29, t: 'Sentimiento de que está perdiendo la razón.', inv: false },
          { n: 30, t: 'Comportamientos rígidos, obstinación o terquedad.', inv: false },
          { n: 31, t: 'Sensación de no poder manejar los problemas de la vida.', inv: false }
        ]
      }
    ],
    dimensiones: [
      { nombre: 'Síntomas de estrés', dom: 'General', pregs: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31] }
    ]
  };

  function deepMerge(target, source) {
    if (!source) return;
    Object.keys(source).forEach(key => {
      if (source[key] !== null && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        if (!target[key] || typeof target[key] !== 'object') target[key] = {};
        deepMerge(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    });
  }

  function save() {
    try {
      localStorage.setItem('psico_resps', JSON.stringify(R));
      localStorage.setItem('psico_meta', JSON.stringify(meta));
    } catch(e) {
      console.warn('No se pudo guardar en localStorage:', e);
    }
  }

  /* saveMeta: persiste metadatos cada vez que cambia un campo de texto/fecha/checkbox */
  function saveMeta() {
    try {
      localStorage.setItem('psico_meta', JSON.stringify(meta));
    } catch(e) {}
  }

  function load() {
    const savedR = localStorage.getItem('psico_resps');
    const savedM = localStorage.getItem('psico_meta');
    if (savedR) {
      try {
        const parsedR = JSON.parse(savedR);
        Object.assign(R.extra,  parsedR.extra  || {});
        Object.assign(R.intraA, parsedR.intraA || {});
        Object.assign(R.intraB, parsedR.intraB || {});
        Object.assign(R.estres, parsedR.estres || {});
      } catch(e) { console.warn('Error cargando respuestas:', e); }
    }
    if (savedM) {
      try {
        const parsedM = JSON.parse(savedM);
        if (parsedM.tipoEvaluacion) meta.tipoEvaluacion = parsedM.tipoEvaluacion;
        // CRÍTICO: restaurar el flag de registro
        if (parsedM.userRegistered) meta.userRegistered = true;
        if (parsedM.comun) deepMerge(meta.comun, parsedM.comun);
        
        // MIGRACIÓN: Si no hay 'comun' pero hay datos viejos, moverlos
        if (!parsedM.comun) {
          const old = parsedM.intraA?.datos?.nombre ? parsedM.intraA : 
                      parsedM.intraB?.datos?.nombre ? parsedM.intraB : parsedM.extra;
          if (old && old.datos) {
            deepMerge(meta.comun.datos, old.datos);
            if (old.evaluador) deepMerge(meta.comun.evaluador, old.evaluador);
          }
        }

        deepMerge(meta.extra,  parsedM.extra  || {});
        deepMerge(meta.intraA, parsedM.intraA || {});
        deepMerge(meta.intraB, parsedM.intraB || {});
        deepMerge(meta.estres, parsedM.estres || {});
      } catch(e) { console.warn('Error cargando metadatos:', e); }
    }
  }

  function exportAll() { return { R, meta }; }

  function importAll(json) {
    if (!json) return;
    if (json.R) {
      Object.assign(R.extra,  json.R.extra  || {});
      Object.assign(R.intraA, json.R.intraA || {});
      Object.assign(R.intraB, json.R.intraB || {});
      Object.assign(R.estres, json.R.estres || {});
    }
    if (json.meta) {
      if (json.meta.tipoEvaluacion) meta.tipoEvaluacion = json.meta.tipoEvaluacion;
      // CRÍTICO: restaurar el flag de registro
      if (json.meta.userRegistered) meta.userRegistered = true;
      if (json.meta.comun) Object.assign(meta.comun, json.meta.comun);
      
      // MIGRACIÓN IMPORTACIÓN
      if (!json.meta.comun) {
        const old = json.meta.intraA?.datos?.nombre ? json.meta.intraA : 
                    json.meta.intraB?.datos?.nombre ? json.meta.intraB : json.meta.extra;
        if (old && old.datos) {
          Object.assign(meta.comun.datos, old.datos);
          if (old.evaluador) Object.assign(meta.comun.evaluador, old.evaluador);
        }
      }

      Object.assign(meta.extra,  json.meta.extra  || {});
      Object.assign(meta.intraA, json.meta.intraA || {});
      Object.assign(meta.intraB, json.meta.intraB || {});
      Object.assign(meta.estres, json.meta.estres || {});
    }
    save();
  }

  return { R, meta, extra, intraA, intraB, estres, save, saveMeta, load, exportAll, importAll, deepMerge };
})();
