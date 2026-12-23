<script setup lang="ts">
import type { IDatatableColumn, IDatatableColumnSlotProps, IDatatableEmits, IDatatableProps } from '@/types/datatable'
import { computed, getCurrentInstance, ref, useId, useSlots, watch } from 'vue'
import { formatLabel, useLabels } from '@/composables/useColorffyConfig'
import StateEmpty from '../../state/Empty.vue'
import StateTableSkeleton from '../../state/TableSkeleton.vue'
import UiButtonGroup from '../button/ButtonGroup.vue'
import UiButtonMenu from '../button/ButtonMenu.vue'
import UiButtonMenuItem from '../button/ButtonMenuItem.vue'
import UiButtonTooltip from '../button/ButtonTooltip.vue'
import UiIconMaterial from '../icon/Material.vue'
import UiPagination from '../navigation/Pagination.vue'

/** Props */
const props = withDefaults(defineProps<IDatatableProps>(), {
  variant: null,
  size: 'md',
  striped: false,
  tableClass: '',
  isLoading: false,
  skeletonRows: null,
  defaultSortKey: '',
  defaultSortOrder: 'asc',
  sortable: true,
  manualSort: false,
  selectable: false,
  selectOnRowClick: false,
  stickyHeader: false,
  stickyHeight: null,
  pagination: null,
  columnManager: false,
  toolbarButton: null,
  emptyStateUseCustomIcon: false,
  emptyStateIconCode: null
})

/** Emits */
const emit = defineEmits<IDatatableEmits>()

/** Slots */
const slots = useSlots()

/** Model */
const selectedModel = defineModel<(string | number)[]>('selected', {
  default: () => []
})
const expandedModel = defineModel<(string | number)[]>('expanded', {
  default: () => []
})
const pageModel = defineModel<number>('page', { default: 1 })
const sortKeyModel = defineModel<string>('sortKey')
const sortOrderModel = defineModel<'asc' | 'desc'>('sortOrder')

/** Labels */
const l10n = useLabels('datatable')

/** Data */
const ROW_CONTROLS = [
  'a',
  'button',
  'input',
  'select',
  'textarea',
  'label',
  'summary',
  'dialog',
  '[popover]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])',
  '[role="button"]',
  '[role="link"]',
  '[role="menuitem"]'
].join(',')
const collator = new Intl.Collator(undefined, { numeric: true })
const instance = getCurrentInstance()
const initialSortKey = props.defaultSortKey
const initialSortOrder = props.defaultSortOrder
const managedHiddenColumns = ref<string[]>([])
const selectAllId = useId()
const toolbarId = useId()

