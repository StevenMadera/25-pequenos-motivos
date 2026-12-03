export type DayFourCategoryId =
  | 'rose'
  | 'lilac'
  | 'yellow'
  | 'green'
  | 'blue'

export interface DayFourCategory {
  id: DayFourCategoryId
  label: string
  color: string
  ink: string
}

export interface DayFourReason {
  id: string
  categoryId: DayFourCategoryId
  title: string
  text: string
}

export const DAY_FOUR_CATEGORIES: DayFourCategory[] = [
  { id: 'rose', label: 'Lo que me encanta de ti', color: '#FADADD', ink: '#80545C' },
  { id: 'lilac', label: 'Lo que admiro de ti', color: '#E6D7FF', ink: '#65517F' },
  { id: 'yellow', label: 'Lo que me haces sentir', color: '#FFF3C4', ink: '#786333' },
  { id: 'green', label: 'Nuestros recuerdos', color: '#D4F0E0', ink: '#496D58' },
  { id: 'blue', label: 'Tus pequeños detalles', color: '#D6ECFA', ink: '#4D6C82' },
]

export const dayFourReasons: DayFourReason[] = [
  {
    id: 'rose-beauty',
    categoryId: 'rose',
    title: 'Tu belleza',
    text: 'Me encanta cómo te ves cada vez que te veo. Cada vez me enamoro un poquito más de ti y siempre encuentro algo que me hace verte más hermosa que la vez anterior.',
  },
  {
    id: 'rose-smile',
    categoryId: 'rose',
    title: 'Tu sonrisa',
    text: 'Me alegra el día entero, incluso cuando venía muyyyy mal. Con solo verte sonreír, se me pasa lo demás.',
  },
  {
    id: 'rose-hair',
    categoryId: 'rose',
    title: 'Tu cabello',
    text: 'Mi pelirroja de confianza. Ese color es tan tuyo que fue de las primeras cosas que te identificaron para mí, y de ahí nació uno de mis apodos favoritos para ti.',
  },
  {
    id: 'rose-voice',
    categoryId: 'rose',
    title: 'Tu voz',
    text: 'Cuando me mandas un audio, muchas veces lo escucho más de una vez. Tu voz, incluso cuando te quejas o te ríes, tiene algo que me calma.',
  },
  {
    id: 'rose-personality',
    categoryId: 'rose',
    title: 'Tu personalidad',
    text: 'Eres bromista, cariñosa y tienes ese carácter que no se parece al de nadie más. Contigo nunca me aburro.',
  },
  {
    id: 'lilac-vocation',
    categoryId: 'lilac',
    title: 'Tu vocación',
    text: 'Vas a ser maestra y, en tus prácticas, ya estás demostrando lo que significa serlo. Admiro cómo te preocupas por tus niños.',
  },
  {
    id: 'lilac-effort',
    categoryId: 'lilac',
    title: 'Tu esfuerzo',
    text: 'Estudias, haces tus prácticas y trabajas muchísimo; a veces hasta trasnochas. Admiro el empeño que pones en todo y cómo sigues adelante incluso en los días pesados.',
  },
  {
    id: 'lilac-character',
    categoryId: 'lilac',
    title: 'Tu carácter',
    text: 'No te dejas pasar por encima y sabes lo que quieres. Esa seguridad es una de las cosas que más me gusta de ti.',
  },
  {
    id: 'lilac-strength',
    categoryId: 'lilac',
    title: 'Tu fortaleza',
    text: 'Te enfrentas a lo difícil y sigues adelante. Me has demostrado una fortaleza que admiro mucho.',
  },
  {
    id: 'lilac-mind',
    categoryId: 'lilac',
    title: 'Tu forma de pensar',
    text: 'Tienes metas claras y luchas por ellas. Eso también me inspira a esforzarme por las mías.',
  },
  {
    id: 'yellow-peace',
    categoryId: 'yellow',
    title: 'La paz que me das',
    text: 'A tu lado todo se siente más fácil. Contigo, hasta los planes más sencillos se convierten en mis días favoritos.',
  },
  {
    id: 'yellow-happiness',
    categoryId: 'yellow',
    title: 'La felicidad',
    text: 'El tiempo vuela cuando estoy contigo y casi siempre vuelvo a casa con una sonrisa.',
  },
  {
    id: 'yellow-love',
    categoryId: 'yellow',
    title: 'El amor',
    text: 'Me hiciste sentir cosas que no sabía que podía sentir. Y cada día se me quedan cortas las palabras para decírtelo.',
  },
  {
    id: 'yellow-luck',
    categoryId: 'yellow',
    title: 'La suerte',
    text: 'Me siento muy afortunado de que la vida nos haya cruzado. No siempre soy bueno demostrando afecto, pero tú sacas ese lado de mí.',
  },
  {
    id: 'yellow-home',
    categoryId: 'yellow',
    title: 'Sentirme en casa',
    text: 'Te siento como ese lugar al que quiero volver. Eres mi persona de confianza.',
  },
  {
    id: 'green-anniversary',
    categoryId: 'green',
    title: '23 de marzo de 2026',
    text: 'El día en que te llamé mi novia por primera vez. Fue oficial, y todavía guardo ese momento en mi cabeza como si hubiera sido ayer.',
  },
  {
    id: 'green-conversations',
    categoryId: 'green',
    title: 'Nuestras primeras conversaciones',
    text: 'Empezamos a hablar prácticamente de la nada y terminamos hablando todos los días. Nunca imaginé hasta dónde nos llevaría aquello.',
  },
  {
    id: 'green-outings',
    categoryId: 'green',
    title: 'Nuestras salidas',
    text: 'Los cines, los miradores, la comida y las caminatas. Los planes más simples contigo terminan convirtiéndose en algunos de mis favoritos.',
  },
  {
    id: 'green-boxes',
    categoryId: 'green',
    title: 'Las cajitas',
    text: 'Las que me diste y las que te di, llenas de cartas, chocolatinas y pequeños detalles. Me gusta que tengamos recuerdos que también se pueden guardar entre las manos.',
  },
  {
    id: 'green-birthday',
    categoryId: 'green',
    title: 'Tu cumpleaños',
    text: 'El 25 de octubre. Verte feliz me hizo sentir extremadamente feliz a mí. Creo que, hasta ahora, podría ser mi día favorito contigo. Quiero que tengamos muchos más momentos así.',
  },
  {
    id: 'blue-messages',
    categoryId: 'blue',
    title: 'Tus mensajes',
    text: 'La forma en que me escribes consigue sacarme una sonrisa incluso antes de abrir el mensaje.',
  },
  {
    id: 'blue-complicity',
    categoryId: 'blue',
    title: 'Nuestra complicidad',
    text: 'Esos momentos en los que parece que somos una sola persona: tú me entiendes a mí y yo te entiendo a ti casi sin tener que explicar demasiado.',
  },
  {
    id: 'blue-nicknames',
    categoryId: 'blue',
    title: 'Tus «amor» y «mi cielo»',
    text: 'La ternura con la que me dices «amor» y «mi cielo», incluso en las cosas más pequeñas.',
  },
  {
    id: 'blue-humor',
    categoryId: 'blue',
    title: 'Tu sentido del humor',
    text: 'Me encanta tu sentido del humor y también ese carácter tuyo. Me gusta cuando me hablas, cuando me llevas la contraria o me peleas por algo que crees. Me encanta saber que estoy con una mujer segura de sí misma.',
  },
  {
    id: 'blue-secret',
    categoryId: 'blue',
    title: 'Una razón que no te voy a contar...',
    text: 'Hay cosas mínimas, tal vez solo yo me doy cuenta, que me encantan demasiado de ti. Pero no te diré cuáles, porque quizá consciente o inconscientemente dejarías de hacerlas jajaja.',
  },
]
