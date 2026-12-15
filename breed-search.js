(() => {
  const box = document.querySelector('.breed-search');
  const input = box.querySelector('input');
  const status = document.querySelector('#breed-status');
  const normalize = value => value.toLowerCase().replace(/ё/g, 'е').replace(/[^а-яa-z0-9]+/g, ' ').trim();
  const breeds = [...document.querySelectorAll('#breeds .row')].map(row => {
    const name = normalize(row.querySelector('.rate-name').textContent.replace(/^Груминг /, ''));
    return {row, name, compact: name.replaceAll(' ', '')};
  });

  function filter() {
    const query = normalize(input.value);
    const words = query.split(' ');
    const compact = words.join('');
    let count = 0;
    for (const breed of breeds) {
      const match = breed.compact.includes(compact) || words.every(word => breed.name.includes(word));
      breed.row.hidden = !match;
      if (match) count++;
    }
    status.textContent = !query ? '' : count ? 'Найдено: ' + count :
      'Такой породы в списке нет. Проверьте название или уточните цену у мастера в Telegram.';
  }
  input.addEventListener('input', filter);
  window.addEventListener('pageshow', filter);
  box.hidden = false;
  filter();
})();
