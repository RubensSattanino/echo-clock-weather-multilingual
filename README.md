# Echo Clock & Weather Multilingual

Orologio e meteo a schermo intero per **Amazon Echo Show**, senza pubblicità, in **italiano, inglese, francese e tedesco**. Realizzato per l'**Hotel Parigi di Bordighera**.

![Schermata in italiano](docs/screenshot-it.jpg)

> 🇬🇧 *English summary at the [end of this page](#english).*

Il progetto si basa su **[scottphelps/echo-clock-and-weather](https://github.com/scottphelps/echo-clock-and-weather)**. Da lì vengono l'idea e il metodo: una pagina web aperta nel browser dell'Echo Show, tenuta sempre accesa da un MP3 muto in loop. Il codice di questa versione è stato riscritto da zero. Rispetto all'originale cambia questo:

- **4 lingue** (IT, EN, FR, DE), che si cambiano con un tocco sullo schermo;
- **previsioni per 3, 5 o 7 giorni**;
- funziona **in qualsiasi parte del mondo**: si indicano latitudine e longitudine, non serve un CAP americano;
- **logo personalizzabile**: basta sostituire un'immagine;
- impostazioni sullo schermo, protette da un PIN facoltativo.

---

## Indice

- [Funzionalità](#funzionalità)
- [Struttura dei file](#struttura-dei-file)
- [Configurazione](#configurazione)
- [Cambiare o togliere il logo](#cambiare-o-togliere-il-logo)
- [Lingue](#lingue)
- [Pubblicare la pagina online](#pubblicare-la-pagina-online)
- [Aprire la pagina sull'Echo Show](#aprire-la-pagina-sullecho-show)
- [Impostazioni sullo schermo](#impostazioni-sullo-schermo)
- [Licenza dei dati meteo (importante)](#licenza-dei-dati-meteo-importante)
- [Limiti noti](#limiti-noti)
- [Crediti e licenza](#crediti-e-licenza)
- [English](#english)

---

## Funzionalità

- Orologio grande e data nella lingua scelta
- Meteo attuale: icona (diurna o notturna), temperatura, descrizione, massima e minima, temperatura percepita
- Vento con direzione, umidità, orari di alba e tramonto
- Avviso "la pioggia smette / inizia verso le …", calcolato sulle previsioni orarie
- Previsione di **7 giorni** (oppure 3 o 5) con icona, massima e minima e probabilità di pioggia
- Pulsanti **IT / EN / FR / DE** per gli ospiti, in basso a destra
- Logo della struttura, facoltativo
- Aggiornamento automatico ogni 15 minuti. Senza connessione resta visibile l'ultimo dato, con l'indicazione dell'ora
- Si adatta a Echo Show 8, 11, 15 e 21, anche in verticale
- Nessuna pubblicità, nessun tracciamento, nessun account, nessuna libreria esterna

| Inglese | Francese | Tedesco |
|---|---|---|
| ![EN](docs/screenshot-en.jpg) | ![FR](docs/screenshot-fr.jpg) | ![DE](docs/screenshot-de.jpg) |

## Struttura dei file

```
echo-clock-weather-multilingual/
├── index.html          struttura della pagina
├── config.js           ← l'unico file da modificare
├── css/
│   └── style.css       grafica
├── js/
│   ├── app.js          orologio, meteo, impostazioni, schermo sempre acceso
│   ├── i18n.js         traduzioni (IT, EN, FR, DE)
│   └── icons.js        icone meteo in SVG
├── assets/
│   ├── logo.png        logo (facoltativo: se manca, non viene mostrato)
│   └── silent.mp3      audio muto di 1 secondo che tiene acceso lo schermo
└── docs/               immagini del README
```

È tutto HTML, CSS e JavaScript: non serve installare né compilare niente.

## Configurazione

Tutto si regola in **`config.js`**:

| Opzione | Esempio | Descrizione |
|---|---|---|
| `name` | `"Hotel Parigi – Bordighera"` | Titolo della pagina e testo alternativo del logo |
| `latitude`, `longitude` | `43.78`, `7.665` | Posizione per il meteo (si copia da Google Maps) |
| `timezone` | `"Europe/Rome"` | Fuso orario dell'orologio e delle previsioni |
| `languages` | `["it","en","fr","de"]` | Lingue disponibili e loro ordine |
| `defaultLanguage` | `"it"` | Lingua all'avvio |
| `showLanguageButtons` | `true` | Mostra i pulsanti lingua sullo schermo |
| `logo` | `"assets/logo.png"` | Percorso del logo (`""` = nessun logo) |
| `showLogo` | `true` | Logo visibile all'avvio |
| `forecastDays` | `7` | Giorni di previsione: `3`, `5` o `7` |
| `temperatureUnit` | `"celsius"` | `"celsius"` o `"fahrenheit"` |
| `windSpeedUnit` | `"kmh"` | `"kmh"`, `"ms"`, `"mph"` o `"kn"` |
| `refreshMinutes` | `15` | Ogni quanti minuti aggiornare il meteo |
| `settingsPin` | `""` | PIN per aprire le impostazioni (`""` = nessun PIN) |
| `openMeteoApiKey` | `""` | Chiave per l'uso commerciale di Open-Meteo ([vedi sotto](#licenza-dei-dati-meteo-importante)) |

Lingua, logo e numero di giorni si possono cambiare anche dallo schermo: le scelte fatte lì hanno la precedenza su `config.js` e restano salvate sull'Echo.

## Cambiare o togliere il logo

- **Per cambiarlo**: sostituisci `assets/logo.png` con la nuova immagine, tenendo lo stesso nome, e ricarica il sito. Sullo sfondo scuro funziona meglio un **PNG bianco con sfondo trasparente**, largo almeno 600 px.
- **Per toglierlo del tutto**: cancella `assets/logo.png`, oppure scrivi `logo: ""` in `config.js`. Se l'immagine non c'è, la pagina non mostra niente al suo posto.
- **Per nasconderlo dallo schermo**: Impostazioni → *Mostra il logo* → spento. Se il file manca, nelle impostazioni compare l'avviso "Nessuna immagine del logo trovata".

![Senza logo](docs/screenshot-no-logo.jpg)

## Lingue

Gli ospiti cambiano lingua toccando **IT · EN · FR · DE** in basso a destra. Si può anche forzare la lingua dall'indirizzo, per esempio `https://tuo-sito.netlify.app/?lang=de`.

**Per aggiungere una lingua** (per esempio lo spagnolo):

1. in `js/i18n.js` copia il blocco `en: { … }`, rinominalo `es` e traduci i testi;
2. in `config.js` aggiungi `"es"` a `languages`.

I nomi dei giorni e dei mesi vengono tradotti automaticamente dal browser.

## Pubblicare la pagina online

L'Echo Show deve poter aprire la pagina da un indirizzo web. Due possibilità gratuite:

**Netlify Drop (la più semplice)**

1. Crea un account gratuito su [netlify.com](https://www.netlify.com). Senza account il sito viene cancellato dopo poco tempo.
2. Vai su [app.netlify.com/drop](https://app.netlify.com/drop) e trascina l'intera cartella del progetto.
3. Netlify ti dà un indirizzo, tipo `https://qualcosa.netlify.app`. Puoi rinominarlo dalle impostazioni del sito.
4. Per aggiornare il sito, trascina di nuovo la cartella nella sezione *Deploys* del sito.

**GitHub Pages**

1. Nella repository vai su *Settings → Pages*.
2. Come *Source* scegli `Deploy from a branch`, branch `main`, cartella `/ (root)`.
3. Dopo un minuto la pagina è su `https://<utente>.github.io/echo-clock-weather-multilingual/`. Con un account GitHub gratuito, Pages funziona solo se la repository è pubblica.

## Aprire la pagina sull'Echo Show

1. Sull'Echo Show apri il browser **Silk** e vai all'indirizzo del sito.
2. Salvalo nei segnalibri di Silk, così lo riapri con un tocco.
3. **Tocca lo schermo una volta.** Così parte l'audio muto e si attiva lo schermo intero. Finché non tocchi, in mezzo allo schermo resta l'avviso "Tocca lo schermo per tenerlo sempre acceso".

Perché serve l'audio muto? L'Echo Show torna alla schermata iniziale (con la pubblicità) dopo circa 10 minuti senza attività. Un MP3 muto in loop fa risultare la pagina "attiva", e lei resta sullo schermo. Il metodo è quello del progetto originale di scottphelps.

**Skill MyPage (facoltativa).** La skill gratuita *MyPage* di XdreaM apre una pagina web con la voce ("Alexa, open My Page"). Al momento esiste solo per Alexa in inglese e in tedesco, quindi su un Echo configurato in italiano di solito non è disponibile. Per far funzionare questa pagina non è necessaria: basta il segnalibro di Silk.

## Impostazioni sullo schermo

Tocca l'icona delle impostazioni (due piccoli cursori) in basso a destra. Se in `config.js` hai impostato un PIN, ti viene chiesto. Da qui puoi:

- cambiare la lingua;
- mostrare o nascondere il logo;
- scegliere 3, 5 o 7 giorni di previsione;
- attivare lo schermo intero;
- ripristinare i valori di `config.js`.

![Impostazioni](docs/screenshot-settings.jpg)

## Licenza dei dati meteo (importante)

I dati meteo vengono da [Open-Meteo](https://open-meteo.com), che usa i modelli dei servizi meteorologici nazionali.

- L'API **gratuita** di Open-Meteo è riservata all'**uso non commerciale**.
- Una struttura ricettiva che mostra il meteo ai clienti potrebbe essere considerata **uso commerciale**. In quel caso serve un [abbonamento API di Open-Meteo](https://open-meteo.com/en/pricing). Ottenuta la chiave, scrivila in `config.js`, alla voce `openMeteoApiKey`: la pagina passerà da sola al server commerciale (`customer-api.open-meteo.com`).
- In entrambi i casi i dati sono sotto licenza [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Per questo in basso a sinistra compare sempre "Dati meteo: Open-Meteo": non toglierlo.

Se hai dubbi, controlla i [termini di Open-Meteo](https://open-meteo.com/en/terms) o scrivi a info@open-meteo.com.

## Limiti noti

- **Allerte meteo**: la pagina non mostra le allerte ufficiali (per esempio quelle di ARPAL Liguria), perché non esiste un servizio pubblico che si possa leggere direttamente dal browser. Per le allerte: [allertaliguria.regione.liguria.it](https://allertaliguria.regione.liguria.it).
- **Pubblicità Amazon**: questa pagina non ne ha. Se però l'Echo esce dalla pagina (riavvio, aggiornamento, chiamate) torna alla schermata di Amazon. Riapri il segnalibro e tocca lo schermo.
- **Dopo un riavvio** serve di nuovo un tocco per far partire l'audio muto: è una regola dei browser, non si può evitare.
- Il PIN delle impostazioni è una protezione leggera, non una vera sicurezza.
- Le impostazioni scelte sullo schermo restano salvate solo su quel dispositivo.

## Crediti e licenza

- Idea e metodo dello "schermo sempre acceso": **[scottphelps/echo-clock-and-weather](https://github.com/scottphelps/echo-clock-and-weather)**, basato a sua volta su un modello di Mechanical Whispers.
- Dati meteo: [Open-Meteo](https://open-meteo.com) (CC BY 4.0).
- Codice di questa repository: licenza [MIT](LICENSE).
- **Il logo in `assets/logo.png` è un marchio dell'Hotel Parigi di Bordighera** e non rientra nella licenza MIT: chi riusa il progetto per un'altra struttura deve sostituirlo.

---

## English

**Echo Clock & Weather Multilingual** is an ad-free full-screen clock and weather page for the Amazon Echo Show, in Italian, English, French and German, made for Hotel Parigi in Bordighera (Italy). It is based on [scottphelps/echo-clock-and-weather](https://github.com/scottphelps/echo-clock-and-weather): the idea (a web page opened in the Echo's Silk browser and kept on screen by a looping silent MP3) comes from there, and the code has been rewritten.

- **Setup:** edit `config.js` (coordinates, time zone, languages, logo, forecast days, optional settings PIN), then host the folder with Netlify Drop or GitHub Pages. Open the URL in Silk on the Echo, bookmark it, and tap the screen once to start the silent audio and go full screen.
- **Logo:** replace `assets/logo.png` (a white PNG with a transparent background works best). Delete it, or set `logo: ""`, to show no logo. It can also be hidden from the on-screen settings.
- **Languages:** guests switch with the IT/EN/FR/DE buttons, or you can add `?lang=en` to the URL. To add a language, copy a block in `js/i18n.js` and add its code to `languages`.
- **Weather data:** [Open-Meteo](https://open-meteo.com) (CC BY 4.0). Its free API is for non-commercial use only. For commercial use, such as a hotel display, get an API subscription and set `openMeteoApiKey`.
- **License:** code under MIT. The Hotel Parigi logo is a trademark of its owner and is not covered by the license.
