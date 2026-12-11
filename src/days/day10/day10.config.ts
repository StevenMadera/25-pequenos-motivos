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
    "Lo más bonito de nosotros aparece en momentos que casi pasan desapercibidos: una conversación cualquiera, una mirada para entendernos o cuando uno busca al otro sin decir demasiado.",
    "Me gusta conocer tu forma de ver las cosas, incluso cuando es distinta a la mía. Compartir no es pensar igual; es tener curiosidad por lo que siente el otro y encontrar un lugar donde ambos podamos estar.",
    "No tenemos que hacerlo todo perfecto. Habrá días llenos de planes y otros en los que apenas alcance la energía. Ojalá en ambos podamos hablar con sinceridad, tratarnos con cariño y respetar nuestros tiempos.",
    "Quiero seguir descubriendo nuestras pequeñas costumbres, bromas y maneras de resolver lo cotidiano. Crecer juntos también es aprender a escucharnos y recordar que *estamos del mismo lado*.",
    "Gracias por dejarme conocerte en lo sencillo. Me alegra compartir esta historia contigo; no necesita parecerse a ninguna otra. Quiero que la sigamos haciendo nuestra, paso a paso."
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
