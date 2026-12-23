import type { Intent } from './workspace'

export type FeedbackStatus = 'new' | 'in-review' | 'resolved'

export interface Feedback {
  id: string
  name: string | null
  email: string | null
  company: string | null
  plan: 'Free' | 'Pro' | 'Business'
  message: string | null
  rating: number
  status: FeedbackStatus
  received: string
  page: string
  replies: number
  assignee: string | null
}

type FeedbackEntry = Omit<Feedback, 'page' | 'replies' | 'assignee'>

export const feedbackStatusMeta: Record<FeedbackStatus, { label: string, color: Intent }> = {
  'new': { label: 'New', color: 'info' },
  'in-review': { label: 'In review', color: 'warning' },
  'resolved': { label: 'Resolved', color: 'success' }
}

const PAGES = [
  '/projects',
  '/projects/website-redesign/files/2026/q3/homepage-hero-illustration?view=comments&sort=newest',
  '/billing',
  '/settings/notifications/email-digest',
  '/'
]
const ASSIGNEES = [
  null,
  'Maya Chen',
  'Leo Martins',
  null,
  'Ava Johnson',
  'Noah Patel',
  'Sofia Rossi'
]
const OLDER_NAMES = [
  'Hannah Weiss',
  'Al',
  'Guillermo Santiago Echeverría Montalbán',
  'Chloé Dubois',
  'Mohammed Al-Rashid',
  'Zoë van der Westhuizen-Oosthuizen',
  'Ravi',
  'Emily Zhang',
  'Bartholomew Fitzgerald-Harrington',
  'Ana Souza',
  'Dmitri Volkov',
  'Grace Kim',
  'Ali'
]
const OLDER_COMPANIES = [
  'Lumen',
  'Harbor & Pine Architecture',
  'Northern Regional Health Authority',
  'Q',
  'Tiny Desk',
  'Metropolitan Transportation Planning Commission',
  'Copperline'
]
const OLDER_MESSAGES = [
  'Great app.',
  'Search ignores accents, so looking for "Jose" does not find "José". Half of my team has accents in their names.',
  'The weekly summary is the only email I read on Mondays. Please never remove it.',
  null,
  'Loading a project takes about eight seconds on our office connection. The board appears first, then the filters, and then everything moves down right when I am about to click. I have opened the wrong task more times than I want to admit.',
  'How do I change my plan?',
  'Undo!!! Please!!!',
  'We moved 14 teams and around 3,200 tasks from our old tool in one weekend. The import kept the comments and attachments but lost the due dates of archived tasks. Support answered in an hour and fixed it the same day, which is why we stayed.',
  'Comments with code lose their indentation.',
  'It would be nice to assign a task to two people.',
  'The calendar shows the wrong day for our colleagues in Auckland.'
]

