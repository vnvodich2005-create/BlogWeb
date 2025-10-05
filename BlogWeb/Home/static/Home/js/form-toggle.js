;(function(){
  function init() {
    try {
      const toggleBtn = document.getElementById('toggle-post-form');
      const formWrap = document.getElementById('post-form-wrap');
      // If there's no formWrap we still want to intercept links pointing to it on this page
      // but if neither exists, nothing to do.
      if (!toggleBtn && !formWrap) return;

      // toggle open/close
      toggleBtn.addEventListener('click', function (e) {
        e.preventDefault();
        const isOpen = formWrap.classList.contains('open');
        const inCenter = !!formWrap.closest('.center-feed');
        if (isOpen) {
          // closing: always remove any fullscreen/overlay state to keep page consistent
          formWrap.classList.remove('open');
          formWrap.classList.remove('fullscreen');
          document.body.classList.remove('overlay-open');
          formWrap.style.maxHeight = null;
        } else {
          formWrap.classList.add('open');
          // If the composer lives in the center feed (homepage), open inline without fullscreen
          if (!inCenter) {
            formWrap.classList.add('fullscreen');
            document.body.classList.add('overlay-open');
            // allow transition to settle then set large maxHeight
            setTimeout(() => {
              formWrap.style.maxHeight = '100vh';
            }, 60);
          } else {
            // inline open: ensure no fullscreen/overlay classes remain
            formWrap.classList.remove('fullscreen');
            document.body.classList.remove('overlay-open');
            // inline open: let the element expand naturally but set a comfortable max height
            // run after a tick so CSS transitions apply
            setTimeout(() => { formWrap.style.maxHeight = '80vh'; }, 10);
          }
          // focus the first input
          const first = formWrap.querySelector('input, textarea, select');
          if (first) first.focus();
        }
      });

      // Optional: close when pressing Escape
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && formWrap.classList.contains('open')) {
          formWrap.classList.remove('open');
          formWrap.classList.remove('fullscreen');
          document.body.classList.remove('overlay-open');
          formWrap.style.maxHeight = null;
        }
      });

      // Auto-open if the URL contains the hash
      if (window.location && window.location.hash === '#post-form-wrap' && formWrap) {
        // emulate toggle opening
        const inCenter = !!formWrap.closest('.center-feed');
        formWrap.classList.add('open');
        if (!inCenter) {
          formWrap.classList.add('fullscreen');
          document.body.classList.add('overlay-open');
          setTimeout(() => { formWrap.style.maxHeight = '100vh'; }, 60);
        } else {
          formWrap.style.maxHeight = '80vh';
        }
        const first = formWrap.querySelector('input, textarea, select'); if (first) first.focus();
      }

      // Intercept any link that points to #post-form-wrap and open the composer inline instead
      document.querySelectorAll('a[href$="#post-form-wrap"]').forEach(a => {
        a.addEventListener('click', (ev) => {
          // If the link points to another page (different pathname), allow navigation
          const url = new URL(a.href, window.location.href);
          if (url.pathname !== window.location.pathname) {
            return; // let browser navigate
          }
          ev.preventDefault();
          if (!formWrap) return; // nothing to open
          // open same as toggle
          const isOpen = formWrap.classList.contains('open');
          const inCenter = !!formWrap.closest('.center-feed');
          if (isOpen) {
            // close and clear fullscreen/overlay
            formWrap.classList.remove('open'); formWrap.classList.remove('fullscreen'); document.body.classList.remove('overlay-open'); formWrap.style.maxHeight = null;
          } else {
            formWrap.classList.add('open');
            if (!inCenter) {
              formWrap.classList.add('fullscreen');
              document.body.classList.add('overlay-open');
              setTimeout(()=>{ formWrap.style.maxHeight='100vh'; },60);
            } else {
              formWrap.classList.remove('fullscreen');
              document.body.classList.remove('overlay-open');
              setTimeout(()=>{ formWrap.style.maxHeight='80vh'; },10);
            }
            const first = formWrap.querySelector('input, textarea, select'); if (first) first.focus();
          }
        });
      });

      // Close button inside the form
      const closeBtn = formWrap.querySelector('.composer-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          formWrap.classList.remove('open');
          formWrap.classList.remove('fullscreen');
          document.body.classList.remove('overlay-open');
          formWrap.style.maxHeight = null;
        });
      }

      // Basic toolbar actions for the composer
      const toolbar = formWrap.querySelector('.composer-toolbar');
      const textarea = formWrap.querySelector('textarea');
      const previewBox = formWrap.querySelector('.composer-preview');
      if (toolbar && textarea) {
        toolbar.addEventListener('click', (e) => {
          const btn = e.target.closest('button[data-action]');
          if (!btn) return;
          const action = btn.getAttribute('data-action');
          const start = textarea.selectionStart;
          const end = textarea.selectionEnd;
          const selected = textarea.value.substring(start, end);
          if (action === 'bold') {
            const wrapped = `**${selected || 'bold text'}**`;
            textarea.setRangeText(wrapped, start, end, 'end');
            textarea.focus();
          } else if (action === 'italic') {
            const wrapped = `*${selected || 'italic text'}*`;
            textarea.setRangeText(wrapped, start, end, 'end');
            textarea.focus();
          } else if (action === 'underline') {
            const wrapped = `__${selected || 'underlined'}__`;
            textarea.setRangeText(wrapped, start, end, 'end');
            textarea.focus();
          } else if (action === 'link') {
            const url = prompt('Nhập URL:');
            if (url) {
              const wrapped = `[${selected || 'link text'}](${url})`;
              textarea.setRangeText(wrapped, start, end, 'end');
            }
          } else if (action === 'image') {
            // trigger file input if present
            const imgInput = formWrap.querySelector('input[type=file]');
            if (imgInput) imgInput.click();
          } else if (action === 'gif') {
            if (window.GifPicker) {
              window.GifPicker.open((url) => {
                const wrapped = `${selected || ''}${selected?'\n':''}${url}\n`;
                textarea.setRangeText(wrapped, start, end, 'end');
                textarea.focus();
              });
            } else {
              const url = prompt('Nhập URL ảnh GIF (.gif) hoặc link Giphy/Tenor:');
              if (url) {
                const wrapped = `${selected || ''}\n${url}\n`;
                textarea.setRangeText(wrapped, start, end, 'end');
                textarea.focus();
              }
            }
          } else if (action === 'emoji') {
            if (window.EmojiPicker) {
              window.EmojiPicker.open(function(e){
                const wrapped = `${selected || ''}${e}`;
                textarea.setRangeText(wrapped, start, end, 'end');
                textarea.focus();
              });
            } else {
              const emoji = prompt('Nhập emoji (ví dụ 😀😂🔥):');
              if (emoji) {
                const wrapped = `${selected || ''}${emoji}`;
                textarea.setRangeText(wrapped, start, end, 'end');
                textarea.focus();
              }
            }
          } else if (action === 'quote') {
            const wrapped = `> ${selected || 'quote text'}\n`;
            textarea.setRangeText(wrapped, start, end, 'end');
            textarea.focus();
          } else if (action === 'table') {
            const table = `| Col 1 | Col 2 |\n|---|---|\n| val | val |\n`;
            textarea.setRangeText(table, start, end, 'end');
            textarea.focus();
          } else if (action === 'preview') {
            if (previewBox.style.display === 'none') {
              // simple markdown-ish preview: convert **bold**, *italic*, `code`, [link](url) and > quote
              const raw = textarea.value
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*(.*?)\*/g, '<em>$1</em>')
                .replace(/`(.*?)`/g, '<code>$1</code>')
                .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank">$1</a>')
                .replace(/^>\s?(.*)$/gm, '<blockquote>$1</blockquote>')
                .replace(/\n/g, '<br/>');
              previewBox.innerHTML = raw;
              previewBox.style.display = 'block';
            } else {
              previewBox.style.display = 'none';
            }
          }
        });

        // If file input changes, show filename in attach label (optional)
        const fileInput = formWrap.querySelector('input[type=file]');
        if (fileInput) {
          fileInput.addEventListener('change', () => {
            const label = formWrap.querySelector('.composer-footer .attach span');
            if (label) {
              const files = Array.from(fileInput.files).map(f => f.name).join(', ');
              label.textContent = files || 'Đính kèm tệp';
            }
          });
        }
      }
    } catch (err) {
      console.error('Composer init error', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
