import type { IBreadcrumbItem, ITimelineItem, ThemeColor } from '@colorffy/ui'

// The workspace of a very large customer. Uneven on purpose: long names and
// words, big numbers and many items, next to very short ones.

export const enterprise = {
  name: 'International Logistics & Freight Forwarding Group',
  team: 'Production · eu-central-1-frankfurt',
  user: {
    name: 'María Fernanda Gutiérrez-Villalobos de la Torre',
    email: 'maria-fernanda.gutierrez-villalobos@internationallogistics.example',
    initials: 'MG'
  }
}

export const enterpriseLinks: { text: string, icon: string, badge?: string, color?: ThemeColor }[] = [
  { text: 'Overview', icon: '&#xe88a;' },
  {
    text: 'Shipments and consignments',
    icon: '&#xe558;',
    badge: '12,840',
    color: 'primary'
  },
  {
    text: 'Customs declarations and duties',
    icon: '&#xe873;',
    badge: '99+',
    color: 'danger'
  },
  { text: 'Fleet', icon: '&#xe531;' },
  {
    text: 'Warehouses',
    icon: '&#xe1af;',
    badge: 'New',
    color: 'success'
  }
]

export const enterpriseRegions = [
  'Northern Europe and the Baltics',
  'DACH',
  'Mediterranean, Balkans and North Africa',
  'Iberia',
  'United Kingdom and Ireland',
  'Middle East',
  'Donaudampfschifffahrtsgesellschaft',
  'Asia Pacific'
]

export const enterpriseProjects = Array.from({ length: 24 }, (_, index) => [
  'Rotterdam terminal automation',
  'Q4 peak',
  'Cold chain certification for pharmaceutical shipments',
  'Driver app',
  'Carbon reporting 2026',
  'Bonded warehouse migration'
][index % 6]! + (index < 6
  ? ''
  : ` ${Math.floor(index / 6) + 1}`))

export const enterpriseBreadcrumb: IBreadcrumbItem[] = [
  { label: 'Orbit', to: '/' },
  { label: 'Shipments and consignments', to: '/enterprise' },
  { label: 'Mediterranean, Balkans and North Africa', to: '/enterprise' },
  { label: 'Pharmaceutical cold chain', to: '/enterprise' },
  { label: 'ILFG-2026-MED-00012840 Valencia to Thessaloniki', current: true }
]

export const enterpriseTabs = [
  { id: 'summary', label: 'Summary' },
  {
    id: 'documents',
    label: 'Customs documents',
    badge: { text: '48', variant: 'tonal' as const, pill: true }
  },
  { id: 'temperature', label: 'Temperature and humidity log' },
  { id: 'route', label: 'Route' },
  { id: 'costs', label: 'Costs, duties and surcharges' },
  {
    id: 'contacts',
    label: 'Contacts',
    badge: { text: '1,204', variant: 'tonal' as const, pill: true }
  },
  { id: 'insurance', label: 'Insurance and claims' },
  { id: 'audit', label: 'Audit log' }
]

export const enterpriseSteps = [
  { id: 'booked', label: 'Booked', description: 'Sep 28' },
  { id: 'collected', label: 'Collected from the pharmaceutical warehouse', description: 'Valencia, Sep 30 at 06:15' },
  { id: 'export', label: 'Export clearance', description: 'Waiting for the certificate of origin and the temperature log' },
  { id: 'sea', label: 'At sea' },
  { id: 'import', label: 'Import clearance', description: 'Thessaloniki' },
  { id: 'delivered', label: 'Delivered' }
]

export const enterpriseTimeline: ITimelineItem[] = [
  {
    id: '1',
    title: 'Temperature alert acknowledged by the control tower in Thessaloniki',
    text: 'Container MSKU-7734120 reached 8.4 °C for eleven minutes while it was moved between the cold store and the vessel. The probe was replaced and the batch was cleared by quality assurance.',
    time: 'Oct 2, 2026 at 23:48',
    icon: '&#xe002;',
    variant: 'warning'
  },
  {
    id: '2',
    title: 'Loaded',
    time: 'Oct 2',
    icon: '&#xe558;',
    variant: 'primary'
  },
  {
    id: '3',
    title: 'Document uploaded',
    text: 'certificate_of_origin_EUR1_valencia_thessaloniki_2026-09-30_signed_final_v3.pdf',
    time: 'Sep 30, 2026',
    icon: '&#xe873;',
    variant: 'info'
  },
  {
    id: '4',
    title: 'Booked by Jo',
    time: 'Sep 28',
    variant: 'neutral'
  }
]

export const enterpriseTags = [
  'Temperature controlled 2–8 °C',
  'GDP',
  'Requires certificate of origin and phytosanitary inspection',
  'Priority',
  'Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz'
]

export const enterpriseCarriers = [
  'Mediterranean Shipping & Cold Chain Company of Thessaloniki, S.A.',
  'DB',
  'Nordic Refrigerated Road Transport Cooperative',
  'Iberian Peninsula Intermodal Freight Alliance (Valencia terminal)',
  'Blue Line'
]
