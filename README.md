# Echo Clock & Weather Multilingual

A full-screen clock and weather display for the **Amazon Echo Show**, in **Italian, English, French and German**. Built for **Hotel Parigi in Bordighera**, Italy.

**Live site:** [hotel-parigi-weather-display.netlify.app](https://hotel-parigi-weather-display.netlify.app)

![Italian screen](docs/screenshot-it.jpg)

This project is based on **[scottphelps/echo-clock-and-weather](https://github.com/scottphelps/echo-clock-and-weather)**. The idea and the approach come from there: a web page opened in the Echo Show's browser that can be kept on screen by a looping silent MP3. The code in this version was rewritten from scratch. Compared with the original it adds:

- **4 languages** (IT, EN, FR, DE), switched with one tap on the screen;
- a **3, 5 or 7-day forecast**;
- support for **any location in the world**: you set latitude and longitude, or pick a city from the on-screen settings; no US ZIP code needed;
- a **customizable logo**: just replace one image;
- on-screen settings, with an optional PIN;
- a **"Keep the screen always on"** setting, on by default;
- an optional **internet radio** that plays while the weather stays on screen.

---

## Contents

- [Features](#features)
- [File structure](#file-structure)
- [Configuration](#configuration)
- [Changing or removing the logo](#changing-or-removing-the-logo)
- [Languages](#languages)
- [Publishing the page online](#publishing-the-page-online)
- [Opening the page on the Echo Show](#opening-the-page-on-the-echo-show)
- [Radio](#radio)
- [On-screen settings](#on-screen-settings)
- [Weather data license (important)](#weather-data-license-important)
- [Known limitations](#known-limitations)
- [Credits and license](#credits-and-license)

---

## Features

- Large clock and date in the selected language
- Current weather: icon (day or night), temperature, description, high and low, feels-like temperature
- Wind with direction, humidity, sunrise and sunset times
- "Rain should stop / is expected around …" note, worked out from the hourly forecast
- **7-day** forecast (or 3 or 5) with icon, high and low, and chance of rain
- **IT / EN / FR / DE** buttons for guests, bottom right
- City can be changed from the on-screen settings (search by name)
- Optional property logo
- "Keep the screen always on" setting (on by default, can be turned off)
- Optional internet radio, with search by name or genre, volume and a play/pause button at the bottom of the screen
- Updates automatically every 15 minutes. If the connection drops, the last data stays on screen with the time it was updated
- Fits the Echo Show 8, 11, 15 and 21, including portrait orientation
- No tracking, no accounts, no external libraries

| English | French | German |
|---|---|---|
| ![EN](docs/screenshot-en.jpg) | ![FR](docs/screenshot-fr.jpg) | ![DE](docs/screenshot-de.jpg) |

## File structure

```
echo-clock-weather-multilingual/
├── index.html          page structure
├── config.js           ← the only file you need to edit
├── css/
│   └── style.css       styling
├── js/
│   ├── app.js          clock, weather, settings, radio, keep-screen-on option
│   ├── i18n.js         translations (IT, EN, FR, DE)
│   └── icons.js        SVG weather icons
├── assets/
│   ├── logo.png        logo (optional: if it is missing, nothing is shown)
│   └── silent.mp3      1-second silent audio used by "Keep the screen always on"
└── docs/               README images
```

It is all plain HTML, CSS and JavaScript: nothing to install or build.

## Configuration

Everything is set in **`config.js`**:

| Option | Example | Description |
|---|---|---|
| `name` | `"Hotel Parigi – Bordighera"` | Page title and logo alt text |
| `city` | `"Bordighera"` | Name of the default city |
| `countryCode` | `"IT"` | Country of the default city (two-letter code); its name is translated into each language |
| `latitude`, `longitude` | `43.78`, `7.665` | Default location for the weather (copy it from Google Maps) |
| `timezone` | `"Europe/Rome"` | Time zone for the clock and the default city's forecast |
| `languages` | `["it","en","fr","de"]` | Available languages, in display order |
| `defaultLanguage` | `"it"` | Language on start-up |
| `showLanguageButtons` | `true` | Show the language buttons on screen |
| `logo` | `"assets/logo.png"` | Path to the logo (`""` = no logo) |
| `showLogo` | `true` | Logo visible on start-up |
| `keepScreenOn` | `true` | Keep the screen always on with the silent audio ([see below](#keeping-the-screen-on)) |
| `radio` | `true` | Show the radio in the settings (`false` = no radio) |
| `forecastDays` | `7` | Forecast days: `3`, `5` or `7` |
| `temperatureUnit` | `"celsius"` | `"celsius"` or `"fahrenheit"` |
| `windSpeedUnit` | `"kmh"` | `"kmh"`, `"ms"`, `"mph"` or `"kn"` |
| `refreshMinutes` | `15` | How often to update the weather, in minutes |
| `settingsPin` | `""` | PIN to open the settings (`""` = no PIN) |
| `openMeteoApiKey` | `""` | Key for commercial use of Open-Meteo ([see below](#weather-data-license-important)) |

Language, city, logo, keep-screen-on and number of days can also be changed on the screen. Choices made there override `config.js` and are saved on the Echo.

## Changing or removing the logo

- **To change it**: replace `assets/logo.png` with the new image, keeping the same file name, and reload the site. A **white PNG with a transparent background**, at least 600 px wide, works best on the dark background.
- **To remove it completely**: delete `assets/logo.png`, or set `logo: ""` in `config.js`. If the image is missing, the page shows nothing in its place.
- **To hide it from the screen**: Settings → *Show the logo* → off. If the file is missing, the settings show the warning "No logo image found".

![Without logo](docs/screenshot-no-logo.jpg)

## Languages

Guests switch language by tapping **IT · EN · FR · DE** at the bottom right. You can also force a language in the address, for example `https://your-site.netlify.app/?lang=de`.

**To add a language** (for example Spanish):

1. in `js/i18n.js`, copy the `en: { … }` block, rename it `es` and translate the texts;
2. in `config.js`, add `"es"` to `languages`.

Day and month names are translated automatically by the browser, and so are country names (for example "Paris, France" in English, "Parigi, Francia" in Italian, "Paris, Frankreich" in German).

**Time format:** English uses the 12-hour clock with AM/PM (8:30 PM); Italian, French and German use the 24-hour clock (20:30, and "20:30 Uhr" in German sentences). To change it, set `hour12` to `true` or `false` in that language's block in `js/i18n.js`.

## Publishing the page online

The Echo Show needs to open the page from a web address. Two free options:

**Netlify Drop (the easiest)**

1. Create a free account at [netlify.com](https://www.netlify.com). Without an account the site is deleted after a short time.
2. Go to [app.netlify.com/drop](https://app.netlify.com/drop) and drag in the whole project folder.
3. Netlify gives you an address such as `https://something.netlify.app`. You can rename it in the site settings.
4. To update the site, drag the folder again into the site's *Deploys* section.

**GitHub Pages**

1. In the repository, go to *Settings → Pages*.
2. Under *Source* choose `Deploy from a branch`, branch `main`, folder `/ (root)`.
3. After a minute the page is at `https://<user>.github.io/echo-clock-weather-multilingual/`. On a free GitHub account, Pages only works if the repository is public.

## Opening the page on the Echo Show

1. On the Echo Show, open the **Silk** browser and go to the site's address.
2. Bookmark it in Silk so you can reopen it with one tap.
3. Tap the screen once to switch to full screen.

### Keeping the screen on

By default, the Echo Show returns to its home screen after about 10 minutes without activity. There are two ways to keep the page on screen:

- **From the page settings:** turn on **"Keep the screen always on"**. The page then plays a looping silent MP3, so the Echo treats it as active and leaves it on screen. Browsers only allow audio after a touch, so the audio starts at the first tap on the screen (no message is shown). This is the same approach used by scottphelps' original project. The option is on by default; it can be turned off on the screen or with `keepScreenOn: false` in `config.js`.
- **Alternatively, from the device settings:** if your Echo Show offers a setting that stops it from going back to the home screen, you can use that instead and turn the page option off, so no audio is needed. To check whether it works, leave the page open for more than 10 minutes.

**MyPage skill (optional).** The free *MyPage* skill by XdreaM opens a web page by voice ("Alexa, open My Page"). It is currently only available for Alexa in English and German, so it is usually not available on an Echo set up in Italian. The page does not need it: a Silk bookmark is enough.

## Radio

In the settings, tap **Change** next to **Radio**, then pick a genre (Lounge, Jazz, Classical, Chillout, Italian: a short hand-picked list for each, `RADIO_GENRES` in `js/app.js`) or search by name or genre, and tap a station to listen to it. The choice is saved on the device. A button with the station name at the bottom of the screen starts and stops it.

- The sound comes from the page, so the weather stays on screen. While the radio plays, the silent audio is not needed; when the radio stops or cannot be reached, the silent audio takes over again.
- The station list comes from [Radio Browser](https://www.radio-browser.info), a free community directory. Only stations a browser can play from a secure page are listed, but some may still not start.
- After a restart, the radio starts at the first tap on the screen.
- **Public performance:** playing music where guests can hear it usually requires a license (in Italy, check with SIAE and SCF). The directory and the stations do not provide one.

## On-screen settings

Tap the settings icon (two small sliders) at the bottom right. If you set a PIN in `config.js`, you will be asked for it. From there you can:

- change the language;
- change the city: tap **Change**, type a name, tap **Search** and choose from the list. The city and its country are always shown under the date, translated into the selected language (for example "Bordighera, Italia" / "Bordighera, Italy"). **Default** goes back to the city in `config.js`. The clock always shows the local time of the device;
- show or hide the logo;
- turn "Keep the screen always on" on or off;
- choose a radio station, turn it on or off and set its volume;
- choose 3, 5 or 7 forecast days;
- switch to full screen;
- restore the values from `config.js`.

![Settings](docs/screenshot-settings.jpg)

## Weather data license (important)

Weather data comes from [Open-Meteo](https://open-meteo.com), which uses the models of national weather services.

- Open-Meteo's **free** API is for **non-commercial use** only.
- A hotel showing the weather to its guests may count as **commercial use**. In that case you need an [Open-Meteo API subscription](https://open-meteo.com/en/pricing). Once you have the key, put it in `config.js` under `openMeteoApiKey`: the page switches to the commercial server (`customer-api.open-meteo.com`) on its own.
- Either way, the data is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). That is why "Weather data: Open-Meteo" is always shown at the bottom left: do not remove it.

If in doubt, check the [Open-Meteo terms](https://open-meteo.com/en/terms) or write to info@open-meteo.com.

## Known limitations

- **Weather warnings**: the page does not show official warnings (for example ARPAL Liguria's), because there is no public service that can be read directly from the browser. For warnings: [allertaliguria.regione.liguria.it](https://allertaliguria.regione.liguria.it).
- **Leaving the page**: if the Echo leaves the page (restart, update, calls), it returns to its home screen. Reopen the bookmark and tap the screen.
- **After a restart**, if "Keep the screen always on" is enabled, one tap is needed again to start the silent audio: this is a browser rule and cannot be avoided.
- The settings PIN is a light lock, not real security.
- Settings chosen on the screen are saved only on that device.

## Credits and license

- Idea and "keep the screen on" approach: **[scottphelps/echo-clock-and-weather](https://github.com/scottphelps/echo-clock-and-weather)**, itself based on a template by Mechanical Whispers.
- Radio directory: [Radio Browser](https://www.radio-browser.info).
- Weather data: [Open-Meteo](https://open-meteo.com) (CC BY 4.0).
- Code in this repository: [MIT](LICENSE) license.
- **The logo in `assets/logo.png` is a trademark of Hotel Parigi in Bordighera** and is not covered by the MIT license: anyone reusing the project for another property must replace it.
