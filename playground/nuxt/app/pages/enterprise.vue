<script setup lang="ts">
import type { IChipOption, IDialogDisplay } from '@colorffy/ui'

definePageMeta({ layout: 'enterprise', pageTitle: 'Shipment' })

/** Data */
const LONG_ERROR = 'Enter the reference exactly as it is printed on the customs declaration, with its country prefix and without spaces.'
const documents = [
  { name: 'certificate_of_origin_EUR1_valencia_thessaloniki_2026-09-30_signed_final_v3.pdf', note: 'Uploaded by María Fernanda Gutiérrez-Villalobos de la Torre on September 30, 2026' },
  { name: 'Invoice', note: '1 page' },
  { name: 'Temperature and humidity log for container MSKU-7734120', note: 'Updates every five minutes' }
]
const questions = [
  { title: 'Who pays the storage surcharge if the certificate of origin arrives after the vessel has left Valencia?', text: 'The shipper pays for the first 48 hours. After that, the consignee pays unless the contract says something else.' },
  { title: 'Can I split it?', text: 'Yes.' }
]
const options: IChipOption[] = [
  { id: 'all', text: 'Everything' },
  { id: 'customs', text: 'Customs declarations and duties', iconCode: '&#xe873;' },
  { id: 'temperature', text: 'Temperature' },
  { id: 'late', text: 'Late by more than 24 hours' }
]
const contacts = [
  enterprise.user.initials,
  'JO',
  'TB',
  'NK',
  'AK',
  'PR',
  'ED',
  'OO',
  'LA',
  'AH'
].map(initials => ({ initials, alt: initials }))
const activeTab = ref('documents')
const activeStep = ref('export')
const period = ref('week')
const filter = ref<string | string[] | null>('customs')
const page = ref(642)
const reference = ref('ILFG 2026')
const carrier = ref<string | number | Record<string, unknown> | null>(enterpriseCarriers[0]!)
const carriers = ref<(string | number | Record<string, unknown>)[]>([...enterpriseCarriers])
const tags = ref([...enterpriseTags])
const depot = ref<string | number | Record<string, unknown> | null>(enterpriseCarriers[3]!)
const terms = ref<string | number | null>('Delivered at place, unloaded')
const accepted = ref<boolean>(true)
const isCanceling = ref(false)
const detailModal = ref<IDialogDisplay | null>(null)
const sideSheet = ref<IDialogDisplay | null>(null)
const cancelModal = ref<IDialogDisplay | null>(null)

/** Composables */
const { notify } = useNotify()

/** Methods */
function cancelShipment(): void {
  isCanceling.value = true
  setTimeout(() => {
    isCanceling.value = false
    cancelModal.value?.closeDialog()
    notify('Shipment ILFG-2026-MED-00012840 to Thessaloniki canceled', 'The carrier, the customs broker and 1,204 contacts are being told by email. Storage already used in Valencia is billed on your next invoice.', 'warning')
  }, 900)
}
</script>

