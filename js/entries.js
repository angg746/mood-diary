/* проверка попадания оценки настроения в выбранный фильтр */
function checkFilter(mood, filter) {
  if (filter === 'all') return true;
  if (filter === '1-2') return mood === 1 || mood === 2;
  if (filter === '3') return mood === 3;
  if (filter === '4-5') return mood === 4 || mood === 5;
  return true;
}

/* логика страницы списка записей и фильтрации */
function initEntriesPage() {
  const listContainer = document.getElementById('entriesList');
  if (!listContainer) return;

  const filterBtns = document.querySelectorAll('.filter-chip');

  /* переключение кнопок фильтра без изменения исходных данных */
  for (let i = 0; i < filterBtns.length; i++) {
    const btn = filterBtns[i];
    btn.classList.toggle('active', btn.dataset.filter === view.filter);
    btn.addEventListener('click', function () {
      view.filter = btn.dataset.filter;
      setViewState(view);
      for (let j = 0; j < filterBtns.length; j++) {
        filterBtns[j].classList.toggle('active', filterBtns[j] === btn);
      }
      drawList();
    });
  }

  /* отрисовка карточек записей за выбранный месяц */
  function drawList() {
    const monthList = getMonthEntries(view.year, view.month);
    const shown = [];

    for (let i = 0; i < monthList.length; i++) {
      if (checkFilter(monthList[i].mood, view.filter)) {
        shown.push(monthList[i]);
      }
    }

    listContainer.innerHTML = '';

    if (shown.length === 0) {
      const emptyText = document.createElement('p');
      emptyText.className = 'empty-state';
      emptyText.textContent =
        monthList.length === 0
          ? 'За этот месяц записей пока нет.'
          : 'По выбранному фильтру записей за этот месяц нет.';
      listContainer.appendChild(emptyText);
      return;
    }

    for (let i = 0; i < shown.length; i++) {
      const entry = shown[i];

      const card = document.createElement('article');
      card.className = 'entry-item';

      const info = document.createElement('div');

      const badge = document.createElement('span');
      badge.className = 'entry-badge mood-' + entry.mood;
      badge.textContent = entry.mood + '/5 · ' + moodNames[entry.mood];

      const dateSpan = document.createElement('span');
      dateSpan.className = 'entry-date';
      dateSpan.textContent = formatDate(entry.date);

      info.appendChild(badge);
      info.appendChild(dateSpan);

      if (entry.comment) {
        const commentP = document.createElement('p');
        commentP.className = 'entry-comment';
        commentP.textContent = entry.comment;
        info.appendChild(commentP);
      }

      const actions = document.createElement('div');
      actions.className = 'entry-actions';

      /* переход на форму редактирования записи */
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'mini-btn';
      editBtn.textContent = 'Редактировать';
      editBtn.addEventListener('click', function () {
        window.location.href = 'index.html?edit=' + encodeURIComponent(entry.date);
      });

      /* удаление записи после подтверждения */
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'mini-btn delete';
      delBtn.textContent = 'Удалить';
      delBtn.addEventListener('click', function () {
        const ok = window.confirm('Удалить запись за ' + formatDate(entry.date) + '?');
        if (!ok) return;

        const left = [];
        for (let k = 0; k < entries.length; k++) {
          if (entries[k].date !== entry.date) {
            left.push(entries[k]);
          }
        }
        entries = left;
        setEntries(entries);
        drawList();
      });

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      card.appendChild(info);
      card.appendChild(actions);
      listContainer.appendChild(card);
    }
  }

  setupMonthSwitcher(drawList);
  drawList();
}

initEntriesPage();