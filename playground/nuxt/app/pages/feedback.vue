<script setup lang="ts">
import type { DatatableVariant, IDatatableColumn, ITabItem } from '@colorffy/ui'
import type { Feedback, FeedbackStatus } from '~/utils/feedback'

definePageMeta({ pageTitle: 'Feedback' })

/** Interfaces */
type FeedbackTab = 'all' | FeedbackStatus

/** Data */
const RELOAD_TIME = 1200
const LOOKS: { label: string, value: DatatableVariant | null }[] = [
  { label: 'Default', value: null },
  { label: 'Transparent', value: 'transparent' },
  { label: 'Bordered', value: 'bordered' },
  { label: 'Borderless', value: 'borderless' }
]
const SIZES = [
  { label: 'Compact', value: 'sm' },
  { label: 'Normal', value: 'md' },
  { label: 'Roomy', value: 'lg' }
] as const
const AVATAR_COLORS = [
  'primary',
  'secondary',
  'accent',
  'info',
  'success',
  'warning'
] as const
const PAGE_SIZES = [10, 25, 50]
const assigneeOptions = members.filter(member => member.role !== 'Guest').map(member => member.name)
const columns: IDatatableColumn[] = [
  { key: 'name', label: 'Customer' },
  { key: 'email', label: 'Email', lines: 1 },
  {
    key: 'company',
    label: 'Company',
    lines: 1,
    hidden: true
  },
  {
    key: 'plan',
    label: 'Plan',
    align: 'center',
    hidden: true
  },
  {
    key: 'message',
    label: 'Feedback',
    sortable: false,
    lines: 2
  },
  {
    key: 'page',
    label: 'Sent from',
    lines: 1,
    hidden: true
  },
  { key: 'rating', label: 'Rating', align: 'end' },
  {
    key: 'replies',
    label: 'Team replies',
    align: 'center',
    hidden: true
  },
  { key: 'status', label: 'Status' },
  { key: 'assignee', label: 'Assignee' },
  { key: 'received', label: 'Received', align: 'end' },
  {
    key: 'actions',
    label: 'Actions',
    hideLabel: true,
    hideable: false,
    fit: true,
    sortable: false,
    pinned: 'end',
    align: 'end'
  }
]
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })
const items = ref<Feedback[]>(feedback.map(entry => ({ ...entry })))
const incoming = [...incomingFeedback]
const isLoading = ref(true)
const activeTab = ref<FeedbackTab>('all')
const search = ref('')
const selected = ref<(string | number)[]>([])
const expanded = ref<(string | number)[]>([])
const page = ref(1)
const pageSize = ref(25)
const sortKey = ref('received')
const sortOrder = ref<'asc' | 'desc'>('desc')
const look = ref<DatatableVariant | null>('transparent')
const size = ref<'sm' | 'md' | 'lg'>('md')
const striped = ref(false)
let loadTimer: ReturnType<typeof setTimeout> | undefined

/** Composables */
const { notify } = useNotify()
const isMobile = useIsMobile()

/** Computed */
const tabs = computed<ITabItem[]>(() => (['all', 'new', 'in-review', 'resolved'] as const).map(id => ({
  id,
  label: id === 'all'
    ? 'All'
    : feedbackStatusMeta[id].label,
  badge: {
    text: String(inTab(id).length),
    variant: 'tonal',
    color: 'neutral',
    pill: true
  }
})))
const rows = computed(() => {
  const query = search.value.trim().toLowerCase()
  return inTab(activeTab.value).filter(entry => [
    entry.name,
    entry.email,
    entry.company,
    entry.message
  ].some(text => (text ?? '').toLowerCase().includes(query)))
})
const allExpanded = computed(() => rows.value.length > 0 && rows.value.every(entry => expanded.value.includes(entry.id)))

