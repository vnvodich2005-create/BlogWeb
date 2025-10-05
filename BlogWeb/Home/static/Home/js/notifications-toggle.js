document.addEventListener('click', function (e) {
  var btn = document.getElementById('notif-toggle');
  var dropdown = document.querySelector('.notif-dropdown');
  if (!btn || !dropdown) return;
  if (btn.contains(e.target)) {
    var expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', (!expanded).toString());
    dropdown.classList.toggle('show');
    return;
  }
  // click outside -> close
  if (!dropdown.contains(e.target)) {
    dropdown.classList.remove('show');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }
});
