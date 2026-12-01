(() => {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const status = document.getElementById('form-status');
  const submitButton = document.getElementById('submit-btn');
  const fields = [
    {
      input: document.getElementById('full-name'),
      error: document.getElementById('full-name-error'),
      emptyMessage: 'Please enter your full name.',
      validate: (value) => value.length >= 2 ? '' : 'Name must be at least 2 characters.'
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
      emptyMessage: 'Please enter a website or GitHub URL.',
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
      emptyMessage: 'Please enter a message.',
      validate: (value) => value.length >= 10 ? '' : 'Message must be at least 10 characters.'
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
    const message = !value ? field.emptyMessage : field.validate(value);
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

  form.addEventListener('submit', async (event) => {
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

    const originalButtonText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = 'Sending...';

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          access_key: '1bd6ba56-eb50-42bb-8261-44e29c51128b',
          name: fields[0].input.value.trim(),
          email: fields[1].input.value.trim(),
          website: fields[2].input.value.trim(),
          message: fields[3].input.value.trim()
        })
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || `The service responded with status ${response.status}.`);
      }

      status.className = 'success';
      status.textContent = `Thanks, ${fields[0].input.value.trim()}! Your message has been sent.`;
      form.reset();
      fields.forEach((field) => setFieldError(field, ''));
    } catch (error) {
      status.className = 'error';
      status.textContent = `Unable to send your message. ${error.message || 'Please try again later.'}`;
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
    }
  });
})();
