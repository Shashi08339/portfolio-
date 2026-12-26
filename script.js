const form = document.querySelector('form');
const feedback = document.createElement('p');
feedback.setAttribute('role', 'status');
form.append(feedback);
form.addEventListener('submit', async event => {
  event.preventDefault();
  const button = form.querySelector('button');
  button.disabled = true;
  feedback.textContent = 'Sending…';
  try {
    const response = await fetch(form.action, {
      method: 'POST', body: new FormData(form), headers: {Accept: 'application/json'},
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error();
    form.reset();
    feedback.textContent = 'Thanks! Your message was sent.';
  } catch {
    feedback.textContent = 'Couldn’t confirm delivery. Please retry or email me directly.';
  } finally {
    button.disabled = false;
  }
});

const themeButton = document.querySelector('.theme');
function setTheme(dark) {
  document.body.classList.toggle('dark', dark);
  themeButton.setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name="theme-color"]').content = dark ? '#161615' : '#f6f4ec';
}
try { setTheme(localStorage.getItem('portfolio-theme') !== 'light'); } catch {}
themeButton.addEventListener('click', () => {
  const dark = !document.body.classList.contains('dark');
  setTheme(dark);
  try { localStorage.setItem('portfolio-theme', dark ? 'dark' : 'light'); } catch {}
});