/** Computed */
const sortKey = computed(() => sortKeyModel.value ?? initialSortKey)
const sortOrder = computed(() => sortOrderModel.value ?? initialSortOrder)
const hideableColumns = computed(() => props.columns.filter(col => col.hideable ?? !!col.label?.trim()))
const defaultHiddenKeys = computed(() => hideableColumns.value.filter(col => col.hidden).map(col => col.key))
const columnSetup = computed(() => JSON.stringify([
  props.columns.map(col => col.key),
  hideableColumns.value.map(col => col.key),
  defaultHiddenKeys.value
]))
const areAllColumnsVisible = computed(() => managedHiddenColumns.value.length === 0)
const columnsToggleTooltipText = computed(() => {
  const tooltip = props.columnsToggleTooltip
  if (typeof tooltip === 'string')
    return tooltip
  return areAllColumnsVisible.value
    ? tooltip?.hideDefault ?? l10n.value.hideDefaultColumns
    : tooltip?.showAll ?? l10n.value.showAllColumns
})
const visibleColumns = computed(() => {
  return props.columns.filter(col => !managedHiddenColumns.value.includes(col.key))
})
const tableClasses = computed(() => [
  props.variant && `table-${props.variant}`,
  props.size !== 'md' && `table-${props.size}`,
  { 'table-striped': props.striped, 'table-sticky-header': props.stickyHeader },
  props.tableClass
])
const stickyStyle = computed(() => {
  if (!props.stickyHeader || props.stickyHeight == null || props.stickyHeight === '')
    return undefined
  const height = typeof props.stickyHeight === 'number'
    ? `${props.stickyHeight}px`
    : props.stickyHeight
  return { '--cffy-table-sticky-max-height': height }
})
const hasDetails = computed(() => !!slots.expanded)
const leadingCols = computed(() => Number(props.selectable) + Number(hasDetails.value))
const columnCount = computed(() => visibleColumns.value.length + leadingCols.value)
const iconCols = computed(() => [
  ...Array.from({ length: leadingCols.value }, (_, index) => index + 1),
  ...visibleColumns.value.flatMap((column, index) => (column.fit
    ? [leadingCols.value + index + 1]
    : []))
])
const selectAllLabel = computed(() => (props.pagination ? l10n.value.selectAllOnPage : l10n.value.selectAll))
const hasToolbarActions = computed(() => defaultHiddenKeys.value.length > 0 || props.columnManager || !!slots['actions-start'] || !!slots['actions-end'])
const hasToolbar = computed(() => hasToolbarActions.value || !!slots.controls)
const columnSlotProps = computed<IDatatableColumnSlotProps>(() => ({
  columns: hideableColumns.value,
  allVisible: areAllColumnsVisible.value,
  isVisible: isColumnVisible,
  isLocked: isLastVisibleColumn,
  toggle: toggleColumnVisibility,
  toggleAll: toggleShowAllColumns
}))
const sortedItems = computed(() => {
  if (props.manualSort || !sortKey.value) {
    return props.items
  }

  return [...props.items].sort((a, b) => {
    const aValue = a[sortKey.value]
    const bValue = b[sortKey.value]

    const aNil = aValue === null || aValue === undefined
    const bNil = bValue === null || bValue === undefined
    if (aNil || bNil) {
      if (aNil && bNil)
        return 0
      return aNil
        ? 1
        : -1
    }

    const result = compareValues(aValue, bValue)
    return sortOrder.value === 'asc'
      ? result
      : -result
  })
})
const pageSize = computed(() => Math.max(1, Math.floor(props.pagination?.pageSize ?? 0)))
const pageCount = computed(() => Math.max(1, Math.ceil(sortedItems.value.length / pageSize.value)))
const currentPage = computed(() => Math.min(Math.max(1, Math.trunc(pageModel.value) || 1), pageCount.value))
const pageOffset = computed(() => (props.pagination
  ? (currentPage.value - 1) * pageSize.value
  : 0))
const pageItems = computed(() => {
  if (!props.pagination)
    return sortedItems.value
  return sortedItems.value.slice(pageOffset.value, pageOffset.value + pageSize.value)
})
const paginationAttrs = computed(() => ({ ...props.pagination, pageSize: pageSize.value }))
const rowKeys = computed(() => pageItems.value.map((item, index) => getRowKey(item, pageOffset.value + index)))
const skeletonRowCount = computed(() => props.skeletonRows
  ?? (pageItems.value.length || (props.pagination
    ? Math.min(pageSize.value, 10)
    : 10)))
const expandedKeySet = computed(() => new Set(expandedModel.value))
const selectedKeySet = computed(() => new Set(selectedModel.value))
const isAllSelected = computed(() => rowKeys.value.length > 0 && rowKeys.value.every(key => selectedKeySet.value.has(key)))
const isSomeSelected = computed(() => !isAllSelected.value && rowKeys.value.some(key => selectedKeySet.value.has(key)))

