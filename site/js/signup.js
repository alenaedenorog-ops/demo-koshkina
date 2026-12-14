(function () {
  var form = document.getElementById('signup-form');
  if (!form) return;

  var fullNameInput = document.getElementById('full_name');
  var phoneInput = document.getElementById('phone');
  var emailInput = document.getElementById('email');
  var courseSelect = document.getElementById('course_id');
  var consentCheckbox = document.getElementById('consent');
  var messageBox = document.getElementById('form-message');

  var params = new URLSearchParams(window.location.search);
  var preCourse = params.get('course');
  if (preCourse && courseSelect.querySelector('option[value="' + preCourse + '"]')) {
    courseSelect.value = preCourse;
  }

  phoneInput.addEventListener('input', function () {
    var digits = phoneInput.value.replace(/\D/g, '');

    if (digits.startsWith('8')) {
      digits = '7' + digits.slice(1);
    } else if (!digits.startsWith('7')) {
      digits = '7' + digits;
    }

    digits = digits.slice(0, 11);

    if (digits.length <= 1) {
      phoneInput.value = '';
      return;
    }

    var formatted = '+7(' + digits.slice(1, 4);
    if (digits.length >= 4) formatted += ')-' + digits.slice(4, 7);
    if (digits.length >= 7) formatted += '-' + digits.slice(7, 9);
    if (digits.length >= 9) formatted += '-' + digits.slice(9, 11);

    phoneInput.value = formatted;
  });

  function setError(id, el, msg) {
    var errEl = document.getElementById('err-' + id);
    if (errEl) errEl.textContent = msg || '';
    if (el) el.classList.toggle('error', Boolean(msg));
  }

  function validate() {
    var ok = true;

    var nameVal = fullNameInput.value.trim();
    if (!/^[А-ЯЁа-яё]+(\s+[А-ЯЁа-яё]+)+$/.test(nameVal)) {
      setError('full_name', fullNameInput, 'Введите ФИО кириллицей (минимум два слова)');
      ok = false;
    } else {
      setError('full_name', fullNameInput, '');
    }

    if (!/^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/.test(phoneInput.value.trim())) {
      setError('phone', phoneInput, 'Формат телефона: +7(XXX)-XXX-XX-XX');
      ok = false;
    } else {
      setError('phone', phoneInput, '');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailInput.value.trim())) {
      setError('email', emailInput, 'Введите корректный e-mail');
      ok = false;
    } else {
      setError('email', emailInput, '');
    }

    if (!courseSelect.value) {
      setError('course_id', courseSelect, 'Выберите курс');
      ok = false;
    } else {
      setError('course_id', courseSelect, '');
    }

    if (!consentCheckbox.checked) {
      setError('consent', null, 'Необходимо согласие на обработку персональных данных');
      ok = false;
    } else {
      setError('consent', null, '');
    }

    return ok;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    messageBox.textContent = '';
    messageBox.className = 'form-message';

    if (!validate()) return;

    fetch('../server/save.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: fullNameInput.value.trim(),
        phone: phoneInput.value.trim(),
        email: emailInput.value.trim(),
        course_id: Number(courseSelect.value),
        consent: consentCheckbox.checked
      })
    })
      .then(function (res) {
        return res.json().then(function (data) {
          return { status: res.status, body: data };
        });
      })
      .then(function (result) {
        var data = result.body;

        if (result.status >= 200 && result.status < 300 && data.ok) {
          messageBox.textContent = 'Заявка успешно отправлена! Мы свяжемся с вами в ближайшее время.';
          messageBox.classList.add('success');
          form.reset();
        } else {
          if (data.errors) {
            Object.keys(data.errors).forEach(function (k) {
              setError(k, document.getElementById(k), data.errors[k]);
            });
          }
          messageBox.textContent = data.message || 'Проверьте заполнение полей формы.';
          messageBox.classList.add('error');
        }
      })
      .catch(function () {
        messageBox.textContent = 'Ошибка соединения с сервером.';
        messageBox.classList.add('error');
      });
  });
})();
