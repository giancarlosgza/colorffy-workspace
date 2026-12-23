# Best Practices & Patterns

Common patterns, workflows, and best practices for using Colorffy UI and CSS effectively.

## Common Patterns

### Form with Validation

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { UiInputText, UiInputSelect, UiButton } from '@colorffy/ui'

const name = ref('')
const role = ref('')
const errors = ref<{ name: string[], role: string[] }>({ name: [], role: [] })

const validate = () => {
  errors.value = {
    name: name.value ? [] : ['Name is required'],
    role: role.value ? [] : ['Role is required']
  }
  return !errors.value.name.length && !errors.value.role.length
}

const submit = () => {
  if (validate()) {
    console.log('Form valid:', { name: name.value, role: role.value })
  }
}
</script>

<template>
  <form @submit.prevent="submit" class="d-flex flex-column gap-3">
    <UiInputText
      id="name"
      v-model="name"
      label="Name"
      placeholder="Enter your name"
      :error-messages="errors.name"
      required
    />
    
    <UiInputSelect
      id="role"
      v-model="role"
      label="Role"
      :options="[
        { label: 'Developer', value: 'dev' },
        { label: 'Designer', value: 'designer' },
        { label: 'Manager', value: 'manager' }
      ]"
      option-label="label"
      option-value="value"
      :error-messages="errors.role"
      required
    />
    
    <UiButton 
      type="submit"
      variant="filled" 
      color="primary"
      text="Submit"
    />
  </form>
</template>
```

### Modal with Actions

Dialogs open and close through their exposed `showDialog()` / `closeDialog()`; there is no `v-model`.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { UiModal, UiButton, UiInputText } from '@colorffy/ui'

const modal = ref()
const itemName = ref('')

const handleSave = () => {
  console.log('Saving:', itemName.value)
  modal.value.closeDialog()
}
</script>

<template>
  <UiButton text="Edit Item" @click="modal.showDialog()" />

  <UiModal ref="modal" title="Edit Item" size="md" @close="itemName = ''">
    <template #body>
      <UiInputText
        id="item-name"
        v-model="itemName"
        label="Item Name"
        placeholder="Enter item name"
      />
    </template>
    <template #footer>
      <UiButton text="Cancel" variant="outline" @click="modal.closeDialog()" />
      <UiButton text="Save" variant="filled" color="primary" @click="handleSave" />
    </template>
  </UiModal>
</template>
```

### Confirmation Dialog

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { UiButton, UiConfirmModal } from '@colorffy/ui'

const confirm = ref()
const deleting = ref(false)

const handleDelete = async () => {
  deleting.value = true
  await deleteItem()
  deleting.value = false
  confirm.value.closeDialog()
}
</script>

<template>
  <UiButton text="Delete" variant="filled" color="danger" @click="confirm.showDialog()" />

  <UiConfirmModal
    ref="confirm"
    variant="danger"
    title="Delete this item?"
    message="This action cannot be undone."
    confirm-label="Delete"
    cancel-label="Cancel"
    :is-loading="deleting"
    loading-label="Deleting..."
    @confirm="handleDelete"
  />
</template>
```

### Toast Notifications

Render one `UiAlertToast` and drive it with `useToast`, which takes the toast's template ref:

```vue
<script setup lang="ts">
import type { IToastDisplay } from '@colorffy/ui'
import { ref } from 'vue'
import { UiAlertToast, UiButton, UiButtonGroup, useToast } from '@colorffy/ui'

const toastRef = ref<IToastDisplay | null>(null)
const toast = useToast(toastRef)
</script>

<template>
  <UiButtonGroup>
    <UiButton text="Success" @click="toast.success('Operation completed successfully!')" />
    <UiButton text="Error" @click="toast.danger('Something went wrong. Please try again.', { duration: 5000 })" />
    <UiButton text="Info" @click="toast.info('Processing your request…', { duration: 2000 })" />
  </UiButtonGroup>

  <UiAlertToast ref="toastRef" placement="bottom-right" />
