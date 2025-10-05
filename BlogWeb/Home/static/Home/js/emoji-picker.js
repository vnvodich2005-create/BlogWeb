(function(){
  var EMOJIS = [
    '😀','😁','😂','🤣','😃','😄','😅','😊','🙂','🙃','😉','😍','😘','😜','🤪','🤩','😎','😢','😭','😡','👍','👎','👏','🙏','🔥','🎉','❤️','💔','🤝'
  ];

  function createPicker(){
    var wrap = document.createElement('div');
    wrap.className = 'emoji-picker-backdrop';
    wrap.innerHTML = '\n<div class="emoji-picker">\n  <div class="emoji-header">\n    <input class="emoji-search" placeholder="Tìm emoji..." />\n    <button class="emoji-close">✕</button>\n  </div>\n  <div class="emoji-grid"></div>\n</div>\n';
    document.body.appendChild(wrap);
    return wrap;
  }

  function ensure(){ return document.querySelector('.emoji-picker-backdrop') || createPicker(); }

  function openPicker(onSelect){
    var wrap = ensure();
    wrap.classList.add('show');
    document.body.classList.add('overlay-open');
    var grid = wrap.querySelector('.emoji-grid');
    var input = wrap.querySelector('.emoji-search');
    var closeBtn = wrap.querySelector('.emoji-close');

    function render(list){
      grid.innerHTML = '';
      list.forEach(function(e){
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'emoji-item'; b.textContent = e;
        b.addEventListener('click', function(){ onSelect && onSelect(e); close(); });
        grid.appendChild(b);
      });
    }

    function close(){ wrap.classList.remove('show'); document.body.classList.remove('overlay-open'); }
    function filter(){ var q = (input.value||'').toLowerCase(); render(EMOJIS.filter(function(e){ return e.indexOf(q)!==-1 || q===''; })); }

    input.oninput = filter; closeBtn.onclick = close; wrap.addEventListener('click', function(e){ if(e.target===wrap) close(); });
    filter(); input.focus();
  }

  window.EmojiPicker = { open: openPicker };
})();
