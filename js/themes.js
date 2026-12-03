/* Provocările lui Bubu — the list of themes.
   Every theme is one file in js/themes/ (drawings, positions, sounds) plus one in
   css/themes/ (wall, window, shelf, table). To add a theme: copy one of them,
   change it, and add the two files to index.html. The teacher screen shows the
   themes in the order their files are loaded. */

const Themes = (() => {
  const list = [];
  return {
    list,
    register(theme) { list.push(theme); },
    get(id) { return list.find((t) => t.id === id) || list[0]; },
  };
})();
