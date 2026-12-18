// Runs when no route matched the request.
export function notFound(req, res) {
  res.status(404).json({ error: { message: 'Not found' } });
}

// Every error ends up here, so every error reply has the same format.
// Express knows this is an error handler because it takes four arguments.
export function errorHandler(err, req, res, next) {
  const status = err.status || 500;

  // Log server faults for us, but never show their details to the user.
  if (status >= 500) {
    console.error(err);
    return res.status(status).json({ error: { message: 'Something went wrong' } });
  }

  // "fields" is only there for form errors. It says what is wrong with each field.
  res.status(status).json({ error: { message: err.message, fields: err.fields } });
}
