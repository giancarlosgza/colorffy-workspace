import { describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { h, reactive } from 'vue'
import UiDatatable from '@/components/ui/datatable/Datatable.vue'
import { get, mount } from './mount'

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'total', label: 'Total' },
  { key: 'actions', label: 'Actions', sortable: false }
]
const items = [
  { id: 1, name: 'Bea', total: 3 },
  { id: 2, name: 'Al', total: 1 },
  { id: 3, name: 'Cy', total: 2 }
]
function actions() {
  return [
    h('a', { href: '#open' }, 'Open'),
    h('button', { type: 'button' }, 'Edit')
  ]
}

function names(root: ParentNode) {
  return [
    ...root.querySelectorAll('tbody tr')
  ].map(row => get(row, 'td:not(.table-select-col)').textContent?.trim())
}
function header(root: ParentNode, label: string) {
  return [
    ...root.querySelectorAll<HTMLElement>('th')
  ].find(th => th.textContent?.includes(label))!
}

describe('row click', () => {
  it('emits the item of the clicked row', async () => {
    const onRowClick = vi.fn()
    const root = await mount(UiDatatable, { columns, items, onRowClick })
    await userEvent.click(get(root, 'tbody tr:nth-child(2) td'))
    expect(onRowClick).toHaveBeenCalledTimes(1)
    expect(onRowClick.mock.calls[0]![0]).toEqual(items[1])
    expect(onRowClick.mock.calls[0]![1]).toBeInstanceOf(MouseEvent)
  })

  it('ignores the links and buttons of the row', async () => {
    const onRowClick = vi.fn()
    const root = await mount(UiDatatable, { columns, items, onRowClick }, { 'cell-actions': actions })
    await userEvent.click(get(root, 'tbody a'))
    await userEvent.click(get(root, 'tbody button'))
    expect(onRowClick).not.toHaveBeenCalled()
  })

  it('ignores a click that ends a text selection', async () => {
    const onRowClick = vi.fn()
    const root = await mount(UiDatatable, { columns, items, onRowClick })
    const cell = get(root, 'tbody td')
    getSelection()!.selectAllChildren(cell)
    cell.click()
    expect(onRowClick).not.toHaveBeenCalled()
    getSelection()!.removeAllRanges()
    cell.click()
    expect(onRowClick).toHaveBeenCalledTimes(1)
  })

  it('ignores the checkbox cell', async () => {
    const onRowClick = vi.fn()
    const root = await mount(UiDatatable, {
      columns,
      items,
      selectable: true,
      onRowClick
    })
    get(root, 'tbody .table-select-col').click()
    expect(onRowClick).not.toHaveBeenCalled()
  })

  it('works in a table inside a dialog', async () => {
    const onRowClick = vi.fn()
    const dialog = document.createElement('dialog')
    document.body.append(dialog)
    dialog.showModal()
    const root = await mount(UiDatatable, { columns, items, onRowClick }, {}, dialog)
    await userEvent.click(get(root, 'tbody td'))
    dialog.remove()
    expect(onRowClick).toHaveBeenCalledTimes(1)
  })

  it('leaves rows without an action as they are', async () => {
    const root = await mount(UiDatatable, { columns, items, selectOnRowClick: true })
    expect(root.querySelector('.is-clickable')).toBeNull()
  })
})

describe('select on row click', () => {
  it('toggles the row once from the row and from its checkbox', async () => {
    const props = reactive<Record<string, unknown>>({
      columns,
      items,
      'selectable': true,
      'selectOnRowClick': true,
      'selected': [],
      'onUpdate:selected': (value: unknown) => {
        props.selected = value
      }
    })
    const root = await mount(UiDatatable, props)
    await userEvent.click(get(root, 'tbody tr:nth-child(1) td:nth-child(2)'))
    expect(props.selected).toEqual([1])
    await userEvent.click(get(root, 'tbody tr:nth-child(2) input'))
    expect(props.selected).toEqual([1, 2])
    await userEvent.click(get(root, 'tbody tr:nth-child(1) td:nth-child(2)'))
    expect(props.selected).toEqual([2])
  })
})

describe('sort', () => {
  it('sorts by itself, from the default sort', async () => {
    const root = await mount(UiDatatable, {
      columns,
      items,
      defaultSortKey: 'name',
      defaultSortOrder: 'desc'
    })
    expect(names(root)).toEqual(['Cy', 'Bea', 'Al'])
    await userEvent.click(header(root, 'Name'))
    expect(names(root)).toEqual(['Al', 'Bea', 'Cy'])
    await userEvent.click(header(root, 'Total'))
    expect(names(root)).toEqual(['Al', 'Cy', 'Bea'])
  })

  it('follows and reports a bound sort', async () => {
    const props = reactive<Record<string, unknown>>({
      columns,
      items,
      'sortKey': 'total',
      'sortOrder': 'desc',
      'onUpdate:sortKey': (value: unknown) => {
        props.sortKey = value
      },
      'onUpdate:sortOrder': (value: unknown) => {
        props.sortOrder = value
      }
    })
    const root = await mount(UiDatatable, props)
    expect(names(root)).toEqual(['Bea', 'Cy', 'Al'])
    await userEvent.click(header(root, 'Name'))
    expect([props.sortKey, props.sortOrder]).toEqual(['name', 'asc'])
    expect(names(root)).toEqual(['Al', 'Bea', 'Cy'])
  })

  it('keeps the order of the items with manualSort', async () => {
    const root = await mount(UiDatatable, { columns, items, manualSort: true })
    await userEvent.click(header(root, 'Name'))
    expect(header(root, 'Name').getAttribute('aria-sort')).toBe('ascending')
    expect(names(root)).toEqual(['Bea', 'Al', 'Cy'])
  })
})
