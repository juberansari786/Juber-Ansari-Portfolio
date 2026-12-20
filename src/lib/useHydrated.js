import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}
const ready = () => true
const pending = () => false

export default function useHydrated() {
  return useSyncExternalStore(subscribe, ready, pending)
}
