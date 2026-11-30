(function (root) {
  const activities = {
    'GYE-ENV-SOP-025': {
      sequence: [4, 11, 20, 23],
      notes: {
        5: 'El diagrama separa las decisiones de limpieza CIP y COP. Las rutinas completas corresponden a los SOP relacionados.',
        7: 'La tabla distingue presión mínima y máxima por suministro. La foto siguiente muestra dónde se observa el nivel de cerveza en el calderín.',
        20: 'El diagrama SAM antecede al cambio de formato. La secuencia de estudio conserva el orden del documento y remite a la ficha de bloqueo aplicable.'
      }
    },
    'GYE-ENV-SOP-053': { sequence: [2, 3, 4] },
    'GYE-ENV-SOP-054': { sequence: [1, 2, 3] },
    'GYE-ENV-SOP-464': { sequence: [2, 3, 4] },
    'GYE-ENV-SWI-049': {
      notes: {
        4: 'La flecha roja señala la discontinuidad en la unión de la carrillera. Compara con la alineación de la página siguiente.',
        5: 'La flecha verde identifica la unión alineada. Las dos fotografías muestran cómo reconocer el estado descrito en la inspección.'
      },
      checks: {
        5: ['¿Qué condición ilustra la fotografía de la página 5?', 'Carrillera alineada', 'Carrillera desalineada', 'Holgura de cadena', 'Desgaste de chuck']
      }
    },
    'GYE-ENV-SWI-074': {
      sequence: [3, 4, 5],
      notes: { 4: 'Relaciona la posición del dibujo con las tres filas de la tabla: empaquetadura, anillo y anillo de centrado.' }
    },
    'GYE-ENV-SWI-097': {
      illustrationFrom: 11,
      notes: {
        2: 'Las etiquetas 1 a 5 del diagrama localizan estado, barra Tab, zona principal, zona específica de máquinas y barra de teclas.',
        3: 'La franja amarilla señalada es la línea de mensajes. La página muestra el detalle que acompaña al aviso.',
        5: 'La barra numerada distingue Krones, Producción, Funciones, Tipo y Mensajes.',
        7: 'Los números del menú Krones corresponden a limpieza de pantalla, calculadora, teclado del sistema y favoritos.'
      }
    },
    'GYE-ENV-SWI-1016': {
      notes: {
        3: 'Los llamados numerados del esquema enlazan la transmisión con sus fotografías y la tabla de inspección.',
        5: 'El dibujo ubica la zona de medición de la leva. Las unidades y límites impresos están pendientes de validación.'
      }
    },
    'GYE-ENV-SWI-844': {
      sequence: [6, 7, 8],
      notes: { 5: 'El despiece usa números de ítem. Lee el número en el dibujo y consulta la descripción en la tabla de la misma página.' }
    },
    'GYE-ENV-SWI-852': { sequence: [2, 4, 6] }
  };
  if (typeof module === 'object' && module.exports) module.exports = activities;
  else root.AcademiaActivities = activities;
})(globalThis);
