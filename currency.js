(function () {
  fetch('https://open.er-api.com/v6/latest/BRL')
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var rate = data.rates && data.rates['USD'];
      if (!rate) return;
      injectUSD(rate);
    })
    .catch(function () {});

  function injectUSD(rate) {
    var walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      null,
      false
    );

    var nodes = [];
    var n;
    while ((n = walker.nextNode())) {
      if (/R\$\s*[\d]/.test(n.textContent)) nodes.push(n);
    }

    nodes.forEach(function (textNode) {
      // Skip nodes inside <script>, <style>, <noscript>
      var el = textNode.parentElement;
      while (el) {
        var tag = el.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return;
        el = el.parentElement;
      }

      // Skip if USD conversion already added next to this node
      var next = textNode.nextSibling;
      if (next && next.className === 'usd-conv') return;

      var match = textNode.textContent.match(/R\$\s*([\d.]+(?:,\d{2})?)/);
      if (!match) return;

      var raw = match[1].replace(/\./g, '').replace(',', '.');
      var brl = parseFloat(raw);
      if (isNaN(brl) || brl <= 0) return;

      var usd = Math.round(brl * rate);

      var span = document.createElement('span');
      span.className = 'usd-conv';
      span.textContent = ' · US$ ' + usd.toLocaleString('en-US');
      span.style.cssText = 'font-size:0.6em;opacity:0.6;font-weight:400;letter-spacing:0;white-space:nowrap;vertical-align:middle;';

      textNode.parentNode.insertBefore(span, textNode.nextSibling);
    });
  }
})();
