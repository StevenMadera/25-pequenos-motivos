import { supabase } from './supabase'
import { getOrCreateSessionId } from './session'

interface WelcomeResponseResult {
  success: boolean
  response?: {
    id: string
    createdAt: string
  }
  error?: string
}

export async function submitWelcomeResponse(content: string) {
  const cleanContent = content.trim()

  if (cleanContent.length < 1 || cleanContent.length > 5000) {
    throw new Error('El mensaje debe tener entre 1 y 5000 caracteres.')
  }

  const sessionId = getOrCreateSessionId()

  const { data, error } = await supabase.functions.invoke<WelcomeResponseResult>(
    'submit-welcome-response',
    {
      body: {
        sessionId,
        content: cleanContent,
      },
    },
  )

  if (error) {
    throw new Error('No fue posible enviar tu mensaje. Inténtalo nuevamente.')
  }

  if (!data?.success) {
    throw new Error(
      data?.error || 'No fue posible guardar tu mensaje.',
    )
  }

  return data.response
}
