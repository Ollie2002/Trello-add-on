/* global TrelloPowerUp */
var ICON = new URL('./icon.svg', window.location.href).href;

TrelloPowerUp.initialize({
  'card-buttons': function (t) {
    return [{
      icon: ICON,
      text: 'Đính kèm nhiều link',
      callback: function (t) {
        return t.modal({
          url: './bulk.html',
          title: 'Đính kèm nhiều link cùng lúc',
          height: 560,
          fullscreen: false
        });
      }
    }];
  }
});
