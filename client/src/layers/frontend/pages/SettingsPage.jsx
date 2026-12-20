// Settings: a real form. Text inputs with validation, a dropdown, a slider,
// radio buttons, checkboxes, toggles, and Save / Discard that know whether
// anything changed.
import { useState } from 'react'
import { CheckboxGroup, Dropdown, PlainButton, PriceSlider, PrimaryButton, RadioGroup, SearchInput, Toggle } from '../controls.jsx'
import { PageHeader, Section } from './shared.jsx'

const START = {
  storeName: 'Shopco',
  email: 'hello@shopco.example',
  currency: 'USD ($)',
  lowStock: 5,
  shipping: 'standard',
  notify: { orders: true, refunds: true, weekly: false },
  open: true,
  vacation: false,
}

export default function SettingsPage({ showToast }) {
  const [saved, setSaved] = useState(START)
  const [form, setForm] = useState(START)
  const [saving, setSaving] = useState(false)
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))

  const nameError = (v) => (v.trim() === '' ? 'The store needs a name.' : v.trim().length > 30 ? 'Keep it under 30 letters.' : null)
  const emailError = (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? null : 'Enter an email like name@example.com.')
  const valid = !nameError(form.storeName) && !emailError(form.email)
  const dirty = JSON.stringify(form) !== JSON.stringify(saved)

  function save() {
    if (!valid || !dirty) return
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      setSaved(form)
      showToast({ kind: 'success', message: 'Settings saved.' })
    }, 800)
  }

  return (
    <>
      <PageHeader
        title="Settings"
        sub={dirty ? 'You have unsaved changes.' : 'Everything is saved.'}
        actions={
          <>
            <PlainButton onClick={() => setForm(saved)} disabled={!dirty || saving} className="disabled:opacity-40">
              Discard
            </PlainButton>
            <PrimaryButton onClick={save} loading={saving} icon="check">
              {saving ? 'Saving…' : 'Save settings'}
            </PrimaryButton>
          </>
        }
      />

      <div className="grid gap-5 @4xl:grid-cols-2">
        <Section title="Store">
          <div className="grid gap-4">
            <SearchInput value={form.storeName} onChange={set('storeName')} label="Store name" placeholder="My shop" hint="Shown at the top of your store." icon={false} type="text" validate={nameError} />
            <SearchInput value={form.email} onChange={set('email')} label="Support email" placeholder="you@example.com" hint="Customers reply to this address." icon={false} type="email" validate={emailError} />
            <Dropdown label="Currency" options={['USD ($)', 'PHP (₱)', 'EUR (€)', 'JPY (¥)']} value={form.currency} placeholder="USD ($)" onChange={set('currency')} />
          </div>
        </Section>

        <Section title="Orders and stock">
          <div className="grid gap-5">
            <PriceSlider value={form.lowStock} onChange={set('lowStock')} max={20} label="Warn me when stock is below" format={(n) => `${n} items`} />
            <RadioGroup
              legend="Default shipping"
              options={[
                { value: 'standard', label: 'Standard (3 to 5 days)' },
                { value: 'express', label: 'Express (next day)' },
                { value: 'pickup', label: 'Pick-up in store' },
              ]}
              value={form.shipping}
              onChange={set('shipping')}
            />
          </div>
        </Section>

        <Section title="Email me about">
          <CheckboxGroup
            legend="Emails"
            items={[
              { key: 'orders', label: 'Every new order' },
              { key: 'refunds', label: 'Refund requests' },
              { key: 'weekly', label: 'A weekly sales report' },
            ]}
            values={form.notify}
            onChange={set('notify')}
          />
        </Section>

        <Section title="Store status">
          <div className="grid gap-4">
            <Toggle label="Store is open" hint="Customers can place orders" on={form.open} onChange={set('open')} />
            <Toggle label="Vacation mode" hint="Show a 'back soon' note" on={form.vacation} onChange={set('vacation')} />
          </div>
        </Section>
      </div>
    </>
  )
}
