export const day09 = {
  titulo: 'El pequeño pueblo de la nieve',
  placa: { texto: 'P & S · 2026' },
  instrucciones: {
    inicio: 'AGITA LA BOLA DE NIEVE Y ESPERA A QUE CAIGA LA NIEVE PARA DESCUBRIR EL CUENTO.',
    boton: 'Agitar',
    siguiente: '¡Una parte del cuento apareció! Agita otra vez y espera a que la nieve vuelva a caer.',
    espera: '¡Eso es! Ahora espera unos segundos mientras la nieve cae…',
    sonidoOn: 'Activar sonido',
  },
  frases: [
    'Érase una vez, en un pueblo escondido entre montañas, una chica de cabello cobrizo que llevaba los colores del otoño a donde fuera. Le gustaba pintar: podía mirar una tarde cualquiera y encontrar en ella un paisaje que nadie más había notado. Los vecinos decían que, cuando ella sonreía, hasta la nieve parecía tener más luz.',
    'Al otro lado de la calle vivía Steven, un muchacho curioso que nunca sabía quedarse quieto demasiado tiempo. Un día construía algo en su computadora; otro, imaginaba una sorpresa o inventaba una nueva forma de hacer especial un momento sencillo. Pero desde que conoció a aquella chica, descubrió que sus mejores ideas siempre terminaban llevándolo hasta su puerta.',
    'Una tarde, una nevada cubrió todos los caminos y borró las señales del pueblo. Los dos salieron a buscar el sendero de regreso: ella llevaba sus colores y él una pequeña brújula que había construido. Se equivocaron de camino, se rieron, descubrieron rincones que no conocían y entendieron que no hacía falta tener siempre un plan perfecto; a veces, lo bonito era descubrir el camino acompañados.',
    'Al final encontraron una casita iluminada entre los pinos. Dentro había una mesa para dos, una cámara llena de recuerdos, entradas de cine, dibujos, y un mapa con muchos lugares todavía por visitar. Sobre la puerta alguien había escrito: «Paula y Steven: aquí siempre habrá espacio para una nueva aventura». Y desde aquella noche, cada vez que nevaba, el pueblo entero recordaba que los mejores lugares no siempre se encuentran en los mapas.',
  ],
  final: {
    frase: 'Quizá ese pueblo no exista y quizá la casita sea solo una idea que inventé mientras imaginaba esta historia. Pero hay cosas de este cuento que sí son reales: me encanta cómo llenas de color lo que te rodea, cómo una salida contigo puede convertirse en un recuerdo y cómo me nacen ideas solo de pensar en hacerte sonreír. No sé qué caminos nos esperan ni qué habrá al final del mapa, pero me gustaría seguir descubriéndolos contigo, sin prisa y a nuestra manera. Si esta bola pudiera guardar un instante para siempre, guardaría uno en el que estemos juntos, riéndonos de alguna aventura que empezó sin saber muy bien a dónde íbamos. Esta historia es pequeña, pero está hecha pensando en ti.',
    firma: 'Con amor, Steven',
  },
  agitarOtraVez: 'Volver a agitar',
  audio: null as string | null,
}
