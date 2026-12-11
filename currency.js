(function () {
  var SA = ['BR','AR','CL','CO','PE','VE','EC','BO','PY','UY','GY','SR','GF','FK','SV','GT','HN','MX','NI','CR','PA','CU','DO','HT','JM','TT','BB','LC','VC','AG','DM','GD','KN'];
  var EU = ['AL','AD','AT','BY','BE','BA','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT','XK','LV','LI','LT','LU','MK','MT','MD','MC','ME','NL','NO','PL','PT','RO','RU','SM','RS','SK','SI','ES','SE','CH','UA','GB','VA','MK','GE','AM','AZ'];

  function applyConversion(rate, symbol) {
    document.querySelectorAll('.info-label').forEach(function (label) {
      if (label.textContent.trim() !== 'Price') return;
      var valueEl = label.nextElementSibling;
      if (!valueEl) return;
      var firstNode = valueEl.childNodes[0];
      if (!firstNode) return;
      var text = firstNode.textContent || '';
      var match = text.match(/R\$\s*([\d.,]+)/);
      if (!match) return;
      var raw = match[1].replace(/\./g, '').replace(',', '.');
      var brl = parseFloat(raw);
      if (isNaN(brl)) return;
      var converted = Math.round(brl * rate);
      var formatted = converted.toLocaleString('en-US');
      firstNode.textContent = symbol + ' ' + formatted + ' ';
    });
  }

  fetch('https://ipapi.co/json/')
    .then(function (r) { return r.json(); })
    .then(function (geo) {
      var cc = (geo.country_code || '').toUpperCase();
      if (SA.indexOf(cc) !== -1) return; // already BRL
      var currency = EU.indexOf(cc) !== -1 ? 'EUR' : 'USD';
      var symbol   = currency === 'EUR' ? '€' : 'US$';
      return fetch('https://open.er-api.com/v6/latest/BRL')
        .then(function (r) { return r.json(); })
        .then(function (data) {
          var rate = data.rates && data.rates[currency];
          if (!rate) return;
          applyConversion(rate, symbol);
        });
    })
    .catch(function () {});
})();
