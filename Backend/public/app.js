async function runWorkflow(prompt, action, location) {
  const res = await fetch('/run-workflow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, action, location })
  });
  if (!res.ok) throw new Error('Server returned ' + res.status);
  return res.json();
}

async function loadHistory() {
  const res = await fetch('/history');
  if (!res.ok) {
    document.getElementById('history').textContent = 'Failed to load history';
    return;
  }
  const rows = await res.json();
  const container = document.getElementById('history');
  container.innerHTML = '';
  if (!rows.length) { container.textContent = 'No history yet.'; return; }
  rows.forEach(r => {
    const el = document.createElement('div');
    el.className = 'run';
    el.innerHTML = `<strong>#${r.id}</strong> <span class="small">(${new Date(r.created_at).toLocaleString()})</span>
      <div><em>prompt:</em> ${escapeHtml(r.prompt)}</div>
      <div><em>ai:</em> ${escapeHtml(r.ai_response)}</div>
      <div><em>api:</em> ${escapeHtml(r.api_response)}</div>
      <div><em>final:</em> ${escapeHtml(r.final_result)}</div>`;
    container.appendChild(el);
  });
}

function escapeHtml(s=''){ return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

document.getElementById('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const prompt = document.getElementById('prompt').value;
  const action = document.getElementById('action').value;
  const location = document.getElementById('location').value;
  const last = document.getElementById('last');
  last.textContent = 'Running...';
  try {
    const data = await runWorkflow(prompt, action, location);
    last.innerHTML = `<div><strong>ai_response:</strong> ${escapeHtml(data.ai_response)}</div>
                      <div><strong>api_response:</strong> ${escapeHtml(data.api_response)}</div>`;
    await loadHistory();
  } catch (err) {
    last.textContent = 'Error: ' + err.message;
    console.error(err);
  }
});

document.getElementById('refresh').addEventListener('click', loadHistory);

// initial load
loadHistory();
