<script setup lang="ts">
import type { UiAlertToast } from '@colorffy/ui'
import { vOnClickOutside } from '@vueuse/components'
import { NuxtLink } from '#components'

/** Data */
const sidebarCollapse = useState<boolean>('sidebarCollapse', () => false)
const isMenuActive = ref(false)
const toastRef = ref<InstanceType<typeof UiAlertToast> | null>(null)
const navLinks = [
  'Dashboard',
  'Rates and contracts',
  'Reports',
  'Integrations'
]
const mobileItems = [
  {
    id: 'overview',
    to: '/',
    icon: '&#xe88a;',
    text: 'Overview',
    ariaLabel: 'Go to the overview'
  },
  {
    id: 'shipments',
    to: '/enterprise',
    icon: '&#xe558;',
    text: 'Shipments and consignments',
    ariaLabel: 'Go to shipments'
  },
  {
    id: 'customs',
    to: '/billing',
    icon: '&#xe873;',
    text: 'Customs declarations',
    ariaLabel: 'Go to customs'
  },
  {
    id: 'fleet',
    to: '/projects',
    icon: '&#xe531;',
    text: 'Fleet',
    ariaLabel: 'Go to the fleet'
  },
  {
    id: 'settings',
    to: '/settings',
    icon: '&#xe8b8;',
    text: 'Settings',
    ariaLabel: 'Go to settings'
  }
]

/** Composables */
const route = useRoute()
const { register } = useNotify()

/** Lifecycle */
onMounted(() => {
  register(toastRef.value)
})
</script>

