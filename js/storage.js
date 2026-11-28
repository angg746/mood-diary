/* ключи хранилищ и справочники */
const STORAGE_KEY = 'mood_diary_entries_v1';
const VIEW_KEY = 'mood_diary_view_v1';
const MAX_LEN = 200;

const monthNames = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

const moodNames = {
  1: 'Ужасно',
  2: 'Плохо',
  3: 'Норм',
  4: 'Хорошо',
  5: 'Супер'
};

/* функции для работы с датами */
function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

function formatDate(iso) {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return parts[2] + '.' + parts[1] + '.' + parts[0];
}

function getMonthPrefix(year, month) {
  return year + '-' + String(month + 1).padStart(2, '0');
}

/* чтение и запись записей в localStorage */
function getEntries() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return [];
  try {
    const data = JSON.parse(saved);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    return [];
  }
}

function setEntries(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

/* сохранение выбранного месяца, даты и фильтра между страницами */
function getViewState() {
  const now = new Date();
  const defaultState = {
    year: now.getFullYear(),
    month: now.getMonth(),
    selectedDate: getToday(),
    filter: 'all'
  };
  const saved = sessionStorage.getItem(VIEW_KEY);
  if (!saved) return defaultState;
  try {
    const parsed = JSON.parse(saved);
    return {
      year: typeof parsed.year === 'number' ? parsed.year : defaultState.year,
      month: typeof parsed.month === 'number' ? parsed.month : defaultState.month,
      selectedDate: parsed.selectedDate || defaultState.selectedDate,
      filter: parsed.filter || 'all'
    };
  } catch (err) {
    return defaultState;
  }
}

function setViewState(state) {
  sessionStorage.setItem(VIEW_KEY, JSON.stringify(state));
}

/* общие данные для всех страниц */
const view = getViewState();
let entries = getEntries();

/* поиск записи по конкретной дате */
function findEntry(date) {
  for (let i = 0; i < entries.length; i++) {
    if (entries[i].date === date) {
      return entries[i];
    }
  }
  return null;
}

/* получение записей за выбранный месяц по убыванию даты */
function getMonthEntries(year, month) {
  const prefix = getMonthPrefix(year, month);
  const result = [];
  for (let i = 0; i < entries.length; i++) {
    if (entries[i].date.startsWith(prefix)) {
      result.push(entries[i]);
    }
  }
  result.sort(function (a, b) {
    return b.date.localeCompare(a.date);
  });
  return result;
}

/* переключение месяца в шапке */
function setupMonthSwitcher(onUpdate) {
  const label = document.getElementById('currentMonthLabel');
  const prevBtn = document.getElementById('prevMonthBtn');
  const nextBtn = document.getElementById('nextMonthBtn');
  if (!label || !prevBtn || !nextBtn) return;

  function showMonth() {
    label.textContent = monthNames[view.month] + ' ' + view.year;
    setViewState(view);
  }

  prevBtn.addEventListener('click', function () {
    view.month--;
    if (view.month < 0) {
      view.month = 11;
      view.year--;
    }
    showMonth();
    onUpdate();
  });

  nextBtn.addEventListener('click', function () {
    view.month++;
    if (view.month > 11) {
      view.month = 0;
      view.year++;
    }
    showMonth();
    onUpdate();
  });

  showMonth();
}