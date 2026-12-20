// Keep the complete product name for search, order records and accessibility.
function escapeTitle(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"})[c]);
}

export function productTitleMarkup(name, hasScent = false) {
  const match = hasScent && String(name).match(/^(.*?)\s+(\([^()]+\))$/);
  if (!match) return escapeTitle(name);
  return escapeTitle(match[1]) + ' <span class="soap-scent">' + escapeTitle(match[2]) + '</span>';
}