/** Methods */
function inTab(tab: FeedbackTab): Feedback[] {
  return tab === 'all'
    ? items.value
    : items.value.filter(entry => entry.status === tab)
}
function initials(name: string): string {
  const words = name.split(' ')
  const first = [...words[0]!][0]!
  // Two Han characters don't fit in a small avatar
  return words.length === 1 || /\p{Script=Han}/u.test(first)
    ? first.toUpperCase()
    : (first + words.at(-1)![0]).toUpperCase()
}
function avatarColor(name: string) {
  const sum = [...name].reduce((total, char) => total + char.charCodeAt(0), 0)
  return AVATAR_COLORS[sum % AVATAR_COLORS.length]
}
function averageRating(entries: Record<string, any>[]): string {
  return (entries.reduce((sum, entry) => sum + entry.rating, 0) / entries.length).toFixed(1)
}
function selectTab(id: string): void {
  activeTab.value = id as FeedbackTab
  selected.value = []
}
function clearFilters(): void {
  search.value = ''
  selectTab('all')
}
function reload(): void {
  isLoading.value = true
  loadTimer = setTimeout(() => {
    isLoading.value = false
    const entry = incoming.shift()
    if (entry)
      items.value.unshift(entry)
    notify('Feedback up to date', entry
      ? '1 new message arrived.'
      : 'No new messages since your last visit.', 'info')
  }, RELOAD_TIME)
}
function toggleDetails(id: string): void {
  expanded.value = expanded.value.includes(id)
    ? expanded.value.filter(entry => entry !== id)
    : [...expanded.value, id]
}
function toggleAllDetails(): void {
  expanded.value = allExpanded.value
    ? []
    : rows.value.map(entry => entry.id)
}
function assign(id: string, name: unknown): void {
  const entry = items.value.find(item => item.id === id)
  if (entry)
    entry.assignee = name as string | null
}
function setStatus(ids: (string | number)[], status: FeedbackStatus): void {
  for (const entry of items.value) {
    if (ids.includes(entry.id))
      entry.status = status
  }
  selected.value = selected.value.filter(id => !ids.includes(id))
  notify(`Moved to ${feedbackStatusMeta[status].label}`, ids.length === 1
    ? '1 message updated.'
    : `${ids.length} messages updated.`)
}
function archive(ids: (string | number)[]): void {
  items.value = items.value.filter(entry => !ids.includes(entry.id))
  selected.value = selected.value.filter(id => !ids.includes(id))
  expanded.value = expanded.value.filter(id => !ids.includes(id))
  notify('Feedback archived', ids.length === 1
    ? '1 message removed from the list.'
    : `${ids.length} messages removed from the list.`)
}

/** Lifecycle */
onMounted(() => {
  loadTimer = setTimeout(() => {
    isLoading.value = false
  }, RELOAD_TIME)
})
onBeforeUnmount(() => clearTimeout(loadTimer))
</script>

