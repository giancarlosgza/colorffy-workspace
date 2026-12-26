import type { Slot } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, reactive } from 'vue'
import StateTableSkeleton from '@/components/state/TableSkeleton.vue'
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

function pixel(color: string) {
  const context = document.createElement('canvas').getContext('2d')!
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  return [
    ...context.getImageData(0, 0, 1, 1).data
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

describe('look', () => {
  it.each([
    [{}, 'table table-hover'],
    [
      { size: 'md', variant: null },
      'table table-hover'
    ],
    [
      { variant: 'bordered' },
      'table table-hover table-bordered'
    ],
    [
      { variant: 'borderless', size: 'sm' },
      'table table-hover table-borderless table-sm'
    ],
    [
      { variant: 'transparent', size: 'lg', striped: true },
      'table table-hover table-transparent table-lg table-striped'
    ],
    [
      { striped: true, tableClass: 'table-bordered mine' },
      'table table-hover table-striped table-bordered mine'
    ]
  ])('sets the table classes: %o', async (props, className) => {
    const root = await mount(UiDatatable, { columns, items, ...props })
    expect(get(root, 'table').className).toBe(className)
  })

  it('has a quiet header, no taller than a row', async () => {
    await page.viewport(1200, 700)
    const root = await mount(UiDatatable, { columns, items })
    const th = header(root, 'Name')
    const td = get<HTMLElement>(root, 'tbody td')
    const [head, cell] = [
      getComputedStyle(th),
      getComputedStyle(td)
    ]
    expect([head.fontSize, head.fontWeight, cell.fontSize]).toEqual(['12px', '500', '13px'])
    expect(head.letterSpacing).toBe(cell.letterSpacing)
    expect(th.offsetHeight).toBeLessThanOrEqual(td.offsetHeight)
  })

  it.each([
    [1200, '12px'],
    [500, '6px']
  ])('has side padding for the screen: %i', async (width, padding) => {
    await page.viewport(width, 700)
    const root = await mount(UiDatatable, { columns, items })
    expect(['th', 'td'].map(cell => getComputedStyle(get(root, cell)).paddingLeft)).toEqual([padding, padding])
  })

  it('colors the lines between rows with their own hook, not the header line', async () => {
    const lines = async (style: string) => {
      const root = await mount(UiDatatable, { columns, items, style })
      return [
        ...root.querySelectorAll('tbody tr')
      ].slice(0, 2).map(row => pixel(getComputedStyle(get(row, 'td')).borderTopColor))
    }
    const [header, row] = await lines('')
    expect(row).toEqual(header)
    expect(await lines('--cffy-table-border-color: rgb(255 0 0)')).toEqual([
      [255, 0, 0, 255],
      [255, 0, 0, 255]
    ])
    expect(await lines('--cffy-table-row-border-color: rgb(255 0 0)')).toEqual([
      header,
      [255, 0, 0, 255]
    ])
  })

  it('keeps header titles on one line, unless the column wraps', async () => {
    await page.viewport(400, 700)
    const label = 'A very long column title that never fits in a phone'
    const root = await mount(UiDatatable, {
      columns: [
        { key: 'name', label },
        { key: 'total', label: `${label} either`, thClass: 'text-wrap' }
      ],
      items,
      sortable: false
    })
    const lines = [
      ...root.querySelectorAll('th')
    ].map((th) => {
      const range = document.createRange()
      range.selectNodeContents(th)
      return new Set([
        ...range.getClientRects()
      ].map(rect => Math.round(rect.top))).size
    })
    expect(lines[0]).toBe(1)
    expect(lines[1]).toBeGreaterThan(1)
  })

  it('darkens the sorted title, but keeps a custom header color', async () => {
    const colors = (root: ParentNode) => ['Name', 'Total'].map(label => pixel(getComputedStyle(header(root, label)).color))
    const root = await mount(UiDatatable, { columns, items, defaultSortKey: 'name' })
    const [sorted, other] = colors(root)
    expect(sorted).toEqual(pixel(getComputedStyle(get(root, 'tbody td')).color))
    expect(other).not.toEqual(sorted)
    const custom = await mount(UiDatatable, {
      columns,
      items,
      defaultSortKey: 'name',
      style: '--cffy-table-header-color: rgb(0, 0, 255)'
    })
    expect(colors(custom)).toEqual([
      [0, 0, 255, 255],
      [0, 0, 255, 255]
    ])
  })

  it('lines up a right-aligned title with its values', async () => {
    const root = await mount(UiDatatable, {
      columns: [
        columns[0]!,
        { ...columns[1]!, align: 'end' }
      ],
      items
    })
    const right = (node: Node) => {
      const range = document.createRange()
      range.selectNodeContents(node)
      return range.getBoundingClientRect().right
    }
    expect(right(get(header(root, 'Total'), 'span'))).toBeCloseTo(right(root.querySelectorAll('tbody td')[1]!), 0)
  })

  it.each([undefined, 'table-bordered'])('clears the header of the transparent variant: %s', async (tableClass) => {
    const root = await mount(UiDatatable, {
      columns,
      items,
      variant: 'transparent',
      tableClass
    })
    const cell = getComputedStyle(get(root, 'th'))
    expect(getComputedStyle(get(root, 'thead')).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(pixel(cell.backgroundColor)).toEqual([0, 0, 0, 0])
    expect(cell.borderTopWidth).toBe('0px')
    expect(getComputedStyle(get(root, 'td')).borderTopStyle).toBe('solid')
  })

  it.each(['light', 'dark'])('shows the stripes on a pane card: %s', async (scheme) => {
    const root = await mount({
      render: () => h('div', { style: `color-scheme: ${scheme}; background-color: var(--cffy-surface-body-pane)`, class: 'pane' }, h(UiDatatable, { columns, items, striped: true }))
    })
    const [odd, even] = [
      ...root.querySelectorAll('tbody tr')
    ].map(row => getComputedStyle(row).backgroundColor)
    expect(odd).not.toBe(getComputedStyle(get(root, '.pane')).backgroundColor)
    expect(odd).not.toBe(even)
  })

  it('keeps a sticky header solid', async () => {
    const root = await mount(UiDatatable, {
      columns,
      items,
      variant: 'transparent',
      stickyHeader: true,
      style: '--cffy-table-sticky-header-bg-color: rgb(255, 0, 0)'
    })
    const cell = getComputedStyle(get(root, 'th'))
    expect(pixel(cell.backgroundColor)).toEqual([255, 0, 0, 255])
    expect(cell.boxShadow).toContain('0px -1px 0px 0px inset')
    expect(getComputedStyle(get(root, 'td')).borderTopWidth).toBe('0px')
  })
})

describe('loading', () => {
  it.each([
    [true, 390],
    [false, 390],
    [true, 1000]
  ])('shows only the icon in checkbox and fit columns, selectable %s at %ipx', async (selectable, width) => {
    await page.viewport(width, 700)
    const root = await mount(UiDatatable, {
      columns: [
        ...columns,
        { key: 'actions', label: 'Actions', fit: true }
      ],
      items,
      selectable,
      isLoading: true,
      skeletonRows: 1
    })
    const cells = [
      ...root.querySelectorAll('tbody td')
    ].map(cell => [
      !!cell.querySelector('.skeleton'),
      get(cell, 'i').checkVisibility()
    ])
    const wide = columns.map(() => [true, width > 576])
    expect(cells).toEqual([
      ...(selectable
        ? [
            [false, true]
          ]
        : []),
      ...wide,
      [false, true]
    ])
  })
})

it('keeps the color of a selected row over its stripe', async () => {
  const root = await mount(UiDatatable, {
    columns,
    items,
    rowKey: 'name',
    selectable: true,
    selected: ['Bea', 'Al'],
    striped: true
  })
  const [odd, even] = [
    ...root.querySelectorAll('tbody tr.is-selected')
  ].map(row => getComputedStyle(row).backgroundColor)
  expect(odd).toBe(even)
})

it.each([
  [false, undefined],
  [true, undefined],
  [false, 'transparent'],
  [true, 'transparent']
] as const)('shows which headers sort on hover, sticky %s, variant %s', async (stickyHeader, variant) => {
  await page.viewport(1000, 700)
  const root = await mount({
    render: () => h('div', { style: '--cffy-table-duration: 0ms' }, h(UiDatatable, {
      columns: [
        ...columns,
        { key: 'actions', label: 'Actions', sortable: false }
      ],
      items,
      stickyHeader,
      variant
    }))
  })
  const background = (cell: Element) => getComputedStyle(cell).backgroundColor
  const [sortable, fixed] = [
    header(root, 'Name'),
    header(root, 'Actions')
  ]
  const [rest, fixedRest] = [
    background(sortable),
    background(fixed)
  ]
  expect([getComputedStyle(sortable).cursor, getComputedStyle(fixed).cursor]).toEqual(['pointer', 'auto'])
  await userEvent.hover(sortable)
  await expect.poll(() => background(sortable)).not.toBe(rest)
  await userEvent.hover(fixed)
  await expect.poll(() => background(sortable)).toBe(rest)
  expect(background(fixed)).toBe(fixedRest)
})

describe('column choices', () => {
  const makeColumns = () => [
    { key: 'name', label: 'Name' },
    { key: 'total', label: 'Total' },
    { key: 'note', label: 'Note', hidden: true }
  ]
  const labels = (root: ParentNode) => [
    ...root.querySelectorAll('th')
  ].map(th => (th.querySelector('span') ?? th).textContent?.trim())

  it('survive an equal columns array', async () => {
    const props = reactive({
      columns: makeColumns(),
      items
    })
    const root = await mount(UiDatatable, props)
    expect(labels(root)).toEqual(['Name', 'Total'])
    get(root, 'button[id$="-columns-toggle"]').click()
    await expect.poll(() => labels(root)).toEqual(['Name', 'Total', 'Note'])
    props.columns = makeColumns()
    await nextTick()
    expect(labels(root)).toEqual(['Name', 'Total', 'Note'])
  })

  it('start over with different columns', async () => {
    const props = reactive({
      columns: makeColumns(),
      items
    })
    const root = await mount(UiDatatable, props)
    get(root, 'button[id$="-columns-toggle"]').click()
    await expect.poll(() => labels(root)).toEqual(['Name', 'Total', 'Note'])
    props.columns = makeColumns().filter(column => column.key !== 'total')
    await expect.poll(() => labels(root)).toEqual(['Name'])
  })
})

it('sorts numbers inside text by value', async () => {
  const root = await mount(UiDatatable, {
    columns,
    items: ['Item 10', 'Item 2', 'Item 1'].map(name => ({ name })),
    defaultSortKey: 'name'
  })
  expect(names(root)).toEqual(['Item 1', 'Item 2', 'Item 10'])
})

describe('sortable header', () => {
  it('sorts from the keyboard, once per press', async () => {
    const root = await mount(UiDatatable, { columns, items })
    const button = get(header(root, 'Name'), 'button')
    button.focus()
    await userEvent.keyboard('{Enter}')
    expect(header(root, 'Name').getAttribute('aria-sort')).toBe('ascending')
    await userEvent.keyboard(' ')
    expect(header(root, 'Name').getAttribute('aria-sort')).toBe('descending')
    expect(header(root, 'Actions').querySelector('button')).toBeNull()
  })

  it('names the button of a hidden label', async () => {
    const root = await mount(UiDatatable, {
      columns: [
        { key: 'name', label: 'Name', hideLabel: true }
      ],
      items
    })
    await expect.element(page.getByRole('button', { name: 'Name', exact: true })).toBeInTheDocument()
    expect(get(root, 'th span').classList).toContain('visually-hidden')
  })
})

it.each([true, false])('announces loading once, in the datatable: %s', async (inDatatable) => {
  const root = await mount({
    render: () => (inDatatable
      ? h(UiDatatable, { columns, items, isLoading: true })
      : h('table', h(StateTableSkeleton, { ariaLabel: 'Loading invoices' })))
  })
  const live = root.querySelectorAll('[aria-live], [role="status"]')
  expect(live).toHaveLength(1)
  expect(live[0]!.textContent).toBe(inDatatable ? 'Loading table data' : 'Loading invoices')
  expect(get(root, 'tbody').hasAttribute('role')).toBe(false)
})

describe('reloading', () => {
  it.each([
    [
      { items },
      3
    ],
    [
      {
        items,
        pagination: { pageSize: 2 }
      },
      2
    ],
    [
      {
        items: [],
        pagination: { pageSize: 5 }
      },
      5
    ],
    [
      {
        items: [],
        pagination: { pageSize: 50 }
      },
      10
    ],
    [
      { items: [] },
      10
    ],
    [
      { items, skeletonRows: 7 },
      7
    ]
  ])('keeps the number of rows: %#', async (props, rows) => {
    const root = await mount(UiDatatable, { columns, isLoading: true, ...props })
    expect(root.querySelectorAll('tbody tr')).toHaveLength(rows)
  })
})

describe('empty state', () => {
  it('shows the icon without another prop', async () => {
    const root = await mount(UiDatatable, { columns, items: [], emptyStateIconCode: '&#xe2c7;' })
    expect(root.querySelector('.icon-state-wrapper')).toBeNull()
    expect(root.querySelector('tbody i')).not.toBeNull()
  })

  it('keeps the animated icon by default', async () => {
    const root = await mount(UiDatatable, { columns, items: [] })
    expect(root.querySelector('.icon-state-wrapper')).not.toBeNull()
  })

  it('has no stripe or hover color', async () => {
    const root = await mount(UiDatatable, { columns, items: [], striped: true })
    const row = get(root, 'tbody tr')
    await userEvent.hover(row)
    await Promise.all(row.getAnimations().map(animation => animation.finished))
    expect(pixel(getComputedStyle(row).backgroundColor)[3]).toBe(0)
  })

  it('takes the empty slot', async () => {
    const root = await mount(UiDatatable, { columns, items: [], selectable: true }, {
      empty: () => [
        h('button', 'New project')
      ]
    })
    expect(get(root, 'tbody').textContent).toBe('New project')
    expect(get<HTMLTableCellElement>(root, 'tbody td').colSpan).toBe(4)
  })
})

describe('footer', () => {
  const slots: Record<string, Slot> = {
    'footer-total': ({ items: rows }) => [
      h('span', rows.reduce((sum: number, row: typeof items[number]) => sum + row.total, 0))
    ]
  }

  it('totals every row, under its column', async () => {
    const root = await mount(UiDatatable, {
      columns,
      items,
      selectable: true,
      pagination: { pageSize: 1 }
    }, {
      ...slots,
      expanded: () => [
        h('span', 'More')
      ]
    })
    const cell = [
      ...root.querySelectorAll<HTMLElement>('tfoot td')
    ].find(td => td.textContent === '6')!
    expect(cell.getBoundingClientRect().left).toBeCloseTo(header(root, 'Total').getBoundingClientRect().left, 0)
  })

  it.each([
    { items: [] },
    { items, isLoading: true },
    {
      items,
      columns: columns.slice(0, 1)
    }
  ])('hides without rows or its column: %#', async (props) => {
    const root = await mount(UiDatatable, { columns, ...props }, slots)
    expect(root.querySelector('tfoot')).toBeNull()
  })
})

describe('row details', () => {
  const slots: Record<string, Slot> = {
    expanded: ({ item }) => [
      h('span', `More about ${item.name}`)
    ]
  }

  it('open and close from the button', async () => {
    const props = reactive<Record<string, unknown>>({
      columns,
      items,
      'expanded': [2],
      'onUpdate:expanded': (value: unknown) => {
        props.expanded = value
      },
      'onRowClick': vi.fn()
    })
    const root = await mount(UiDatatable, props, slots)
    const details = () => [
      ...root.querySelectorAll('.table-detail')
    ].map(row => row.textContent?.trim())
    const button = get(root, '.table-expand')
    expect(details()).toEqual(['More about Al'])
    expect([button.ariaLabel, button.ariaExpanded]).toEqual(['Details of row 1', 'false'])
    await userEvent.click(button)
    expect(props.expanded).toEqual([2, 1])
    expect(details()).toEqual(['More about Bea', 'More about Al'])
    expect(root.querySelector(`[id="${button.getAttribute('aria-controls')}"]`)?.textContent).toContain('Bea')
    await userEvent.click(button)
    expect(details()).toEqual(['More about Al'])
    expect(props.onRowClick).not.toHaveBeenCalled()
  })

  it('leave the stripes alone', async () => {
    const root = await mount(UiDatatable, {
      columns,
      items,
      striped: true,
      expanded: [1]
    }, slots)
    const colors = [
      ...root.querySelectorAll('tbody tr')
    ].map(row => pixel(getComputedStyle(row).backgroundColor)[3])
    expect(colors).toEqual([255, 0, 0, 255])
  })

  it('have an icon-only column while loading', async () => {
    const root = await mount(UiDatatable, {
      columns,
      items: [],
      isLoading: true,
      skeletonRows: 1
    }, slots)
    expect([
      ...root.querySelectorAll('tbody td')
    ].map(cell => !!cell.querySelector('.skeleton'))).toEqual([false, true, true, true])
  })
})

describe('long text', () => {
  const text = 'The export finished but the file was missing the last two columns, and the totals did not match. '.repeat(4).trim()
  const long = (lines?: number) => ({
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'text', label: 'Text', lines },
      { key: 'total', label: 'Total' }
    ],
    items: [
      { id: 1, name: 'Bea', text, total: 3 }
    ]
  })

  it.each([
    [1200, 1],
    [1200, 2],
    [375, 2],
    [375, 3]
  ])('is cut at %ipx after %i lines, with the full text kept', async (width, lines) => {
    await page.viewport(width, 700)
    const root = await mount(UiDatatable, long(lines))
    const box = get<HTMLElement>(root, '.table-text')
    const lineHeight = Number.parseFloat(getComputedStyle(box).lineHeight)
    expect(Math.round(box.clientHeight / lineHeight)).toBe(lines)
    expect(box.scrollHeight).toBeGreaterThan(box.clientHeight)
    expect(box.textContent?.trim()).toBe(text)
    expect(box.offsetWidth).toBeGreaterThanOrEqual(256)
  })

  it('fills the column when there is room', async () => {
    await page.viewport(1200, 700)
    const root = await mount(UiDatatable, long(2))
    const box = get<HTMLElement>(root, '.table-text')
    const cell = box.parentElement!
    expect(box.offsetWidth).toBeGreaterThan(400)
    expect(box.offsetWidth).toBe(cell.clientWidth - 24)
  })

  it('cuts a cell slot too', async () => {
    const root = await mount(UiDatatable, long(2), {
      'cell-text': ({ item }) => [
        h('em', item.text)
      ]
    })
    expect(root.querySelector('.table-text > em')?.textContent).toBe(text)
  })

  it('shows the full text on hover only when it is cut', async () => {
    await page.viewport(1200, 700)
    const props = long(1)
    const root = await mount(UiDatatable, {
      ...props,
      items: [
        ...props.items,
        {
          id: 2,
          name: 'Al',
          text: 'Works great.',
          total: 1
        }
      ]
    })
    const [cut, whole] = root.querySelectorAll<HTMLElement>('.table-text')
    await userEvent.hover(cut!)
    expect(cut!.title).toBe(text)
    await userEvent.hover(whole!)
    expect(whole!.title).toBe('')
  })

  it('fills a single line up to the end, even at a hyphen', async () => {
    await page.viewport(375, 700)
    const email = 'maria-fernanda.gutierrez-villalobos@internationallogistics.example'
    const root = await mount(UiDatatable, {
      columns: [
        { key: 'email', label: 'Email', lines: 1 },
        ...columns
      ],
      items: [
        { id: 1, email, name: 'Bea', total: 3 }
      ]
    })
    const box = get<HTMLElement>(root, '.table-text')
    const range = document.createRange()
    range.selectNodeContents(box)
    const firstLine = range.getClientRects()[0]!
    expect(box.offsetWidth - firstLine.width).toBeLessThan(20)
  })

  it('keeps wide toolbar controls inside the page', async () => {
    await page.viewport(375, 700)
    const root = await mount(UiDatatable, { columns, items }, {
      controls: () => [
        h('div', { style: 'width: 40rem; max-width: 100%' })
      ]
    })
    const controls = get(root, '.table-controls')
    expect(controls.getBoundingClientRect().right).toBeLessThanOrEqual(get(root, '.table-responsive').getBoundingClientRect().right)
  })

  it('keeps short columns narrow', async () => {
    await page.viewport(375, 700)
    const props = long(2)
    const root = await mount(UiDatatable, {
      columns: props.columns.map(column => ({ ...column, lines: 2 })),
      items: props.items
    })
    const [name, wide] = root.querySelectorAll<HTMLElement>('.table-text')
    expect(name!.offsetWidth).toBeLessThan(80)
    expect(wide!.offsetWidth).toBeGreaterThanOrEqual(256)
  })

  it('fits the row details in the visible width', async () => {
    await page.viewport(375, 700)
    const props = long(2)
    const root = await mount(UiDatatable, {
      ...props,
      columns: [
        ...props.columns,
        ...props.columns.map(column => ({ ...column, key: `${column.key}-2` }))
      ],
      expanded: [1]
    }, {
      expanded: ({ item }) => [
        h('p', item.text)
      ]
    })
    const scroller = get(root, '.table-responsive')
    expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth)
    const box = scroller.getBoundingClientRect()
    const details = () => get(root, '.table-detail-content').getBoundingClientRect()
    expect(details().right).toBeLessThanOrEqual(box.right)

    // Scrolled, both edges fade over 32px
    scroller.scrollLeft = 100
    await expect.poll(() => details().left - box.left).toBeCloseTo(32, 0)
    expect(details().right).toBeLessThanOrEqual(box.right - 31)
  })

  it('changes nothing without lines', async () => {
    const root = await mount(UiDatatable, long())
    expect(root.querySelector('.table-text')).toBeNull()
  })
})

