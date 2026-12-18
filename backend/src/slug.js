// Turn a name into text that is safe in a link or a Jira label: "Acme Ltd." -> "acme-ltd".
export function toSlug(name) {
  return (name.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join('-');
}
