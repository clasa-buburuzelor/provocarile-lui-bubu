# Provocările lui Bubu

Joc pentru clasele pregătitoare – a IV-a, făcut pentru calculator, tabla inteligentă și videoproiector. Bubu scoate bilețele dintr-un recipient, iar pe fiecare bilețel este ce a scris învățătoarea: un cuvânt sau o propoziție de citit, un exercițiu de matematică, o întrebare din lecția zilei, o provocare. **Jocul nu vine cu niciun conținut**: totul se scrie înainte de joc.

Un copil apasă butonul mare **„Alege un bilețel!”**, iar Bubu:

1. se pregătește, țopăie până la recipient și sare sus, deasupra lui;
2. plonjează cu capul înainte și scotocește printre bilețele, iar recipientul se clatină și bilețelele sar;
3. iese dintr-un salt cu un bilețel și aterizează înapoi pe masă;
4. bilețelul zboară în mijlocul ecranului, tremură puțin și se desface: întâi în două, apoi încă o dată, cu foșnet de hârtie;
5. pe bilețelul deschis apare textul, cu litere foarte mari.

Învățătoarea apasă apoi:

- **Arată răspunsul** (doar dacă bilețelul are răspuns): bilețelul urcă puțin, iar dedesubt apare răspunsul, pe o etichetă verde;
- **Bravo!** (steluța din stânga): confetti, aplauze, o mică fanfară și o steluță aurie lipită pe bilețel, iar Bubu sare de bucurie;
- **Alt bilețel** (săgeata din dreapta): bilețelul zboară în coșul din dreapta, iar numărul de pe steluța de deasupra coșului crește.

Eticheta de pe recipient arată câte bilețele au mai rămas. Când recipientul se golește, apare „Ați citit toate bilețelele!”, iar butonul verde pune bilețelele înapoi.

## Temele

| Temă | Recipientul | Decorul |
|------|-------------|---------|
| **Bolul** | bol de sticlă cu fundă (bilețelele se văd prin sticlă) | clasă luminoasă, ziua: fereastră cu soare, raft cu cărți |
| **Sacul lui Moș Crăciun** | sac roșu cu șnur auriu | sufragerie de Crăciun: perete roșu, brad împodobit, beculețe, cadouri |
| **Cizmulița lui Moș Nicolae** | cizmuliță roșie cu blăniță albă | noapte de iarnă: perete albastru, fereastră cu lună și ninsoare, fulgi de hârtie, lumânări, mandarine și nuci |

Fiecare temă are și sunetul ei pentru scotocit: sticlă (bolul), material (sacul), material cu clopoței (cizmulița).

## Pentru învățătoare

Pe ecranul de la început:

- alegeți **tema** (dreapta sus);
- scrieți **bilețelele**, câte unul pe rând;
- opțional, o **etichetă** care apare sus pe fiecare bilețel (de exemplu „Științe” sau „Matematică”);
- **scrisul**: de tipar (fontul Andika, făcut pentru cei care învață să citească) sau de mână (fontul Playwrite România);
- **literele**: ca în listă, toate MARI sau toate mici;
- **bilețelul scos nu se mai pune înapoi** (bifat de obicei). Fără bifă, recipientul nu se golește niciodată, iar bilețelele se pot repeta (dar nu de două ori la rând).

Ce se poate scrie pe un rând:

| Scrieți | Pe bilețel apare |
|---------|------------------|
| `text` | textul |
| `text \| răspuns` | textul; răspunsul apare doar când apăsați „Arată răspunsul” |
| un `?` singur, între spații | o căsuță goală de completat (de exemplu, într-un exercițiu ca `3 + ? = 7`) |
| `[buburuze 7]` | 7 buburuze desenate, de numărat (până la 20) |

Totul se păstrează în browser. **Copiază linkul cu lista** pune lista, tema și opțiunile în adresa paginii (după `#lista=`), ca să le deschideți pe alt calculator, de exemplu pe cel de la tablă.

**Începe jocul** trece pe ecran complet. Butoanele mici din colțul din dreapta jos: creionul (înapoi la listă), sunetul, ecranul complet.

Cu tastatura sau cu telecomanda: **Spațiu** / **Enter** alege un bilețel și apoi trece la următorul, **R** arată răspunsul, **B** înseamnă „Bravo!”.

Literele se măresc singure cât încape pe bilețel, fără să se rupă cuvintele.

## Cum adaug o temă nouă

O temă înseamnă două fișiere, iar jocul nu se modifică:

1. Copiați `js/themes/bowl.js` (sau tema cea mai apropiată) în `js/themes/<tema>.js` și schimbați:
   - `id`, `name` (numele de pe ecranul învățătoarei), `icon` (desenul mic de pe buton);
   - `window`: `'day'`, `'night'` sau `'none'`; `sound`: `'glass'`, `'fabric'` sau `'bells'`; culorile ghirlandei;
   - `back` și `front`: desenele recipientului (SVG de 560×460, așezat pe scenă la 540, 270): partea din spatele bilețelelor și a lui Bubu, apoi partea din față;
   - `container`: conturul recipientului (`body`), gura lui (`opening`), unde scotocește Bubu, cum se clatină (`rock`, `squash`, `tilt`) etc.;
   - `wall`, `shelf`, `table`: decorul de pe perete, de pe raft și de pe masă (HTML).
2. Copiați `css/themes/bowl.css` în `css/themes/<tema>.css` pentru culorile peretelui și desenul decorului (regulile încep cu `.theme-<tema>`).
3. Adăugați cele două fișiere în `index.html`, lângă celelalte teme.

Pozițiile sunt în pixelii scenei: 1600×900, iar blatul mesei este la y = 700.

## Tehnic

HTML + CSS + JavaScript, fără biblioteci și fără fișiere de sunet. Scena de 1600×900 se scalează după ecran; peretele și masa continuă până la marginile ecranului (16:9 sau 4:3).

```
index.html         scena (perete, fereastră, raft, masă, coș, bilețel) și ecranul învățătoarei
css/style.css      tot ce este comun: decorul de bază, bilețelul împăturit în 4, butoanele
css/themes/        decorul fiecărei teme
js/themes.js       lista temelor
js/themes/         fiecare temă: recipientul, pozițiile, sunetul, decorul
js/game.js         jocul: săriturile lui Bubu, căutarea, desfacerea bilețelului, răspunsul, coșul
js/sound.js        sunetele, făcute pe loc cu Web Audio (hârtie, sticlă, material, clopoței, fanfară, aplauze)
js/fx.js           confetti și steluțe
js/setup.js        ecranul învățătoarei
assets/            poza lui Bubu și iconița
```

Numele jocului de pe ghirlandă este în `index.html`, în `data-text` de la `#garland`.

Fonturile vin de la Google Fonts (Andika, Playwrite RO, Baloo 2). Fără internet, jocul merge cu fonturile calculatorului.
