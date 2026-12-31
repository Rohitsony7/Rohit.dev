// Runs before the page paints, so the accent never flashes.
// Each visit shows the next colour in turn; the first visit starts at random.
(function () {
  var order = ["violet", "emerald", "magenta", "lime"];
  var key = "rds-accent";
  var next;
  try {
    var last = localStorage.getItem(key);
    var i = order.indexOf(last);
    next = i < 0 ? order[Math.floor(Math.random() * order.length)] : order[(i + 1) % order.length];
    localStorage.setItem(key, next);
  } catch (e) {
    next = order[Math.floor(Math.random() * order.length)];
  }
  var q = /[?&]accent=(violet|emerald|magenta|lime)\b/.exec(location.search);
  if (q) next = q[1];
  document.documentElement.setAttribute("data-accent", next);
})();
