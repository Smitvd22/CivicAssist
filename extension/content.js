function extractPageSummary() {
  const bodyText = document.body?.innerText || '';
  return bodyText.slice(0, 500);
}

const summary = extractPageSummary();
console.log('[CivicAssist] Sample extract:', summary);

document.addEventListener('civicassist:simplify', () => {
  console.log('[CivicAssist] Simplify action triggered for current page.');
});
