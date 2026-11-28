/* логика страницы создания и редактирования записи */
function initEntryPage() {
  const form = document.getElementById('moodForm');
  if (!form) return;

  const title = document.getElementById('formTitle');
  const dateBadge = document.getElementById('selectedDateLabel');
  const dateInput = document.getElementById('entryDate');
  const overwriteMsg = document.getElementById('overwriteNotice');
  const moodBtns = document.querySelectorAll('.mood-btn');
  const moodErr = document.getElementById('moodError');
  const commentField = document.getElementById('commentInput');
  const counter = document.getElementById('charCounter');
  const commentErr = document.getElementById('commentError');
  const saveBtn = document.getElementById('saveBtn');
  const cancelBtn = document.getElementById('cancelEditBtn');
  const savedMsg = document.getElementById('saveStatus');

  let chosenMood = null;
  let editDate = null;

  /* выделение выбранной кнопки настроения */
  function selectMood(value) {
    chosenMood = value;
    for (let i = 0; i < moodBtns.length; i++) {
      const btnMood = Number(moodBtns[i].dataset.mood);
      const isSelected = btnMood === value;
      moodBtns[i].classList.toggle('is-selected', isSelected);
      moodBtns[i].setAttribute('aria-pressed', String(isSelected));
    }
    if (value) moodErr.hidden = true;
  }

  /* проверка длины комментария до 200 символов */
  function checkComment() {
    const len = commentField.value.length;
    const tooLong = len > MAX_LEN;
    counter.textContent = len + ' / ' + MAX_LEN;
    counter.classList.toggle('is-over', tooLong);
    commentField.classList.toggle('is-invalid', tooLong);
    commentErr.hidden = !tooLong;
    return !tooLong;
  }

  /* подстановка данных в форму при выборе даты */
  function fillForm(dateStr) {
    const date = dateStr || getToday();
    view.selectedDate = date;
    setViewState(view);
    dateInput.value = date;
    dateBadge.textContent = date === getToday() ? 'Сегодня · ' + formatDate(date) : formatDate(date);

    const existing = findEntry(date);
    overwriteMsg.hidden = Boolean(editDate) || !existing;

    if (existing) {
      selectMood(existing.mood);
      commentField.value = existing.comment;
    } else {
      selectMood(null);
      commentField.value = '';
    }
    checkComment();
  }

  /* возврат формы в обычный режим создания записи */
  function resetEditMode() {
    editDate = null;
    title.textContent = 'Как ты сегодня?';
    saveBtn.textContent = 'Сохранить запись';
    cancelBtn.hidden = true;
  }

  /* проверка перехода со страницы списка по кнопке редактирования */
  const params = new URLSearchParams(window.location.search);
  const editParam = params.get('edit');
  const targetEntry = editParam ? findEntry(editParam) : null;

  if (targetEntry) {
    editDate = targetEntry.date;
    title.textContent = 'Редактирование записи';
    saveBtn.textContent = 'Сохранить изменения';
    cancelBtn.hidden = false;
    dateInput.value = targetEntry.date;
    view.selectedDate = targetEntry.date;
    setViewState(view);
    dateBadge.textContent = formatDate(targetEntry.date);
    overwriteMsg.hidden = true;
    selectMood(targetEntry.mood);
    commentField.value = targetEntry.comment;
    checkComment();
  } else {
    fillForm(view.selectedDate);
  }

  /* обработчики кликов по смайликам */
  for (let i = 0; i < moodBtns.length; i++) {
    moodBtns[i].addEventListener('click', function () {
      savedMsg.hidden = true;
      selectMood(Number(moodBtns[i].dataset.mood));
    });
  }

  /* обновление счётчика при вводе комментария */
  commentField.addEventListener('input', function () {
    savedMsg.hidden = true;
    checkComment();
  });

  /* смена даты в поле ввода */
  dateInput.addEventListener('change', function () {
    savedMsg.hidden = true;
    resetEditMode();
    fillForm(dateInput.value);
  });

  /* отмена режима редактирования */
  cancelBtn.addEventListener('click', function () {
    resetEditMode();fillForm(dateInput.value);
  });

  /* сохранение записи с заменой старой за ту же дату */
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    savedMsg.hidden = true;

    const dateVal = dateInput.value || getToday();
    const commentOk = checkComment();
    const moodOk = chosenMood >= 1 && chosenMood <= 5;
    moodErr.hidden = moodOk;

    if (!moodOk || !commentOk) {
      if (!commentOk) commentField.focus();
      return;
    }

    const updated = [];
    for (let i = 0; i < entries.length; i++) {
      const itemDate = entries[i].date;
      if (itemDate !== dateVal && itemDate !== editDate) {
        updated.push(entries[i]);
      }
    }

    updated.push({
      date: dateVal,
      mood: chosenMood,
      comment: commentField.value.trim(),
      updatedAt: new Date().toISOString()
    });

    entries = updated;
    setEntries(entries);

    const parts = dateVal.split('-');
    view.year = Number(parts[0]);
    view.month = Number(parts[1]) - 1;
    view.selectedDate = dateVal;
    setViewState(view);

    resetEditMode();
    overwriteMsg.hidden = false;
    savedMsg.hidden = false;
  });
}

initEntryPage();