<template>
  <div class="container mt-3 mb-5">
    <UiHeaderContent title="Feedback" subtitle="What customers tell you about Orbit, and who is following up." />

    <UiCard variant="pane" class="shadow-sm">
      <template #body>
        <UiDatatable
          v-model:selected="selected"
          v-model:expanded="expanded"
          v-model:page="page"
          v-model:sort-key="sortKey"
          v-model:sort-order="sortOrder"
          :variant="look"
          :size="size"
          :striped="striped"
          :columns="columns"
          :items="rows"
          :is-loading="isLoading"
          :pagination="{ pageSize, size: 'sm', showEdges: true, compact: isMobile, ariaLabel: 'Feedback pages' }"
          :toolbar-button="{ variant: 'text', customClass: 'text-neutral' }"
          :columns-toggle-tooltip="{ showAll: 'Show every column', hideDefault: 'Show fewer columns' }"
          column-manager
          column-manager-tooltip="Choose columns"
          sticky-header
          sticky-height="40rem"
          row-key="id"
          selectable
          caption="Customer feedback"
          @row-click="item => toggleDetails(item.id)"
        >
          <!-- Toolbar -->
          <template #controls>
            <div class="d-flex flex-wrap align-items-center gap-3">
              <UiTabs
                :tabs="tabs"
                :active-tab="activeTab"
                variant="pills"
                fit
                size="sm"
                @update:active-tab="selectTab"
              />
              <UiInputSearch
                id="feedback-search"
                v-model="search"
                label="Search feedback"
                hide-label
                placeholder="Search feedback"
                size="sm"
                class="mb-0"
              />
              <UiButtonGroup v-if="selected.length">
                <UiButton :text="`Resolve ${selected.length}`" variant="tonal" color="primary" size="sm" @click="setStatus(selected, 'resolved')">
                  <template #icon>
                    <UiIconMaterial icon-code="&#xe5ca;" />
                  </template>
                </UiButton>
                <UiButton text="Archive" variant="text" size="sm" @click="archive(selected)" />
              </UiButtonGroup>
            </div>
          </template>

          <template #actions-start>
            <UiButtonTooltip
              variant="text"
              custom-class="text-neutral"
              size="sm"
              icon
              tooltip-text="Reload"
              :loading="isLoading"
              @click="reload"
            >
              <template #icon>
                <UiIconMaterial icon-code="&#xe5d5;" />
              </template>
            </UiButtonTooltip>
            <UiButtonTooltip
              variant="text"
              custom-class="text-neutral"
              size="sm"
              icon
              :tooltip-text="allExpanded ? 'Close all details' : 'Open all details'"
              :disabled="!rows.length"
              @click="toggleAllDetails"
            >
              <template #icon>
                <UiIconMaterial :icon-code="allExpanded ? '&#xe5d6;' : '&#xe5d7;'" />
              </template>
            </UiButtonTooltip>
          </template>

          <template #actions-end>
            <UiButtonMenu
              id="feedback-display"
              :is-mobile="isMobile"
              variant="text"
              custom-class="text-neutral"
              size="sm"
              icon
              placement="bottom-end"
              tooltip-text="Display options"
            >
              <template #icon>
                <UiIconMaterial icon-code="&#xe429;" />
              </template>
              <template #menu>
                <UiButtonMenuItem
                  v-for="option in LOOKS"
                  :key="option.label"
                  keep-open
                  :checked="look === option.value"
                  :item-text="option.label"
                  :icon="look === option.value ? '&#xe837;' : '&#xe836;'"
                  @click="look = option.value"
                />
                <UiButtonMenuDivider />
                <UiButtonMenuItem
                  v-for="option in SIZES"
                  :key="option.value"
                  keep-open
                  :checked="size === option.value"
                  :item-text="option.label"
                  :icon="size === option.value ? '&#xe837;' : '&#xe836;'"
                  @click="size = option.value"
                />
                <UiButtonMenuDivider />
                <UiButtonMenuItem
                  v-for="option in PAGE_SIZES"
                  :key="option"
                  keep-open
                  :checked="pageSize === option"
                  :item-text="`${option} per page`"
                  :icon="pageSize === option ? '&#xe837;' : '&#xe836;'"
                  @click="pageSize = option"
                />
                <UiButtonMenuDivider />
                <UiButtonMenuItem
                  keep-open
                  :checked="striped"
                  item-text="Striped rows"
                  :icon="striped ? '&#xe834;' : '&#xe835;'"
                  @click="striped = !striped"
                />
              </template>
            </UiButtonMenu>
          </template>

          <!-- Cells -->
          <template #cell-name="{ item }">
            <div class="d-flex align-items-center gap-3">
              <UiAvatar
                :initials="item.name ? initials(item.name) : '?'"
                :color="item.name ? avatarColor(item.name) : 'neutral'"
                alt=""
                variant="tonal"
                size="sm"
              />
              <span v-if="item.name" class="fw-600 text-truncate max-w-3xs" :title="item.name">{{ item.name }}</span>
              <span v-else class="text-muted">Anonymous</span>
            </div>
          </template>

          <template #cell-email="{ item }">
            <template v-if="item.email">
              {{ item.email }}
            </template>
            <span v-else class="text-muted">No email</span>
          </template>

          <template #cell-company="{ item }">
            <template v-if="item.company">
              {{ item.company }}
            </template>
            <span v-else class="text-muted">No company</span>
          </template>

          <template #cell-message="{ item }">
            <template v-if="item.message">
              {{ item.message }}
            </template>
            <span v-else class="text-muted">Rating only</span>
          </template>

          <template #cell-rating="{ item }">
            <span class="tabular-numbers text-nowrap">{{ item.rating }} / 5</span>
          </template>

          <template #cell-status="{ item }">
            <UiBadge
              :text="feedbackStatusMeta[item.status as FeedbackStatus].label"
              variant="tonal"
              :color="themeColor(feedbackStatusMeta[item.status as FeedbackStatus].color)"
              size="sm"
            />
          </template>

          <template #cell-assignee="{ item }">
            <UiInputSelect
              :id="`assignee-${item.id}`"
              :model-value="item.assignee"
              :options="assigneeOptions"
              :label="`Assignee for ${item.name ?? 'anonymous feedback'}`"
              placeholder="Unassigned"
              hide-label
              size="sm"
              class="mb-0"
              @update:model-value="assign(item.id, $event)"
            />
          </template>

          <template #cell-received="{ item }">
            <span class="text-nowrap">{{ dateFormat.format(new Date(item.received)) }}</span>
          </template>

          <template #cell-actions="{ item }">
            <UiButtonMenu
              :id="`feedback-menu-${item.id}`"
              :is-mobile="isMobile"
              variant="text"
              custom-class="text-neutral"
              size="sm"
              icon
              placement="bottom-end"
              :tooltip-text="`Actions for ${item.name ?? 'anonymous feedback'}`"
            >
              <template #icon>
                <UiIconMaterial icon-code="&#xe5d4;" />
              </template>
              <template #menu>
                <UiButtonMenuItem v-if="item.status !== 'resolved'" item-text="Mark as resolved" icon="&#xe5ca;" @click="setStatus([item.id], 'resolved')" />
                <UiButtonMenuItem v-else item-text="Reopen" icon="&#xe166;" @click="setStatus([item.id], 'in-review')" />
                <UiButtonMenuDivider />
                <UiButtonMenuItem item-text="Archive" icon="&#xe149;" is-destructive @click="archive([item.id])" />
              </template>
            </UiButtonMenu>
          </template>

          <!-- Details -->
          <template #expanded="{ item }">
            <div class="max-w-xl mb-2">
              <p class="feedback-message mb-2">
                {{ item.message ?? 'This customer left a rating without a comment.' }}
              </p>
              <p class="caption text-muted text-break mb-0">
                {{ [item.name ?? 'Anonymous', item.company, item.email, `${item.plan} plan`].filter(Boolean).join(' · ') }}
              </p>
            </div>
          </template>

          <!-- Totals -->
          <template #footer-name="{ items: entries }">
            {{ entries.length }} {{ entries.length === 1 ? 'message' : 'messages' }}
          </template>

          <template #footer-rating="{ items: entries }">
            <span class="tabular-numbers text-nowrap">{{ averageRating(entries) }} avg.</span>
          </template>

          <template #empty>
            <UiEmpty title="No feedback found" subtitle="Try another word, or look in every status." icon-code="&#xe0b9;">
              <template #action>
                <UiButton text="Clear filters" variant="outline" size="sm" @click="clearFilters" />
              </template>
            </UiEmpty>
          </template>
        </UiDatatable>
      </template>
    </UiCard>
  </div>
</template>

<style scoped>
.feedback-message {
  white-space: pre-line;
  overflow-wrap: anywhere;
}
</style>
