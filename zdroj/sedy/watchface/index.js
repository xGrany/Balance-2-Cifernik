import { jmeniny } from './jmeniny'
import { faze, pristiUplnek } from './mesic'

// Hranice, od které je HybridCharge oranžový.
const MALO = 25
// Od tolika procent dolů je ukazatel baterie červený.
const MALO_BATERIE = 10

const DNY = ['pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota', 'neděle']
const SIRKY_DNU = [85.8, 59.2, 73.6, 81.1, 64.8, 80.2, 77.5] // písmo silne.ttf, velikost 26
const SIRKA_CISLICE = 14.8, SIRKA_TECKY = 7.2, SIRKA_MEZERY = 6.5

const TEXT = 'fonts/text.ttf', SILNE = 'fonts/silne.ttf'
const BILA = 0xffffff, SEDA = 0xd3dbe5

const CAS_Y = 172, CAS_CISLICE = 64, CAS_DVOJTECKA = 28, CAS_VYSKA = 91

// Ikony podle čísla počasí v Zepp OS (0 až 28).
const POCASI = [
  'partly_day', 'rain', 'snow', 'sun', 'cloud', 'drizzle', 'snow', 'rain', 'snow', 'snow',
  'rain', 'fog', 'sleet', 'fog', 'fog', 'storm', 'snow', 'fog', 'rain', 'sleet',
  'storm', 'rain', 'fog', 'fog', 'rain', 'cloud', 'partly_night', 'rain', 'moon'
].map((n) => 'w_' + n + '.png')

const pismo = (nazev) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => nazev + '_' + i + '.png')
const rada = (pocet, fn) => {
  const r = []
  for (let i = 1; i <= pocet; i++) r.push(fn(i))
  return r
}
const dve = (n) => (n < 10 ? '0' + n : '' + n)
const cislo = (n) => typeof n === 'number' && isFinite(n)
// Chyba jednoho údaje nesmí shodit celý ciferník.
const zkus = (fn) => {
  try {
    return fn()
  } catch (e) {
    console.log('ciferník: ' + e)
    return undefined
  }
}

