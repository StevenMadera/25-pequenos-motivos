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
    intro: 'Quería dejarte algo que no se abriera de golpe, sino que fueras descubriendo a tu ritmo.',
    regar: 'No hay afán. Quédate un momento y dale tiempo para crecer.',
    crecer: 'Todavía le faltan ramas. Cada poquito que haces cuenta.',
    hojas: 'Ahora sí: cada hoja guarda algo que quería decirte sin hacerlo a las carreras.',
    casi: 'Míralo bien. Lo hiciste crecer completo; ahora quedan algunas cosas por descubrir.',
    final: 'No sé guardar en una sola frase todo lo que me nace decirte, así que preferí dejarte este pequeño lugar.',
  },
  instrucciones: {
    sembrar: 'TOCA LA SEMILLA PARA COMENZAR',
    regar: 'MANTÉN PRESIONADO Y ACOMPAÑA SU CRECIMIENTO',
    hojas: 'EL ÁRBOL ESTÁ COMPLETO · ELIGE UNA HOJA',
  },
  recuerdos: [
    { id: 'recuerdo-01', titulo: 'Lo que cambia cuando llegas', fecha: 'Algo que quería decirte', texto: 'Hay días que empiezan siendo completamente normales y, de alguna manera, terminan teniendo otro color después de hablar contigo. No siempre sé explicarlo en el momento, pero sí me doy cuenta. Me gusta ese efecto que tienes en mis días.', foto: '' },
    { id: 'recuerdo-02', titulo: 'Tu forma de ser', fecha: 'Una de las cosas que admiro', texto: 'Me gusta que tengas tu propia manera de pensar, de reaccionar y de ver las cosas. No quiero que cambies eso para encajar en lo que alguien espera. Precisamente esa forma tan tuya es parte de lo que me llama la atención de ti.', foto: '' },
    { id: 'recuerdo-03', titulo: 'Cinco minutos más', fecha: 'Una pequeña confesión', texto: 'A veces una conversación contigo se acaba y yo me quedo pensando que habría seguido un rato más. No porque siempre tengamos que hablar de algo importante; también disfruto esas charlas sin rumbo en las que simplemente estamos ahí.', foto: '' },
    { id: 'recuerdo-04', titulo: 'Lo sencillo también cuenta', fecha: 'Sin necesidad de un gran plan', texto: 'No necesito que cada momento sea una ocasión especial. Me gustan también las cosas espontáneas, las bromas que aparecen de la nada y esos ratitos en los que no estamos haciendo nada extraordinario, pero igual me alegra compartirlos contigo.', foto: '' },
    { id: 'recuerdo-05', titulo: 'Cuando te tengo presente', fecha: 'Algo que me pasa más de lo que digo', texto: 'Hay cosas que veo durante el día y me dan ganas de contártelas. A veces es una tontería, una idea o algo que sé que te haría reír. Me gusta que, incluso cuando cada uno está en lo suyo, encuentre motivos para acordarme de ti.', foto: '' },
    { id: 'recuerdo-06', titulo: 'Lo que despiertas en mí', fecha: 'Una sensación muy tuya', texto: 'Contigo me nace ser detallista, inventarme maneras de sorprenderte y buscar formas distintas de sacarte una sonrisa. No siempre me salen perfectas, pero detrás de cada intento hay algo muy sencillo: me importa verte feliz.', foto: '' },
    { id: 'recuerdo-07', titulo: 'Todo lo que eres', fecha: 'No solo lo que se ve', texto: 'Me atraen muchas cosas de ti, pero también me importa conocerte en tus días buenos, en los complicados, cuando tienes mil ideas y cuando prefieres estar tranquila. No quiero quedarme solo con una versión bonita; me interesa la persona completa.', foto: '' },
    { id: 'recuerdo-08', titulo: 'Lo que todavía quiero vivir', fecha: 'Sin adelantarnos demasiado', texto: 'No voy a prometerte que todo será perfecto ni a llenar esto de frases enormes. Prefiero algo más real: seguir compartiendo momentos, aprender a entendernos mejor y tener nuevas historias que algún día podamos mirar con una sonrisa.', foto: '' },
  ],
  cartaFinal: {
    titulo: 'Esto quería dejarte',
    parrafos: [
      'Si llegaste hasta aquí, ya viste cuánto trabajo tomó hacer crecer este árbol. Me gustó imaginarte descubriendo cada hoja, sin saber exactamente qué iba a decir la siguiente.',
      'No hice esto para que sintieras que tienes que responder de alguna manera. Lo hice porque quería dedicarte tiempo y construir algo que pudieras recorrer a tu ritmo. A veces me cuesta encontrar las palabras exactas, así que preferí convertir algunas de ellas en algo que pudieras tocar y descubrir.',
      'Ojalá te hayas encontrado aquí con más de una razón para sonreír. Y si alguna de estas palabras se te queda dando vueltas, entonces este pequeño árbol ya hizo algo bonito.',
    ],
    firma: 'Con cariño, yo',
    verOtraVez: 'Volver a recorrerlo',
  },
  estacionFinal: 'primavera',
  musica: null,
}
