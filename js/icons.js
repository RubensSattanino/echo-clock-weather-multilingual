/*
 * Icone meteo (SVG disegnate a mano, nessuna dipendenza esterna).
 * Ogni icona usa un viewBox 64x64.
 */
(function () {
  var SUN = "#ffc83d", CLOUD = "#c9d4e3", CLOUD_LIGHT = "#dfe6f0", CLOUD_DARK = "#9fadc2",
      RAIN = "#5fb0ff", SNOW = "#ffffff", BOLT = "#ffd23d", MOON = "#e8e3c9";

  function svg(body) {
    return '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + body + "</svg>";
  }
  var sunRays = function (cx, cy, r1, r2, w) {
    var out = "";
    for (var i = 0; i < 8; i++) {
      var a = (Math.PI / 4) * i;
      out += '<line x1="' + (cx + Math.cos(a) * r1).toFixed(1) + '" y1="' + (cy + Math.sin(a) * r1).toFixed(1) +
             '" x2="' + (cx + Math.cos(a) * r2).toFixed(1) + '" y2="' + (cy + Math.sin(a) * r2).toFixed(1) +
             '" stroke="' + SUN + '" stroke-width="' + w + '" stroke-linecap="round"/>';
    }
    return out;
  };
  var cloudBig = function (fill) { return '<path d="M16 40h32a10 10 0 0 0 0-20 14 14 0 0 0-26.7 4.2A8 8 0 0 0 16 40z" fill="' + fill + '"/>'; };
  var cloudLow = function (fill) { return '<path d="M20 52h27a10 10 0 0 0 0-20 13 13 0 0 0-24.8 4A8 8 0 0 0 20 52z" fill="' + fill + '"/>'; };
  var smallSun = '<circle cx="23" cy="22" r="9" fill="' + SUN + '"/>' + sunRays(23, 22, 13, 17, 3.2);
  var smallMoon = '<path d="M30 10a12 12 0 1 0 8 19 10 10 0 0 1-8-19z" fill="' + MOON + '"/>';
  var drops = function (n) {
    var xs = n === 2 ? [27, 39] : [22, 32, 42], out = "";
    xs.forEach(function (x) { out += '<line x1="' + x + '" y1="46" x2="' + (x - 3) + '" y2="55" stroke="' + RAIN + '" stroke-width="3.5" stroke-linecap="round"/>'; });
    return out;
  };
  var flakes = '<g fill="' + SNOW + '"><circle cx="22" cy="49" r="3"/><circle cx="32" cy="54" r="3"/><circle cx="42" cy="49" r="3"/></g>';

  window.ICONS = {
    "clear-day": svg('<circle cx="32" cy="32" r="12" fill="' + SUN + '"/>' + sunRays(32, 32, 18, 25, 4)),
    "clear-night": svg('<path d="M36 10a20 20 0 1 0 16 31 17 17 0 0 1-16-31z" fill="' + MOON + '"/>'),
    "partly-day": svg(smallSun + cloudLow(CLOUD_LIGHT)),
    "partly-night": svg(smallMoon + cloudLow(CLOUD_LIGHT)),
    "cloudy": svg('<path d="M14 46h34a11 11 0 0 0 0-22 15 15 0 0 0-28.6 4.5A9 9 0 0 0 14 46z" fill="' + CLOUD + '"/>'),
    "fog": svg(cloudBig(CLOUD) + '<g stroke="' + CLOUD_DARK + '" stroke-width="3.5" stroke-linecap="round"><line x1="14" y1="47" x2="50" y2="47"/><line x1="18" y1="54" x2="46" y2="54"/></g>'),
    "drizzle": svg(cloudBig(CLOUD) + drops(2)),
    "rain": svg(cloudBig("#aab8cb") + drops(3)),
    "showers-day": svg('<circle cx="21" cy="17" r="8" fill="' + SUN + '"/>' + '<path d="M18 40h28a9 9 0 0 0 0-18 12 12 0 0 0-23 3.8A7 7 0 0 0 18 40z" fill="' + CLOUD + '"/>' + drops(2)),
    "showers-night": svg('<path d="M26 6a10 10 0 1 0 7 16 8.5 8.5 0 0 1-7-16z" fill="' + MOON + '"/>' + '<path d="M18 40h28a9 9 0 0 0 0-18 12 12 0 0 0-23 3.8A7 7 0 0 0 18 40z" fill="' + CLOUD + '"/>' + drops(2)),
    "snow": svg(cloudBig(CLOUD) + flakes),
    "thunder": svg(cloudBig(CLOUD_DARK) + '<path d="M33 40l-7 11h6l-3 9 10-13h-6l4-7z" fill="' + BOLT + '"/>')
  };

  /* Codice meteo WMO (Open-Meteo) -> nome icona */
  window.iconFor = function (code, isDay) {
    var d = isDay !== false;
    if (code === 0 || code === 1) return d ? "clear-day" : "clear-night";
    if (code === 2) return d ? "partly-day" : "partly-night";
    if (code === 3) return "cloudy";
    if (code === 45 || code === 48) return "fog";
    if (code >= 51 && code <= 57) return "drizzle";
    if ((code >= 61 && code <= 67)) return "rain";
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
    if (code >= 80 && code <= 82) return d ? "showers-day" : "showers-night";
    if (code >= 95) return "thunder";
    return "cloudy";
  };
})();
