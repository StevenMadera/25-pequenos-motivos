export type Day07MediaType = 'foto' | 'video' | 'ninguno'

export const day07 = {
  titulo: 'Una velita que encendí pensando en ti',
  mensaje: [
    'Esta noche, entre tantas lucecitas de Bogotá, quise encender una que tuviera tu nombre.',
    'Tal vez no estemos mirando la misma llama, pero me gusta imaginar que por un instante nuestras noches se parecen un poquito.',
  ],
  instrucciones: {
    arrastrar: 'ARRASTRA LA VELA PARA LEER LA CARTA',
    pista: 'ACERCA LA LLAMA A LAS PALABRAS',
    deseo: 'MANTÉN PRESIONADO PARA PEDIR UN DESEO',
    iluminarTodo: 'Iluminar toda la carta',
  },
  carta: {
    parrafos: [
      'Paula, hoy las calles se llenan de velitas y de pequeños deseos. Yo encendí la mía pensando en ti; en tu sonrisa, en tu forma de hacer especiales hasta los días más normales y en lo bonito que es tenerte presente.',
      'Me habría encantado compartir esta noche contigo, escoger juntos dónde poner cada lucecita y quedarnos un rato mirando cómo tiembla la llama. Como hoy no puedo hacerlo, quise regalarte este pedacito de mi noche.',
      { media: true },
      'Dicen que cada vela guarda un deseo. La mía guarda uno sencillo: que nunca te falten motivos para sonreír, personas que te quieran bonito y razones para sentirte acompañada.',
      'Y si hoy cierras los ojos para pedir el tuyo, ojalá se te cumpla eso que llevas guardado en el corazón. Yo ya pedí el mío, y por ahora lo voy a dejar entre nosotros y esta llamita.',
    ] as Array<string | { media: true }>,
    cierre: 'Feliz Día de las Velitas, mi Paula.',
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
}