describe('wide table', () => {
  const wide = (pinned: Record<string, 'start' | 'end'> = {}) => Array.from({ length: 9 }, (_, index) => ({
    key: `c${index}`,
    label: `Column ${index}`,
    pinned: pinned[`c${index}`]
  }))
  const rows = [
    Object.fromEntries(wide().map(column => [column.key, 'Some long value']))
  ]
  const fade = (root: ParentNode) => {
    const style = getComputedStyle(get(root, '.table-responsive'))
    return ['start', 'end'].map(side => Number.parseFloat(style.getPropertyValue(`--_table-fade-${side}`)))
  }
  const scrollTo = async (root: ParentNode, left: number) => {
    get(root, '.table-responsive').scrollLeft = left
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
  }

  it('fades the edge with more columns', async () => {
    await page.viewport(400, 700)
    const root = await mount(UiDatatable, {
      columns: wide(),
      items: rows
    })
    await expect.poll(() => fade(root)).toEqual([0, 32])
    await scrollTo(root, 100)
    expect(fade(root)).toEqual([32, 32])
    await scrollTo(root, 9999)
    expect(fade(root)).toEqual([32, 0])
  })

  it('has no fade when everything fits', async () => {
    await page.viewport(1200, 700)
    const root = await mount(UiDatatable, { columns, items })
    expect(fade(root)).toEqual([0, 0])
  })

  it('keeps the pinned columns in view', async () => {
    await page.viewport(400, 700)
    const root = await mount(UiDatatable, {
      columns: wide({ c0: 'start', c8: 'end' }),
      items: rows
    })
    const box = get(root, '.table-responsive').getBoundingClientRect()
    const cells = root.querySelectorAll('tbody td')
    for (const left of [0, 100, 9999]) {
      await scrollTo(root, left)
      expect(cells[0]!.getBoundingClientRect().left).toBeCloseTo(box.left, 0)
      expect(cells[8]!.getBoundingClientRect().right).toBeCloseTo(box.right, 0)
      expect(fade(root)).toEqual([0, 0])
    }
  })

  it('draws the pinned edge only over other columns', async () => {
    const edges = (root: ParentNode) => ['start', 'end'].map(side => Number(getComputedStyle(get(root, `td.table-col-pinned-${side}`), '::after').opacity))
    await page.viewport(400, 700)
    const root = await mount(UiDatatable, {
      columns: wide({ c0: 'start', c8: 'end' }),
      items: rows
    })
    await expect.poll(() => edges(root)).toEqual([0, 1])
    await scrollTo(root, 100)
    expect(edges(root)).toEqual([1, 1])
    await scrollTo(root, 9999)
    expect(edges(root)).toEqual([1, 0])
    await page.viewport(1200, 700)
    const narrow = await mount(UiDatatable, {
      columns: wide({ c0: 'start', c2: 'end' }).slice(0, 3),
      items: rows
    })
    expect(edges(narrow)).toEqual([0, 0])
  })

  it.each([false, true])('gives a pinned cell the color of its row, striped: %s', async (striped) => {
    const root = await mount(UiDatatable, {
      columns: wide({ c0: 'start' }),
      items: rows,
      striped,
      style: '--cffy-table-sticky-column-bg-color: rgb(255, 0, 0); --cffy-table-striped-bg-color: rgb(0, 0, 255)'
    })
    expect(pixel(getComputedStyle(get(root, 'tbody td')).backgroundColor)).toEqual(striped
      ? [0, 0, 255, 255]
      : [255, 0, 0, 255])
  })
})
