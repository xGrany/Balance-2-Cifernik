// České jmeniny a státní svátky. Data: namedays-cs (Roman Ožana, MIT). Bez připojení.
const MESICE = [
  'Nový rok|Karina|Radmila a Radomil|Diana|Dalimil|Kašpar, Melichar, Baltazar|Vilma|Čestmír|Vladan a Valtr|Břetislav|Bohdana|Pravoslav|Edita|Radovan|Alice|Ctirad|Drahoslav|Vladislav a Vladislava|Doubravka|Ilona a Sebastián|Běla|Slavomír a Slavomíra|Zdeněk|Milena|Miloš|Zora|Ingrid|Otýlie|Zdislava|Robin a Erna|Marika a Spytihněv',
  'Hynek|Nela|Blažej|Jarmila|Dobromila|Vanda|Veronika|Milada|Apolena|Mojmír|Božena|Slavěna a Slávka|Věnceslav a Věnceslava|Valentýn a Valentýna|Jiřina|Ljuba|Miloslava|Gizela|Patrik|Oldřich|Lenka a Eleonora|Petr|Svatopluk|Matěj a Matyáš|Liliana|Dorota|Alexandr|Lumír|Horymír',
  'Bedřich a Bedřiška|Anežka|Kamil a Kunhuta|Stela|Kazimír|Miroslav|Tomáš|Gabriela a Zoltán|Františka|Viktorie|Anděla|Řehoř|Růžena|Rút a Matylda|Ida|Elena a Herbert|Vlastimil a Vlastimila|Eduard|Josef a Josefa|Světlana|Radek|Leona, Leontina, Lea|Ivona|Gabriel|Marián|Emanuel|Dita|Soňa|Taťána|Arnošt a Ernest|Kvido',
  'Hugo|Erika|Richard|Ivana|Miroslava a Mirka|Vendula a Venuše|Heřman a Hermína|Ema|Dušan|Darja|Izabela|Julius|Aleš|Vincenc|Anastázie|Irena a Bernadeta|Rudolf|Valérie|Rostislav|Marcela|Alexandra|Evženie|Vojtěch|Jiří|Marek|Oto|Jaroslav|Vlastislav|Robert|Blahoslav',
  'Svátek práce|Zikmund|Alexej a Alex|Květoslav|Klaudie|Radoslav|Stanislav|Den vítězství|Ctibor|Blažena|Svatava|Pankrác|Servác|Bonifác|Žofie a Sofie|Přemysl|Aneta|Nataša|Ivo|Zbyšek|Monika|Emil|Vladimír a Vladimíra|Jana a Vanesa|Viola|Filip|Valdemar|Vilém|Maxmilián a Maxim|Ferdinand|Kamila',
  'Laura|Jarmil|Tamara a Kevin|Dalibor|Dobroslav a Dobroslava|Norbert|Iveta a Slavoj|Medard|Stanislava|Gita a Margita|Bruno|Antonie|Antonín|Roland a Herta|Vít|Zbyněk|Adolf|Milan a Milana|Leoš a Leo|Květa a Květuše|Alois a Aloisie|Pavla|Zdeňka|Jan|Ivan|Adriana a Adrian|Ladislav a Ladislava|Lubomír|Petr a Pavel|Šárka',
  'Jaroslava|Patricie|Radomír a Radomíra|Prokop|Cyril a Metoděj|Mistr Jan Hus|Bohuslava|Nora|Drahoslava a Drahuše|Libuše a Amálie|Olga a Helga|Bořek|Markéta|Karolína|Jindřich|Luboš|Martina|Drahomíra a Drahomír|Čeněk|Ilja|Vítězslav a Vítězslava|Magdaléna a Magda|Libor|Kristýna|Jakub|Anna a Anita|Věroslav|Viktor a Alina|Marta|Bořivoj|Ignác',
  'Oskar|Gustav|Miluše|Dominik a Dominika|Kristián|Oldřiška|Lada|Soběslav|Roman|Vavřinec|Zuzana|Klára|Alena|Alan|Hana|Jáchym|Petra|Helena a Jelena|Ludvík|Bernard|Johana|Bohuslav|Sandra|Bartoloměj|Radim|Luděk|Otakar|Augustýn|Evelína|Vladěna|Pavlína',
  'Linda a Samuel|Adéla|Bronislav a Bronislava|Jindřiška a Rozálie|Boris|Boleslav|Regína|Mariana|Daniela|Irma|Denisa a Denis|Marie|Lubor|Radka|Jolana|Ludmila a Lidmila|Naděžda a Naďa|Kryštof|Zita|Oleg|Matouš|Darina|Berta|Jaromír a Jaromíra|Zlata a Zlatuše|Andrea|Jonáš|Václav a Václava · Den české státnosti|Michal a Michael|Jeroným a Ráchel',
  'Igor|Olívie a Oliver|Bohumil|František|Eliška|Hanuš|Justýna|Věra|Štefan a Sára|Marina|Andrej|Marcel|Renáta|Agáta|Tereza a Terezie|Havel a Galina|Hedvika|Lukáš|Michaela a Michala|Vendelín|Brigita|Sabina|Teodor|Nina|Beáta|Erik|Šarlota a Zoe|Alfréd · Den vzniku ČSR|Silvie a Sylva|Tadeáš|Štěpánka',
  'Felix|Tobiáš|Hubert|Karel a Karla|Miriam|Liběna a Leonard|Saskie|Bohumír a Bohumíra|Bohdan|Evžen|Martin|Benedikt|Tibor|Sáva|Leopold|Otmar|Mahulena a Gertruda · Den boje za svobodu|Romana|Alžběta|Nikola|Albert|Cecílie|Klement|Emílie|Kateřina|Artur|Xenie|René|Zina|Ondřej',
  'Iva|Blanka|Svatoslav|Barbora|Jitka|Mikuláš|Ambrož a Benjamín|Květoslava|Vratislav|Julie|Dana a Danuše|Simona|Lucie|Lýdie|Radana a Radan|Albína|Daniel|Miloslav|Ester|Dagmar|Natálie|Šimon|Vlasta|Adam a Eva · Štědrý den|1. svátek vánoční|Štěpán · 2. svátek vánoční|Žaneta|Bohumila|Judita|David|Silvestr'
]

// Velikonoční neděle (Gaussův algoritmus) jako čas UTC v milisekundách.
function velikonoce(rok) {
  const a = rok % 19, b = Math.floor(rok / 100), c = rok % 100
  const d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - (c % 4)) % 7
  const f = d + e - 7 * Math.floor((a + 11 * d + 22 * e) / 451) + 114
  return Date.UTC(rok, Math.floor(f / 31) - 1, (f % 31) + 1)
}

export function jmeniny(rok, mesic, den) {
  const jmeno = MESICE[mesic - 1].split('|')[den - 1]
  const posun = Math.round((Date.UTC(rok, mesic - 1, den) - velikonoce(rok)) / 86400000)
  if (posun === -2) return jmeno + ' · Velký pátek'
  if (posun === 1) return jmeno + ' · Velikonoční pondělí'
  return jmeno
}
