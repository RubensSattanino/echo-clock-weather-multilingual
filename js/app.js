/*
 * Echo Clock & Weather Multilingual – logica della pagina
 *
 * Idea e trucco dell'audio muto ripresi da scottphelps/echo-clock-and-weather
 * (https://github.com/scottphelps/echo-clock-and-weather). Codice riscritto.
 */
(function () {
  "use strict";

  var CFG = window.CONFIG || {};
  var I18N = window.I18N;
  var SETTINGS_KEY = "ecwm-settings";
  var CACHE_KEY = "ecwm-weather";
  var STALE_MINUTES = 60;

  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Archiviazione locale (può non essere disponibile) ---------- */

  function load(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignora */ }
  }
  function remove(key) {
    try { localStorage.removeItem(key); } catch (e) { /* ignora */ }
  }

  /* ---------- Impostazioni: config.js + scelte fatte sullo schermo ---------- */

  var LANGS = (CFG.languages || ["it", "en", "fr", "de"]).filter(function (l) { return I18N[l]; });
  if (!LANGS.length) LANGS = ["it"];

  function defaults() {
    return {
      language: LANGS.indexOf(CFG.defaultLanguage) >= 0 ? CFG.defaultLanguage : LANGS[0],
      showLogo: CFG.showLogo !== false,
      keepScreenOn: CFG.keepScreenOn !== false,
      v: 2,
      location: null,   // null = città di config.js; altrimenti { name, label, latitude, longitude, timezone }
      forecastDays: [3, 5, 7].indexOf(CFG.forecastDays) >= 0 ? CFG.forecastDays : 7
    };
  }

  // Versione delle impostazioni salvate: quando cambia un valore predefinito,
  // le scelte salvate con la versione precedente per quel valore vengono ignorate
  var SETTINGS_VERSION = 2;
  var stored = load(SETTINGS_KEY) || {};
  if (stored.v !== SETTINGS_VERSION) {
    delete stored.keepScreenOn;   // v2: "Schermo sempre acceso" ora è attivo di default
    stored.v = SETTINGS_VERSION;
  }
  var settings = Object.assign(defaults(), stored);

  // ?lang=en nell'indirizzo forza una lingua (utile con più pagine in MyPage)
  var urlLang = (new URLSearchParams(location.search).get("lang") || "").toLowerCase();
  if (LANGS.indexOf(urlLang) >= 0) settings.language = urlLang;
  if (LANGS.indexOf(settings.language) < 0) settings.language = LANGS[0];

  function persist() { save(SETTINGS_KEY, settings); }

  /* Città in uso: quella scelta sullo schermo oppure quella di config.js */
  function distanceKm(a, b, c, d) {
    var r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r;
    return Math.sqrt(x * x + y * y) * 6371;
  }

  function currentLocation() {
    var l = settings.location;
    // Una città a meno di 5 km da quella di config.js conta come la città predefinita
    if (l && typeof l.latitude === "number" && typeof l.longitude === "number" &&
        distanceKm(l.latitude, l.longitude, CFG.latitude, CFG.longitude) > 5) return l;
    return { name: CFG.city || "", countryCode: CFG.countryCode || "", latitude: CFG.latitude, longitude: CFG.longitude, timezone: CFG.timezone || "auto", isDefault: true };
  }

  /* Nome della città e del paese nella lingua attuale */
  function cityName(l) {
    return (l.names && l.names[settings.language]) || l.name || "";
  }
  function countryName(code) {
    try { return new Intl.DisplayNames([settings.language], { type: "region" }).of(code.toUpperCase()); }
    catch (e) { return ""; }
  }
  function cityLabel(l) {
    var country = l.countryCode ? countryName(l.countryCode) : "";
    if (!l.countryCode && l.label) return l.label;   // città salvate con una versione precedente
    return cityName(l) + (country ? ", " + country : "");
  }
  function locationKey() {
    var l = currentLocation();
    return Number(l.latitude).toFixed(3) + "," + Number(l.longitude).toFixed(3);
  }

  function T() { return I18N[settings.language] || I18N.it; }
  function fmt(str, t) { return String(str).replace("{t}", t); }

  /* ---------- Orologio e data ---------- */

  var tz = CFG.timezone || undefined;

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* Ore e minuti di un istante, nel fuso dell'orologio */
  function hourMinute(d) {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
      return {
        h: parseInt(parts.filter(function (p) { return p.type === "hour"; })[0].value, 10),
        m: parseInt(parts.filter(function (p) { return p.type === "minute"; })[0].value, 10)
      };
    } catch (e) {
      return { h: d.getHours(), m: d.getMinutes() };
    }
  }

  /* Orario nel formato della lingua: 20:30 oppure 8:30 PM (inglese) */
  function formatHM(h, m) {
    if (T().hour12) return ((h % 12) || 12) + ":" + pad(m) + " " + (h < 12 ? "AM" : "PM");
    return pad(h) + ":" + pad(m);
  }

  function timeParts(d) { var x = hourMinute(d); return formatHM(x.h, x.m); }

  function capitalize(s) { return s ? s.charAt(0).toLocaleUpperCase(settings.language) + s.slice(1) : s; }

  function renderClock() {
    var now = new Date();
    var hm = hourMinute(now);
    if (T().hour12) {
      $("clock").innerHTML = ((hm.h % 12) || 12) + ":" + pad(hm.m) + '<span class="ampm">' + (hm.h < 12 ? "AM" : "PM") + "</span>";
    } else {
      $("clock").textContent = pad(hm.h) + ":" + pad(hm.m);
    }
    var dateStr;
    try {
      dateStr = new Intl.DateTimeFormat(settings.language, { timeZone: tz, weekday: "long", day: "numeric", month: "long" }).format(now);
    } catch (e) {
      dateStr = now.toDateString();
    }
    $("date").textContent = capitalize(dateStr);
  }

  function startClock() {
    renderClock();
    // Allinea l'aggiornamento all'inizio di ogni secondo
    setTimeout(function () { renderClock(); setInterval(renderClock, 1000); }, 1000 - (Date.now() % 1000));
  }

  /* ---------- Logo ---------- */

  var logoAvailable = !!CFG.logo;

  /* Nome della città sotto la data: compare solo se è stata scelta
     una città diversa da quella di config.js */
  function renderPlace() {
    var l = currentLocation();
    var label = cityLabel(l);
    $("place").hidden = !label;
    $("place-name").textContent = label;
    if (!l.isDefault) localizeCityName(l);
  }

  function renderLogo() {
    var img = $("logo");
    img.alt = CFG.name || "";
    img.hidden = !(logoAvailable && settings.showLogo);
  }

  function initLogo() {
    var img = $("logo");
    if (!CFG.logo) { logoAvailable = false; renderLogo(); return; }
    img.onload = function () { logoAvailable = true; renderLogo(); };
    img.onerror = function () { logoAvailable = false; renderLogo(); renderSettings(); };
    img.src = CFG.logo;
  }

  /* ---------- Meteo (Open-Meteo) ---------- */

  var weather = null;      // ultima risposta valida
  var fetchedAt = 0;       // quando è stata scaricata (ms)
  var lastError = false;
  var refreshTimer = null;

  function apiUrl() {
    var key = (CFG.openMeteoApiKey || "").trim();
    var host = key ? "https://customer-api.open-meteo.com" : "https://api.open-meteo.com";
    var params = {
      latitude: currentLocation().latitude,
      longitude: currentLocation().longitude,
      timezone: currentLocation().timezone || "auto",
      forecast_days: 8,
      current: "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,wind_direction_10m,is_day",
      hourly: "precipitation_probability,precipitation",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset",
      temperature_unit: CFG.temperatureUnit === "fahrenheit" ? "fahrenheit" : "celsius",
      wind_speed_unit: ["kmh", "ms", "mph", "kn"].indexOf(CFG.windSpeedUnit) >= 0 ? CFG.windSpeedUnit : "kmh"
    };
    if (key) params.apikey = key;
    var q = Object.keys(params).map(function (k) { return k + "=" + encodeURIComponent(params[k]); }).join("&");
    return host + "/v1/forecast?" + q;
  }

  function fetchWeather() {
    clearTimeout(refreshTimer);
    fetch(apiUrl(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (data) {
        if (!data || !data.current || !data.daily) throw new Error("dati incompleti");
        weather = data;
        fetchedAt = Date.now();
        lastError = false;
        save(CACHE_KEY, { data: data, fetchedAt: fetchedAt, loc: locationKey() });
        renderWeather();
        refreshTimer = setTimeout(fetchWeather, Math.max(5, CFG.refreshMinutes || 15) * 60000);
      })
      .catch(function () {
        lastError = true;
        renderWeather();
        refreshTimer = setTimeout(fetchWeather, 2 * 60000);   // nuovo tentativo tra 2 minuti
      });
  }

  function windUnitLabel() {
    return { kmh: "km/h", ms: "m/s", mph: "mph", kn: "kn" }[CFG.windSpeedUnit] || "km/h";
  }

  function windDir(deg) {
    if (typeof deg !== "number") return "";
    return T().windDirs[Math.round(deg / 45) % 8];
  }

  /* "2026-12-18T07:58" -> "07:58" oppure "7:58 AM" */
  function hhmm(isoLocal) {
    if (!isoLocal) return "";
    var s = String(isoLocal);
    return formatHM(parseInt(s.slice(11, 13), 10), parseInt(s.slice(14, 16), 10));
  }

  function round(n) { return Math.round(n); }

  /* Testo "smette / inizia a piovere" dalle previsioni orarie */
  function rainNote() {
    var h = weather.hourly, c = weather.current;
    if (!h || !h.time || !h.precipitation) return "";
    var start = 0;
    while (start < h.time.length && h.time[start] <= c.time) start++;
    var wet = function (i) { return (h.precipitation[i] || 0) >= 0.2 || (h.precipitation_probability && (h.precipitation_probability[i] || 0) >= 60); };
    var dry = function (i) { return (h.precipitation[i] || 0) < 0.1 && (!h.precipitation_probability || (h.precipitation_probability[i] || 0) < 40); };
    var raining = (c.precipitation || 0) > 0 || (c.weather_code >= 51 && c.weather_code <= 67) || (c.weather_code >= 80 && c.weather_code <= 82) || c.weather_code >= 95;
    var end = Math.min(h.time.length, start + 12);
    var i;
    if (raining) {
      for (i = start; i < end; i++) if (dry(i)) return fmt(T().rainStops, hhmm(h.time[i]));
      return T().rainContinues;
    }
    for (i = start; i < end; i++) if (wet(i)) return fmt(T().rainStarts, hhmm(h.time[i]));
    return "";
  }

  var DROP = '<svg class="drop" viewBox="0 0 12 16" aria-hidden="true"><path d="M6 0C6 0 0 7.2 0 10.5a6 6 0 0 0 12 0C12 7.2 6 0 6 0z" fill="#5fb0ff"/></svg>';

  /* Indice di "oggi" (nel fuso dell'hotel) nelle date della previsione */
  function todayIndex(dates) {
    var today;
    try {
      var wtz = (weather && weather.timezone) || tz;
      today = new Intl.DateTimeFormat("en-CA", { timeZone: wtz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    } catch (e) {
      var n = new Date();
      today = n.getFullYear() + "-" + pad(n.getMonth() + 1) + "-" + pad(n.getDate());
    }
    var idx = dates.indexOf(today);
    return idx > 0 ? idx : 0;
  }

  function dayLabel(dateStr, lang) {
    // Le date di Open-Meteo sono già nel fuso dell'hotel: le leggiamo come UTC per non spostarle
    var d = new Date(dateStr + "T12:00:00Z");
    var name = new Intl.DateTimeFormat(lang, { weekday: "short", timeZone: "UTC" }).format(d).replace(/\.$/, "");
    return { name: capitalize(name), num: d.getUTCDate() };
  }

  function renderWeather() {
    var t = T();
    var credit = t.dataBy + ": Open-Meteo";

    if (!weather) {
      $("now-desc").textContent = lastError ? t.error : t.loading;
      $("credit").textContent = credit;
      return;
    }

    var c = weather.current, d = weather.daily;
    var first = todayIndex(d.time);   // dopo mezzanotte salta il giorno passato

    // Meteo attuale
    $("now-icon").innerHTML = window.ICONS[window.iconFor(c.weather_code, c.is_day === 1)];
    $("now-temp").textContent = round(c.temperature_2m);
    $("now-desc").textContent = t.weather[c.weather_code] || "";
    $("now-hl").innerHTML =
      t.max + " <b>" + round(d.temperature_2m_max[first]) + "°</b> · " +
      t.min + " <b>" + round(d.temperature_2m_min[first]) + "°</b> · " +
      t.feelsLike + " " + round(c.apparent_temperature) + "°";

    $("chip-wind").textContent = t.wind + " " + windDir(c.wind_direction_10m) + " " + round(c.wind_speed_10m) + " " + windUnitLabel();
    $("chip-wind").hidden = false;
    $("chip-hum").textContent = t.humidity + " " + round(c.relative_humidity_2m) + "%";
    $("chip-hum").hidden = false;
    $("chip-sun").textContent = t.sunrise + " " + hhmm(d.sunrise[first]) + " · " + t.sunset + " " + hhmm(d.sunset[first]);
    $("chip-sun").hidden = false;

    var note = rainNote();
    $("rain-note").textContent = note;
    $("rain-note").hidden = !note;

    // Prossimi giorni
    var n = Math.min(settings.forecastDays, d.time.length - first);
    var html = "";
    for (var k = 0; k < n; k++) {
      var i = first + k;
      var lbl = dayLabel(d.time[i], settings.language);
      var pop = d.precipitation_probability_max ? d.precipitation_probability_max[i] : null;
      html +=
        '<div class="day' + (k === 0 ? " today" : "") + '">' +
          '<div class="day-name">' + (k === 0 ? t.today : lbl.name) + "</div>" +
          '<div class="day-date">' + (k === 0 ? lbl.name + " " + lbl.num : lbl.num) + "</div>" +
          '<div class="day-icon">' + window.ICONS[window.iconFor(d.weather_code[i], true)] + "</div>" +
          '<div class="day-temps"><span class="max">' + round(d.temperature_2m_max[i]) + '°</span><span class="min">' + round(d.temperature_2m_min[i]) + "°</span></div>" +
          '<div class="day-pop">' + (pop !== null && pop >= 10 ? DROP + pop + "%" : "") + "</div>" +
        "</div>";
    }
    var days = $("days");
    days.className = "days n" + n;
    days.style.gridTemplateColumns = "repeat(" + n + ", 1fr)";
    days.innerHTML = html;

    // Piè di pagina: fonte e ora dell'ultimo aggiornamento
    var updated = timeParts(new Date(fetchedAt));
    var stale = Date.now() - fetchedAt > STALE_MINUTES * 60000;
    credit += " · " + fmt(stale ? t.staleAt : t.updatedAt, updated);
    $("credit").textContent = credit;
  }

  /* ---------- Lingua ---------- */

  function setLanguage(lang) {
    if (LANGS.indexOf(lang) < 0) return;
    settings.language = lang;
    persist();
    applyLanguage();
  }

  function applyLanguage() {
    document.documentElement.lang = settings.language;
    document.title = CFG.name || "Meteo";
    renderLangButtons();
    renderClock();
    renderPlace();
    renderWeather();
    renderSettings();
  }

  function renderLangButtons() {
    var box = $("langs");
    box.hidden = CFG.showLanguageButtons === false || LANGS.length < 2;
    box.innerHTML = "";
    LANGS.forEach(function (l) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = I18N[l].label;
      b.className = l === settings.language ? "on" : "";
      b.onclick = function (e) { e.stopPropagation(); setLanguage(l); };
      box.appendChild(b);
    });
  }

  /* ---------- Impostazioni sullo schermo ---------- */

  function renderSettings() {
    var t = T();
    $("set-title").textContent = t.settings;
    $("pin-label").textContent = t.enterPin;
    $("pin-error").textContent = t.wrongPin;
    $("pin-ok").textContent = t.ok;
    $("set-lang-label").textContent = t.language;
    $("set-logo-label").textContent = t.showLogo;
    $("set-days-label").textContent = t.forecastDays;
    $("set-awake-label").textContent = t.keepScreenOn;
    $("set-city-label").textContent = t.city;
    $("set-city-name").textContent = cityName(currentLocation());
    $("set-city-change").textContent = t.change;
    $("city-input").placeholder = t.citySearch;
    $("city-go").textContent = t.search;
    $("city-default").textContent = t.defaultCity + (CFG.city ? " (" + CFG.city + ")" : "");
    $("city-default").hidden = !!currentLocation().isDefault;
    $("set-awake").setAttribute("aria-checked", settings.keepScreenOn ? "true" : "false");
    $("set-full").textContent = t.fullscreen;
    $("set-reset").textContent = t.reset;
    $("set-close").textContent = t.close;
    $("gear").setAttribute("aria-label", t.settings);

    var langs = $("set-langs");
    langs.innerHTML = "";
    LANGS.forEach(function (l) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = I18N[l].label;
      b.className = l === settings.language ? "on" : "";
      b.onclick = function () { setLanguage(l); };
      langs.appendChild(b);
    });

    var sw = $("set-logo");
    sw.setAttribute("aria-checked", settings.showLogo ? "true" : "false");
    $("set-logo-hint").textContent = t.logoMissing;
    $("set-logo-hint").hidden = logoAvailable;

    var days = $("set-days");
    days.innerHTML = "";
    [3, 5, 7].forEach(function (n) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = n;
      b.className = n === settings.forecastDays ? "on" : "";
      b.onclick = function () { settings.forecastDays = n; persist(); renderSettings(); renderWeather(); };
      days.appendChild(b);
    });
  }

  function openSettings() {
    var pin = String(CFG.settingsPin || "").trim();
    $("settings").hidden = false;
    $("pin-error").hidden = true;
    $("pin-input").value = "";
    $("pin-step").hidden = !pin;
    $("set-body").hidden = !!pin;
    closeCityPanel();
    renderSettings();
    if (pin) setTimeout(function () { $("pin-input").focus(); }, 50);
  }

  function checkPin() {
    if ($("pin-input").value.trim() === String(CFG.settingsPin).trim()) {
      $("pin-step").hidden = true;
      $("set-body").hidden = false;
    } else {
      $("pin-error").hidden = false;
      $("pin-input").value = "";
    }
  }

  function closeSettings() { $("settings").hidden = true; }

  function goFullscreen() {
    var el = document.documentElement;
    var req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) { try { req.call(el); } catch (e) { /* ignora */ } }
  }

  function initSettings() {
    $("gear").onclick = function (e) { e.stopPropagation(); openSettings(); };
    $("set-close").onclick = closeSettings;
    $("settings").onclick = function (e) { if (e.target === $("settings")) closeSettings(); };
    $("pin-ok").onclick = checkPin;
    $("pin-input").onkeydown = function (e) { if (e.key === "Enter") checkPin(); };
    $("set-logo").onclick = function () {
      settings.showLogo = !settings.showLogo;
      persist();
      renderLogo();
      renderSettings();
    };
    $("set-awake").onclick = function () {
      settings.keepScreenOn = !settings.keepScreenOn;
      persist();
      renderSettings();
      applyKeepAwake();
    };
    $("set-full").onclick = goFullscreen;
    $("set-city-change").onclick = function () {
      var panel = $("city-panel");
      if (panel.hidden) { panel.hidden = false; $("city-input").value = ""; $("city-input").focus(); }
      else closeCityPanel();
    };
    $("city-go").onclick = searchCity;
    $("city-input").onkeydown = function (e) { if (e.key === "Enter") searchCity(); };
    $("city-default").onclick = function () { changeLocation(null); closeCityPanel(); };
    $("set-reset").onclick = function () {
      var hadCustomCity = !!settings.location;
      remove(SETTINGS_KEY);
      settings = defaults();
      renderLogo();
      applyKeepAwake();
      closeCityPanel();
      if (hadCustomCity) changeLocation(null);
      applyLanguage();
    };
  }

  /* ---------- Cambio città (geocoding di Open-Meteo) ---------- */

  function closeCityPanel() {
    $("city-panel").hidden = true;
    $("city-results").innerHTML = "";
    $("city-msg").hidden = true;
  }

  function cityMessage(text) {
    $("city-msg").textContent = text;
    $("city-msg").hidden = !text;
  }

  function searchCity() {
    var q = $("city-input").value.trim();
    if (q.length < 2) return;
    var key = (CFG.openMeteoApiKey || "").trim();
    var host = key ? "https://customer-geocoding-api.open-meteo.com" : "https://geocoding-api.open-meteo.com";
    var url = host + "/v1/search?count=6&format=json&language=" + encodeURIComponent(settings.language) +
              "&name=" + encodeURIComponent(q) + (key ? "&apikey=" + encodeURIComponent(key) : "");
    cityMessage("");
    $("city-results").innerHTML = "";
    fetch(url)
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (data) {
        var list = (data && data.results) || [];
        if (!list.length) { cityMessage(T().noResults); return; }
        var box = $("city-results");
        list.forEach(function (c) {
          var detail = [c.admin1, c.country].filter(function (x, i, a) { return x && a.indexOf(x) === i && x !== c.name; }).join(", ");
          var b = document.createElement("button");
          b.type = "button";
          b.textContent = c.name;
          if (detail) { var sm = document.createElement("small"); sm.textContent = detail; b.appendChild(sm); }
          b.onclick = function () {
            var names = {};
            names[settings.language] = c.name;
            changeLocation({
              id: c.id,
              name: c.name,
              names: names,
              countryCode: c.country_code || "",
              latitude: c.latitude,
              longitude: c.longitude,
              timezone: c.timezone || "auto"
            });
            closeCityPanel();
          };
          box.appendChild(b);
        });
      })
      .catch(function () { cityMessage(T().searchError); });
  }

  /* Nome della città nella lingua attuale (es. Parigi / Paris / Paris), chiesto
     una volta sola a Open-Meteo e poi salvato */
  var localizing = {};
  function localizeCityName(l) {
    var lang = settings.language;
    if (!l.id || (l.names && l.names[lang]) || localizing[l.id + lang]) return;
    localizing[l.id + lang] = true;
    var key = (CFG.openMeteoApiKey || "").trim();
    var host = key ? "https://customer-geocoding-api.open-meteo.com" : "https://geocoding-api.open-meteo.com";
    fetch(host + "/v1/get?id=" + encodeURIComponent(l.id) + "&language=" + encodeURIComponent(lang) + (key ? "&apikey=" + encodeURIComponent(key) : ""))
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (c) {
        if (!c || !c.name || settings.location !== l) return;
        l.names = l.names || {};
        l.names[lang] = c.name;
        persist();
        renderPlace();
        renderSettings();
      })
      .catch(function () { /* resta il nome già salvato */ });
  }

  /* Imposta una nuova città (null = torna a quella di config.js) e ricarica il meteo */
  function changeLocation(loc) {
    if (loc && distanceKm(loc.latitude, loc.longitude, CFG.latitude, CFG.longitude) <= 5) loc = null;
    settings.location = loc;
    persist();
    weather = null;
    fetchedAt = 0;
    remove(CACHE_KEY);
    $("days").innerHTML = "";
    $("now-icon").innerHTML = "";
    $("now-temp").textContent = "--";
    $("now-hl").textContent = "";
    ["chip-wind", "chip-hum", "chip-sun", "rain-note"].forEach(function (id) { $(id).hidden = true; });
    renderPlace();
    renderSettings();
    renderWeather();
    fetchWeather();
  }

  /* ---------- Schermo sempre acceso (facoltativo) ---------- */
  /*
   * L'Echo Show torna alla schermata iniziale dopo circa 10 minuti senza
   * attività. Con "Schermo sempre acceso" la pagina riproduce in loop un video
   * a tutto schermo, quasi invisibile e senza traccia audio, così risulta "in
   * uso" senza occupare l'altoparlante. Chiede anche il Wake Lock, se supportato.
   */

  var video = null, lock = null, retryTimer = null;

  function tryPlay() {
    if (!settings.keepScreenOn || !video || !video.paused) return;
    try {
      var p = video.play();
      if (p && typeof p.catch === "function") p.catch(function () { /* riprova al prossimo tocco o controllo */ });
    } catch (e) { /* ignora */ }
  }

  function wakeLock() {
    if (!settings.keepScreenOn || (lock && !lock.released) || !navigator.wakeLock) return;
    navigator.wakeLock.request("screen").then(function (l) {
      if (settings.keepScreenOn) lock = l; else l.release();
    }).catch(function () { /* non supportato */ });
  }

  function applyKeepAwake() {
    if (!video) return;
    clearTimeout(retryTimer);
    video.hidden = !settings.keepScreenOn;
    if (settings.keepScreenOn) {
      if (!video.getAttribute("src")) video.src = "assets/background.mp4";
      tryPlay();
      wakeLock();
    } else {
      video.pause();
      if (lock) { lock.release(); lock = null; }
    }
  }

  function initKeepAwake() {
    video = $("keep-awake-video");
    video.muted = true;

    // Al primo tocco: schermo intero (e video, se il browser lo aveva bloccato)
    document.addEventListener("pointerdown", function () {
      tryPlay();
      if (!document.fullscreenElement && !document.webkitFullscreenElement) goFullscreen();
    });

    // Se il video si interrompe (es. dopo un comando vocale), riparte da solo
    video.addEventListener("pause", function () { clearTimeout(retryTimer); retryTimer = setTimeout(tryPlay, 1500); });
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") { wakeLock(); tryPlay(); }
    });
    setInterval(function () { wakeLock(); tryPlay(); }, 60000);

    applyKeepAwake();
  }

  /* ---------- Avvio ---------- */

  function init() {
    var cached = load(CACHE_KEY);
    if (cached && cached.data && cached.data.current && (cached.loc || locationKey()) === locationKey()) {
      weather = cached.data;
      fetchedAt = cached.fetchedAt || 0;
    }
    initLogo();
    initSettings();
    startClock();
    applyLanguage();
    renderLogo();
    renderPlace();
    fetchWeather();
    initKeepAwake();
    // Aggiorna ogni minuto le scritte che dipendono dall'ora (es. "dati non aggiornati")
    setInterval(function () { if (weather) renderWeather(); }, 60000);
  }

  init();
})();