/** Methods */
function compareValues(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b
  }

  const aNum = Number(a)
  const bNum = Number(b)
  if (a !== '' && b !== '' && !Number.isNaN(aNum) && !Number.isNaN(bNum)) {
    return aNum - bNum
  }

  return collator.compare(String(a), String(b))
}
function getRowKey(item: Record<string, any>, index: number): string | number {
  if (props.rowKey && item[props.rowKey] != null) {
    return item[props.rowKey]
  }
  if (item.id != null) {
    return item.id
  }
  return index
}
function isRowSelected(item: Record<string, any>, index: number) {
  return selectedKeySet.value.has(getRowKey(item, index))
}
function toggleRowSelection(item: Record<string, any>, index: number) {
  const key = getRowKey(item, index)
  selectedModel.value = isRowSelected(item, index)
    ? selectedModel.value.filter(selectedKey => selectedKey !== key)
    : [...selectedModel.value, key]
}
function isRowExpanded(item: Record<string, any>, index: number) {
  return expandedKeySet.value.has(getRowKey(item, index))
}
function toggleRowDetails(item: Record<string, any>, index: number) {
  const key = getRowKey(item, index)
  expandedModel.value = isRowExpanded(item, index)
    ? expandedModel.value.filter(expandedKey => expandedKey !== key)
    : [...expandedModel.value, key]
}
function hasFooter() {
  return visibleColumns.value.some(column => !!slots[`footer-${column.key}`])
}
function canSelectOnRowClick() {
  return props.selectable && props.selectOnRowClick
}
function isRowClickable() {
  return canSelectOnRowClick() || Boolean(instance?.vnode.props?.onRowClick)
}
function isRowControl(target: Element, row: Element) {
  // The table can sit inside a dialog, so only a match within the row counts
  const control = target.closest(ROW_CONTROLS)
  return control !== null && row.contains(control)
}
function hasSelectedText(row: Element) {
  const selection = window.getSelection()
  return selection !== null && !selection.isCollapsed && selection.containsNode(row, true)
}
function onRowClick(item: Record<string, any>, index: number, event: MouseEvent) {
  const row = event.currentTarget as Element
  const target = event.target as Element
  if (event.defaultPrevented || isRowControl(target, row) || hasSelectedText(row))
    return

  if (canSelectOnRowClick())
    toggleRowSelection(item, index)
  // A near miss on the checkbox or the details button shouldn't open the record
  if (!target.closest('.table-select-col, .table-expand-col'))
    emit('rowClick', item, event)
}
function toggleSelectAll() {
  if (isAllSelected.value) {
    selectedModel.value = selectedModel.value.filter(key => !rowKeys.value.includes(key))
    return
  }
  selectedModel.value = [
    ...new Set([
      ...selectedModel.value,
      ...rowKeys.value
    ])
  ]
}
function isSortable(column: IDatatableColumn) {
  return props.sortable && column.sortable !== false
}
function ariaSortFor(column: IDatatableColumn): 'ascending' | 'descending' | 'none' | undefined {
  if (!isSortable(column))
    return undefined
  if (sortKey.value !== column.key)
    return 'none'
  return sortOrder.value === 'asc'
    ? 'ascending'
    : 'descending'
}
function sortBy(key: string) {
  if (sortKey.value === key) {
    sortOrderModel.value = sortOrder.value === 'asc'
      ? 'desc'
      : 'asc'
  } else {
    sortKeyModel.value = key
    sortOrderModel.value = 'asc'
  }
}
function cellClasses(column: IDatatableColumn) {
  return [
    column.align
      ? `text-${column.align}`
      : null,
    column.pinned
      ? `table-col-pinned-${column.pinned}`
      : null,
    { 'table-col-fit': column.fit }
  ]
}
function setCutTextTitle(event: MouseEvent) {
  const element = event.currentTarget as HTMLElement
  element.title = element.scrollHeight > element.clientHeight
    ? element.textContent.trim()
    : ''
}
function toggleShowAllColumns() {
  managedHiddenColumns.value = managedHiddenColumns.value.length > 0
    ? []
    : [...defaultHiddenKeys.value]
}
function toggleColumnVisibility(key: string) {
  const index = managedHiddenColumns.value.indexOf(key)
  if (index > -1) {
    managedHiddenColumns.value.splice(index, 1)
  } else if (visibleHideableCount() > 1 && hideableColumns.value.some(col => col.key === key)) {
    managedHiddenColumns.value.push(key)
  }
}
function isColumnVisible(key: string) {
  return !managedHiddenColumns.value.includes(key)
}
function visibleHideableCount() {
  return hideableColumns.value.filter(col => isColumnVisible(col.key)).length
}
function isLastVisibleColumn(key: string) {
  return visibleHideableCount() === 1 && isColumnVisible(key)
}
function resetPage() {
  if (props.pagination && pageModel.value !== 1)
    pageModel.value = 1
}

/** Watchers */
// Compared by value, so passing an equal `columns` array keeps the user's choices
watch(columnSetup, () => {
  managedHiddenColumns.value = [...defaultHiddenKeys.value]
}, { immediate: true })
watch([
  sortKey,
  sortOrder,
  () => props.pagination?.pageSize
], resetPage)
// The first rows to arrive keep the page, so a page restored from the URL survives loading
watch(() => props.items.length, (_length, previous) => {
  if (previous > 0)
    resetPage()
})
</script>

