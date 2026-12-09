/* global TrelloPowerUp, BulkParse */
var t = TrelloPowerUp.iframe();
var mode = 'two';
var current = { items: [], warnings: [] };
var busy = false;

var $ = function (id) { return document.getElementById(id); };

function esc(s) {
  return String(s).replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
  });
}

function setMode(m) {
  mode = m;
  $('tab-two').classList.toggle('active', m === 'two');
  $('tab-mixed').classList.toggle('active', m === 'mixed');
  $('mode-two').classList.toggle('hidden', m !== 'two');
  $('mode-mixed').classList.toggle('hidden', m !== 'mixed');
  refresh();
}

function refresh() {
  if (busy) return;
  current = mode === 'two'
    ? BulkParse.parseTwoFields($('links').value, $('names').value)
    : BulkParse.parseMixed($('mixed').value);

  var bad = current.items.filter(function (i) { return !i.valid; }).length;
  var warns = current.warnings.slice();
  if (bad) warns.push(bad + ' dòng không phải link hợp lệ (đánh dấu đỏ) sẽ bị bỏ qua.');
  $('warnings').innerHTML = warns.map(function (w) { return '<div class="warn">' + esc(w) + '</div>'; }).join('');

  if (!current.items.length) { $('preview').innerHTML = ''; }
  else {
    $('preview').innerHTML = '<table><tr><th>#</th><th>Tên hiển thị</th><th>Link</th><th></th></tr>' +
      current.items.map(function (it, i) {
        return '<tr class="' + (it.valid ? '' : 'bad') + '"><td>' + (i + 1) + '</td><td>' +
          esc(it.name || it.url) + '</td><td class="url">' + esc(it.url) +
          '</td><td id="st-' + i + '"></td></tr>';
      }).join('') + '</table>';
  }
  var n = current.items.length - bad;
  $('attach').disabled = n === 0;
  $('attach').textContent = n ? 'Đính kèm ' + n + ' link' : 'Đính kèm';
  $('progress').textContent = '';
}

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

async function attachAll() {
  var list = current.items.map(function (it, i) { return { it: it, i: i }; })
    .filter(function (x) { return x.it.valid; });
  if (!list.length) return;
  busy = true;
  $('attach').disabled = true;
  var ok = 0, fail = 0;
  for (var k = 0; k < list.length; k++) {
    var x = list[k];
    $('progress').textContent = 'Đang đính kèm ' + (k + 1) + '/' + list.length + '…';
    try {
      await t.attach({ url: x.it.url, name: x.it.name || x.it.url });
      ok++;
      $('st-' + x.i).innerHTML = '<span class="status-ok">✓</span>';
    } catch (e) {
      fail++;
      $('st-' + x.i).innerHTML = '<span class="status-err" title="' + esc(e && e.message || e) + '">✗</span>';
    }
    await sleep(250); // tránh vượt giới hạn tốc độ của Trello
  }
  busy = false;
  $('progress').textContent = 'Xong: ' + ok + ' thành công' + (fail ? ', ' + fail + ' lỗi (dấu ✗)' : '') + '.';
  if (!fail) setTimeout(function () { t.closeModal(); }, 1200);
  else $('attach').disabled = false;
}

$('tab-two').onclick = function () { setMode('two'); };
$('tab-mixed').onclick = function () { setMode('mixed'); };
['links', 'names', 'mixed'].forEach(function (id) { $(id).addEventListener('input', refresh); });
$('attach').onclick = attachAll;
refresh();
