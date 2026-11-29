/* логика страницы календаря и итогов за месяц */
function initCalendarPage() {
  const grid = document.getElementById('calendarGrid');
  if (!grid) return;

  const daysCountEl = document.getElementById('filledDaysCount');
  const avgMoodEl = document.getElementById('averageMoodValue');

  /* отрисовка статистики и сетки дней месяца */
  function drawCalendar() {
    const monthList = getMonthEntries(view.year, view.month);
    const count = monthList.length;

    daysCountEl.textContent = String(count);

    /* подсчёт среднего настроения за месяц */
    if (count === 0) {
      avgMoodEl.textContent = 'Нет данных';
    } else {
      let sum = 0;
      for (let i = 0; i < monthList.length; i++) {
        sum += monthList[i].mood;
      }
      avgMoodEl.textContent = (sum / count).toFixed(1);
    }

    grid.innerHTML = '';

    /* быстрый доступ к записи по строке даты */
    const entryByDate = {};
    for (let i = 0; i < monthList.length; i++) {
      entryByDate[monthList[i].date] = monthList[i];
    }

    const firstDay = new Date(view.year, view.month, 1);
    const totalDays = new Date(view.year, view.month + 1, 0).getDate();
    const emptyCells = (firstDay.getDay() + 6) % 7;
    const today = getToday();
    const prefix = getMonthPrefix(view.year, view.month);

    /* пустые ячейки до первого дня месяца */
    for (let i = 0; i < emptyCells; i++) {
      const blank = document.createElement('div');
      blank.className = 'day-cell is-empty';
      grid.appendChild(blank);
    }

    /* ячейки дней месяца с окраской по настроению */
    for (let day = 1; day <= totalDays; day++) {
      const iso = prefix + '-' + String(day).padStart(2, '0');
      const dayEntry = entryByDate[iso];

      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'day-cell';
      cell.textContent = String(day);

      if (dayEntry) {
        cell.classList.add('mood-' + dayEntry.mood);
        cell.title = formatDate(iso) + ' — ' + dayEntry.mood + '/5 (' + moodNames[dayEntry.mood] + ')';
        if (dayEntry.comment) {
          cell.title += ': ' + dayEntry.comment;
        }
      } else {
        cell.title = formatDate(iso) + ' — записей нет';
      }

      if (iso === today) cell.classList.add('is-today');
      if (iso === view.selectedDate) cell.classList.add('is-active');

      /* переход на страницу записи выбранного дня */
      cell.addEventListener('click', function () {
        view.selectedDate = iso;
        setViewState(view);
        window.location.href = 'index.html';
      });

      grid.appendChild(cell);
    }
  }

  setupMonthSwitcher(drawCalendar);
  drawCalendar();
}

initCalendarPage();