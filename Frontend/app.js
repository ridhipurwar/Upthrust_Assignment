const runBtn = document.getElementById('runBtn');
const promptEl = document.getElementById('prompt');
const actionEl = document.getElementById('action');
const locEl = document.getElementById('location');
const resultEl = document.getElementById('result');
const locLabel = document.getElementById('locLabel');

// show/hide location input for weather
actionEl.addEventListener('change', () => {
  locLabel.style.display = actionEl.value === 'weather' ? 'block' : 'none';
  locEl.style.display = actionEl.value === 'weather' ? 'block' : 'none';
});

runBtn.addEventListener('click', async () => {
  const payload = {
    prompt: promptEl.value,
    action: actionEl.value,
    location: locEl.value
  };

  resultEl.textContent = 'Running...';

  try {
    const resp = await fetch('http://localhost:4000/run-workflow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || JSON.stringify(data));
    resultEl.textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    resultEl.textContent = 'Error: ' + err.message;
  }
});
