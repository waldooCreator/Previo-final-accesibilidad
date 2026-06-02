/* ============================================================
   Guion narrativo — Modo escucha activo
   Cubre todo el contenido informativo de la página
   ============================================================ */

var NarrationScript = (function () {
  'use strict';

  var welcomeManual =
    'Esta aplicación es accesible para las personas con problemas de visión. ' +
    'Si deseas activar el modo escucha activo, oprime la tecla tabulador y oprime enter.';

  var welcomeAuto =
    'Modo escucha activo iniciado. ' +
    'Comenzamos con la introducción al estoicismo. ' +
    'Puedes pausar con la barra espaciadora, avanzar con la flecha derecha, ' +
    'o salir con escape en cualquier momento.';

  var sections = [
    {
      id: 'hero',
      selector: '#hero',
      label: 'Filosofía Estoica',
      transition: null,
      blocks: [
        {
          type: 'content',
          text:
            'Filosofía Estoica. ' +
            'Hace más de dos mil años, en las calles de Atenas y los palacios de Roma, ' +
            'nació una filosofía práctica. No prometía riqueza ni fama. ' +
            'Prometía algo más valioso: serenidad interior frente a cualquier circunstancia. ' +
            'El estoicismo te enseña a distinguir lo que puedes controlar de lo que no, ' +
            'a vivir con virtud y a encontrar la calma en medio de la tormenta.'
        }
      ]
    },
    {
      id: 'principios',
      selector: '#principios',
      label: 'Los cuatro pilares del estoicismo',
      transition:
        'Ahora pasaremos a la sección de los cuatro pilares del estoicismo. ' +
        'Aquí es importante recalcar que no son ideas abstractas: ' +
        'son herramientas concretas para vivir mejor cada día. ' +
        'Los estoicos identificaron cuatro virtudes fundamentales.',
      blocks: [
        {
          type: 'content',
          text:
            'Primera virtud: Sabiduría. ' +
            'Saber qué está en tus manos y qué no. Actuar con criterio. ' +
            'La sabiduría estoica no es acumular datos, sino tomar mejores decisiones en cada momento.'
        },
        {
          type: 'pause',
          ms: 800
        },
        {
          type: 'content',
          text:
            'Segunda virtud: Coraje. ' +
            'Hacer lo correcto aunque cueste. El coraje no es ausencia de miedo, ' +
            'sino actuar a pesar de él. Es levantarse cada mañana y cumplir con tu deber.'
        },
        {
          type: 'pause',
          ms: 800
        },
        {
          type: 'content',
          text:
            'Tercera virtud: Justicia. ' +
            'Tratar a los demás con equidad y respeto. Somos parte de una comunidad. ' +
            'Lo que haces afecta a otros, y lo que otros hacen te afecta a ti.'
        },
        {
          type: 'pause',
          ms: 800
        },
        {
          type: 'content',
          text:
            'Cuarta virtud: Templanza. ' +
            'Dominar tus impulsos. No ser esclavo de los deseos. ' +
            'La templanza te da libertad: dejas de necesitar cosas externas para estar en paz.'
        }
      ]
    },
    {
      id: 'frases',
      selector: '#frases',
      label: 'Frases que resisten el paso del tiempo',
      transition:
        'Ahora pasaremos a la sección de frases célebres. ' +
        'Es importante recalcar que las palabras de Marco Aurelio, Séneca y Epicteto, ' +
        'separados por siglos y circunstancias, comparten una misma voz: la de la razón y la calma.',
      blocks: [
        {
          type: 'content',
          text:
            'Marco Aurelio, emperador romano del siglo segundo, autor de Meditaciones. ' +
            'Imagen: busto de mármol de Marco Aurelio, rostro sereno con barba rizada. ' +
            'Su célebre frase: «La felicidad de tu vida depende de la calidad de tus pensamientos».'
        },
        {
          type: 'pause',
          ms: 800
        },
        {
          type: 'content',
          text:
            'Séneca, filósofo y dramaturgo cordobés, autor de Cartas a Lucilio. ' +
            'Imagen: retrato de Séneca, hombre de mediana edad con expresión serena y toga romana. ' +
            'Escribió: «No nos atrevemos a muchas cosas porque son difíciles, ' +
            'pero son difíciles porque no nos atrevemos a hacerlas».'
        },
        {
          type: 'pause',
          ms: 800
        },
        {
          type: 'content',
          text:
            'Epicteto, filósofo que pasó de esclavo a maestro, autor del Enquiridión. ' +
            'Imagen: representación de Epicteto, hombre mayor con barba, aspecto austero y digno. ' +
            'Afirmó: «No son las cosas las que perturban a los hombres, sino las opiniones que se hacen de ellas».'
        }
      ]
    },
    {
      id: 'ensenanzas',
      selector: '#ensenanzas',
      label: 'Cuatro prácticas para aplicar hoy',
      transition:
        'Ahora pasaremos a la sección de enseñanzas prácticas. ' +
        'Recuerda que el estoicismo no se lee: se vive. ' +
        'Estas cuatro ideas puedes ponerlas en práctica al terminar de escuchar esta página.',
      blocks: [
        {
          type: 'content',
          text:
            'Primera práctica: La dicotomía del control. ' +
            'Cada mañana, pregúntate: de todo lo que me preocupa hoy, ¿qué depende realmente de mí? ' +
            'Tus acciones, tus palabras y tus juicios dependen de ti. ' +
            'La opinión de los demás, el tráfico o el clima no. ' +
            'Invierte tu energía únicamente en lo primero.'
        },
        {
          type: 'pause',
          ms: 800
        },
        {
          type: 'content',
          text:
            'Segunda práctica: Memento Mori. Recuerda que vas a morir. ' +
            'No es un pensamiento triste: es un recordatorio para no aplazar lo importante. ' +
            'Si esta fuera tu última semana, ¿a quién llamarías? ¿Qué harías? Hazlo hoy.'
        },
        {
          type: 'pause',
          ms: 800
        },
        {
          type: 'content',
          text:
            'Tercera práctica: Amor Fati. Ama tu destino. ' +
            'No aceptes la realidad con resignación: acéptala con entusiasmo. ' +
            'Cada obstáculo es una oportunidad para practicar la virtud. Lo que no te mata te forma.'
        },
        {
          type: 'pause',
          ms: 800
        },
        {
          type: 'content',
          text:
            'Cuarta práctica: La vista desde arriba. ' +
            'Cuando algo te agobie, imagina que te elevas. ' +
            'Desde la distancia de las estrellas, los problemas recuperan su tamaño real. ' +
            'Esa discusión, ese plazo, esa preocupación: todo pasa.'
        },
        {
          type: 'pause',
          ms: 800
        },
        {
          type: 'content',
          text:
            'El estoicismo no pide que dejes de sentir. Te pide que elijas cómo responder a lo que sientes. ' +
            'Esa es tu verdadera libertad.'
        }
      ]
    },
    {
      id: 'accesibilidad',
      selector: '#declaracion-accesibilidad',
      label: 'Información del sitio y accesibilidad',
      transition:
        'Por último, pasaremos a la información del sitio y la declaración de accesibilidad.',
      blocks: [
        {
          type: 'content',
          text:
            'Información del sitio. Copyright dos mil veintiséis. Estoicismo, filosofía para la vida.'
        },
        {
          type: 'pause',
          ms: 600
        },
        {
          type: 'content',
          text:
            'Declaración de accesibilidad. ' +
            'Este sitio web se ha diseñado siguiendo las pautas de accesibilidad WCAG dos punto dos, Nivel A A, ' +
            'y los requisitos del European Accessibility Act. ' +
            'Todas las imágenes incluyen texto alternativo descriptivo. ' +
            'La navegación es posible mediante teclado y lectores de pantalla. ' +
            'El contraste de color cumple con los ratios mínimos exigidos. ' +
            'Si encuentras alguna barrera, puedes comunicarte con nosotros por correo electrónico ' +
            'a accesibilidad arroba estoicismo punto ejemplo punto com.'
        }
      ]
    }
  ];

  var closingMessage =
    'Has llegado al final del recorrido por esta página sobre el estoicismo. ' +
    'Puedes volver a activar el modo escucha en cualquier momento con tabulador y enter. ' +
    'Gracias por escuchar.';

  var hashToId = {
    '#hero': 'hero',
    '#principios': 'principios',
    '#frases': 'frases',
    '#ensenanzas': 'ensenanzas',
    '#declaracion-accesibilidad': 'accesibilidad',
    '#contenido-principal': 'hero'
  };

  function getSectionById(id) {
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].id === id) {
        return sections[i];
      }
    }
    return null;
  }

  function getSectionByHash(hash) {
    var id = hashToId[hash];
    return id ? getSectionById(id) : null;
  }

  function getSectionIndexById(id) {
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].id === id) {
        return i;
      }
    }
    return -1;
  }

  return {
    welcomeManual: welcomeManual,
    welcomeAuto: welcomeAuto,
    sections: sections,
    closingMessage: closingMessage,
    getSectionById: getSectionById,
    getSectionByHash: getSectionByHash,
    getSectionIndexById: getSectionIndexById,
    hashToId: hashToId
  };
})();
