/* Build-time: fill every multilingual object in app.json with all Homey
 * supported languages, and generate matching /locales files. Re-runnable. */
const fs = require('fs');
const path = require('path');
const root = __dirname;
const LANGS = ['nl', 'de', 'fr', 'it', 'sv', 'es', 'da', 'ru', 'pl', 'ko', 'pt'];

const T = {
  "Keep an eye on your traps and know when they need attention.": { nl: "Houd je vallen in de gaten en weet wanneer ze aandacht nodig hebben.", de: "Behalte deine Fallen im Blick und erfahre, wann sie Aufmerksamkeit brauchen.", fr: "Gardez un œil sur vos pièges et sachez quand ils nécessitent votre attention.", it: "Tieni d'occhio le tue trappole e scopri quando richiedono attenzione.", sv: "Håll koll på dina fällor och få veta när de behöver ses till.", es: "Vigila tus trampas y entérate de cuándo necesitan atención.", da: "Hold øje med dine fælder, og få at vide, hvornår de kræver opmærksomhed.", ru: "Следите за своими ловушками и узнавайте, когда им нужно внимание.", pl: "Miej oko na swoje pułapki i wiedz, kiedy wymagają uwagi.", ko: "덫을 주시하고 점검이 필요한 시점을 확인하세요.", pt: "Fique de olho nas suas armadilhas e saiba quando precisam de atenção." },
  "Kills": { nl: "Vangsten", de: "Fänge", fr: "Captures", it: "Catture", sv: "Fångster", es: "Capturas", da: "Fangster", ru: "Пойманные", pl: "Złapane", ko: "포획 수", pt: "Capturas" },
  "CO₂ left": { nl: "CO₂ resterend", de: "CO₂ übrig", fr: "CO₂ restant", it: "CO₂ rimanente", sv: "CO₂ kvar", es: "CO₂ restante", da: "CO₂ tilbage", ru: "Остаток CO₂", pl: "Pozostały CO₂", ko: "남은 CO₂", pt: "CO₂ restante" },
  "Lure left": { nl: "Lokaas resterend", de: "Köder übrig", fr: "Appât restant", it: "Esca rimanente", sv: "Bete kvar", es: "Cebo restante", da: "Lokkemad tilbage", ru: "Остаток приманки", pl: "Pozostała przynęta", ko: "남은 미끼", pt: "Isca restante" },
  "Lure level": { nl: "Lokaasniveau", de: "Köderstand", fr: "Niveau d'appât", it: "Livello esca", sv: "Betesnivå", es: "Nivel de cebo", da: "Lokkemadsniveau", ru: "Уровень приманки", pl: "Poziom przynęty", ko: "미끼 잔량", pt: "Nível de isca" },
  "Active": { nl: "Actief", de: "Aktiv", fr: "Actif", it: "Attiva", sv: "Aktiv", es: "Activa", da: "Aktiv", ru: "Активна", pl: "Aktywna", ko: "활성", pt: "Ativa" },
  "CO₂ low": { nl: "CO₂ laag", de: "CO₂ niedrig", fr: "CO₂ faible", it: "CO₂ in esaurimento", sv: "CO₂ lågt", es: "CO₂ bajo", da: "CO₂ lavt", ru: "Мало CO₂", pl: "Niski poziom CO₂", ko: "CO₂ 부족", pt: "CO₂ baixo" },
  "Lure low": { nl: "Lokaas laag", de: "Köder niedrig", fr: "Appât faible", it: "Esca in esaurimento", sv: "Bete lågt", es: "Cebo bajo", da: "Lokkemad lavt", ru: "Мало приманки", pl: "Niski poziom przynęty", ko: "미끼 부족", pt: "Isca baixa" },
  "strikes": { nl: "slagen", de: "Auslösungen", fr: "déclenchements", it: "scatti", sv: "slag", es: "disparos", da: "udløsninger", ru: "сраб.", pl: "uderzenia", ko: "회", pt: "disparos" },
  "days": { nl: "dagen", de: "Tage", fr: "jours", it: "giorni", sv: "dagar", es: "días", da: "dage", ru: "дн.", pl: "dni", ko: "일", pt: "dias" },
  "A mouse was caught": { nl: "Een muis is gevangen", de: "Eine Maus wurde gefangen", fr: "Une souris a été capturée", it: "Un topo è stato catturato", sv: "En mus fångades", es: "Se capturó un ratón", da: "En mus blev fanget", ru: "Поймана мышь", pl: "Złapano mysz", ko: "쥐가 잡혔습니다", pt: "Um rato foi capturado" },
  "CO₂ is running low": { nl: "CO₂ raakt op", de: "CO₂ geht zur Neige", fr: "Le CO₂ est presque épuisé", it: "Il CO₂ sta per esaurirsi", sv: "CO₂ börjar ta slut", es: "El CO₂ se está agotando", da: "CO₂ er ved at løbe tør", ru: "CO₂ заканчивается", pl: "Kończy się CO₂", ko: "CO₂가 부족해지고 있습니다", pt: "O CO₂ está a acabar" },
  "Lure is running low": { nl: "Lokaas raakt op", de: "Köder geht zur Neige", fr: "L'appât est presque épuisé", it: "L'esca sta per esaurirsi", sv: "Betet börjar ta slut", es: "El cebo se está agotando", da: "Lokkemaden er ved at løbe tør", ru: "Приманка заканчивается", pl: "Kończy się przynęta", ko: "미끼가 부족해지고 있습니다", pt: "A isca está a acabar" },
  "Triggers when the kill count increases.": { nl: "Wordt geactiveerd wanneer het aantal vangsten toeneemt.", de: "Wird ausgelöst, wenn die Anzahl der Fänge steigt.", fr: "Se déclenche lorsque le nombre de captures augmente.", it: "Si attiva quando il numero di catture aumenta.", sv: "Utlöses när antalet fångster ökar.", es: "Se activa cuando aumenta el número de capturas.", da: "Udløses, når antallet af fangster stiger.", ru: "Срабатывает, когда число пойманных увеличивается.", pl: "Uruchamia się, gdy liczba złapanych rośnie.", ko: "포획 수가 증가하면 실행됩니다.", pt: "É acionado quando o número de capturas aumenta." },
  "Total kills": { nl: "Totaal aantal vangsten", de: "Fänge insgesamt", fr: "Captures totales", it: "Catture totali", sv: "Totalt antal fångster", es: "Capturas totales", da: "Fangster i alt", ru: "Всего пойманных", pl: "Łączna liczba złapanych", ko: "총 포획 수", pt: "Total de capturas" },
  "CO₂ left !{{is|is not}} below": { nl: "CO₂ resterend !{{is|is niet}} onder", de: "CO₂ übrig !{{ist|ist nicht}} unter", fr: "CO₂ restant !{{est|n'est pas}} inférieur à", it: "CO₂ rimanente !{{è|non è}} sotto", sv: "CO₂ kvar !{{är|är inte}} under", es: "CO₂ restante !{{está|no está}} por debajo de", da: "CO₂ tilbage !{{er|er ikke}} under", ru: "Остаток CO₂ !{{ниже|не ниже}}", pl: "Pozostały CO₂ !{{jest|nie jest}} poniżej", ko: "남은 CO₂가 !{{미만이다|미만이 아니다}}", pt: "CO₂ restante !{{está|não está}} abaixo de" },
  "CO₂ left !{{is|is not}} below [[value]]": { nl: "CO₂ resterend !{{is|is niet}} onder [[value]]", de: "CO₂ übrig !{{ist|ist nicht}} unter [[value]]", fr: "CO₂ restant !{{est|n'est pas}} inférieur à [[value]]", it: "CO₂ rimanente !{{è|non è}} sotto [[value]]", sv: "CO₂ kvar !{{är|är inte}} under [[value]]", es: "CO₂ restante !{{está|no está}} por debajo de [[value]]", da: "CO₂ tilbage !{{er|er ikke}} under [[value]]", ru: "Остаток CO₂ !{{ниже|не ниже}} [[value]]", pl: "Pozostały CO₂ !{{jest|nie jest}} poniżej [[value]]", ko: "남은 CO₂가 [[value]] !{{미만이다|미만이 아니다}}", pt: "CO₂ restante !{{está|não está}} abaixo de [[value]]" },
  "Lure days left !{{is|is not}} below": { nl: "Resterende lokaasdagen !{{is|is niet}} onder", de: "Verbleibende Köder-Tage !{{sind|sind nicht}} unter", fr: "Jours d'appât restants !{{sont|ne sont pas}} inférieurs à", it: "Giorni di esca rimanenti !{{sono|non sono}} sotto", sv: "Betesdagar kvar !{{är|är inte}} under", es: "Días de cebo restantes !{{están|no están}} por debajo de", da: "Resterende lokkemadsdage !{{er|er ikke}} under", ru: "Остаток дней приманки !{{ниже|не ниже}}", pl: "Pozostałe dni przynęty !{{są|nie są}} poniżej", ko: "남은 미끼 일수가 !{{미만이다|미만이 아니다}}", pt: "Dias de isca restantes !{{estão|não estão}} abaixo de" },
  "Lure days left !{{is|is not}} below [[value]]": { nl: "Resterende lokaasdagen !{{is|is niet}} onder [[value]]", de: "Verbleibende Köder-Tage !{{sind|sind nicht}} unter [[value]]", fr: "Jours d'appât restants !{{sont|ne sont pas}} inférieurs à [[value]]", it: "Giorni di esca rimanenti !{{sono|non sono}} sotto [[value]]", sv: "Betesdagar kvar !{{är|är inte}} under [[value]]", es: "Días de cebo restantes !{{están|no están}} por debajo de [[value]]", da: "Resterende lokkemadsdage !{{er|er ikke}} under [[value]]", ru: "Остаток дней приманки !{{ниже|не ниже}} [[value]]", pl: "Pozostałe dni przynęty !{{są|nie są}} poniżej [[value]]", ko: "남은 미끼 일수가 [[value]] !{{미만이다|미만이 아니다}}", pt: "Dias de isca restantes !{{estão|não estão}} abaixo de [[value]]" },
  "Goodnature Trap": { nl: "Goodnature-val", de: "Goodnature-Falle", fr: "Piège Goodnature", it: "Trappola Goodnature", sv: "Goodnature-fälla", es: "Trampa Goodnature", da: "Goodnature-fælde", ru: "Ловушка Goodnature", pl: "Pułapka Goodnature", ko: "Goodnature 덫", pt: "Armadilha Goodnature" },
  "Email": { nl: "E-mail", de: "E-Mail", fr: "E-mail", it: "E-mail", sv: "E-post", es: "Correo electrónico", da: "E-mail", ru: "Эл. почта", pl: "E-mail", ko: "이메일", pt: "E-mail" },
  "Password": { nl: "Wachtwoord", de: "Passwort", fr: "Mot de passe", it: "Password", sv: "Lösenord", es: "Contraseña", da: "Adgangskode", ru: "Пароль", pl: "Hasło", ko: "비밀번호", pt: "Palavra-passe" },
  "Trap model": { nl: "Valmodel", de: "Fallenmodell", fr: "Modèle de piège", it: "Modello trappola", sv: "Fällmodell", es: "Modelo de trampa", da: "Fældemodel", ru: "Модель ловушки", pl: "Model pułapki", ko: "덫 모델", pt: "Modelo de armadilha" },
  "Warnings": { nl: "Waarschuwingen", de: "Warnungen", fr: "Avertissements", it: "Avvisi", sv: "Varningar", es: "Avisos", da: "Advarsler", ru: "Предупреждения", pl: "Ostrzeżenia", ko: "경고", pt: "Avisos" },
  "Polling": { nl: "Ophalen", de: "Abruf", fr: "Interrogation", it: "Interrogazione", sv: "Hämtning", es: "Sondeo", da: "Hentning", ru: "Опрос", pl: "Odpytywanie", ko: "폴링", pt: "Consulta" },
  "Information": { nl: "Informatie", de: "Informationen", fr: "Informations", it: "Informazioni", sv: "Information", es: "Información", da: "Information", ru: "Информация", pl: "Informacje", ko: "정보", pt: "Informações" },
  "CO₂ capacity (strikes per canister)": { nl: "CO₂-capaciteit (slagen per cartridge)", de: "CO₂-Kapazität (Auslösungen pro Kartusche)", fr: "Capacité CO₂ (déclenchements par cartouche)", it: "Capacità CO₂ (scatti per cartuccia)", sv: "CO₂-kapacitet (slag per patron)", es: "Capacidad de CO₂ (disparos por cartucho)", da: "CO₂-kapacitet (udløsninger pr. patron)", ru: "Ёмкость CO₂ (срабатываний на баллон)", pl: "Pojemność CO₂ (uderzenia na nabój)", ko: "CO₂ 용량 (카트리지당 횟수)", pt: "Capacidade de CO₂ (disparos por cartucho)" },
  "Lure lifespan (days)": { nl: "Levensduur lokaas (dagen)", de: "Köder-Lebensdauer (Tage)", fr: "Durée de vie de l'appât (jours)", it: "Durata esca (giorni)", sv: "Betets livslängd (dagar)", es: "Vida útil del cebo (días)", da: "Lokkemadens levetid (dage)", ru: "Срок службы приманки (дней)", pl: "Żywotność przynęty (dni)", ko: "미끼 수명 (일)", pt: "Duração da isca (dias)" },
  "Warn when CO₂ strikes left is at or below": { nl: "Waarschuw wanneer resterende CO₂-slagen gelijk is aan of lager dan", de: "Warnen, wenn verbleibende CO₂-Auslösungen gleich oder unter", fr: "Avertir quand les déclenchements CO₂ restants sont inférieurs ou égaux à", it: "Avvisa quando gli scatti CO₂ rimanenti sono pari o inferiori a", sv: "Varna när återstående CO₂-slag är lika med eller under", es: "Avisar cuando los disparos de CO₂ restantes sean iguales o inferiores a", da: "Advar, når resterende CO₂-udløsninger er lig med eller under", ru: "Предупреждать, когда остаток срабатываний CO₂ не больше", pl: "Ostrzegaj, gdy pozostałe uderzenia CO₂ są równe lub poniżej", ko: "남은 CO₂ 횟수가 다음 이하일 때 경고", pt: "Avisar quando os disparos de CO₂ restantes forem iguais ou inferiores a" },
  "Warn when lure days left is at or below": { nl: "Waarschuw wanneer resterende lokaasdagen gelijk is aan of lager dan", de: "Warnen, wenn verbleibende Köder-Tage gleich oder unter", fr: "Avertir quand les jours d'appât restants sont inférieurs ou égaux à", it: "Avvisa quando i giorni di esca rimanenti sono pari o inferiori a", sv: "Varna när återstående betesdagar är lika med eller under", es: "Avisar cuando los días de cebo restantes sean iguales o inferiores a", da: "Advar, når resterende lokkemadsdage er lig med eller under", ru: "Предупреждать, когда остаток дней приманки не больше", pl: "Ostrzegaj, gdy pozostałe dni przynęty są równe lub poniżej", ko: "남은 미끼 일수가 다음 이하일 때 경고", pt: "Avisar quando os dias de isca restantes forem iguais ou inferiores a" },
  "Poll interval (minutes)": { nl: "Ophaalinterval (minuten)", de: "Abrufintervall (Minuten)", fr: "Intervalle d'interrogation (minutes)", it: "Intervallo di interrogazione (minuti)", sv: "Hämtningsintervall (minuter)", es: "Intervalo de sondeo (minutos)", da: "Hentningsinterval (minutter)", ru: "Интервал опроса (минуты)", pl: "Interwał odpytywania (minuty)", ko: "폴링 간격 (분)", pt: "Intervalo de consulta (minutos)" },
  "Serial number": { nl: "Serienummer", de: "Seriennummer", fr: "Numéro de série", it: "Numero di serie", sv: "Serienummer", es: "Número de serie", da: "Serienummer", ru: "Серийный номер", pl: "Numer seryjny", ko: "일련번호", pt: "Número de série" },
  "Model": { nl: "Model", de: "Modell", fr: "Modèle", it: "Modello", sv: "Modell", es: "Modelo", da: "Model", ru: "Модель", pl: "Model", ko: "모델", pt: "Modelo" },
  "Firmware": { nl: "Firmware", de: "Firmware", fr: "Micrologiciel", it: "Firmware", sv: "Firmware", es: "Firmware", da: "Firmware", ru: "Прошивка", pl: "Firmware", ko: "펌웨어", pt: "Firmware" },
  "Last synced": { nl: "Laatst gesynchroniseerd", de: "Zuletzt synchronisiert", fr: "Dernière synchronisation", it: "Ultima sincronizzazione", sv: "Senast synkroniserad", es: "Última sincronización", da: "Senest synkroniseret", ru: "Последняя синхронизация", pl: "Ostatnia synchronizacja", ko: "마지막 동기화", pt: "Última sincronização" },
  "This trap is no longer in your Goodnature account": { nl: "Deze val staat niet meer in je Goodnature-account", de: "Diese Falle ist nicht mehr in deinem Goodnature-Konto", fr: "Ce piège ne figure plus dans votre compte Goodnature", it: "Questa trappola non è più nel tuo account Goodnature", sv: "Den här fällan finns inte längre i ditt Goodnature-konto", es: "Esta trampa ya no está en tu cuenta de Goodnature", da: "Denne fælde findes ikke længere på din Goodnature-konto", ru: "Этой ловушки больше нет в вашем аккаунте Goodnature", pl: "Tej pułapki nie ma już na Twoim koncie Goodnature", ko: "이 덫은 더 이상 Goodnature 계정에 없습니다", pt: "Esta armadilha já não está na sua conta Goodnature" }
};

