export const day10 = {
  encabezado: ["Bogotá, 10 de diciembre de 2026", "Para: Paula"],
  intro: {
    titulo: "Una carta para ti",
    texto: "Esta carta todavía no está escrita. Escríbela conmigo, letra por letra.",
    instruccion: "PRESIONA LA TECLA QUE BRILLA",
    autoEscribir: "Que se escriba sola",
    pistaMantener: "Mantén presionada la tecla para escribir la palabra",
  },
  carta: [
    "Hay algo que me gusta de nosotros y que quizá no siempre digo: no necesitamos que cada día sea extraordinario para que valga la pena.",
    "Me gusta cuando compartimos un rato sin tener que preparar nada especial, cuando cada uno viene con su propio cansancio y aun así encuentra un espacio para el otro.",
    "También me gusta que seamos dos personas distintas. Que tengamos nuestras maneras de pensar, nuestros tiempos y esas pequeñas costumbres que poco a poco vamos conociendo.",
    "No quiero que lo nuestro se convierta en una lista de promesas enormes. Prefiero que se note en cómo nos tratamos, en la paciencia que nos tenemos y en las ganas de seguir aprendiendo a estar bien juntos.",
    "Y si algún día no encontramos las palabras a la primera, o no estamos de acuerdo, quiero que podamos volver a hablar, escucharnos de verdad y recordar que estamos del mismo lado.",
    "Me gusta la relación que vamos construyendo cuando somos simplemente Paula y Steven: sin tener que impresionar a nadie, siendo nosotros, haciendo espacio para lo bueno y también para lo que todavía estamos aprendiendo.",
    "No sé cómo será cada capítulo que viene, pero sí sé cómo quiero vivirlo: con honestidad, complicidad y detalles que no necesiten una fecha especial para existir.",
    "Gracias por compartir conmigo esta parte de tu vida. Me alegra que, entre tantas posibilidades, hayamos coincidido y podamos seguir escribiendo lo nuestro a nuestra manera."
  ],
  firma: "Steven",
  extras: [] as Array<
    | { tipo: "nota"; despuesDeParrafo: number; texto: string }
    | { tipo: "foto"; despuesDeParrafo: number; src: string; pie?: string }
  >,
  pd: {
    habilitada: true,
    texto: "P.D. Si pudieras guardar una pequeña costumbre nuestra para repetirla muchas veces, ¿cuál elegirías?",
    maxCaracteres: 280,
    placeholder: "Escribe aquí tu respuesta…",
    botonOmitir: "Prefiero dejarla así",
  },
  final: {
    sello: "ENTREGADA A PAULA",
    lugar: "BOGOTÁ",
    fecha: "10 DIC 2026",
    guardar: "Guardar la carta",
    compartir: "Mándasela a Steven",
    leerDeNuevo: "Leerla otra vez",
    reescribir: "Volver a escribirla",
  },
  audio: { ambiente: null as string | null },
};
