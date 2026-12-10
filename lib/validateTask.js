function validateTask(body) {
  const errors = [];

  if (!body || typeof body.title !== 'string' || body.title.trim() === '') {
    errors.push('title is required');
  } else if (body.title.trim().length > 100) {
    errors.push('title must be 100 characters or fewer');
  }

  return errors;
}

module.exports = validateTask;
