// Fáze měsíce a čas úplňku. Výpočet podle J. Meeuse (Astronomical Algorithms), bez připojení.
const DEN = 86400000
const EPOCHA = 2440587.5
const DELTA_T = 69 / 86400
const rad = (x) => (x * Math.PI) / 180

function uplnek(k) {
  const t = k / 1236.85, t2 = t * t, e = 1 - 0.002516 * t - 0.0000074 * t2
  const s = rad(2.5534 + 29.1053567 * k)
  const m = rad(201.5643 + 385.81693528 * k + 0.0107582 * t2)
  const f = rad(160.7108 + 390.67050284 * k - 0.0016118 * t2)
  const o = rad(124.7746 - 1.56375588 * k + 0.0020672 * t2)
  const S = Math.sin
  const jd = 2451550.09766 + 29.530588861 * k + 0.00015437 * t2
    - 0.40614 * S(m) + 0.17302 * e * S(s) + 0.01614 * S(2 * m)
    + 0.01043 * S(2 * f) + 0.00734 * e * S(m - s)
    - 0.00515 * e * S(m + s) + 0.00209 * e * e * S(2 * s)
    - 0.00111 * S(m - 2 * f) - 0.00057 * S(m + 2 * f)
    + 0.00056 * e * S(2 * m + s) - 0.00042 * S(3 * m)
    + 0.00042 * e * S(s + 2 * f) + 0.00038 * e * S(s - 2 * f)
    - 0.00024 * e * S(2 * m - s) - 0.00017 * S(o)
  return Math.round((jd - DELTA_T - EPOCHA) * DEN)
}

// První úplněk v daném okamžiku nebo po něm (UTC v milisekundách).
export function pristiUplnek(od) {
  const jd = od / DEN + EPOCHA
  let k = Math.floor((jd - 2451550.09766) / 29.530588861) - 1.5
  while (uplnek(k) < od) k++
  return uplnek(k)
}

// Číslo obrázku 0 až 29: 0 je nov, 15 úplněk.
export function faze(ted) {
  const t = (ted / DEN + EPOCHA + DELTA_T - 2451545) / 36525
  const d = 297.8501921 + 445267.1114034 * t
  const s = rad(357.5291092 + 35999.0502909 * t)
  const m = rad(134.9633964 + 477198.8675055 * t)
  const r = rad(d)
  const i = d + 6.289 * Math.sin(m) - 2.1 * Math.sin(s) + 1.274 * Math.sin(2 * r - m)
    + 0.658 * Math.sin(2 * r) + 0.214 * Math.sin(2 * m) + 0.11 * Math.sin(r)
  return Math.round((((i % 360) + 360) % 360) / 12) % 30
}
