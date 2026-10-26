import definitions from '../data/forms.json';
const form = document.querySelector<HTMLFormElement>('#request-form');
if (form) {
  const definition = definitions.find(
    (f) => f.requestType === form.dataset.requestType,
  )!;
  const summary = document.querySelector<HTMLElement>('#error-summary')!;
  const deliveryError = document.querySelector<HTMLElement>('#delivery-error')!;
  const status = document.querySelector<HTMLElement>('#submit-status')!;
  const button = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  let requestKey = crypto.randomUUID();
  let busy = false;
  let submitted = false;
  const values = () => {
    const data = new FormData(form);
    const result: Record<string, string | string[]> = {};
    for (const field of definition.fields) {
      result[field.key] =
        field.control === 'checkbox-group'
          ? data.getAll(field.key).map(String)
          : String(data.get(field.key) || '').trim();
    }
    result.otherService = String(data.get('otherService') || '').trim();
    return result;
  };
  const errorsFor = (answers: Record<string, string | string[]>) => {
    const errors: Record<string, string> = {};
    for (const field of definition.fields) {
      const val = answers[field.key];
      if (field.required && (!val || !val.length))
        errors[field.key] =
          field.control === 'checkbox-group'
            ? 'Select at least one service.'
            : `Enter ${field.label.toLowerCase()}.`;
      else if (
        field.control === 'email' &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val))
      )
        errors[field.key] = 'Enter a valid email address.';
      else if (
        field.control === 'tel' &&
        (!/^[+()\d\s.\-]{6,40}$/.test(String(val)) ||
          String(val).replace(/\D/g, '').length < 6)
      )
        errors[field.key] = 'Enter a valid telephone number.';
      else if (
        field.control === 'number' &&
        (!Number.isFinite(Number(val)) || Number(val) <= 0)
      )
        errors[field.key] = 'Enter a quantity greater than zero.';
    }
    if (
      Array.isArray(answers.requiredServices) &&
      answers.requiredServices.includes('Other') &&
      !answers.otherService
    )
      errors.otherService = 'Describe the other service.';
    return errors;
  };
  const showErrors = (errors: Record<string, string>, focus = false) => {
    form
      .querySelectorAll('[aria-invalid]')
      .forEach((el) => el.removeAttribute('aria-invalid'));
    form.querySelectorAll<HTMLElement>('.field-error').forEach((el) => {
      el.hidden = true;
      el.textContent = '';
    });
    const list = summary.querySelector('ul')!;
    list.replaceChildren();
    for (const [key, message] of Object.entries(errors)) {
      const field = form.elements.namedItem(key);
      const elements =
        field instanceof RadioNodeList
          ? Array.from(field).filter(
              (v): v is HTMLInputElement => v instanceof HTMLInputElement,
            )
          : field instanceof HTMLElement
            ? [field]
            : [];
      elements.forEach((el) => el.setAttribute('aria-invalid', 'true'));
      const error = document.getElementById(`${key}-error`);
      if (error) {
        error.textContent = message;
        error.hidden = false;
      }
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${key}`;
      a.textContent = message;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        elements[0]?.focus();
      });
      li.append(a);
      list.append(li);
    }
    summary.hidden = Object.keys(errors).length === 0;
    if (focus && !summary.hidden) summary.focus();
  };
  form.addEventListener('change', () => {
    const answers = values();
    const other = form.querySelector<HTMLElement>('.field--other')!;
    const required =
      Array.isArray(answers.requiredServices) &&
      answers.requiredServices.includes('Other');
    other.hidden = !required;
    const field = form.querySelector<HTMLTextAreaElement>('#otherService')!;
    field.required = required;
    if (submitted) showErrors(errorsFor(answers));
  });
  form.addEventListener('input', () => {
    if (submitted) showErrors(errorsFor(values()));
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    submitted = true;
    const answers = values();
    const errors = errorsFor(answers);
    showErrors(errors, true);
    if (Object.keys(errors).length) return;
    busy = true;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.querySelector('span')!.textContent = 'Submitting…';
    status.textContent = 'Submitting your request…';
    deliveryError.hidden = true;
    try {
      const response = await fetch('/api/submit.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestType: definition.requestType,
          idempotencyKey: requestKey,
          answers,
          website: String(new FormData(form).get('website') || ''),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.errors) {
          showErrors(data.errors, true);
          status.textContent = 'Please check the highlighted fields.';
        } else throw new Error('Submission unavailable');
        return;
      }
      form.hidden = true;
      const panel = document.querySelector<HTMLElement>('#request-success')!;
      document.querySelector('#request-reference')!.textContent =
        data.reference;
      panel.hidden = false;
      panel.focus();
      requestKey = crypto.randomUUID();
    } catch {
      deliveryError.hidden = false;
      status.textContent =
        'Your request has not been confirmed. Your answers are preserved.';
      button.querySelector('span')!.textContent = 'Try again';
      deliveryError.scrollIntoView({
        block: 'center',
        behavior: reducedMotion() ? 'instant' : 'smooth',
      });
    } finally {
      busy = false;
      button.disabled = false;
      button.removeAttribute('aria-busy');
      if (deliveryError.hidden)
        button.querySelector('span')!.textContent = 'Submit request';
    }
  });
}
function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
