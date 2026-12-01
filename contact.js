(() => {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const status = document.getElementById('form-status');
  const fields = [
    {
      input: document.getElementById('full-name'),
      error: document.getElementById('full-name-error'),
      emptyMessage: 'Please enter your full name.'
    },
    {
      input: document.getElementById('email'),
      error: document.getElementById('email-error'),
      emptyMessage: 'Please enter your email address.',
      validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ? ''
        : 'Please enter a valid email address (for example, name@domain.com).'
    },
    {
      input: document.getElementById('website'),
      error: document.getElementById('website-error'),
      emptyMessage: 'Please enter a website URL.',
      validate: (value) => {
        try {
          const parsed = new URL(value);
          return parsed.protocol === 'http:' || parsed.protocol === 'https:'
            ? ''
            : 'URL must use http:// or https://.';
        } catch {
          return 'Please enter a valid URL (for example, https://example.com).';
        }
      }
    },
    {
      input: document.getElementById('message'),
      error: document.getElementById('message-error'),
      emptyMessage: 'Please enter a message.'
    }
  ];

  function setFieldError(field, message) {
    field.error.textContent = message;
    field.error.hidden = !message;
    if (message) field.input.setAttribute('aria-invalid', 'true');
    else field.input.removeAttribute('aria-invalid');
  }

  function validateField(field) {
    const value = field.input.value.trim();
    const message = !value ? field.emptyMessage : (field.validate ? field.validate(value) : '');
    setFieldError(field, message);
    return !message;
  }

  fields.forEach((field) => {
    field.input.addEventListener('input', () => {
      if (field.input.getAttribute('aria-invalid') === 'true') validateField(field);
      if (status.className) {
        status.className = '';
        status.textContent = '';
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.className = '';
    status.textContent = '';

    const invalidFields = fields.filter((field) => !validateField(field));
    if (invalidFields.length) {
      status.className = 'error';
      status.textContent = 'Please correct the highlighted fields.';
      invalidFields[0].input.focus();
      return;
    }

    // This static form validates locally; it does not transmit or store personal information.
    status.className = 'success';
    status.textContent = 'Your entries look complete. Nothing was sent or stored; use the email link on this page to contact Hannah.';
    form.reset();
    fields.forEach((field) => setFieldError(field, ''));
  });
})();