WatchFace({
  build() {
    const W = hmUI.widget, P = hmUI.prop, A = hmUI.align, D = hmUI.data_type
    const DEN = hmUI.show_level.ONLY_NORMAL, NOC = hmUI.show_level.ONLY_AOD

    const vytvor = (druh, vlastnosti, uroven) =>
      zkus(() => hmUI.createWidget(druh, Object.assign({ show_level: uroven || DEN }, vlastnosti)))
    const nastav = (w, vlastnost, hodnota) => {
      if (w) zkus(() => w.setProperty(vlastnost, hodnota))
    }
    const obrazek = (src, x, y, w, h, uroven) => vytvor(W.IMG, { src, x, y, w, h }, uroven)
    const text = (x, y, w, h, velikost, barva, font, uroven) =>
      vytvor(W.TEXT, {
        x, y, w, h, text: '', text_size: velikost, color: barva, font,
        align_h: A.CENTER_H, align_v: A.CENTER_V, text_style: hmUI.text_style.ELLIPSIS
      }, uroven)
    const hodnota = (typ, nazev, x, y, w, h, dalsi, uroven) => {
      if (typ === undefined) return obrazek(nazev + '_neni.png', x, y, undefined, undefined, uroven)
      return vytvor(W.TEXT_IMG, Object.assign({
        x, y, w, h, type: typ, font_array: pismo(nazev), h_space: 0,
        align_h: A.CENTER_H, invalid_image: nazev + '_neni.png'
      }, dalsi || {}), uroven)
    }
    const oblouk = (vlastnosti) => vytvor(W.ARC_PROGRESS, Object.assign({ corner_flag: 0 }, vlastnosti))
    const senzor = (nazev) => zkus(() => hmSensor.createSensor(hmSensor.id[nazev]))

    const cas = senzor('TIME'), baterie = senzor('BATTERY'), tep = senzor('HEART'), pocasi = senzor('WEATHER')

    // ---------- Pozadí a oblouk HybridCharge ----------
    // Jednolitá šedomodrá jako widget v telefonu, bez přechodu, který by ve tmě dělal pruh.
    vytvor(W.FILL_RECT, { x: 0, y: 0, w: 480, h: 480, color: 0x465669 })
    obrazek('ukazatele.png', 104, 352, 272, 116)
    const OKRAJ = { center_x: 240, center_y: 240, radius: 222, start_angle: -120, end_angle: 120, line_width: 10 }
    oblouk(Object.assign({ color: 0x2a3646, level: 100 }, OKRAJ))
    const energie = D.BIO_CHARGE // HybridCharge navazuje na BioCharge a má stejné označení
    obrazek('blesk.png', 211, 30, 24, 24)
    if (energie !== undefined) {
      oblouk(Object.assign({ color: 0xc9a6ff, type: energie }, OKRAJ))
      // Do hranice MALO překryje fialový oblouk oranžový obrázek, nad ní je průhledný.
      vytvor(W.IMG_LEVEL, {
        x: 8, y: 116, type: energie, image_length: 100,
        image_array: rada(100, (i) => (i <= MALO ? 'malo_' + i + '.png' : 'malo_ne.png'))
      })
      vytvor(W.IMG_LEVEL, {
        x: 211, y: 30, type: energie, image_length: 100,
        image_array: rada(100, (i) => (i <= MALO ? 'blesk_malo.png' : 'blesk.png'))
      })
    }
    hodnota(energie, 'hybrid', 240, 28, 60, 26, { align_h: A.LEFT })

    // ---------- Počasí ----------
    vytvor(W.IMG_LEVEL, { x: 168, y: 60, image_array: POCASI, image_length: POCASI.length, type: D.WEATHER_CURRENT })
    hodnota(D.WEATHER_CURRENT, 'teplota', 242, 67, 130, 49, {
      align_h: A.LEFT, negative_image: 'teplota_minus.png',
      unit_sc: 'teplota_stupen.png', unit_tc: 'teplota_stupen.png', unit_en: 'teplota_stupen.png',
      imperial_unit_sc: 'teplota_stupen.png', imperial_unit_tc: 'teplota_stupen.png', imperial_unit_en: 'teplota_stupen.png'
    })
    // Přeškrtnutý telefon vedle počasí, jen když hodinky ztratí spojení.
    vytvor(W.IMG_STATUS, { x: 122, y: 78, src: 'odpojeno.png', type: hmUI.system_status.DISCONNECT })
    const misto = text(65, 128, 350, 30, 24, BILA, TEXT)

    // ---------- Slunce a měsíc ----------
    obrazek('slunce.png', 40, 168, 44, 46)
    const vychod = text(18, 209, 88, 28, 22, BILA, TEXT)
    const zapad = text(18, 236, 88, 28, 22, SEDA, TEXT)
    const mesic = obrazek('mesic_15.png', 399, 172, 38, 38)
    const uplnekDen = text(374, 209, 88, 28, 22, BILA, TEXT)
    const uplnekCas = text(374, 236, 88, 28, 22, SEDA, TEXT)

    // ---------- Hodiny ----------
    const cislice = (nazev, uroven) => ({
      nazev,
      znaky: [0, 1, 2, 3].map(() => obrazek(nazev + '_0.png', 0, CAS_Y, CAS_CISLICE, CAS_VYSKA, uroven)),
      dvojtecka: obrazek(nazev + '_dvojtecka.png', 228, CAS_Y, CAS_DVOJTECKA, CAS_VYSKA, uroven)
    })

    // ---------- Trvale zapnutý displej ----------
    vytvor(W.FILL_RECT, { x: 0, y: 0, w: 480, h: 480, color: 0x000000 }, NOC)
    const hodinyDen = cislice('cas', DEN), hodinyNoc = cislice('noc', NOC)
    const datumNoc = text(60, 283, 360, 34, 26, 0xa9b8c9, SILNE, NOC)
    hodnota(D.WEATHER_CURRENT, 'nocteplota', 180, 322, 120, 27, {
      negative_image: 'nocteplota_minus.png',
      unit_sc: 'nocteplota_stupen.png', unit_tc: 'nocteplota_stupen.png', unit_en: 'nocteplota_stupen.png',
      imperial_unit_sc: 'nocteplota_stupen.png', imperial_unit_tc: 'nocteplota_stupen.png', imperial_unit_en: 'nocteplota_stupen.png'
    }, NOC)

    // ---------- Ukazatele dole ----------
    const KROKY = { center_x: 144, center_y: 394, radius: 39, start_angle: 0, end_angle: 360, line_width: 7 }
    oblouk(Object.assign({ color: 0x24513f, level: 100 }, KROKY))
    oblouk(Object.assign({ color: 0x6fdcab, type: D.STEP }, KROKY))
    hodnota(D.STEP, 'kroky', 104, 394, 80, 23)

    const tecka = obrazek('tecka.png', 232, 370, 16, 16)
    hodnota(D.HEART, 'tep', 205, 419, 70, 27)

    const tecky = obrazek('bat_0.png', 293, 351, 86, 86)
    hodnota(D.BATTERY, 'baterie', 301, 393, 70, 24, {
      unit_sc: 'baterie_procento.png', unit_tc: 'baterie_procento.png', unit_en: 'baterie_procento.png'
    })

    // ---------- Klepnutím se otevře příslušná aplikace hodinek ----------
    const klepnuti = (typ, x, y, w, h) => {
      if (typ !== undefined) vytvor(W.IMG_CLICK, { x, y, w, h, src: 'pruhledne.png', type: typ })
    }
    klepnuti(energie, 190, 14, 100, 42)
    klepnuti(D.WEATHER_CURRENT, 150, 58, 180, 98)
    klepnuti(D.STEP, 101, 351, 86, 86)
    klepnuti(D.HEART, 194, 376, 92, 92)
    klepnuti(D.BATTERY, 293, 351, 86, 86)
    // slunce a měsíc mají společnou aplikaci, každý má otevřít svou stránku; bez měsíční zkratky se otevře aspoň slunce
    const mesicTyp = [D.MOON_CURRENT, D.MOON, D.SUN_CURRENT].find((t) => t !== undefined)
    klepnuti(D.SUN_CURRENT, 18, 164, 78, 102)
    klepnuti(mesicTyp, 384, 164, 78, 102)
    klepnuti(D.ALARM_CLOCK, 98, 166, 284, 100) // hodiny otevřou budík

    // ---------- Datum s budíkem a svátek, znovu se staví jen při změně dne ----------
    let radekDatumu = []
    const postavDatum = (popis, sirka, jmeno) => {
      radekDatumu.forEach((w) => w && zkus(() => hmUI.deleteWidget(w)))
      const BUDIK = 66 // šířka „06:30“
      const x = Math.round(240 - (sirka + 20 + 24 + 8 + BUDIK) / 2)
      const ikona = x + Math.round(sirka) + 20
      const datum = text(x - 10, 283, Math.round(sirka) + 20, 34, 26, BILA, SILNE)
      nastav(datum, P.TEXT, popis)
      // Dlouhé svátky dostanou menší písmo, aby se vešly mezi konce oblouku.
      const svatek = text(65, 318, 350, 30, jmeno.length > 38 ? 18 : jmeno.length > 30 ? 20 : 24, SEDA, TEXT)
      nastav(svatek, P.TEXT, jmeno)
      radekDatumu = [
        datum, svatek,
        obrazek('zvonek_neni.png', ikona, 288, 24, 24),
        vytvor(W.IMG_STATUS, { x: ikona, y: 288, src: 'zvonek.png', type: hmUI.system_status.CLOCK }),
        hodnota(D.ALARM_CLOCK, 'budik', ikona + 32, 286, 80, 26, { align_h: A.LEFT, dot_image: 'budik_dvojtecka.png', padding: true }),
        D.ALARM_CLOCK === undefined ? undefined
          : vytvor(W.IMG_CLICK, { x: ikona - 6, y: 280, w: 110, h: 36, src: 'pruhledne.png', type: D.ALARM_CLOCK })
      ]
    }

    // ---------- Obnovování ----------
    let den = '', minuta = -1
    const obnovCas = () => {
      const h = cas.hour, m = cas.minute, znaky = [Math.floor(h / 10), h % 10, Math.floor(m / 10), m % 10]
      const jedna = h < 10 // 9:05 bez nuly na začátku
      const sirka = CAS_CISLICE * (jedna ? 3 : 4) + CAS_DVOJTECKA
      ;[hodinyDen, hodinyNoc].forEach((k) => {
        let x = Math.round(240 - sirka / 2)
        znaky.forEach((z, i) => {
          if (i === 2) {
            nastav(k.dvojtecka, P.MORE, { x, y: CAS_Y, w: CAS_DVOJTECKA, h: CAS_VYSKA })
            x += CAS_DVOJTECKA
          }
          const videt = !(i === 0 && jedna)
          nastav(k.znaky[i], P.VISIBLE, videt)
          if (!videt) return
          nastav(k.znaky[i], P.MORE, { x, y: CAS_Y, w: CAS_CISLICE, h: CAS_VYSKA, src: k.nazev + '_' + z + '.png' })
          x += CAS_CISLICE
        })
      })
    }
    // Rozdíl místního času proti UTC v minutách pro daný okamžik. V Evropě počítá i s letním časem.
    const posun = (okamzik) => {
      const ted = Math.round((Date.UTC(cas.year, cas.month - 1, cas.day, cas.hour, cas.minute) - cas.utc) / 900000) * 15
      if (ted !== 60 && ted !== 120) return ted
      const rok = new Date(okamzik).getUTCFullYear()
      const nedele = (mes) => {
        const posledni = new Date(Date.UTC(rok, mes, 31, 1))
        return posledni.getTime() - posledni.getUTCDay() * 86400000
      }
      return okamzik >= nedele(2) && okamzik < nedele(9) ? 120 : 60
    }
    const obnovMesic = () => {
      nastav(mesic, P.SRC, 'mesic_' + faze(cas.utc) + '.png')
      const pulnoc = Date.UTC(cas.year, cas.month - 1, cas.day)
      const uplnek = pristiUplnek(pulnoc - posun(cas.utc) * 60000) // v den úplňku zůstane do půlnoci
      const mistni = new Date(uplnek + posun(uplnek) * 60000)
      const dni = Math.floor((mistni.getTime() - pulnoc) / 86400000)
      nastav(uplnekDen, P.TEXT, dni === 0 ? 'dnes' : dni === 1 ? 'zítra' : mistni.getUTCDate() + '. ' + (mistni.getUTCMonth() + 1) + '.')
      nastav(uplnekCas, P.TEXT, mistni.getUTCHours() + ':' + dve(mistni.getUTCMinutes()))
    }
    const obnovDen = () => {
      const klic = cas.year + '-' + cas.month + '-' + cas.day
      if (klic === den) return
      den = klic
      const vTydnu = (new Date(Date.UTC(cas.year, cas.month - 1, cas.day)).getUTCDay() + 6) % 7
      const popis = DNY[vTydnu] + ' ' + cas.day + '. ' + cas.month + '.'
      const cislic = ('' + cas.day + cas.month).length
      postavDatum(popis, SIRKY_DNU[vTydnu] + cislic * SIRKA_CISLICE + 2 * SIRKA_TECKY + 2 * SIRKA_MEZERY,
        jmeniny(cas.year, cas.month, cas.day))
      nastav(datumNoc, P.TEXT, popis)
    }
    const stupne = (n) => (n < 0 ? '−' + -n : '' + n) + '°'
    const obnovPocasi = () => {
      const data = pocasi && zkus(() => pocasi.getForecastWeather())
      const dnes = data && data.forecastData && data.forecastData.data && data.forecastData.data[0]
      const slunce = data && data.tideData && data.tideData.data && data.tideData.data[0]
      const casti = []
      if (data && data.cityName && data.cityName !== '--') casti.push(data.cityName)
      if (dnes && cislo(dnes.high) && cislo(dnes.low)) casti.push(stupne(dnes.high) + ' / ' + stupne(dnes.low))
      nastav(misto, P.TEXT, casti.join(', '))
      const hodina = (o) => (o && cislo(o.hour) && cislo(o.minute) ? o.hour + ':' + dve(o.minute) : '--:--')
      nastav(vychod, P.TEXT, hodina(slunce && slunce.sunrise))
      nastav(zapad, P.TEXT, hodina(slunce && slunce.sunset))
    }
    const obnovTep = () => {
      const bpm = tep ? Number(tep.last || tep.current || 0) : 0
      nastav(tecka, P.VISIBLE, bpm > 0)
      if (!(bpm > 0)) return
      const uhel = ((-140 + (280 * (Math.max(40, Math.min(190, bpm)) - 40)) / 150) * Math.PI) / 180
      nastav(tecka, P.MORE, {
        x: Math.round(240 + 41.5 * Math.sin(uhel) - 8), y: Math.round(420 - 41.5 * Math.cos(uhel) - 8), w: 16, h: 16
      })
    }
    const obnovBaterii = () => {
      if (!baterie || !cislo(baterie.current)) return
      const n = baterie.current <= 0 ? 0 : Math.max(1, Math.min(24, Math.round((baterie.current * 24) / 100)))
      nastav(tecky, P.SRC, (baterie.current <= MALO_BATERIE ? 'bat_malo_' : 'bat_') + n + '.png')
    }
    const obnov = (vse) => {
      if (cas && (vse || cas.minute !== minuta)) {
        minuta = cas.minute
        zkus(obnovCas)
        zkus(obnovDen)
        if (vse || cas.minute % 10 === 0) {
          zkus(obnovMesic)
          zkus(obnovPocasi)
        }
      }
      zkus(obnovTep)
      zkus(obnovBaterii)
    }

    const posluchaci = []
    const poslouchej = (s, udalost, fn) => {
      if (!s) return
      zkus(() => {
        const e = s.event && s.event[udalost] !== undefined ? s.event[udalost] : hmSensor.event[udalost]
        if (e === undefined) return
        s.addEventListener(e, fn)
        posluchaci.push([s, e, fn])
      })
    }
    poslouchej(cas, 'MINUTEEND', () => obnov(false))
    poslouchej(tep, 'LAST', () => zkus(obnovTep))
    poslouchej(baterie, 'CHANGE', () => zkus(obnovBaterii))
    vytvor(W.WIDGET_DELEGATE, { resume_call: () => obnov(true), pause_call: () => {} })

    this.uklid = () => posluchaci.forEach(([s, e, fn]) => zkus(() => s.removeEventListener(e, fn)))
    obnov(true)
  },

  onDestroy() {
    if (this.uklid) this.uklid()
  }
})
