export function getOrCreateSessionId(): string {
  let id = sessionStorage.getItem('advent_session_id')

  if (!id) {
    id = crypto.randomUUID()
    sessionStorage.setItem('advent_session_id', id)
  }

  return id
}
