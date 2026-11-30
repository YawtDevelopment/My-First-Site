(() => {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const submitButton = form.querySelector('button[type="submit"]');
  const status = document.getElementById('form-status');
  const fields = [
    { input: document.getElementById('name'), error: document.getElementById('name-error'), message: 'Please enter your full name.' },
    { input: document.getElementById('email'), error: document.getElementById('email-error'), message: 'Please enter a valid email address.' },
    { input: document.getElementById('subject'), error: document.getElementById('subject-error'), message: 'Please enter a subject or topic.' },
    { input: document.getElementById('message'), error: document.getElementById('message-error'), message: 'Please enter a message.' }
  ];

  function validateField(field) {
    const value = field.input.value.trim();
    const invalid = !value || !field.input.validity.valid;

    if (invalid) {
      field.input.setAttribute('aria-invalid', 'true');
      if (field.input.type === 'email' && value && !field.input.validity.valid) {
        field.error.textContent = 'Please enter a valid email address (for example, name@example.com).';
      } else {
        field.error.textContent = field.message;
      }
      field.error.hidden = false;
      return false;
    }

    field.input.removeAttribute('aria-invalid');
    field.error.textContent = '';
    field.error.hidden = true;
    return true;
  }

  // Recheck a field as the user edits so its message clears as soon as it is corrected.
  fields.forEach((field) => {
    field.input.addEventListener('input', () => {
      if (field.input.getAttribute('aria-invalid') === 'true') validateField(field);
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    status.textContent = '';

    const invalidFields = fields.filter((field) => !validateField(field));
    if (invalidFields.length) {
      status.textContent = 'Please correct the highlighted fields.';
      invalidFields[0].input.focus();
      return;
    }

    // This static portfolio form does not send or store the submitted message.
    // Fetch a sample piece of advice as a demonstration of a public API call.
    submitButton.disabled = true;
    submitButton.textContent = 'Fetching advice…';
    status.textContent = 'Your entries are valid. Loading a piece of developer advice…';

    try {
      const response = await fetch('https://api.adviceslip.com/advice', { cache: 'no-store' });
      if (!response.ok) throw new Error(`Request failed with status ${response.status}`);

      const data = await response.json();
      const advice = data && data.slip && data.slip.advice;
      if (typeof advice !== 'string' || !advice.trim()) throw new Error('The API returned no advice.');

      status.textContent = `Your entries look complete. This static form cannot send messages; please use the email link above. Developer advice: “${advice}”`;
    } catch (error) {
      status.textContent = 'Your entries look complete, but developer advice could not be loaded. This static form cannot send messages; please use the email link above.';
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Check my message';
    }
  });
})();