<template>
  <div>
    <!-- Table controls -->
    <div
      v-if="hasToolbar"
      class="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3"
    >
      <div class="table-controls">
        <slot name="controls" />
      </div>
      <UiButtonGroup v-if="hasToolbarActions">
        <slot name="actions-start" />

        <!-- Column toggle -->
        <slot
          v-if="defaultHiddenKeys.length > 0"
          name="column-toggle"
          v-bind="columnSlotProps"
        >
          <UiButtonTooltip
            :id="`${toolbarId}-columns-toggle`"
            variant="outline"
            size="sm"
            icon
            :tooltip-text="columnsToggleTooltipText"
            v-bind="toolbarButton"
            @click="toggleShowAllColumns"
          >
            <template #icon>
              <UiIconMaterial
                :icon-code="!areAllColumnsVisible ? '&#xe946;' : '&#xe944;'"
                class="rotate-90"
              />
            </template>
          </UiButtonTooltip>
        </slot>

        <!-- Column manager -->
        <slot
          v-if="columnManager"
          name="column-manager"
          v-bind="columnSlotProps"
        >
          <UiButtonMenu
            :id="`${toolbarId}-column-manager`"
            variant="outline"
            size="sm"
            icon
            :tooltip-text="columnManagerTooltip ?? l10n.manageColumns"
            v-bind="toolbarButton"
          >
            <template #icon>
              <UiIconMaterial icon-code="&#xe8ec;" />
            </template>
            <template #menu>
              <UiButtonMenuItem
                v-for="column in hideableColumns"
                :id="`${toolbarId}-column-${column.key}`"
                :key="column.key"
                keep-open
                :checked="isColumnVisible(column.key)"
                :item-text="column.label"
                :icon="isColumnVisible(column.key) ? '&#xe834;' : '&#xe835;'"
                :disabled="isLastVisibleColumn(column.key)"
                @click="toggleColumnVisibility(column.key)"
              />
            </template>
          </UiButtonMenu>
        </slot>

        <slot name="actions-end" />
      </UiButtonGroup>
    </div>

    <!-- Table -->
    <div
      class="table-responsive"
      :class="{ 'table-responsive-sticky': stickyHeader }"
      :style="stickyStyle"
    >
      <table
        class="table table-hover"
        :class="tableClasses"
      >
        <caption v-if="caption" class="visually-hidden">
          {{ caption }}
        </caption>
        <thead>
          <tr>
            <th
              v-if="selectable"
              scope="col"
              class="table-select-col"
            >
              <div class="form-check">
                <input
                  :id="selectAllId"
                  type="checkbox"
                  class="form-check-input"
                  :checked="isAllSelected"
                  :indeterminate="isSomeSelected"
                  :disabled="rowKeys.length === 0"
                  :aria-label="selectAllLabel"
                  @change="toggleSelectAll"
                >
                <label :for="selectAllId" class="visually-hidden">{{ selectAllLabel }}</label>
              </div>
            </th>
            <th
              v-if="hasDetails"
              scope="col"
              class="table-expand-col"
            >
              <span class="visually-hidden">{{ l10n.details }}</span>
            </th>
            <th
              v-for="column in visibleColumns"
              :key="column.key"
              scope="col"
              :class="[{ sortable: isSortable(column), sorted: sortKey === column.key }, cellClasses(column), column.thClass]"
              :aria-sort="ariaSortFor(column)"
              @click="isSortable(column) ? sortBy(column.key) : undefined"
            >
              <button v-if="isSortable(column)" type="button" class="table-sort">
                <span :class="{ 'visually-hidden': column.hideLabel }">{{ column.label }}</span>
                <UiIconMaterial
                  v-if="sortKey === column.key"
                  :icon-code="sortOrder === 'asc' ? '&#xf1d2;' : '&#xf1d1;'"
                  class="fs-sm lh-1 rotate-90"
                />
                <UiIconMaterial
                  v-else
                  icon-code="&#xf1d2;"
                  class="fs-sm lh-1 rotate-90 text-muted opacity-50"
                />
              </button>
              <span v-else-if="column.hideLabel" class="visually-hidden">{{ column.label }}</span>
              <template v-else>
                {{ column.label }}
              </template>
            </th>
          </tr>
        </thead>
        <!-- Loading -->
        <StateTableSkeleton
          v-if="isLoading"
          :skeleton-cols="columnCount"
          :icon-cols="iconCols"
          :skeleton-rows="skeletonRowCount"
        />

        <!-- Table content -->
        <tbody v-else-if="pageItems.length > 0">
          <template v-for="(item, index) in pageItems" :key="getRowKey(item, pageOffset + index)">
            <tr
              :class="{ 'is-selected': selectable && isRowSelected(item, pageOffset + index), 'is-clickable': isRowClickable() }"
              v-on="isRowClickable() ? { click: (event: MouseEvent) => onRowClick(item, pageOffset + index, event) } : {}"
            >
              <td
                v-if="selectable"
                class="table-select-col"
              >
                <div class="form-check">
                  <input
                    type="checkbox"
                    class="form-check-input"
                    :checked="isRowSelected(item, pageOffset + index)"
                    :aria-label="formatLabel(l10n.selectRow, { row: pageOffset + index + 1 })"
                    @change="toggleRowSelection(item, pageOffset + index)"
                  >
                </div>
              </td>
              <td v-if="hasDetails" class="table-expand-col">
                <button
                  type="button"
                  class="table-expand"
                  :aria-label="formatLabel(l10n.rowDetails, { row: pageOffset + index + 1 })"
                  :aria-expanded="isRowExpanded(item, pageOffset + index)"
                  :aria-controls="isRowExpanded(item, pageOffset + index) ? `${toolbarId}-details-${index}` : undefined"
                  @click="toggleRowDetails(item, pageOffset + index)"
                >
                  <UiIconMaterial icon-code="&#xe313;" decorative />
                </button>
              </td>
              <td
                v-for="column in visibleColumns"
                :key="column.key"
                :class="[cellClasses(column), column.tdClass]"
              >
                <div
                  v-if="column.lines"
                  class="table-text"
                  :class="{ 'table-text-line': column.lines === 1 }"
                  :style="{ '--cffy-table-text-lines': column.lines }"
                  @mouseenter="setCutTextTitle"
                >
                  <slot :name="`cell-${column.key}`" :item="item">
                    {{ item[column.key] }}
                  </slot>
                </div>
                <slot v-else :name="`cell-${column.key}`" :item="item">
                  {{ item[column.key] }}
                </slot>
              </td>
            </tr>

            <!-- Details -->
            <tr
              v-if="hasDetails && isRowExpanded(item, pageOffset + index)"
              :id="`${toolbarId}-details-${index}`"
              class="table-detail"
            >
              <td :colspan="columnCount">
                <div class="table-detail-content">
                  <slot name="expanded" :item="item" />
                </div>
              </td>
            </tr>
          </template>
        </tbody>

        <!-- Empty state -->
        <tbody v-else>
          <tr class="table-empty">
            <td :colspan="columnCount">
              <slot name="empty">
                <StateEmpty
                  :title="emptyStateTitle ?? l10n.emptyTitle"
                  :subtitle="emptyStateSubtitle ?? l10n.emptySubtitle"
                  :use-custom-icon="emptyStateUseCustomIcon"
                  :icon-code="emptyStateIconCode"
                />
              </slot>
            </td>
          </tr>
        </tbody>

        <!-- Footer -->
        <tfoot v-if="!isLoading && pageItems.length > 0 && hasFooter()">
          <tr>
            <td v-if="leadingCols" :colspan="leadingCols" />
            <td
              v-for="column in visibleColumns"
              :key="column.key"
              :class="cellClasses(column)"
            >
              <slot :name="`footer-${column.key}`" :items="sortedItems" />
            </td>
          </tr>
        </tfoot>
      </table>
    </div>

    <!-- Caption, outside the scroll area so a wide table can't cut it off -->
    <p
      v-if="caption"
      class="table-caption"
      aria-hidden="true"
    >
      {{ caption }}
    </p>

    <!-- Pagination -->
    <UiPagination
      v-if="pagination && pageCount > 1"
      v-model:page="pageModel"
      v-bind="paginationAttrs"
      :total="sortedItems.length"
      :disabled="isLoading"
      class="d-flex justify-content-end mt-3"
    />
  </div>
</template>
