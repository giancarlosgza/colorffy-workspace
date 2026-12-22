import type { IBreadcrumbItem } from '@colorffy/ui'

/** The trail of a nested page. It comes from the route, since the server renders the navbar before the page. */
export function useNavbarBreadcrumb() {
  const route = useRoute()

  return computed<IBreadcrumbItem[] | null>(() => {
    const project = route.path.startsWith('/projects/')
      ? projectById(String(route.params.id))
      : undefined
    if (!project)
      return null
    return [
      { label: 'Projects', to: '/projects', icon: '&#xe2c7;' },
      { label: project.name }
    ]
  })
}
