// Make an error that errorHandler.js turns into a reply with this status and message.
export function httpError(status, message, fields) {
  const error = new Error(message);
  error.status = status;
  error.fields = fields; // only used for form errors
  return error;
}
