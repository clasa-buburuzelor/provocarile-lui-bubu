# Citește cu Bubu

Joc de citit pentru clasa pregătitoare (6–7 ani), făcut pentru tabla inteligentă. Scopul lui este să le facă poftă copiilor să citească.

Pe masă stă un bol de sticlă plin cu bilețele colorate. Un copil apasă butonul mare **„Alege un bilețel!”**, iar Bubu:

1. se pregătește, țopăie până la bol și sare sus, deasupra lui;
2. plonjează cu capul înainte printre bilețele (o vedem prin sticlă, cu picioarele în sus, cum scotocește, iar bolul se clatină și bilețelele sar);
3. iese dintr-un salt cu un bilețel și aterizează înapoi pe masă;
4. bilețelul zboară în mijlocul ecranului, tremură puțin și se desface: întâi în două, apoi încă o dată, cu foșnet de hârtie;
5. pe bilețelul deschis apare, cu litere foarte mari, cuvântul sau propoziția de citit.

Copiii citesc. Învățătoarea apasă apoi:

- **Bravo!** (steluța din stânga): confetti, aplauze, o mică fanfară și o steluță aurie lipită pe bilețel, iar Bubu sare de bucurie;
- **Alt bilețel** (săgeata din dreapta): bilețelul zboară în coșul din dreapta, iar numărul de pe steluța de deasupra coșului crește. Așa se vede câte bilețele a citit clasa.

Pe eticheta de pe bol se vede câte bilețele au mai rămas. Când bolul se golește, Bubu se uită în el, apare „Ați citit toate bilețelele!” cu confetti, iar butonul verde pune bilețelele înapoi în bol (zboară din coș înapoi în bol).

## Pentru învățătoare

La deschidere apare ecranul cu **lista**: câte un cuvânt sau o propoziție pe fiecare rând. Fiecare rând devine un bilețel. Lista se păstrează în browser, deci data viitoare este tot acolo. Butoanele „Exemplu: cuvinte” și „Exemplu: propoziții” pun o listă gata făcută.

Opțiuni:

- **Literele**: cum le-ați scris, TOATE MARI sau toate mici;
- **Scrisul**: de tipar (fontul Andika, făcut pentru copiii care învață să citească) sau de mână (fontul Playwrite România, scrisul de mână de la școală);
- **Bilețelul citit nu se mai pune înapoi în bol** (bifat de obicei). Fără bifă, bolul nu se golește niciodată și bilețelele se pot repeta (dar niciodată de două ori la rând).

**Copiază linkul cu lista** pune lista în adresa paginii (după `#lista=`). Linkul se poate deschide pe alt calculator, de exemplu pe cel de la tablă, și vine cu lista și opțiunile deja completate.

**Începe jocul** trece pe ecran complet. Butoanele mici din colțul din dreapta jos: ✏️ înapoi la listă, sunet pornit/oprit, ecran complet.

Literele se măresc singure cât încape pe bilețel: un cuvânt scurt umple tot bilețelul, o propoziție lungă se scrie pe mai multe rânduri, fără să se rupă cuvintele.

Pentru telecomandă sau tastatură: **Spațiu** sau **Enter** alege un bilețel și apoi trece la următorul, **B** înseamnă „Bravo!”.

## Tehnic

HTML + CSS + JavaScript, fără biblioteci și fără fișiere de sunet. Decorul este o scenă de 1600×900, scalată după ecran; peretele și masa continuă până la marginile ecranului, deci jocul arată bine și pe table 16:9, și pe cele 4:3.

```
index.html     scena: peretele, fereastra, raftul, bolul, coșul, bilețelul, ecranul cu lista
css/style.css  tot desenul făcut din CSS (decorul, bilețelul împăturit în 4, butoanele)
js/game.js     jocul: săriturile lui Bubu, căutarea în bol, desfacerea bilețelului, coșul
js/sound.js    sunetele, făcute pe loc cu Web Audio: hârtia (foșnet din zgomot filtrat), sticla, săriturile, fanfara, aplauzele
js/fx.js       confetti și steluțe (canvas)
js/setup.js    ecranul cu lista, opțiunile, linkul cu lista
assets/        poza lui Bubu și iconița (aceleași ca în „Unde e Bubu?”)
```

Bilețelul deschis este făcut din patru sferturi, fiecare cu fața (o bucată din text) și spatele (hârtie). Este împăturit cu transformări 3D din CSS: jumătatea dreaptă peste cea stângă, apoi jumătatea de sus peste cea de jos. Se desface în ordine inversă.

Fonturile vin de la Google Fonts (Andika, Playwrite RO, Baloo 2). Fără internet, jocul merge cu fonturile calculatorului.
