import { useSyncExternalStore } from 'react'

const query = '(min-width: 780px)'
function subscribe(notify: () => void) {
  const media = window.matchMedia(query)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}

export function usePhoneMode() {
  return useSyncExternalStore(
    subscribe,
    () => !window.matchMedia(query).matches,
  )
}
