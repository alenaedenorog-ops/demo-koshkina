(function () {
  var reviews = [
    {
      avatar: 'АС',
      author: 'Анна Смирнова',
      course: 'Курс: Английский язык',
      text: 'Занимаюсь второй месяц, уроки проходят легко и интересно, объясняют понятно и с примерами. Начала понимать речь на слух.'
    },
    {
      avatar: 'ДМ',
      author: 'Дмитрий Морозов',
      course: 'Курс: Китайский язык',
      text: 'С нуля освоил произношение и базовые диалоги, преподаватель помогает спокойно разобраться с тонами и иероглифами.'
    },
    {
      avatar: 'ЕС',
      author: 'Елена Соколова',
      course: 'Курс: Итальянский язык',
      text: 'Удобное вечернее расписание и живая практика на каждом занятии. Быстро набрала словарный запас для поездок.'
    }
  ];

  var idx = 0;
  var avatarEl = document.getElementById('review-avatar');
  var authorEl = document.getElementById('review-author');
  var courseEl = document.getElementById('review-course');
  var textEl = document.getElementById('review-text');
  var prevBtn = document.getElementById('prev-slide');
  var nextBtn = document.getElementById('next-slide');

  function renderReview() {
    if (!authorEl || !courseEl || !textEl) return;

    var item = reviews[idx];

    if (avatarEl) avatarEl.textContent = item.avatar;
    authorEl.textContent = item.author;
    courseEl.textContent = item.course;
    textEl.textContent = item.text;
  }

  if (prevBtn && nextBtn) {
    prevBtn.addEventListener('click', function () {
      idx = (idx - 1 + reviews.length) % reviews.length;
      renderReview();
    });

    nextBtn.addEventListener('click', function () {
      idx = (idx + 1) % reviews.length;
      renderReview();
    });

    renderReview();
  }

  var tariffs = {
    english:  { economy: 500, comfort: 550, intensive: 650 },
    chinese:  { economy: 700, comfort: 760, intensive: 820 },
    italian:  { economy: 650, comfort: 720, intensive: 800 },
    spanish:  { economy: 600, comfort: 700, intensive: 780 }
  };

  var MIN_LESSONS = 8;
  var MAX_LESSONS = 15;

  var calcBox = document.getElementById('calc');
  if (calcBox) {
    var courseSelect = document.getElementById('course-select');
    var lessonsInput = document.getElementById('lessons-count');
    var minusBtn = document.getElementById('lessons-minus');
    var plusBtn = document.getElementById('lessons-plus');
    var unitPriceEl = document.getElementById('unit-price');
    var totalPriceEl = document.getElementById('total-price');

    function clampLessons(val) {
      var n = parseInt(val, 10);
      if (isNaN(n)) return MIN_LESSONS;
      if (n < MIN_LESSONS) return MIN_LESSONS;
      if (n > MAX_LESSONS) return MAX_LESSONS;
      return n;
    }

    function recalculate() {
      var courseKey = courseSelect.value;
      var checked = calcBox.querySelector('input[name="tariff"]:checked');
      var tariffKey = checked ? checked.value : 'comfort';
      var count = clampLessons(lessonsInput.value);
      lessonsInput.value = count;

      var rates = tariffs[courseKey] || tariffs.chinese;
      var unitPrice = rates[tariffKey] || rates.comfort;
      var total = unitPrice * count;

      unitPriceEl.textContent = unitPrice.toLocaleString('ru-RU');
      totalPriceEl.textContent = total.toLocaleString('ru-RU');
    }

    minusBtn.addEventListener('click', function () {
      lessonsInput.value = clampLessons(Number(lessonsInput.value) - 1);
      recalculate();
    });

    plusBtn.addEventListener('click', function () {
      lessonsInput.value = clampLessons(Number(lessonsInput.value) + 1);
      recalculate();
    });

    courseSelect.addEventListener('change', recalculate);
    lessonsInput.addEventListener('change', recalculate);

    lessonsInput.addEventListener('input', function () {
      if (lessonsInput.value === '') return;

      var raw = parseInt(lessonsInput.value, 10);
      if (isNaN(raw)) return;
      if (raw > MAX_LESSONS) lessonsInput.value = MAX_LESSONS;

      var validCount = raw < MIN_LESSONS ? MIN_LESSONS : Math.min(raw, MAX_LESSONS);
      var rates = tariffs[courseSelect.value] || tariffs.chinese;
      var checked = calcBox.querySelector('input[name="tariff"]:checked');
      var tariffKey = checked ? checked.value : 'comfort';
      var unitPrice = rates[tariffKey] || rates.comfort;

      unitPriceEl.textContent = unitPrice.toLocaleString('ru-RU');
      totalPriceEl.textContent = (unitPrice * validCount).toLocaleString('ru-RU');
    });

    calcBox.querySelectorAll('input[name="tariff"]').forEach(function (r) {
      r.addEventListener('change', recalculate);
    });

    recalculate();
  }
})();
