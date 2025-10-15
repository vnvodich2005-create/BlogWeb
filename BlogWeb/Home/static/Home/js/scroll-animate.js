(function(){
  function onVisible(entries, obs){
    entries.forEach(e=>{
      if(e.isIntersecting){
        e.target.classList.add('in');
        obs.unobserve(e.target);
      }
    });
  }
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(onVisible, {threshold: 0.12}) : null;
  document.addEventListener('DOMContentLoaded', function(){
    document.querySelectorAll('.reveal').forEach(function(el){
      if(io){ io.observe(el); }
      else { el.classList.add('in'); }
    });
  });
})();