// Uneven on purpose: very short and very long names, emails and messages,
// missing values, line breaks and links without spaces.
const latest: FeedbackEntry[] = [
  {
    id: 'fb-124',
    name: 'Jo',
    email: 'jo@hey.example',
    company: 'Hey',
    plan: 'Free',
    message: 'Love it!',
    rating: 5,
    status: 'new',
    received: '2026-10-03'
  },
  {
    id: 'fb-123',
    name: 'María Fernanda Gutiérrez-Villalobos de la Torre',
    email: 'maria-fernanda.gutierrez-villalobos@internationallogistics.example',
    company: 'International Logistics & Freight Forwarding Group',
    plan: 'Business',
    message: 'The timeline export finished, but the file was missing the last two columns and the totals did not match what the dashboard showed for the same month. We exported it three times with the same result, so someone on my team copied the numbers by hand before the board meeting.\n\nWe need this fixed before the end of the quarter. Happy to share the file if that helps.',
    rating: 2,
    status: 'new',
    received: '2026-10-02'
  },
  {
    id: 'fb-122',
    name: 'Tom Baker',
    email: 'tom.baker@northwind.example',
    company: 'Northwind',
    plan: 'Pro',
    message: 'Can we get dark mode on the shared project page? Our clients keep asking.',
    rating: 4,
    status: 'in-review',
    received: '2026-10-02'
  },
  {
    id: 'fb-121',
    name: null,
    email: null,
    company: null,
    plan: 'Free',
    message: 'Too many emails. I turned off notifications twice and they came back after the last update.',
    rating: 1,
    status: 'new',
    received: '2026-10-01'
  },
  {
    id: 'fb-120',
    name: 'Nguyễn Thị Minh Khai',
    email: 'khai@saigonstudio.example',
    company: 'Saigon Studio',
    plan: 'Pro',
    message: null,
    rating: 5,
    status: 'resolved',
    received: '2026-09-30'
  },
  {
    id: 'fb-119',
    name: 'Christopher Montgomery-Featherstonehaugh III',
    email: 'c.montgomery-featherstonehaugh+orbit-feedback@corporate-holdings.example',
    company: 'Corporate Holdings',
    plan: 'Business',
    message: 'Broken link: https://orbit.app/projects/website-redesign/files/2026/q3/final-final-v7/homepage-hero-illustration-with-transparent-background@2x.png?download=true&source=share-dialog',
    rating: 3,
    status: 'in-review',
    received: '2026-09-29'
  },
  {
    id: 'fb-118',
    name: '佐藤 美咲',
    email: 'misaki.sato@kumo.example',
    company: '株式会社クモ',
    plan: 'Pro',
    message: 'カレンダー表示がとても見やすくなりました。週の始まりを月曜日に変更できると、さらに使いやすくなると思います。チーム全員が毎朝この画面を確認しています。',
    rating: 5,
    status: 'resolved',
    received: '2026-09-28'
  },
  {
    id: 'fb-117',
    name: 'Priya Raman',
    email: 'priya@brightpath.example',
    company: 'Brightpath',
    plan: 'Pro',
    message: 'Setup took ten minutes and nobody on my team asked how it works. That never happens.',
    rating: 5,
    status: 'resolved',
    received: '2026-09-27'
  },
  {
    id: 'fb-116',
    name: 'Ed',
    email: 'accounts-payable-department@municipal-services.example',
    company: 'Municipal Services',
    plan: 'Business',
    message: 'Invoice PDF has the old address.',
    rating: 3,
    status: 'new',
    received: '2026-09-26'
  },
  {
    id: 'fb-115',
    name: 'Olivia O\'Connor',
    email: 'olivia@fernandoak.example',
    company: 'Fern & Oak',
    plan: 'Free',
    message: 'I manage six small projects for different clients, and I keep losing track of which board I am looking at because they all share the same color. It would help to have the client name in the header, or at least a way to pick a color for each board. I ended up putting emoji in the project names.',
    rating: 4,
    status: 'in-review',
    received: '2026-09-25'
  },
  {
    id: 'fb-114',
    name: 'Lars Åkesson',
    email: 'lars.akesson@fjordwerk.example',
    company: 'Fjordwerk',
    plan: 'Pro',
    message: 'ok',
    rating: 3,
    status: 'resolved',
    received: '2026-09-24'
  },
  {
    id: 'fb-113',
    name: 'Amina Hassan',
    email: 'amina.hassan@clinicalresearchpartners.example',
    company: 'Clinical Research Partners',
    plan: 'Business',
    message: 'Steps to reproduce:\n1. Open a project with more than 200 tasks.\n2. Filter by assignee.\n3. Drag a task to another column.\n\nThe task jumps back and the filter resets. It works with fewer tasks.',
    rating: 2,
    status: 'in-review',
    received: '2026-09-23'
  },
  {
    id: 'fb-112',
    name: 'Ben Carter',
    email: 'ben@carter.example',
    company: null,
    plan: 'Free',
    message: 'Please add recurring tasks.',
    rating: 4,
    status: 'new',
    received: '2026-09-22'
  },
  {
    id: 'fb-111',
    name: 'Sofía Hernández',
    email: 'sofia.hernandez@cafedelpuerto.example',
    company: 'Café del Puerto',
    plan: 'Pro',
    message: 'The mobile app logs me out every morning, so I have to enter the code from my email before I can check the shift list. By then the first delivery is already here.',
    rating: 2,
    status: 'resolved',
    received: '2026-09-20'
  },
  {
    id: 'fb-110',
    name: 'Kenji',
    email: 'k@k.example',
    company: 'K',
    plan: 'Free',
    message: null,
    rating: 4,
    status: 'resolved',
    received: '2026-09-18'
  }
]

const older: FeedbackEntry[] = Array.from({ length: 60 }, (_, index) => {
  const name = OLDER_NAMES[index % OLDER_NAMES.length]!
  const company = OLDER_COMPANIES[index % OLDER_COMPANIES.length]!
  return {
    id: `fb-${String(109 - index).padStart(3, '0')}`,
    name,
    email: `${slug(name, '.')}@${slug(company, '-')}.example`,
    company,
    plan: (['Pro', 'Free', 'Business'] as const)[index % 3]!,
    message: OLDER_MESSAGES[index % OLDER_MESSAGES.length]!,
    rating: [5, 3, 4, 2, 5, 1, 4][(index * 3) % 7]!,
    status: ([
      'resolved',
      'resolved',
      'in-review',
      'resolved',
      'new'
    ] as const)[index % 5]!,
    received: new Date(Date.UTC(2026, 8, 17 - index)).toISOString().slice(0, 10)
  }
})

export const feedback: Feedback[] = [
  ...latest,
  ...older
].map((entry, index) => ({
  ...entry,
  page: PAGES[index % PAGES.length]!,
  replies: (index * 7) % 13,
  assignee: ASSIGNEES[index % ASSIGNEES.length]!
}))

export const incomingFeedback: Feedback[] = [
  {
    id: 'fb-125',
    name: 'Fatima Zahra El Idrissi',
    email: 'fatima@atlascrafts.example',
    company: 'Atlas Crafts',
    plan: 'Pro',
    message: 'I duplicated a project to use it as a template and it also copied the 46 comments. Could there be a checkbox for that?',
    rating: 4,
    status: 'new',
    received: '2026-10-03',
    page: '/projects',
    replies: 0,
    assignee: null
  },
  {
    id: 'fb-126',
    name: 'Bo',
    email: 'bo@bo.example',
    company: null,
    plan: 'Free',
    message: '👍',
    rating: 5,
    status: 'new',
    received: '2026-10-03',
    page: '/',
    replies: 0,
    assignee: null
  }
]

function slug(text: string, separator: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z]+/g, separator)
}
