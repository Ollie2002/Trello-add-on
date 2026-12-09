// Logic tách link / tên — dùng chung cho trình duyệt và để test bằng Node
(function (root) {
  function isUrl(s) {
    return /^(https?:\/\/|www\.)\S+$/i.test(s.trim());
  }
  function normUrl(s) {
    s = s.trim();
    return /^www\./i.test(s) ? 'https://' + s : s;
  }
  function lines(text) {
    return text.split(/\r?\n/).map(function (l) { return l.trim(); })
      .filter(function (l) { return l.length > 0; });
  }

  // Chế độ 1: 2 ô riêng, ghép theo thứ tự dòng
  function parseTwoFields(linkText, nameText) {
    var urls = lines(linkText), names = lines(nameText);
    var items = urls.map(function (u, i) {
      return { url: normUrl(u), name: names[i] || '', valid: isUrl(u) };
    });
    var warn = [];
    if (names.length !== urls.length) {
      warn.push('Số link (' + urls.length + ') và số tên (' + names.length + ') không bằng nhau. ' +
        (names.length < urls.length ? 'Link thiếu tên sẽ hiển thị bằng chính link.' : 'Các tên thừa sẽ bị bỏ qua.'));
    }
    return { items: items, warnings: warn };
  }

  // Chế độ 2: 1 ô xen kẽ. Nhận cả "link rồi tên" lẫn "tên rồi link"
  function parseMixed(text) {
    var items = [], warn = [];
    var pendingUrl = null, pendingName = null;
    lines(text).forEach(function (l) {
      if (isUrl(l)) {
        if (pendingUrl) items.push({ url: pendingUrl, name: '', valid: true });
        if (pendingName !== null) {
          items.push({ url: normUrl(l), name: pendingName, valid: true });
          pendingName = null; pendingUrl = null;
        } else {
          pendingUrl = normUrl(l);
        }
      } else {
        if (pendingUrl) {
          items.push({ url: pendingUrl, name: l, valid: true });
          pendingUrl = null;
        } else {
          if (pendingName !== null) warn.push('Dòng "' + pendingName + '" không có link đi kèm, đã bỏ qua.');
          pendingName = l;
        }
      }
    });
    if (pendingUrl) items.push({ url: pendingUrl, name: '', valid: true });
    if (pendingName !== null) warn.push('Dòng "' + pendingName + '" không có link đi kèm, đã bỏ qua.');
    return { items: items, warnings: warn };
  }

  var api = { parseTwoFields: parseTwoFields, parseMixed: parseMixed, isUrl: isUrl };
  if (typeof module !== 'undefined') module.exports = api; else root.BulkParse = api;
})(this);
