(function () {
      var input = document.getElementById('heroSearchInput');
      var btn = document.getElementById('heroSearchBtn');
      if (!input || !btn) return;
      function goSearch() {
        window.AppAPI.navigate('/search-results?q=' + encodeURIComponent(input.value.trim()));
      }
      btn.addEventListener('click', goSearch);
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); goSearch(); }
      });
    })();