</template>
```

### Data Table with Actions

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { UiDatatable, UiButton, UiButtonMenu, UiButtonMenuItem } from '@colorffy/ui'

const users = ref([
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'User' }
])

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role' },
  { key: 'actions', label: 'Actions', sortable: false }
]

const editUser = (user) => {
  console.log('Edit:', user)
}

const deleteUser = (user) => {
  console.log('Delete:', user)
}
</script>

<template>
  <UiDatatable
    :columns="columns"
    :items="users"
    default-sort-key="name"
    column-manager
  >
    <template #cell-actions="{ item }">
      <UiButtonMenu text="Actions" variant="text" size="sm">
        <template #menu>
          <UiButtonMenuItem item-text="Edit" @click="editUser(item)" />
          <UiButtonMenuItem item-text="Delete" is-destructive @click="deleteUser(item)" />
        </template>
      </UiButtonMenu>
    </template>
  </UiDatatable>
</template>
```

### Responsive Card Grid

```vue
<template>
  <div class="container">
    <div class="row gap-3">
      <div 
        v-for="item in items" 
        :key="item.id"
        class="col-12 col-md-6 col-lg-4"
      >
        <UiCard class="h-100">
          <template #header>
            <h3>{{ item.title }}</h3>
          </template>
          <template #body>
            <p>{{ item.description }}</p>
          </template>
          <template #footer>
            <UiButton 
              text="View Details" 
              variant="filled"
              size="sm"
            />
          </template>
        </UiCard>
      </div>
    </div>
  </div>
</template>
```

### Loading States

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { UiDatatable } from '@colorffy/ui'

const loading = ref(true)
const data = ref([])

onMounted(async () => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 2000))
  data.value = [/* fetched data */]
  loading.value = false
})
</script>

<template>
  <div>
    <!-- The table renders its own skeleton while is-loading is set -->
    <UiDatatable :items="data" :columns="columns" :is-loading="loading" :skeleton-rows="5" />
  </div>
</template>
```

### Empty States

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { UiEmpty, UiButton, UiDatatable } from '@colorffy/ui'

const data = ref([])
const hasData = computed(() => data.value.length > 0)
</script>

<template>
  <div>
    <UiDatatable v-if="hasData" :items="data" :columns="columns" />
    <UiEmpty
      v-else
      title="No data found"
      subtitle="Try adjusting your filters or create a new item"
      use-custom-icon
      icon-code="&#xe8b6;"
    >
      <template #action>
        <UiButton text="Create New" variant="filled" color="primary" />
      </template>
    </UiEmpty>
  </div>
</template>
```

## Best Practices

### 1. Component Organization

**Group related components:**

```vue
<!-- ❌ Avoid -->
import { UiButton } from '@colorffy/ui'
import { UiCard } from '@colorffy/ui'
import { UiAlert } from '@colorffy/ui'

<!-- ✅ Better -->
import { UiButton, UiCard, UiAlert } from '@colorffy/ui'
```

### 2. Form Validation

**Validate on blur and submit:**

```vue
<script setup lang="ts">
const validateField = (field: string) => {
  // Validate individual field
}

const validateForm = () => {
  // Validate entire form before submit
}
</script>

<template>
  <!-- Listeners land on the wrapper, so use focusout (it bubbles) rather than blur -->
  <UiInputText
    id="email"
    v-model="email"
    label="Email"
    :error-messages="errors.email"
    @focusout="validateField('email')"
  />
</template>
```

### 3. Error Handling

**Provide clear, actionable error messages:**

```typescript
// ❌ Avoid generic errors
errors.value.name = ['Invalid']

// ✅ Be specific
errors.value.name = ['Name must be at least 3 characters']
errors.value.email = ['Please enter a valid email address']
```

### 4. Loading States

**Show appropriate feedback during async operations:**

```vue
<UiButton 
  text="Save"
  variant="filled"
  :loading="isSaving"
  :disabled="isSaving"
  @click="save"
/>
```

### 5. Responsive Design

**Mobile-first approach:**

```html
<!-- ✅ Start small, scale up -->
<div class="col-12 col-md-6 col-lg-4">
  Content
</div>

<!-- ❌ Avoid starting large -->
<div class="col-4 col-md-6 col-sm-12">
  Content
</div>
```

### 6. Accessibility

**Always provide labels and ARIA attributes:**

```vue
<UiInputText
  v-model="email"
  label="Email Address"
  placeholder="you@example.com"
  type="email"
  required
  aria-describedby="email-hint"
/>
<p id="email-hint" class="form-hint">
  We'll never share your email
</p>
```

