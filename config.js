/*
 * Echo Clock & Weather Multilingual – configurazione
 * --------------------------------------------------
 * Modifica solo questo file per adattare la pagina a un'altra struttura.
 * Edit only this file to adapt the page to another property.
 */
window.CONFIG = {
  // Nome mostrato nel titolo della pagina (e come testo alternativo del logo)
  name: "Hotel Parigi – Bordighera",

  // Città predefinita per il meteo. Puoi copiare le coordinate da Google Maps.
  // Dalle impostazioni sullo schermo si può scegliere un'altra città.
  city: "Bordighera",
  countryCode: "IT",   // codice del paese (IT, FR, DE…): il nome del paese viene tradotto in ogni lingua
  latitude: 43.7800,
  longitude: 7.6650,
  timezone: "Europe/Rome",

  // Lingue disponibili, nell'ordine in cui compaiono in basso a destra.
  // Codici supportati: "it", "en", "fr", "de"
  languages: ["it", "en", "fr", "de"],
  defaultLanguage: "it",

  // Mostra i pulsanti IT / EN / FR / DE sullo schermo (utile per gli ospiti)
  showLanguageButtons: true,

  // Logo: percorso dell'immagine. Per cambiarlo basta sostituire il file
  // assets/logo.png. Se il file non esiste, o se scrivi logo: "",
  // il logo semplicemente non compare.
  logo: "assets/logo.png",
  showLogo: true,

  // Schermo sempre acceso: riproduce in loop un audio muto, così l'Echo Show
  // non torna alla schermata iniziale dopo circa 10 minuti. Acceso di default:
  // si può spegnere qui o dalle impostazioni sullo schermo.
  keepScreenOn: true,

  // Radio via internet: mostra la riga "Radio" nelle impostazioni (true / false)
  radio: true,

  // Giorni di previsione mostrati in basso: 3, 5 o 7
  forecastDays: 7,

  // Unità di misura: "celsius" o "fahrenheit"; "kmh", "ms", "mph" o "kn"
  temperatureUnit: "celsius",
  windSpeedUnit: "kmh",

  // Ogni quanti minuti aggiornare il meteo
  refreshMinutes: 15,

  // PIN (solo numeri) per aprire le impostazioni sullo schermo.
  // Lascia "" per nessun PIN. È una protezione leggera, non vera sicurezza.
  settingsPin: "",

  // Chiave API commerciale di Open-Meteo (vedi README, sezione "Licenza dei dati").
  // Lasciala vuota per usare l'API gratuita, riservata all'uso non commerciale.
  openMeteoApiKey: ""
};
