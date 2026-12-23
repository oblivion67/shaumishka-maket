document.documentElement.classList.add('js');

(function () {
  const header = document.querySelector('.site-header');
  const burger = document.querySelector('.burger');
  const nav = document.getElementById('main-nav');

  function closeNav() {
    if (!header || !burger) return;
    header.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Открыть меню');
  }

  if (header && burger && nav) {
    burger.addEventListener('click', function () {
      const isOpen = header.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(isOpen));
      burger.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeNav();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeNav();
    });

    document.addEventListener('click', function (event) {
      if (!header.classList.contains('is-open')) return;
      if (!header.contains(event.target)) closeNav();
    });
  }
})();

(function () {
  const tablist = document.querySelector('.tabs');
  if (!tablist) return;

  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));

  function activate(tab, focus) {
    tabs.forEach(function (item) {
      const selected = item === tab;
      item.classList.toggle('is-active', selected);
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(item.getAttribute('aria-controls'));
      if (panel) panel.hidden = !selected;
    });
    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      activate(tab, false);
    });

    tab.addEventListener('keydown', function (event) {
      let next = null;
      if (event.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
      else if (event.key === 'ArrowLeft') next = tabs[(index - 1 + tabs.length) % tabs.length];
      else if (event.key === 'Home') next = tabs[0];
      else if (event.key === 'End') next = tabs[tabs.length - 1];
      if (next) {
        event.preventDefault();
        activate(next, true);
      }
    });
  });
})();

(function () {
  const video = document.querySelector('.grill-video');
  if (!video) return;
  video.muted = true;
  video.defaultMuted = true;
  const attempt = video.play();
  if (attempt && typeof attempt.catch === 'function') attempt.catch(function () {});
})();

(function () {
  const form = document.getElementById('order-form');
  if (!form) return;

  const status = document.getElementById('form-status');
  const submitButton = document.getElementById('order-submit');
  const nameInput = form.querySelector('#name');
  const phoneInput = form.querySelector('#phone');
  const orderInput = form.querySelector('#order');
  const consentInput = form.querySelector('#consent');
  const honeypot = form.querySelector('#website');

  const fields = [
    [nameInput, 'name-error'],
    [phoneInput, 'phone-error'],
    [orderInput, 'order-error'],
    [consentInput, 'consent-error']
  ];

  function setError(input, errorId, isError) {
    const error = document.getElementById(errorId);
    if (error) error.hidden = !isError;
    input.setAttribute('aria-invalid', String(isError));
  }

  function digits(value) {
    return value.replace(/\D/g, '');
  }

  function formatPhone(value) {
    let d = digits(value);
    if (!d) return '';
    if (d[0] === '8') d = '7' + d.slice(1);
    if (d[0] !== '7') d = '7' + d;
    d = d.slice(0, 11);
    let result = '+7';
    if (d.length > 1) result += ' (' + d.slice(1, 4);
    if (d.length >= 5) result += ') ' + d.slice(4, 7);
    if (d.length >= 8) result += '-' + d.slice(7, 9);
    if (d.length >= 10) result += '-' + d.slice(9, 11);
    return result;
  }

  function validate() {
    let valid = true;

    const nameOk = nameInput.value.trim().length >= 2;
    setError(nameInput, 'name-error', !nameOk);
    if (!nameOk) valid = false;

    const phoneOk = digits(phoneInput.value).length === 11;
    setError(phoneInput, 'phone-error', !phoneOk);
    if (!phoneOk) valid = false;

    const orderOk = orderInput.value.trim().length >= 3;
    setError(orderInput, 'order-error', !orderOk);
    if (!orderOk) valid = false;

    const consentOk = consentInput.checked;
    setError(consentInput, 'consent-error', !consentOk);
    if (!consentOk) valid = false;

    return valid;
  }

  function clearErrors() {
    fields.forEach(function (pair) {
      setError(pair[0], pair[1], false);
    });
  }

  phoneInput.addEventListener('input', function () {
    phoneInput.value = formatPhone(phoneInput.value);
  });

  fields.forEach(function (pair) {
    const input = pair[0];
    input.addEventListener('input', function () {
      if (input.getAttribute('aria-invalid') === 'true') {
        setError(input, pair[1], false);
      }
    });
    input.addEventListener('change', function () {
      if (input.getAttribute('aria-invalid') === 'true' && (input.type === 'checkbox' ? input.checked : true)) {
        setError(input, pair[1], false);
      }
    });
  });

  form.addEventListener('input', function () {
    if (status.textContent) {
      status.className = 'form-status';
      status.textContent = '';
    }
  });

  const WHATSAPP_PHONE = '79016100386';

  function buildWhatsAppUrl(name, phone, order) {
    const text = 'Здравствуйте! Хочу сделать предзаказ.\n' +
      'Имя: ' + name + '\n' +
      'Телефон: ' + phone + '\n' +
      'Заказ: ' + order;
    return 'https://wa.me/' + WHATSAPP_PHONE + '?text=' + encodeURIComponent(text);
  }

  function showWhatsApp(name, phone, order) {
    const url = buildWhatsAppUrl(name, phone, order);
    const opened = window.open(url, '_blank');
    if (opened) {
      try {
        opened.opener = null;
      } catch (error) {}
      status.textContent = 'Открыли WhatsApp в новой вкладке. Отправьте готовое сообщение, чтобы завершить предзаказ. ';
    } else {
      status.textContent = 'WhatsApp не открылся автоматически. Нажмите на ссылку, чтобы отправить готовое сообщение и завершить предзаказ. ';
    }
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Открыть WhatsApp';
    status.append(link);
    status.classList.add('is-ok');
    status.focus();
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    status.className = 'form-status';
    status.textContent = '';

    if (honeypot && honeypot.value) {
      form.reset();
      return;
    }

    if (!validate()) {
      status.classList.add('is-error');
      status.textContent = 'Проверьте выделенные поля.';
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const name = nameInput.value.trim();
    const phone = phoneInput.value;
    const order = orderInput.value.trim();
    const endpoint = (form.getAttribute('data-endpoint') || '').trim();

    if (!endpoint) {
      showWhatsApp(name, phone, order);
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Отправляем…';

    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name, phone: phone, order: order, consent: true })
    })
      .then(function (response) {
        if (!response.ok) throw new Error('Request failed');
        status.classList.add('is-ok');
        status.textContent = 'Спасибо, ' + name + '! Заявка отправлена. Мы перезвоним для подтверждения.';
        form.reset();
        clearErrors();
        status.focus();
      })
      .catch(function () {
        status.classList.add('is-error');
        status.textContent = 'Не удалось отправить заявку. Позвоните нам: 8 901 610 0386.';
        status.focus();
      })
      .finally(function () {
        submitButton.disabled = false;
        submitButton.textContent = 'Отправить предзаказ';
      });
  });
})();

(function () {
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();

(function () {
  document.querySelectorAll('a[data-placeholder]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
    });
  });
})();

(function () {
  const items = Array.from(document.querySelectorAll('.reveal'));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!items.length) return;

  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (item) {
      item.classList.add('is-visible');
    });
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

  items.forEach(function (item) {
    observer.observe(item);
  });
})();
