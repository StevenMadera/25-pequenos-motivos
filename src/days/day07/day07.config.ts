export type Day07MediaType = 'foto' | 'video' | 'ninguno'

export const day07 = {
  titulo: 'Una velita que encendí pensando en ti',
  mensaje: [
    'Mientras tú enciendes las tuyas, yo quería encender una aquí también.',
    'Aunque no estemos compartiendo exactamente el mismo momento, quería que supieras que estoy pensando en ti.',
  ],
  instrucciones: {
    arrastrar: 'ARRASTRA LA VELA PARA LEER LA CARTA',
    pista: 'ACERCA LA LLAMA A LAS PALABRAS',
    deseo: 'MANTÉN PRESIONADO PARA PEDIR UN DESEO',
    iluminarTodo: 'Iluminar toda la carta',
  },
  carta: {
    parrafos: [
      'Paula, hoy es una noche de luces pequeñas. Cada velita que se enciende lleva un deseo, un recuerdo o a alguien en quien no dejamos de pensar. La mía es para ti.',
      'No es una vela cualquiera. La encendí pensando en cómo me haces sentir en casa, incluso cuando no estamos en el mismo lugar.',
      { media: true },
      'Quizá esta llama no alcance a iluminarlo todo, pero sí lo suficiente para recordarte que, en la noche más larga, siempre hay una luz que se queda a tu lado.',
      'Si hoy pides un deseo, ojalá en algún rincón de él quepa un poquito de nosotros. Yo ya pedí el mío.',
    ] as Array<string | { media: true }>,
    cierre: 'Feliz Día de las Velitas, Paula.',
    firma: 'Steven',
  },
  media: {
    tipo: 'foto' as Day07MediaType,
    src: '/dia07/velita.jpg',
    poster: '/dia07/velita-poster.jpg',
    pie: 'Mi velita, pensando en ti.',
  },
  deseoFinal: 'Deseo pedido. Esta llama se queda encendida pensando en ti.',
  audio: null as string | null,
} as const