const KEEP = new Set(['Goodnature', '%']); // proper noun / symbol: same in every language

const misses = new Set();
function walk(node) {
  if (Array.isArray(node)) { node.forEach(walk); return; }
  if (node && typeof node === 'object') {
    if (typeof node.en === 'string') {
      const en = node.en;
      if (KEEP.has(en)) { for (const l of LANGS) node[l] = en; }
      else if (T[en]) { for (const l of LANGS) if (!node[l]) node[l] = T[en][l]; }
      else misses.add(en);
    }
    for (const k of Object.keys(node)) {
      if (node[k] && typeof node[k] === 'object') walk(node[k]);
    }
  }
}

const appPath = path.join(root, 'app.json');
const app = JSON.parse(fs.readFileSync(appPath, 'utf8'));
walk(app);
fs.writeFileSync(appPath, JSON.stringify(app, null, 2) + '\n');
console.log('app.json translated. Untranslated strings:', misses.size ? [...misses] : 'none');

// locale files for runtime strings (this.homey.__())
const goneKey = 'This trap is no longer in your Goodnature account';
const gone = { en: goneKey, no: 'Denne fella finnes ikke lenger på Goodnature-kontoen din' };
for (const l of LANGS) gone[l] = T[goneKey][l];
for (const [l, text] of Object.entries(gone)) {
  fs.writeFileSync(path.join(root, 'locales', `${l}.json`), JSON.stringify({ error: { gone: text } }, null, 2) + '\n');
}
console.log('locale files written:', Object.keys(gone).join(', '));
