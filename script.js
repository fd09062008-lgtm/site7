(function () {
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  var links = menu.querySelectorAll('a');

  function setMenu(open) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }
  burger.addEventListener('click', function () {
    setMenu(!menu.classList.contains('open'));
  });

  // Плавная прокрутка (запасной вариант к CSS scroll-behavior)
  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      var target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: target.offsetTop - (target.id === 'home' ? 0 : 56), behavior: reduce ? 'auto' : 'smooth' });
      history.replaceState(null, '', a.getAttribute('href'));
      setMenu(false);
    });
  });

  // Подсветка текущего раздела
  var sections = Array.prototype.map.call(links, function (a) {
    return document.querySelector(a.getAttribute('href'));
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { s && io.observe(s); });
  }

  // Форма и валидация
  var form = document.getElementById('form');
  var status = document.getElementById('status');
  var fields = {
    name: function (v) { return v.trim().length >= 2 ? '' : 'Введите имя — не короче 2 символов.'; },
    email: function (v) {
      v = v.trim();
      if (!v) return 'Введите email.';
      if (v.indexOf('@') === -1) return 'В адресе должен быть символ @, например name@mail.ru.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Проверьте адрес: после @ нужен домен, например mail.ru.';
    },
    message: function (v) { return v.trim().length >= 5 ? '' : 'Напишите сообщение — не короче 5 символов.'; }
  };

  function check(id) {
    var el = document.getElementById(id);
    var msg = fields[id](el.value);
    document.getElementById('err-' + id).textContent = msg;
    el.classList.toggle('invalid', !!msg);
    el.setAttribute('aria-invalid', !!msg);
    return !msg;
  }
  Object.keys(fields).forEach(function (id) {
    document.getElementById(id).addEventListener('blur', function () { check(id); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.textContent = '';
    var ok = Object.keys(fields).map(check).every(Boolean);
    if (!ok) return;
    var body = 'Имя: ' + document.getElementById('name').value + '\nEmail: ' + document.getElementById('email').value + '\n\n' + document.getElementById('message').value;
    window.location.href = 'mailto:fedorovdm08@mail.ru?subject=' +
      encodeURIComponent('Сообщение с портфолио от ' + document.getElementById('name').value) +
      '&body=' + encodeURIComponent(body);
    status.textContent = 'Открываю почтовое приложение с готовым письмом.';
  });
})();
