(() => {
  const box = document.querySelector('.price-tools .breed-search');
  const input = box.querySelector('input');
  const clear = document.querySelector('.clear-search');
  const status = document.querySelector('#breed-status');
  const results = document.querySelector('#price-results');
  const services = document.querySelector('#services');
  const normalize = value => value.toLowerCase().replace(/ё/g,'е').replace(/гриффон/g,'грифон')
    .replace(/когти/g,'когтей').replace(/ошейники/g,'ошейник').replace(/котики/g,'кошки')
    .replace(/[^а-яa-z0-9]+/g,' ').trim();
  const breedInput = document.querySelector('#breed-query');
  const breedCount = document.querySelector('#breed-count');
  const breeds = [...document.querySelectorAll('#breeds .row')].map(row => ({
    row, name: normalize(row.querySelector('.rate-name').lastChild.textContent).replaceAll(' ', '')
  }));
  const breedList = document.querySelector('#breeds');
  const moreBreeds = document.createElement('button');
  moreBreeds.type = 'button';
  moreBreeds.className = 'breed-toggle';
  moreBreeds.setAttribute('aria-controls', breedList.id);
  breedList.after(moreBreeds);
  let expanded = false;
  function setPreview(query) {
    breedList.classList.toggle('preview', !query && !expanded);
    moreBreeds.hidden = !!query;
    moreBreeds.setAttribute('aria-expanded', String(expanded));
    moreBreeds.textContent = expanded ? 'Свернуть список' : 'Показать все ' + breeds.length + ' пород';
  }
  moreBreeds.addEventListener('click', () => {
    expanded = !expanded;
    setPreview('');
    if (!expanded) {
      document.querySelector('#care-list summary').focus({preventScroll:true});
      breedInput.scrollIntoView({block:'center', behavior:'instant'});
    } else {
      const firstNew = breeds[5]?.row.querySelector('a');
      firstNew?.focus({preventScroll:true});
    }
  });
  function filterBreeds() {
    const query = normalize(breedInput.value);
    const words = query.split(' ');
    let count = 0;
    for (const {row, name} of breeds) {
      row.hidden = !words.every(word => name.includes(word));
      if (!row.hidden) count++;
    }
    setPreview(query);
    breedCount.textContent = !query ? '' : count ? 'Найдено пород: ' + count :
      'Порода не найдена. Попробуйте часть названия.';
  }
  breedInput.addEventListener('input', filterBreeds);
  window.addEventListener('pageshow', filterBreeds);
  document.querySelector('#breed-lookup').hidden = false;
  filterBreeds();

  const groups = [];
  function index(title, selector, keywords = '', layout = 'prices') {
    const entries = [...document.querySelectorAll(selector)].map(node => {
      const text = normalize([title, keywords, node.innerText || node.textContent].join(' '));
      return {node, text, compact:text.replaceAll(' ','')};
    });
    groups.push({title, entries, layout});
  }
  index('Комплексный уход и гигиена', '#breeds .row', 'груминг');
  index('Тримминг', '#trim .row', 'груминг стриппинг');
  index('Дополнительные услуги', '.extra-grid section', 'груминг допуслуги', 'extra-grid');
  index('Дрессировка', '#category-1 .row');
  index('Программы дрессировки', '.programs .courses li', '', 'courses');
  index('Амуниция ДогЛаб', '.doglab-gear-list .product', 'дрессировка', 'gear-list');
  index('Амуниция Gripalle', '.gripalle-gear-list .product', 'грипалле', 'gear-list');

  index('Занятия в центре', '.gallery-links a[href="#treadmill"]', 'беговые дорожки реабилитация', 'track-link');

  index('Зоопсихология', '.gallery-links a[href="#zoopsychology"]',
    [...document.querySelectorAll('.psychology-topics dt, .psychology-topics dd')].map(el => el.textContent).join(' '), 'track-link');

  function filter() {
    const query = normalize(input.value);
    const words = query.split(' ');
    const compact = words.join('');
    results.replaceChildren();
    results.hidden = !query;
    clear.hidden = !input.value;
    services.classList.toggle('searching', !!query);
    let count = 0;
    if (query) for (const {title, entries, layout} of groups) {
      const matches = entries.filter(({text,compact:joined}) =>
        joined.includes(compact) || words.every(word => text.includes(word) || joined.includes(word)));
      if (!matches.length) continue;
      const heading = document.createElement('h3');
      heading.textContent = title;
      const list = document.createElement(layout === 'courses' ? 'ul' : 'div');
      list.className = layout;
      matches.forEach(({node}) => {
        const copy = node.cloneNode(true);
        copy.hidden = false;
        list.append(copy);
      });
      results.append(heading,list);
      count += matches.length;
    }
    status.textContent = !query ? '' : count ? 'Найдено: ' + count :
      'Совпадений нет. Попробуйте часть названия или сбросьте поиск.';
  }
  function reset() {
    input.value = '';
    filter();
  }
  clear.onclick = () => { reset(); input.focus(); };
  input.addEventListener('input', filter);
  document.addEventListener('click', e => {
    if (input.value && e.target.closest('a[href^="#category-"],a[href="#services"]')) reset();
  }, true);
  window.addEventListener('hashchange', reset);
  window.addEventListener('pageshow', filter);
  box.hidden = false;
  filter();
})();
