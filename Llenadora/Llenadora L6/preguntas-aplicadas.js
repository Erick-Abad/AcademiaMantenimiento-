// Capítulo, clasificación, caso y opciones. La primera opción es la correcta.
module.exports = {
  'lavadora-l6': [
    [24, true, 'El permiso se preparó para una limpieza. Ya en sitio, el equipo propone intervenir también la descarga. ¿Qué haces antes de ampliar el trabajo?',
      'Pauso y reviso el alcance, los riesgos y los controles con el responsable.', 'Uso el permiso inicial porque la descarga forma parte de la lavadora.', 'Incorporo la tarea al registro después de hacerla.'],
    [13, false, 'Una botella de prueba queda fuera del patrón de enjuague y el cedazo está limpio. ¿Qué observas primero?',
      'La distribución del rociado y la alineación de la ducha en ese punto.', 'La tensión de la malla del extractor de etiquetas.', 'La velocidad del transportador de cajas.'],
    [14, false, 'Tras un cambio de formato, la botella roza al entrar. ¿Qué verificas para orientar el diagnóstico?', 'La compatibilidad de la guía instalada y la alineación con el nuevo formato.', 'La temperatura de un tanque de otra línea.', 'El código de la escobilla del extractor.'],
    [19, false, 'Se reporta un punto seco en la descarga. ¿Qué información permite ubicarlo en el esquema de lubricación?', 'El conjunto, la posición exacta y el componente observado.', 'La concentración química del último lavado.', 'La velocidad de un transportador de otra línea.'],
    [20, false, 'Una llave resbala en la cabeza de una fijación. ¿Qué compruebas antes de retomar el ajuste?', 'La medida, el tipo y el estado de la herramienta en relación con la fijación.', 'El color de la herramienta y del equipo.', 'La antigüedad del formato de botella.'],
    [23, false, 'Aparece vidrio a la salida después de cambiar de formato. ¿Qué reportas para aplicar el plan de reacción?', 'Ubicación del vidrio, formato, momento y condiciones observadas.', 'Solo la hora aproximada en que comenzó el turno.', 'Una causa supuesta sin registrar el lugar.']
  ],
  'lavadora-l1': [
    [9, true, 'Un contratista se incorpora después de la charla previa. ¿Cómo lo integras antes de que intervenga?',
      'Repaso con él los riesgos y controles de la tarea y confirmo que los comprende.', 'Le pido iniciar y le explico los controles en la siguiente pausa.', 'Le indico que siga al resto del grupo sin revisar su tarea.'],
    [8, false, 'Encontraste una varilla rota en una zona visible de la malla. ¿Qué sigue en la inspección?',
      'Registro la ubicación y coordino con el líder mecánico la revisión de toda la superficie.', 'Mido únicamente el paso de la cadena para dar por revisada la malla.', 'Compruebo solamente que el transportador de salida se mueva.']
  ],
  'pasteurizadora-l1': [
    [2, true, 'El certificado tiene lecturas de oxígeno y explosividad, pero falta toxicidad. ¿Cómo manejas el ingreso?',
      'Mantengo el ingreso suspendido hasta obtener y validar todas las lecturas con el responsable.', 'Autorizo el ingreso porque ya hay dos lecturas.', 'Dejo que el vigía estime el dato que falta desde el acceso.'],
    [6, false, 'La banda se ve íntegra, pero una unión de cadena muestra un pasador dañado. ¿Cómo registras el hallazgo?',
      'Identifico el tanque y la unión donde está el pasador dañado.', 'Doy por conforme la extracción porque la banda se ve íntegra.', 'Registro el daño como una fuga de la compuerta.'],
    [17, true, 'Una línea de vapor puede afectar el punto de inspección y aún no está aislada. ¿Cómo autorizas el ingreso?',
      'Mantengo el ingreso pendiente hasta completar y verificar los aislamientos aplicables.', 'Ingreso porque el aislamiento eléctrico está aplicado.', 'Pido al vigía que observe la línea mientras trabajo.'],
    [18, false, 'La revisión no define un torque numérico para los pernos. ¿Qué valor utilizas al ajustar?',
      'El indicado por el fabricante y aplicado con un torquímetro calibrado.', 'El que aparece como ejemplo en una ilustración.', 'El que se utilizó en otra máquina similar.'],
    [19, true, 'Encuentras una fisura y proponen soldarla sin evaluación estructural ni permiso en caliente. ¿Qué haces?',
      'Detengo la modificación y coordino la evaluación, metodología y permisos aprobados.', 'Inicio la soldadura y registro el hallazgo al terminar.', 'Instalo una placa disponible para cubrir la fisura.'],
    [20, false, 'El esquema muestra cantidades y pesos aproximados de fulcros. ¿Qué confirmas antes de planificar la manipulación?',
      'La cantidad y el peso reales en campo y los medios de manipulación adecuados.', 'Solo el peso aproximado que aparece en el esquema.', 'El peso después de retirar los fulcros.']
  ],
  'herramientas-taladro': [
    [2, true, 'Un taladro tiene identificación vigente y un enchufe agrietado. ¿Qué decides en el chequeo?',
      'Lo dejo fuera de uso y reporto el daño para la revisión por personal calificado.', 'Lo apruebo porque la identificación está vigente.', 'Lo autorizo para perforaciones cortas a baja velocidad.'],
    [6, false, 'El taladro quedó en modo percusión después de la tarea anterior y ahora vas a atornillar. ¿Qué mando revisas primero?',
      'El selector de modo para elegir atornillado si el equipo ofrece esa función.', 'El mando de reversa porque cambia el modo de trabajo.', 'El indicador de carga porque controla la percusión.']
  ],
  'herramientas-electricas': [
    [8, true, 'El soldador tiene su protección, pero desde un paso cercano se ve el arco. ¿Qué control falta?',
      'Controlar la exposición al arco de quienes circulan antes de empezar.', 'Aumentar la intensidad del arco para terminar antes.', 'Avisar solo a las personas que ya están dentro del puesto.'],
    [9, false, 'El dado encaja en la cabeza del perno, pero queda flojo en el vástago de la llave de impacto. ¿Qué compruebas?',
      'Que el dado sea compatible tanto con el vástago como con la cabeza del perno.', 'Que la velocidad de la llave compense la holgura.', 'Que el perno se pueda apretar usando más impactos.']
  ],
  'herramientas-amoladora': [
    [6, true, 'La guarda está firme, pero el interruptor se queda trabado en la revisión previa. ¿Qué haces?',
      'Retiro la amoladora de servicio y reporto el interruptor.', 'La uso y controlo el arranque con la alimentación eléctrica.', 'La uso solo mientras otra persona esté cerca.'],
    [2, false, 'Necesitas retirar óxido de una superficie sin hacer un corte. ¿Qué característica del accesorio guía tu elección?',
      'Que esté aprobado para la preparación superficial del material.', 'Que sea el que corta más profundo en el material.', 'Que tenga el mismo color que el disco anterior.']
  ],
  'herramientas-fresadora': [
    [4, true, 'Accionaste el paro y el husillo sigue girando por inercia. ¿Cuándo puedes retirar la pieza?',
      'Después de que se detenga por completo y aplique el bloqueo previsto.', 'Cuando el giro se vea lento y pueda sujetar la pieza.', 'En cuanto se encienda el indicador de paro.'],
    [5, false, 'La pieza nueva tiene una forma distinta y la prensa anterior deja parte de la superficie sin apoyo. ¿Qué determina la preparación?',
      'La geometría de la pieza y la posibilidad de fijarla sin movimiento.', 'La velocidad usada para mecanizar la pieza anterior.', 'El orden en que se cargaron las herramientas.']
  ],
  'herramientas-soldadura': [
    [7, true, 'La soldadora pasó el preoperacional, pero aún falta verificar el aislamiento de la máquina a reparar. ¿Cuál es el siguiente paso?',
      'Mantengo la intervención pausada y coordino la verificación del aislamiento con personal autorizado.', 'Inicio con un cordón corto porque ya se revisó la soldadora.', 'Inicio si la máquina a reparar está detenida desde el mando.'],
    [2, false, 'La orden especifica TIG y en el puesto dejaron un portaelectrodo para electrodo revestido. ¿Qué conjunto necesitas?',
      'Antorcha TIG, tungsteno y suministro de argón compatibles con el equipo.', 'El mismo portaelectrodo y cualquier electrodo revestido.', 'Solo un cable de retorno más largo.']
  ],
  'llenadora-l6': [
    [5, true, 'El motor principal está aislado, pero la tarea involucra un actuador neumático. ¿Qué debes comprobar antes de intervenir?',
      'Que el aislamiento cubra también la energía neumática según la ficha del equipo.', 'Que el motor principal siga apagado y que el tablero marque cero producción.', 'Que el actuador lleve unos minutos detenido.'],
    [7, true, 'Un compañero ofrece reutilizar un dispositivo de bloqueo que quedó dañado. ¿Cómo gestionas la novedad?',
      'Interrumpo la preparación, reporto el daño y solicito el reemplazo.', 'Lo uso si todavía cierra con un poco de esfuerzo.', 'Sigo y dejo el reporte para el siguiente turno.'],
    [18, false, 'El CIP está por comenzar y aparece una fuga en un tanque. ¿Qué parte de la preparación debes cerrar primero?',
      'Verificar la disponibilidad del tanque y resolver la novedad antes de dar por lista la receta.', 'Pasar a la fase siguiente para ver si la fuga se corrige.', 'Cambiar el producto de la próxima corrida.'],
    [32, false, 'En el COP necesitas cepillar el coronador y después la mesa. ¿Cómo distingues los cepillos?',
      'Verde corto para el coronador y amarillo largo para la mesa.', 'Amarillo largo en ambos puntos.', 'Verde corto en la mesa y amarillo largo en el coronador.'],
    [44, false, 'Durante el turno aparecen botellas con merma y el visor muestra un nivel inestable. ¿Qué relación amerita revisión?',
      'La relación entre el nivel del calderín y el volumen de llenado.', 'La relación entre el código de las tapas y las lecturas del visor.', 'La relación entre el nombre del turno y los rechazos.'],
    [50, false, 'La galga confirma el coronado, pero una botella subllenada pasa el Checkmat. ¿Qué control sigue pendiente?',
      'La verificación del rechazo de botellas subllenadas.', 'La verificación del coronado con la galga.', 'La selección del formato por el color de la etiqueta.'],
    [71, false, 'Durante la inspección ves rayas pronunciadas en la rodadura de una leva. ¿Qué otro componente puede verse afectado?',
      'Los rodillos que se desplazan sobre esa leva.', 'Los manómetros de servicio en el tablero.', 'La malla del extractor de etiquetas.'],
    [20, false, 'El CIP no recircula y las válvulas permanecen inmóviles. ¿Qué datos orientan el reporte?', 'El estado del programa CIP y del suministro de aire a las válvulas.', 'La galga del coronador y la posición de las guías.', 'El código del cartón de tapas.'],
    [41, true, 'En la revisión de arranque falla un dispositivo de Seguridad. ¿Qué decisión corresponde?', 'Mantener pendiente el arranque y comunicar el hallazgo al responsable.', 'Arrancar a menor velocidad para observar el proceso.', 'Registrar el hallazgo después de iniciar producción.'],
    [47, false, 'La inyección HDE presenta una desviación durante el arranque. ¿Qué verificaciones ayudan a caracterizarla?', 'La presión, la temperatura y la dirección de la inyección.', 'El paso de una cadena del extractor de etiquetas.', 'La vigencia del disco de corte del taller.'],
    [51, true, 'Una guarda presenta una anomalía durante la operación. ¿Qué información dejas para su seguimiento?', 'La guarda afectada, la condición observada y el registro de operación actualizado.', 'La lectura de un manómetro de otro equipo.', 'Únicamente el formato que se produjo.'],
    [57, true, 'Hay que cambiar de formato. ¿Qué verificas antes de intervenir sobre el equipo?', 'La aplicación del SAM vigente que corresponde al cambio de formato.', 'Que la llenadora lleve varios minutos detenida.', 'Que el turno anterior haya usado el mismo envase.'],
    [63, false, 'Durante un corte por botellas quedan envases que aún llegan desde la lavadora. ¿Qué coordinas?', 'La llegada y el paso de los últimos envases por la llenadora.', 'El cambio de tanque de cerveza como primera acción.', 'El color de las próximas tapillas.'],
    [110, false, 'Se observa una fuga por la empaquetadura de la bomba HDE. ¿Qué comprobaciones orientan el diagnóstico?', 'La orientación del empaque y el ajuste de la tornillería con el responsable.', 'La alineación del sinfín y la selección de tapas.', 'La velocidad de la banda de descarga.']
  ],
  'llenadora-l7': [
    [13, true, 'El equipo ya hizo el DPA, pero cambió el alcance de la tarea. ¿Qué hace el grupo antes de actuar?',
      'Se detiene y confirma los riesgos y controles para el nuevo alcance.', 'Se apoya en el DPA anterior porque sigue siendo la misma máquina.', 'Completa la tarea nueva y actualiza el DPA al cierre.'],
    [27, true, 'Durante la verificación previa de JOG el equipo sigue habilitado con una puerta abierta. ¿Qué haces?',
      'Suspendo la tarea, reporto la condición y solicito verificar el enclavamiento.', 'Continúo si el encargado avisa cada movimiento.', 'Arranco para comprobar si la puerta se cierra durante el movimiento.'],
    [3, false, 'El sello entre la tulipa y la botella es deficiente. ¿Dónde localizas primero el contacto que debes revisar?',
      'En la unión entre la tulipa y el pico de la botella.', 'En el rodillo de salida de la mesa.', 'En la carcasa del mando JOG.'],
    [6, false, 'Tras el montaje se desprende una tulipa. ¿Qué parte revisas antes de devolver el equipo a producción?',
      'La posición de la vincha que sujeta la tulipa.', 'La barra de pestañas de la pantalla.', 'El recipiente de tapillas descartadas.'],
    [18, false, 'Un aviso aparece y desaparece en la pantalla de estado cuando la máquina cambia de fase. ¿Qué anotas para el diagnóstico?',
      'El mensaje exacto y el momento o fase en que apareció.', 'Solo la velocidad que tenía la máquina al iniciar el turno.', 'Únicamente si la pantalla seguía encendida.'],
    [24, false, 'Ya registraste un aviso y quieres distinguir si hay una falla activa del equipo. ¿Qué área de la interfaz utilizas?',
      'El diagnóstico de máquina y el estado de las alarmas.', 'La calculadora del sistema.', 'El teclado de entrada de texto.'],
    [4, false, 'Dos repuestos de tulipa se parecen. ¿Qué información permite distinguirlos antes del montaje?', 'La posición y la referencia de la empaquetadura y los anillos.', 'El orden en que llegaron al almacén.', 'La alarma activa del HMI.'],
    [5, false, 'Al terminar el montaje de la tulipa, ¿qué comprobación confirma el asentamiento y la sujeción?', 'Verificar el asiento de la tulipa y la orientación de la curva de la vincha prevista para el equipo.', 'Verificar únicamente la velocidad de salida.', 'Registrar el cambio de turno sin revisar el montaje.'],
    [19, false, 'Necesitas pasar a otra pantalla del HMI y comprobar cuál quedó activa. ¿Qué control utilizas?', 'La barra Tab y el indicador de la tarjeta activa.', 'El selector de movimiento JOG.', 'El mando de inversión de giro.'],
    [28, true, 'Se va a mover el equipo paso a paso y otra persona se acerca al acceso. ¿Qué debe confirmar el encargado antes del movimiento?', 'La comunicación, el acceso despejado y la coordinación del doble mando.', 'La velocidad de la última corrida de producción.', 'La referencia de las últimas tapas utilizadas.']
  ]
};