### 7. Performance

**Use v-show for frequently toggled content:**

```vue
<!-- ✅ For frequent toggling (UiCard has no default slot: fill #body) -->
<UiCard v-show="isVisible">
  <template #body>Content</template>
</UiCard>

<!-- ✅ For conditional rendering -->
<UiAlert v-if="hasError" variant="danger" message="Could not save" />
```

### 8. TypeScript Usage

**Leverage type definitions:**

```typescript
import type { AlertType, AlertVariant, ButtonVariant } from '@colorffy/ui'

const variant = ref<ButtonVariant>('filled')
const alertType = ref<AlertType>('tonal')        // 'banner' | 'tonal' | 'snackbar'
const alertVariant = ref<AlertVariant>('success') // the color
```

### 9. Composables

**Extract reusable logic:**

```typescript
// composables/useConfirmDelete.ts
import type { IToastDisplay } from '@colorffy/ui'
import type { Ref } from 'vue'
import { ref } from 'vue'
import { useToast } from '@colorffy/ui'

// Pass the ref of a mounted <UiAlertToast>
export function useConfirmDelete(toastRef: Ref<IToastDisplay | null>) {
  const showConfirm = ref(false)
  const toast = useToast(toastRef)
  
  const confirmDelete = async (item: any) => {
    showConfirm.value = true
    // Handle confirmation
  }
  
  return {
    showConfirm,
    confirmDelete
  }
}
```

### 10. Layout Hierarchy

**Use consistent spacing scale:**

```html
<!-- Section spacing: gap-5 -->
<div class="container gap-5">
  <!-- Component spacing: gap-3 -->
  <div class="card gap-3">
    <!-- Element spacing: gap-1 -->
    <div class="d-flex align-items-center gap-1">
      <UiIconMaterial />
      <span>Label</span>
    </div>
  </div>
</div>
```

### 11. Groups of Buttons and Badges

Use the group components, not a flex wrapper:

```vue
<!-- Wrong: loose buttons touch, and d-flex repeats what the group does -->
<UiHeaderContent title="Projects">
  <template #actions>
    <div class="d-flex gap-2">
      <UiButton text="Export" variant="outline" size="sm" />
      <UiButton text="New project" variant="filled" color="primary" size="sm" />
    </div>
  </template>
</UiHeaderContent>

<!-- Right -->
<UiHeaderContent title="Projects">
  <template #actions>
    <UiButtonGroup>
      <UiButton text="Export" variant="outline" size="sm" />
      <UiButton text="New project" variant="filled" color="primary" size="sm" />
    </UiButtonGroup>
  </template>
</UiHeaderContent>

<UiBadgeGroup>
  <UiBadge text="On track" variant="tonal" color="success" />
  <UiBadge text="High priority" variant="tonal" color="warning" />
</UiBadgeGroup>
```

- A single button or badge needs no group.
- `UiModal` `#footer`, `UiHeroContent` `#actions` and `UiAlert` `#action` space their own buttons: put them in directly.
- `d-flex justify-content-between` is fine to push two buttons to opposite ends (Back / Skip).

## Anti-Patterns to Avoid

1. **Don't use inline styles excessively** - Use utility classes or scoped styles
2. **Don't override component internals** - Use provided props and slots
3. **Don't skip labels on form inputs** - Always provide accessible labels
4. **Don't forget error handling** - Always handle async operation failures
5. **Don't use too many modal layers** - Max 2 modals deep
6. **Don't put complex logic in templates** - Extract to computed properties or methods
7. **Don't ignore responsive breakpoints** - Test at all sizes
8. **Don't mix naming conventions** - Stick to one approach (Colorffy CSS or custom)
9. **Don't space buttons or badges with `d-flex`** - Use `UiButtonGroup` and `UiBadgeGroup`

## Performance Tips

1. **Lazy load routes and components** for faster initial load
2. **Use individual imports** instead of global registration for better tree-shaking
3. **Debounce search inputs** to reduce API calls
4. **Virtualize long lists** with libraries like vue-virtual-scroller
5. **Use v-memo** for expensive list items
6. **Optimize images** and use modern formats (WebP, AVIF)
7. **Code split** large feature modules
