# Ciferník Hodiny a počasí pro Amazfit Balance 2

![Šedomodrá a černá verze](nahled.png)

Hodiny, počasí, HybridCharge, kroky, tep, baterie, východ a západ slunce, úplněk, české svátky a budík.

## Instalace z telefonu

1. Ulož si QR kód do galerie: [černá verze](QR-cerny.png) nebo [šedomodrá verze](QR-sedy.png).
2. V aplikaci Zepp zapni režim vývojáře: Profil > Nastavení > O aplikaci, 7krát klepnout na ikonu Zepp.
3. Profil > hodinky > Režim vývojáře > skenování > galerie, vybrat uložený kód a potvrdit instalaci.

## Co je kde

| Cesta | Obsah |
|---|---|
| `cifernik.zpk`, `cifernik-sedy.zpk` | hotové ciferníky, na které vedou QR kódy |
| `zdroj/cerny`, `zdroj/sedy` | zdrojový kód a obrázky obou verzí |
| `nastroje/` | skripty na kreslení grafiky a náhled v prohlížeči |

V souboru `watchface/index.js` je `MALO` hranice oranžového HybridCharge a `MALO_BATERIE` hranice červené baterie.

## Sestavení

Potřebuje Node.js a nástroj `npm i -g @zeppos/zeus-cli`.

1. V souboru `app.json` zvyš `version` > `code`.
2. Vytvoř ve složce ciferníku `package.json` s obsahem `{"name":"cifernik","version":"1.0.0"}`.
3. Spusť tam `zeus build --js2bin=false`. Vznikne soubor `.zab`, což je ZIP, a v něm je `.zpk`.
4. Tím přepiš hotový ciferník v kořeni repozitáře. QR kód zůstává stejný.

V `app.json` jsou i čísla zařízení pro novější firmware (9572608, 9572609, 9572611). Když je nástroj nezná, vynechá je a ciferník se na hodinky s tímto firmwarem nemusí nainstalovat.

Grafika se překreslí příkazy `python3 nastroje/grafika.py` a `python3 nastroje/paleta.py`. Proměnná `FACE` určuje složku ciferníku a `IKONY` složku `res/drawable` z projektu HodinyPocasi, odkud pochází ikony počasí.

## Použitá díla

Písmo Roboto (SIL Open Font License, `zdroj/OFL-Roboto.txt`). Jmeniny: namedays-cs, Roman Ožana (MIT).
