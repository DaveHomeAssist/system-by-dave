/* Apply a saved System by Dave theme before the first paint.
   Does nothing when no choice is stored, so the page's own default stays. */
(function () {
  try {
    var theme = localStorage.getItem('sbd-theme');
    if (theme === 'dark' || theme === 'light') document.documentElement.dataset.theme = theme;
  } catch (error) {}
}());
