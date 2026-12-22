import { breakpointsBootstrapV5, useBreakpoints, useMounted } from '@vueuse/core'

export function useIsMobile() {
  const isMounted = useMounted()
  const isSmall = useBreakpoints(breakpointsBootstrapV5).smaller('md')

  // The server doesn't know the width, so the first render has to match its desktop markup
  return computed(() => isMounted.value && isSmall.value)
}
