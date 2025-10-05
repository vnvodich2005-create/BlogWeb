(function(){
  function createPicker(){
    var wrap = document.createElement('div');
    wrap.className = 'gif-picker-backdrop';
    wrap.innerHTML = '\n<div class="gif-picker">\n  <div class="gif-picker-header">\n    <input type="text" placeholder="Tìm GIF (vd: cat meme)" class="gif-search-input"/>\n    <button class="gif-search-btn">Tìm</button>\n    <button class="gif-close">✕</button>\n  </div>\n  <div class="gif-grid"></div>\n</div>\n';
    document.body.appendChild(wrap);
    return wrap;
  }

  function ensurePicker(){
    var wrap = document.querySelector('.gif-picker-backdrop');
    return wrap || createPicker();
  }

  function openPicker(onSelect){
    var wrap = ensurePicker();
    wrap.classList.add('show');
    document.body.classList.add('overlay-open');

    var input = wrap.querySelector('.gif-search-input');
    var btn = wrap.querySelector('.gif-search-btn');
    var grid = wrap.querySelector('.gif-grid');
    var closeBtn = wrap.querySelector('.gif-close');

    function render(items){
      grid.innerHTML = '';
      if(!items || !items.length){
        grid.innerHTML = '<div class="gif-empty">Không tìm thấy GIF.</div>';
        return;
      }
      items.forEach(function(it){
        var a = document.createElement('a');
        a.href = '#';
        a.className = 'gif-item';
        a.innerHTML = '<img loading="lazy" src="'+(it.thumb || it.url)+'" alt="gif" />';
        a.addEventListener('click', function(e){
          e.preventDefault();
          onSelect && onSelect(it.url);
          close();
        });
        grid.appendChild(a);
      });
    }

    function search(){
      var q = (input.value || '').trim();
      grid.innerHTML = '<div class="gif-loading">Đang tìm...</div>';
      fetch('/api/gif_search?q=' + encodeURIComponent(q))
        .then(function(r){ return r.json(); })
        .then(function(data){
          if(data.error){
            grid.innerHTML = '<div class="gif-error">Lỗi: ' + (data.error || 'unknown') + '</div>';
          }else{
            render(data.items || []);
          }
        })
        .catch(function(err){
          grid.innerHTML = '<div class="gif-error">Không thể tìm GIF.</div>';
        });
    }

    function close(){
      wrap.classList.remove('show');
      document.body.classList.remove('overlay-open');
    }

    btn.onclick = search;
    input.onkeydown = function(e){ if(e.key === 'Enter'){ e.preventDefault(); search(); }};
    closeBtn.onclick = close;
    wrap.addEventListener('click', function(e){ if(e.target === wrap) close(); });

    setTimeout(function(){ input.focus(); }, 50);
    // Auto search popular by default
    search();
  }

  // Public entry: attach to window so other scripts can call open
  window.GifPicker = { open: openPicker };
})();