<template>
  <div class="grid-main-content">
    <UiSidebar bordered :rail="sidebarCollapse" :open="sidebarCollapse" @update:open="sidebarCollapse = $event">
      <template #header>
        <UiSidebarDropdown :title="enterprise.name" :subtitle="enterprise.team" placement="right-start">
          <template #leading>
            <span class="workspace-logo bg-secondary text-on-secondary" aria-hidden="true">IL</span>
          </template>
          <UiButtonMenuText item-text="Switch workspace" />
          <UiButtonMenuItem :item-text="enterprise.name" icon="&#xe5ca;" />
          <UiButtonMenuItem item-text="Orbit · Product team" icon="&#xe0af;" @click="navigateTo('/')" />
        </UiSidebarDropdown>
        <UiSidebarToggle :collapsed="sidebarCollapse" @toggle="sidebarCollapse = !sidebarCollapse" />
      </template>

      <template #body>
        <UiSidebarGroup>
          <UiSidebarLink
            v-for="(link, index) in enterpriseLinks"
            :key="link.text"
            :text="link.text"
            :icon="link.icon"
            :tooltip-text="link.text"
            :active="index === 1"
            href="#"
          >
            <template v-if="link.badge" #badge>
              <UiBadge :text="link.badge" :color="link.color" variant="tonal" size="sm" pill />
            </template>
          </UiSidebarLink>
        </UiSidebarGroup>

        <UiSidebarGroup
          text="Regions, countries and customs territories"
          icon="&#xe80b;"
          tooltip-text="Regions, countries and customs territories"
          collapsible
          :default-open="true"
        >
          <UiSidebarLink v-for="region in enterpriseRegions" :key="region" :text="region" :tooltip-text="region" href="#" child />
        </UiSidebarGroup>

        <UiSidebarGroup text="Pinned projects and programmes for the whole group">
          <UiSidebarLink
            v-for="project in enterpriseProjects"
            :key="project"
            :text="project"
            icon="&#xe2c7;"
            :tooltip-text="project"
            href="#"
          />
        </UiSidebarGroup>
      </template>

      <template #footer>
        <UiSidebarDropdown :title="enterprise.user.name" :subtitle="enterprise.user.email" placement="right-end">
          <template #leading>
            <UiAvatar :initials="enterprise.user.initials" color="secondary" variant="tonal" size="navbar" aria-hidden="true" />
          </template>
          <UiButtonMenuItem item-text="Profile" icon="&#xe7fd;" @click="navigateTo('/settings')" />
          <UiButtonMenuItem item-text="Sign out" icon="&#xe9ba;" is-destructive @click="navigateTo('/sign-in')" />
        </UiSidebarDropdown>
      </template>
    </UiSidebar>

    <main>
      <UiNavbar v-on-click-outside="() => { isMenuActive = false }" sticky fluid bordered>
        <UiNavbarToggle mobile-only :collapsed="sidebarCollapse" @toggle="sidebarCollapse = !sidebarCollapse" />

        <UiNavbarTitle>
          <template #title>
            <UiBreadcrumb :as="NuxtLink" :items="enterpriseBreadcrumb" :structured-data="false" />
          </template>
        </UiNavbarTitle>

        <UiNavbarMobileMenu>
          <UiNavbarAvatar :initials="enterprise.user.initials" color="secondary" variant="tonal" size="sm" alt="Account" @click="isMenuActive = !isMenuActive" />
        </UiNavbarMobileMenu>

        <UiNavbarCollapse>
          <UiNavbarNav position="center">
            <UiNavbarLink v-for="link in navLinks" :key="link" href="#" :text="link" />
          </UiNavbarNav>

          <UiNavbarNav position="end">
            <UiNavbarItem>
              <UiButton text="Book a new shipment" variant="filled" color="primary" size="sm">
                <template #icon>
                  <UiIconMaterial icon-code="&#xe145;" />
                </template>
              </UiButton>
            </UiNavbarItem>
            <UiNavbarItem>
              <UiButton variant="text" icon size="sm" aria-label="Notifications">
                <template #icon>
                  <UiIconMaterial icon-code="&#xe7f4;" />
                </template>
              </UiButton>
            </UiNavbarItem>
            <UiNavbarItem>
              <UiNavbarAvatar :initials="enterprise.user.initials" color="secondary" variant="tonal" size="navbar" alt="Account" @click="isMenuActive = !isMenuActive" />
            </UiNavbarItem>
          </UiNavbarNav>
        </UiNavbarCollapse>

        <UiPopoverMenu
          id="enterprise-account-menu"
          :is-opened="isMenuActive"
          :current-route="route"
          :closable="false"
          aria-label="Account menu"
          @hide-dropdown="isMenuActive = false"
        >
          <template #header>
            <UiPopoverMenuUser :display-name="enterprise.user.name" :email="enterprise.user.email">
              <template #avatar>
                <UiAvatar :initials="enterprise.user.initials" color="secondary" variant="tonal" size="menu" aria-hidden="true" />
              </template>
              <template #trailing>
                <UiBadge text="Enterprise" variant="tonal" color="secondary" size="sm" />
              </template>
            </UiPopoverMenuUser>
          </template>
          <template #body>
            <UiPopoverMenuGroup aria-label="Account">
              <UiPopoverMenuItem text="Organization settings, roles and permissions" icon="&#xe8b8;" shortcut="⌘ ⇧ O" />
              <UiPopoverMenuItem text="Approvals waiting for you" icon="&#xe877;" :badge="{ text: '1,204', variant: 'tonal', color: 'danger' }" />
              <UiPopoverMenuItem :as="NuxtLink" to="/" text="Back to Orbit" icon="&#xe5c4;" />
            </UiPopoverMenuGroup>
          </template>
        </UiPopoverMenu>
      </UiNavbar>

      <slot />

      <UiNavigationBar :as="NuxtLink" :items="mobileItems" active-item="shipments" indicator-tab />
    </main>

    <UiAlertToast ref="toastRef" />
  </div>
</template>

<style scoped>
.workspace-logo {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 100%;
  aspect-ratio: 1;
  border-radius: var(--cffy-shape-control);
  font-weight: var(--cffy-fw-800);
}
</style>
