(() => {
  const get = id => document.getElementById(id);
  const theme = get('theme');
  function setTheme(dark) {
    document.documentElement.toggleAttribute('data-dark',dark);
    theme.setAttribute('aria-pressed',String(dark));
    theme.textContent = dark ? '☀' : '☾';
  }
  theme.hidden = false;
  try { setTheme(localStorage.getItem('theme') === 'dark'); } catch {}
  theme.onclick = () => {
    const dark = !document.documentElement.hasAttribute('data-dark');
    setTheme(dark);
    try { localStorage.setItem('theme',dark ? 'dark' : 'light'); } catch {}
  };

  // Each entry pairs an example question and search terms with published evidence.
  const topics = globalThis.victorTopics;
  const panel = get('assistant'), log = get('messages'), form = get('question');
  const input = form.querySelector('input');
  const labels = {intro_section:'Introduction',work:'Selected projects',skills:'Technical skills',about:'About Victor',timeline:'Experience',contact:'Contact Victor'};
  get('ask').hidden = false;
  get('ask').onclick = () => { panel.showModal(); input.focus(); };
  get('dismiss').onclick = () => panel.close();
  get('examples').onclick = event => {
    if(event.target.matches('button')){
      input.value = event.target.textContent;
      form.requestSubmit();
    }
  };
  function bubble(text,user=false) {
    const p = document.createElement('p');
    p.textContent = text;
    if(user) p.className = 'user';
    log.append(p);
    return p;
  }
  // Fit a TF-IDF nearest-example classifier to the public portfolio topics.
  const stop = new Set('a an the how can could would i tell me what does is it has have his he for on by to with are in do did and where please show victor neoh'.split(' '));
  function tokens(text) {
    return [...new Set((text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
      .match(/[a-z0-9]+/g) || []).filter(word => !stop.has(word)))];
  }
  const examples = topics.flatMap(([question,aliases],i) =>
    [question,...aliases.split('|')].map(text => ({i,words:tokens(text)})));
  const frequency = new Map();
  for(const {words} of examples) for(const word of words)
    frequency.set(word,(frequency.get(word)||0)+1);
  const weight = word => Math.log(1+examples.length/(frequency.get(word)||1)) ** 2;
  const norm = words => Math.sqrt(words.reduce((sum,w)=>sum+weight(w),0));
  function classify(question) {
    const words = tokens(question);
    if(!words.length) return -1;
    let best = .47, result = -1;
    for(const example of examples) {
      const common = example.words.filter(w=>words.includes(w));
      if(!common.length) continue;
      const similarity = norm(common)**2 / (norm(words)*norm(example.words));
      if(similarity>best){ best=similarity; result=example.i; }
    }
    return result;
  }
  function answer(question, i = classify(question)) {
    const privateTopic = /where.*(live|based|from|located)|location|address|salary|\bage\b|birthday|married|religion|phone number|hourly rate|password|secret|api key/i;

    const unknown = i < 0 || privateTopic.test(question);
    const [, ,text,target] = topics[i] || [];
    const p = bubble(unknown ? 'I couldn’t verify that from Victor’s portfolio. Try a project name, a skill or his work history.' : text);
    const id = unknown ? 'work' : target;
    const link = document.createElement('a');
    const section = get(id);
    link.href = section ? '#'+id : id;
    link.textContent = (labels[id] || section?.textContent.trim().split('\n')[0] || (id.includes('github')?'GitHub':'Résumé (PDF)')) + ' ↗';
    link.onclick = () => {
      if(section?.matches('details')) section.open = true;
      panel.close();
    };
    p.append(link);
    log.scrollTop = log.scrollHeight;
    input.focus();
  }
  const cloud = get('cloud');
  let current;
  function clearChat(){
    current?.abort();
    current = null;
    input.disabled = false;
    cloud.checked = false;
    get('mode').textContent = 'On-device matching · Chat clears when closed';
    log.querySelectorAll('p:not(:first-child)').forEach(p=>p.remove());
    input.value = '';
    if(panel.open) input.focus();
  }
  panel.addEventListener('close',clearChat);
  get('clear-chat').onclick = clearChat;
  form.onsubmit = async event => {
    event.preventDefault();
    const question = input.value.trim().slice(0,300);
    if(!question || current) return;
    const history = log.querySelectorAll('p:not(:first-child)');
    if(history.length>=20){ history[0].remove(); history[1].remove(); }
    bubble(question,true);
    input.value = '';
    if(!cloud.checked) return answer(question);
    const request = current = new AbortController();
    input.disabled = true;
    get('mode').textContent = 'Matching with OpenAI…';
    let index;
    try {
      const response = await fetch('/ask',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({question}),signal:request.signal});
      if(!response.ok) throw Error();
      const data = await response.json();
      if(!Number.isInteger(data.index)) throw Error();
      index = data.index;
    } catch {
      if(request.signal.aborted) return;
      cloud.checked = false;
    }
    if(request.signal.aborted) return;
    current = null;
    input.disabled = false;
    get('mode').textContent = index === undefined ? 'OpenAI unavailable · Used local matching' : 'Matched with OpenAI · Chat clears when closed';
    answer(question,index);
  };
})();