<template>
  <div class="container mt-3 mb-5">
    <UiHeaderContent
      headline="Mediterranean, Balkans and North Africa"
      title="ILFG-2026-MED-00012840 Valencia to Thessaloniki, pharmaceutical cold chain"
      subtitle="Twelve refrigerated containers for the Hellenic Pharmaceuticals Procurement Organization, booked by María Fernanda Gutiérrez-Villalobos de la Torre."
      :badge="{ text: 'Waiting for export clearance', variant: 'tonal', color: 'warning' }"
      back-button
    >
      <template #actions>
        <UiButtonGroup>
          <UiButton text="Download every document" variant="outline" />
          <UiButton text="Contact the carrier" variant="outline" @click="sideSheet?.showDialog()" />
          <UiButton text="Edit shipment details" variant="filled" color="primary" @click="detailModal?.showDialog()" />
          <UiButtonMenu id="shipment-more" variant="outline" icon placement="bottom-end" tooltip-text="More actions">
            <template #icon>
              <UiIconMaterial icon-code="&#xe5d4;" />
            </template>
            <template #menu>
              <UiButtonMenuItem item-text="Duplicate with the same route, carrier and temperature range" icon="&#xe14d;" shortcut="⌘D" />
              <UiButtonMenuItem item-text="Print" icon="&#xe8ad;" :badge="{ text: 'New', color: 'success', variant: 'tonal' }" />
              <UiButtonMenuDivider />
              <UiButtonMenuItem item-text="Cancel shipment" icon="&#xe5c9;" is-destructive @click="cancelModal?.showDialog()" />
            </template>
          </UiButtonMenu>
        </UiButtonGroup>
      </template>
    </UiHeaderContent>

    <UiAlert
      id="alert"
      class="mb-3"
      type="tonal"
      variant="warning"
      title="Export clearance is blocked until the certificate of origin is approved"
      message="The document at https://customs.example/declarations/2026/ES/valencia/ILFG-2026-MED-00012840/certificate-of-origin?version=3 is missing a stamp."
      dismissible
    >
      <template #actions>
        <UiButton text="Upload a new certificate" variant="tonal" color="warning" size="sm" />
        <UiButton text="Ask the customs broker for help" variant="text" size="sm" />
      </template>
    </UiAlert>

    <!-- Progress -->
    <UiCard id="stepper" title="Progress" variant="pane" class="shadow-sm mb-3">
      <template #body>
        <UiStepper v-model:active-step="activeStep" :steps="enterpriseSteps" />
      </template>
    </UiCard>

    <UiTabs id="tabs" v-model:active-tab="activeTab" :tabs="enterpriseTabs" class="mb-3" />

    <div id="filters" class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
      <UiChipGroup v-model="filter" :options="options" aria-label="Filter documents" />
      <UiTabs
        v-model:active-tab="period"
        :tabs="[{ id: 'day', label: 'Last 24 hours' }, { id: 'week', label: 'Last seven days' }, { id: 'all', label: 'Since it was booked' }]"
        variant="pills"
        size="sm"
        fit
      />
    </div>

    <UiSubheadingContent
      id="subheading"
      as="h2"
      title="Documents, people and activity for the whole shipment"
      subtitle="48 documents in 6 languages, shared with 1,204 people in Valencia, Rotterdam and Thessaloniki."
    >
      <template #actions>
        <UiButton text="Request a missing document" variant="outline" size="sm" />
        <UiButton text="Approve every document" variant="tonal" size="sm" />
      </template>
    </UiSubheadingContent>

    <div class="d-grid grid-repeat-cols-1 grid-repeat-cols-xl-2 gap-3 align-items-start">
      <!-- Documents -->
      <UiCard id="list" title="Customs documents that need your approval before the vessel leaves" variant="pane" class="shadow-sm">
        <template #body>
          <UiListGroup class="mb-3">
            <UiListItem v-for="file in documents" :key="file.name" :title="file.name" :text="file.note" icon="&#xe873;" has-actions>
              <template #list-action>
                <UiButton text="Approve" variant="tonal" size="sm" />
              </template>
            </UiListItem>
          </UiListGroup>
          <UiPagination v-model:page="page" :total="12840" :page-size="10" show-edges size="sm" />
        </template>
      </UiCard>

      <!-- People and labels -->
      <UiCard id="labels" title="Labels" variant="pane" class="shadow-sm">
        <template #body>
          <UiBadgeGroup class="mb-3">
            <UiBadge v-for="tag in enterpriseTags" :key="tag" :text="tag" variant="tonal" color="info" />
          </UiBadgeGroup>
          <div class="d-flex flex-wrap gap-2 mb-3">
            <UiChip v-for="tag in enterpriseTags" :key="tag" :text="tag" closable />
          </div>
          <div class="d-flex align-items-center gap-3">
            <UiAvatarGroup :avatars="contacts" :max="6" />
            <span class="caption text-muted">1,204 people get updates about this shipment.</span>
          </div>
          <UiDivider text="Containers loaded on the vessel in Valencia" class="my-3" />
          <UiProgressBar :value="67" text="8 of 12 containers" />
        </template>
      </UiCard>

      <!-- Activity -->
      <UiCard id="timeline" title="Activity" variant="pane" class="shadow-sm">
        <template #body>
          <UiTimeline :items="enterpriseTimeline" />
        </template>
      </UiCard>

      <!-- Questions -->
      <UiCard id="accordion" title="Questions" variant="pane" class="shadow-sm">
        <template #body>
          <UiAccordionGroup>
            <UiAccordion v-for="question in questions" :key="question.title" :title="question.title" :text="question.text" icon="&#xe887;" />
          </UiAccordionGroup>
        </template>
      </UiCard>

      <!-- Form -->
      <UiCard id="form" title="Booking" variant="pane" class="shadow-sm">
        <template #body>
          <UiInputText
            id="reference"
            v-model="reference"
            label="Customs reference number printed on the export declaration"
            :error-messages="[LONG_ERROR]"
            required
          />
          <UiInputSelect
            id="depot"
            v-model="depot"
            label="Depot"
            placeholder="Choose a depot"
            :options="enterpriseCarriers"
            caption="The depot that receives the containers when the vessel is late or the terminal is closed."
          />
          <UiInputCombobox id="carrier" v-model="carrier" label="Carrier" :options="enterpriseCarriers" clearable />
          <UiInputMultiSelect id="carriers" v-model="carriers" label="Backup carriers" :options="enterpriseCarriers" clearable />
          <UiInputTags id="tags" v-model="tags" label="Labels" />
          <UiInputRadio
            v-model="terms"
            label="Delivery terms"
            :options="['Delivered at place, unloaded', 'Free on board', 'Ex works, collected by the consignee']"
            inline
          />
          <UiInputCheck
            id="accepted"
            v-model="accepted"
            label="I confirm that the containers stay between 2 and 8 °C from the warehouse in Valencia until the consignee signs for them"
          />
        </template>
      </UiCard>
    </div>

    <!-- Edit -->
    <UiModal ref="detailModal" title="Edit the details of shipment ILFG-2026-MED-00012840 from Valencia to Thessaloniki" size="sm">
      <template #body>
        <UiInputText id="edit-reference" v-model="reference" label="Reference" />
        <UiInputMultiSelect id="edit-carriers" v-model="carriers" label="Backup carriers" :options="enterpriseCarriers" />
        <p v-for="question in [...questions, ...questions, ...questions]" :key="question.title">
          {{ question.title }} {{ question.text }}
        </p>
      </template>
      <template #footer>
        <UiButton text="Discard every change" variant="text" @click="detailModal?.closeDialog()" />
        <UiButton text="Save as a draft" variant="outline" @click="detailModal?.closeDialog()" />
        <UiButton text="Save and tell the carrier" variant="filled" color="primary" @click="detailModal?.closeDialog()" />
      </template>
    </UiModal>

    <!-- Carrier -->
    <UiModal ref="sideSheet" mode="side-sheet" :title="enterpriseCarriers[0]">
      <template #body>
        <UiListGroup>
          <UiListItem title="Email" text="operations-control-tower@mediterranean-shipping-cold-chain.example" icon="&#xe158;" />
          <UiListItem title="Emergency phone" text="+30 2310 000 000" icon="&#xe0b0;" />
        </UiListGroup>
      </template>
    </UiModal>

    <!-- Cancel -->
    <UiConfirmModal
      ref="cancelModal"
      variant="danger"
      title="Cancel shipment ILFG-2026-MED-00012840 from Valencia to Thessaloniki?"
      message="https://orbit.app/shipments/ILFG-2026-MED-00012840-valencia-thessaloniki-pharmaceutical-cold-chain stops updating, and the containers already on the vessel go back to the warehouse at your cost."
      confirm-label="Cancel the shipment and tell everyone"
      cancel-label="Keep the shipment"
      loading-label="Canceling…"
      :is-loading="isCanceling"
      @confirm="cancelShipment"
    />
  </div>
</template>
