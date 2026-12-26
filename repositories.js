// Public repository snapshot, newest pushes first.
const savedRepos = [
 [
  "trader-dashboard",
  "JavaScript",
  "2026-12-19"
 ],
 [
  "fashion-exchange",
  "TypeScript",
  "2026-11-16"
 ],
 [
  "PR",
  "TypeScript",
  "2026-11-15"
 ],
 [
  "PR-Lens",
  "TypeScript",
  "2026-10-19"
 ],
 [
  "portfolio-",
  "HTML",
  "2026-10-19"
 ],
 [
  "Bakery",
  "HTML",
  "2026-07-18"
 ],
 [
  "JAVA",
  "Java",
  "2026-07-11"
 ],
 [
  "demo-pr",
  null,
  "2026-07-11"
 ],
 [
  "ShareCycle",
  "JavaScript",
  "2026-06-14"
 ],
 [
  "carrentals",
  "JavaScript",
  "2026-04-28"
 ],
 [
  "MiniDiscord",
  "JavaScript",
  "2026-04-14"
 ],
 [
  "MINIIDISCORD",
  "JavaScript",
  "2026-04-14"
 ],
 [
  "Code-Clash",
  null,
  "2026-04-11"
 ],
 [
  "CARBONMIND",
  "HTML",
  "2026-03-06"
 ],
 [
  "password-generator1",
  "HTML",
  "2026-01-04"
 ],
 [
  "my-portfolio-",
  "CSS",
  "2026-01-03"
 ],
 [
  "mini-discord",
  "JavaScript",
  "2026-01-02"
 ],
 [
  "password-generator-",
  "HTML",
  "2026-01-02"
 ],
 [
  "geo_ai_backend",
  "Python",
  "2025-11-29"
 ],
 [
  "geo-aiproject",
  "Python",
  "2025-11-29"
 ],
 [
  "geo-ai-project",
  null,
  "2025-11-29"
 ],
 [
  "DSU-X-JAVA",
  "Java",
  "2025-11-27"
 ],
 [
  "solar-prediction-",
  "Jupyter Notebook",
  "2025-11-26"
 ],
 [
  "java-",
  null,
  "2025-09-16"
 ],
 [
  "Shashi08339",
  null,
  "2025-04-15"
 ],
 [
  "SHASHI",
  null,
  "2024-10-26"
 ]
];
(() => {
  const get = id => document.getElementById(id);
  const query = get('repo-query'), language = get('language'), more = get('load-more');
  let repos = savedRepos, limit = 6, source = 'Saved list';
  function render() {
    const text = query.value.trim().toLowerCase();
    const matches = repos.filter(([name, lang]) =>
      (!language.value || language.value === lang) && name.toLowerCase().includes(text));
    get('results').replaceChildren(...matches.slice(0, limit).map(([name,lang,date]) => {
      const link = document.createElement('a');
      link.href = 'https://github.com/Shashi08339/' + encodeURIComponent(name);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      for (const value of [name,lang || '—',date,'↗']) {
        const span = document.createElement('span');
        span.textContent = value;
        link.append(span);
      }
      return link;
    }));
    more.hidden = matches.length <= limit;
    get('repo-status').textContent = matches.length ?
      Math.min(matches.length,limit) + ' of ' + matches.length + ' · Latest pushes first · ' + source :
      'No matches. Try another name or language.';
  }
  function populate() {
    const previous = language.value;
    const langs = [...new Set(repos.map(r=>r[1]).filter(Boolean))].sort();
    language.replaceChildren(new Option('All languages',''), ...langs.map(l=>new Option(l,l)));
    if (langs.includes(previous)) language.value = previous;
    get('total').textContent = repos.length;
    render();
  }
  for (const field of [query,language]) field.addEventListener('input',()=>{limit=6;render()});
  more.addEventListener('click',()=>{
    const first = limit;
    limit += 6;
    render();
    get('results').children[first]?.focus({preventScroll:true});
  });
  populate();
  get('repositories').addEventListener('toggle',async () => {
    try {
      const response = await fetch('https://api.github.com/users/Shashi08339/repos?per_page=100&sort=pushed',
        {signal:AbortSignal.timeout(6000),referrerPolicy:'no-referrer'});
      if (!response.ok) return;
      const data = await response.json();
      if (!Array.isArray(data) || !data.length) return;
      repos = data.map(r=>[r.name,r.language,r.pushed_at.slice(0,10)]);
      source = 'GitHub';
      populate();
    } catch { /* The bundled list stays available when offline or rate limited. */ }
  }, {once:true});
})();
