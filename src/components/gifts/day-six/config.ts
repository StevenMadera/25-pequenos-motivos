export interface TreeMemory {
  id: string
  titulo: string
  fecha: string
  texto: string
  foto: string
}

export interface TreeExperienceConfig {
  nombre: string
  frases: {
    intro: string
    regar: string
    crecer: string
    hojas: string
    casi: string
    final: string
  }
  instrucciones: {
    sembrar: string
    regar: string
    hojas: string
  }
  recuerdos: TreeMemory[]
  cartaFinal: {
    titulo: string
    parrafos: string[]
    firma: string
    verOtraVez: string
  }
  estacionFinal: 'primavera' | 'otoño'
  musica: string | null
}

export const config: TreeExperienceConfig = {
  nombre: 'Mi amor',
  frases: {
    intro: 'Todo lo bonito empieza con una semilla.',
    regar: 'Cada recuerdo hace crecer este árbol.',
    crecer: 'Sigue tocando… todavía le falta mucho.',
    hojas: 'Toca las hojas para recordar.',
    casi: 'Ya casi está completo.',
    final: 'Y así, recuerdo a recuerdo, nuestro árbol floreció.',
  },
  instrucciones: {
    sembrar: 'TOCA LA SEMILLA PARA PLANTARLA',
    regar: 'MANTÉN PRESIONADO PARA HACERLO CRECER',
    hojas: 'TOCA LAS HOJAS PARA ABRIR RECUERDOS',
  },
  recuerdos: [
    { id: 'recuerdo-01', titulo: 'Una historia que comienza', fecha: 'Un día especial', texto: 'Hay momentos pequeños que terminan ocupando un lugar enorme en el corazón.', foto: '' },
    { id: 'recuerdo-02', titulo: 'Una sonrisa inolvidable', fecha: 'Un recuerdo bonito', texto: 'A veces basta una sonrisa para hacer que un día cualquiera se vuelva distinto.', foto: '' },
    { id: 'recuerdo-03', titulo: 'Una conversación sin prisa', fecha: 'Un momento para guardar', texto: 'De esas conversaciones que uno quisiera alargar un poquito más.', foto: '' },
    { id: 'recuerdo-04', titulo: 'Un instante feliz', fecha: 'Un día para recordar', texto: 'No hizo falta que fuera un día perfecto; bastó con que tuviera algo de nosotros.', foto: '' },
    { id: 'recuerdo-05', titulo: 'Un abrazo que se queda', fecha: 'Un recuerdo especial', texto: 'Hay abrazos que terminan, pero cuya tranquilidad se queda acompañándonos.', foto: '' },
    { id: 'recuerdo-06', titulo: 'Una aventura compartida', fecha: 'Un capítulo bonito', texto: 'Lo especial no siempre es el lugar, sino la persona con quien lo vivimos.', foto: '' },
    { id: 'recuerdo-07', titulo: 'Un detalle inesperado', fecha: 'Un pequeño motivo', texto: 'Los detalles sencillos también pueden convertirse en recuerdos enormes.', foto: '' },
    { id: 'recuerdo-08', titulo: 'Todo lo que falta vivir', fecha: 'Lo que viene', texto: 'Todavía quedan muchas páginas en blanco esperando convertirse en recuerdos.', foto: '' },
  ],
  cartaFinal: {
    titulo: 'Para Mi amor',
    parrafos: [
      'Este árbol no tiene un final, porque cada día le sale una hoja nueva.',
      'Gracias por ser la razón de todas.',
    ],
    firma: 'Tu persona favorita',
    verOtraVez: 'Ver otra vez',
  },
  estacionFinal: 'primavera',
  musica: null,
}
