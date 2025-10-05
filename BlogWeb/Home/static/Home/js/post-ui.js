(function(){
  // Utility: find the main comment textarea (reply form or main form)
  function findMainTextarea(){
    // Prefer the reply form inside a <details> if open, otherwise the main form
    var openReply = document.querySelector('.reply-toggle[open] textarea');
    if(openReply) return openReply;
    var main = document.querySelector('#comment-form textarea');
    if(main) return main;
    return null;
  }

  // Quote insertion: click on [data-quote] will insert a quoted block into the textarea
  function setupQuoteHandlers(){
    document.querySelectorAll('[data-quote]').forEach(function(el){
      el.addEventListener('click', function(e){
        e.preventDefault();
        var id = el.getAttribute('data-comment-id');
        var author = el.getAttribute('data-author') || 'Ẩn danh';
        var commentEl = document.getElementById('comment-' + id);
        var text = '';
        if(commentEl){
          var content = commentEl.querySelector('.comment-content');
          if(content){
            // Extract plain text (keep line breaks)
            text = content.innerText || content.textContent || '';
          }
        }
        var ta = findMainTextarea();
        if(!ta){ return; }
        var quoted = '> ' + author + ' viết:\n> ' + text.replace(/\n/g, '\n> ') + '\n\n';
        // Insert at cursor or append
        var start = ta.selectionStart || ta.value.length;
        var end = ta.selectionEnd || ta.value.length;
        var before = ta.value.substring(0, start);
        var after = ta.value.substring(end);
        ta.value = before + quoted + after;
        // Move cursor after inserted text
        var pos = (before + quoted).length;
        try{
          ta.focus();
          ta.setSelectionRange(pos, pos);
        }catch(_){}
        // If the reply details exists for this comment, open it to be helpful
        var details = commentEl ? commentEl.querySelector('.reply-toggle') : null;
        if(details && !details.hasAttribute('open')){
          details.setAttribute('open','');
          var dta = details.querySelector('textarea');
          if(dta){ dta.focus(); }
        }
      });
    });
  }

  // Like button UI toggle (purely client-side cosmetic)
  function setupLikeHandlers(){
    document.querySelectorAll('[data-like]').forEach(function(el){
      el.addEventListener('click', function(e){
        e.preventDefault();
        el.classList.toggle('liked');
      });
    });
  }

  // Image click-to-expand: open a simple lightbox overlay
  function setupImageViewer(){
    var postImgs = document.querySelectorAll('.post-image img');
    if(!postImgs.length) return;

    var backdrop = document.createElement('div');
    backdrop.className = 'img-viewer-backdrop';
    backdrop.innerHTML = '<div class="img-viewer-content"></div><button class="img-viewer-close" aria-label="Đóng">✕</button>';
    document.body.appendChild(backdrop);

    var content = backdrop.querySelector('.img-viewer-content');
    var closeBtn = backdrop.querySelector('.img-viewer-close');

    function close(){
      backdrop.classList.remove('show');
      // Remove image child to free memory
      content.innerHTML = '';
      document.body.classList.remove('overlay-open');
    }

    function openWith(src, alt){
      content.innerHTML = '';
      var img = document.createElement('img');
      img.src = src;
      img.alt = alt || '';
      content.appendChild(img);
      backdrop.classList.add('show');
      document.body.classList.add('overlay-open');
    }

    postImgs.forEach(function(img){
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', function(){
        openWith(img.src, img.alt);
      });
    });

    backdrop.addEventListener('click', function(e){
      // Close when clicking backdrop (but not when clicking the image content)
      if(e.target === backdrop) close();
    });
    closeBtn.addEventListener('click', function(){ close(); });
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape') close();
    });
  }

  // Extend image viewer to inline images in posts and comments
  function extendImageViewerToInline(){
    var imgs = document.querySelectorAll('.post-content img.inline-media, .comment-content img.inline-media');
    if(!imgs.length) return;
    // reuse existing backdrop if present
    var backdrop = document.querySelector('.img-viewer-backdrop');
    if(!backdrop){
      backdrop = document.createElement('div');
      backdrop.className = 'img-viewer-backdrop';
      backdrop.innerHTML = '<div class="img-viewer-content"></div><button class="img-viewer-close" aria-label="Đóng">✕</button>';
      document.body.appendChild(backdrop);
    }
    var content = backdrop.querySelector('.img-viewer-content');
    var closeBtn = backdrop.querySelector('.img-viewer-close');
    function close(){
      backdrop.classList.remove('show');
      content.innerHTML = '';
      document.body.classList.remove('overlay-open');
    }
    function openWith(src, alt){
      content.innerHTML = '';
      var img = document.createElement('img');
      img.src = src; img.alt = alt || '';
      content.appendChild(img);
      backdrop.classList.add('show');
      document.body.classList.add('overlay-open');
    }
    imgs.forEach(function(img){
      img.addEventListener('click', function(){ openWith(img.src, img.alt); });
    });
    backdrop.addEventListener('click', function(e){ if(e.target === backdrop) close(); });
    if(closeBtn) closeBtn.addEventListener('click', function(){ close(); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape') close(); });
  }

  // Kebab menu toggle behavior
  function initKebab(){
    var menu = document.querySelector('.kebab-menu');
    if(!menu) return;
    var btn = menu.querySelector('.kebab-toggle');
    var open = false;
    function close(){
      menu.classList.remove('open');
      if(btn) btn.setAttribute('aria-expanded','false');
      open = false;
    }
    function toggle(e){
      e && e.preventDefault();
      open = !open;
      menu.classList.toggle('open', open);
      btn && btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    if(btn){
      btn.addEventListener('click', toggle);
    }
    document.addEventListener('click', function(e){
      if(!open) return;
      if(!menu.contains(e.target)) close();
    });
    document.addEventListener('keydown', function(e){
      if(!open) return;
      if(e.key === 'Escape') close();
    });
  }

  // Detect pasted GIF URLs in the textarea to hint the user (non-blocking)
  function setupGifHint(){
    var ta = document.querySelector('#comment-form textarea');
    if(!ta) return;
    var lastVal = ta.value;
    function hasGif(text){
      return /https?:\/\/\S+\.gif(\?\S*)?/i.test(text) || /(giphy\.com|tenor\.com)/i.test(text);
    }
    function onInput(){
      var val = ta.value;
      if(val !== lastVal){
        lastVal = val;
        if(hasGif(val)){
          ta.setAttribute('data-has-gif','1');
        }else{
          ta.removeAttribute('data-has-gif');
        }
      }
    }
    ta.addEventListener('input', onInput);
  }

  // Comment/reply toolbar setup for GIF/Emoji actions (works for all toolbars via delegation)
  function setupCommentToolbar(){
    document.addEventListener('click', function(e){
      var btn = e.target.closest('.composer-toolbar button[data-action]');
      if(!btn) return;
      var toolbar = btn.closest('.composer-toolbar');
      if(!toolbar) return;
      var formEl = toolbar.closest('form');
      var ta = formEl ? formEl.querySelector('textarea') : null;
      if(!ta) return;
      e.preventDefault();
      var action = btn.getAttribute('data-action');
      var start = ta.selectionStart || 0;
      var end = ta.selectionEnd || 0;
      var selected = ta.value.substring(start, end);
      if(action === 'gif'){
        if(window.GifPicker){
          window.GifPicker.open(function(url){
            var wrapped = (selected || '') + (selected ? '\n' : '') + url + '\n';
            ta.setRangeText(wrapped, start, end, 'end');
            ta.focus();
          });
        }else{
          var url = prompt('Nhập URL ảnh GIF (.gif) hoặc link Giphy/Tenor:');
          if(url){
            var wrapped2 = (selected || '') + (selected ? '\n' : '') + url + '\n';
            ta.setRangeText(wrapped2, start, end, 'end');
            ta.focus();
          }
        }
      } else if(action === 'emoji'){
        if(window.EmojiPicker){
          window.EmojiPicker.open(function(emoji){
            var wrapped3 = (selected || '') + emoji;
            ta.setRangeText(wrapped3, start, end, 'end');
            ta.focus();
          });
        } else {
          var emoji = prompt('Nhập emoji (ví dụ 😀😂🔥):');
          if(emoji){
            var wrapped3 = (selected || '') + emoji;
            ta.setRangeText(wrapped3, start, end, 'end');
            ta.focus();
          }
        }
      }
    });
  }

  // Reply links: open local reply form under the same group and @mention the author
  function setupReplyLinks(){
    document.addEventListener('click', function(e){
      var link = e.target.closest('a[data-reply]');
      if(!link) return;
      e.preventDefault();
      var author = link.getAttribute('data-author') || 'Ẩn danh';
      var currentComment = link.closest('.comment');
      if(!currentComment) return;
      // Find the top-level comment container (not a .reply)
      var topLevel = currentComment.classList.contains('reply')
        ? currentComment.closest('.comment:not(.reply)')
        : currentComment;
      if(!topLevel) return;
      var details = topLevel.querySelector('.reply-toggle');
      if(details && !details.open){ details.open = true; }
      var ta = details ? details.querySelector('textarea') : null;
      if(ta){
        // Insert @mention at cursor (or append if no selection info)
        var mention = '@' + author + ' ';
        var start = ta.selectionStart || ta.value.length;
        var end = ta.selectionEnd || ta.value.length;
        ta.setRangeText(mention, start, end, 'end');
        ta.focus();
      }
    });
  }

  // Image upload + insert for composer: allow multiple images, upload to server, insert <img> tags at cursor
  function setupComposerImageUpload(){
    var fileInput = document.getElementById('composer-images');
    if(!fileInput) return;
    var previews = document.getElementById('composer-image-previews');

    function getCsrf(){
      var cookie = document.cookie.split(';').map(c=>c.trim()).find(c=>c.startsWith('csrftoken='));
      return cookie ? cookie.split('=')[1] : '';
    }

    async function uploadFile(file){
      var fd = new FormData();
      fd.append('file', file);
      var resp = await fetch('/c/api/upload_image/', {
        method: 'POST',
        headers: { 'X-CSRFToken': getCsrf() },
        body: fd
      });
      return resp.json();
    }

    fileInput.addEventListener('change', async function(e){
      var files = Array.from(fileInput.files || []);
      if(!files.length) return;
      var ta = document.querySelector('#post-form-wrap textarea') || document.querySelector('#comment-form textarea');
      // if no textarea, abort
      if(!ta) return;
      // remember cursor position; we'll insert each file at the advancing cursor
      var cursor = ta.selectionStart != null ? ta.selectionStart : ta.value.length;

      // Helper to create a thumbnail container with a replaceable img element
      function makeThumb(file){
        var wrap = document.createElement('div');
        wrap.className = 'thumb';
        wrap.style.width = '56px'; wrap.style.height = '56px'; wrap.style.borderRadius='6px'; wrap.style.overflow='hidden'; wrap.style.background='#111'; wrap.style.display='inline-block'; wrap.style.position='relative'; wrap.style.flex='0 0 auto';
        var img = document.createElement('img');
        img.style.width='100%'; img.style.height='100%'; img.style.objectFit='cover';
        img.src = URL.createObjectURL(file);
        wrap.appendChild(img);
        // small spinner overlay while uploading
        var spinner = document.createElement('div');
        spinner.className = 'thumb-spinner';
        spinner.style.position='absolute'; spinner.style.right='4px'; spinner.style.top='4px'; spinner.style.width='12px'; spinner.style.height='12px'; spinner.style.border='2px solid rgba(255,255,255,0.6)'; spinner.style.borderTop='2px solid rgba(255,255,255,0.0)'; spinner.style.borderRadius='50%'; spinner.style.animation='spin 0.8s linear infinite';
        wrap.appendChild(spinner);
        return {wrap: wrap, img: img, spinner: spinner};
      }

      for(var i=0;i<files.length;i++){
        var f = files[i];
        var thumbObj = null;
        // show local preview
        if(previews){
          thumbObj = makeThumb(f);
          previews.appendChild(thumbObj.wrap);
        }
        try{
          var res = await uploadFile(f);
          if(res && res.url){
            // replace preview image src with final URL if we have a preview
            if(thumbObj && thumbObj.img){
              thumbObj.img.src = res.url;
              // remove spinner
              if(thumbObj.spinner && thumbObj.spinner.parentNode) thumbObj.spinner.parentNode.removeChild(thumbObj.spinner);
            }

            // insert image tag at current cursor position
            var insertion = '\n<img src="'+res.url+'" class="inline-media" alt="image" />\n';
            var before = ta.value.substring(0, cursor);
            var after = ta.value.substring(cursor);
            ta.value = before + insertion + after;
            // advance cursor after the inserted HTML so next insert goes after it
            cursor = before.length + insertion.length;
            try{ ta.setSelectionRange(cursor, cursor); ta.focus(); }catch(_){ }
          } else {
            // upload returned no url — show a small error badge on the thumbnail
            if(thumbObj){
              var errBadge = document.createElement('span'); errBadge.textContent='!'; errBadge.title='Upload thất bại'; errBadge.style.position='absolute'; errBadge.style.left='4px'; errBadge.style.top='4px'; errBadge.style.background='rgba(200,40,40,0.9)'; errBadge.style.color='#fff'; errBadge.style.borderRadius='6px'; errBadge.style.padding='0 4px'; errBadge.style.fontSize='10px';
              thumbObj.wrap.appendChild(errBadge);
              if(thumbObj.spinner && thumbObj.spinner.parentNode) thumbObj.spinner.parentNode.removeChild(thumbObj.spinner);
            }
          }
        }catch(err){
          console && console.error && console.error('upload failed', err);
          if(thumbObj){
            var errBadge2 = document.createElement('span'); errBadge2.textContent='!'; errBadge2.title='Upload lỗi'; errBadge2.style.position='absolute'; errBadge2.style.left='4px'; errBadge2.style.top='4px'; errBadge2.style.background='rgba(200,40,40,0.9)'; errBadge2.style.color='#fff'; errBadge2.style.borderRadius='6px'; errBadge2.style.padding='0 4px'; errBadge2.style.fontSize='10px';
            thumbObj.wrap.appendChild(errBadge2);
            if(thumbObj.spinner && thumbObj.spinner.parentNode) thumbObj.spinner.parentNode.removeChild(thumbObj.spinner);
          }
        }
      }
      // clear file input to allow re-upload same files later
      fileInput.value = '';
    });
  }

  // Init when DOM is ready
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', function(){
      setupQuoteHandlers();
      setupLikeHandlers();
      setupImageViewer();
      initKebab();
      setupGifHint();
      setupCommentToolbar();
      setupReplyLinks();
        extendImageViewerToInline();
        setupComposerImageUpload();
    });
  }else{
    setupQuoteHandlers();
    setupLikeHandlers();
    setupImageViewer();
    initKebab();
    setupGifHint();
    setupCommentToolbar();
    setupReplyLinks();
      extendImageViewerToInline();
      setupComposerImageUpload();
  }
})();
