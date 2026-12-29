// Sending of every form, as in the library: own validation, sending, success, error and Turnstile.
// The backend address is the form's action, chosen in the panel.
import { onPage } from './page.js'

onPage(() => document.querySelectorAll('form[data-form]').forEach((form) => {
  // The check renders itself only on a full load.
  const box = form.querySelector('.cf-turnstile')
  if (box && !box.childElementCount) window.turnstile?.render(box)
  const started = Date.now()
  const status = form.querySelector('[data-form-status]')
  const button = form.querySelector('button[type="submit"]')

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const action = form.getAttribute('action')
    if (!action) return
    // Own validation, so the browser never shows its native bubbles.
    const invalid = [...form.querySelectorAll('input, textarea')].filter((field) => {
      const bad = !field.checkValidity() || (field.required && !field.value.trim())
      if (bad) field.setAttribute('aria-invalid', 'true')
      else field.removeAttribute('aria-invalid')
      return bad
    })
    if (invalid.length) {
      status.textContent = form.dataset.invalid
      return invalid[0].focus()
    }
    const check = form.querySelector('.cf-turnstile')
    if (check && !new FormData(form).get('cf-turnstile-response')) return (status.textContent = form.dataset.verify)
    button.disabled = true
    status.textContent = form.dataset.sending
    const body = new URLSearchParams()
    new FormData(form).forEach((value, key) => body.append(key, String(value)))
    const elapsed = Date.now() - started
    // Our Worker checks the honeypot itself; other backends must not receive these fields.
    if (new URL(action, location.href).origin === location.origin) body.set('elapsed', String(elapsed))
    else {
      const bot = body.get('website') !== '' || elapsed < 3000
      body.delete('website')
      // A bot is told it worked, so it does not try again.
      if (bot) return (form.reset(), (button.disabled = false), (status.textContent = form.dataset.ok))
    }
    try {
      const res = await fetch(action, { method: 'POST', body, headers: { accept: 'application/json' }, redirect: 'manual' })
      // Success is a 2xx (unless the JSON says otherwise) or a redirect to a thank-you page.
      const data = res.ok ? await res.json().catch(() => null) : null
      if (res.type === 'opaqueredirect' || (res.ok && data?.success !== false && data?.ok !== false)) {
        form.reset()
        status.textContent = form.dataset.ok
      } else status.textContent = res.status === 400 ? form.dataset.invalid : res.status === 429 ? form.dataset.rate : res.status === 403 && check ? form.dataset.verify : form.dataset.error
    } catch {
      status.textContent = form.dataset.error
    }
    // A Turnstile token works once.
    if (check) window.turnstile?.reset(check)
    button.disabled = false
  })
}))
