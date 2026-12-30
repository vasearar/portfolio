/* Textele, în trei limbi. */
export const TEXTE = {
  ro: { titlu: 'Prodius studio web', descriere: 'Site-uri, texte și design pentru firme.', portret: 'Portretul unei femei din crom, cu vizieră neagră și căști', lucrari: 'Lucrările', clienti: 'Clienți', atelier: 'Atelier', joaca: 'Joacă', sari: 'Sari peste intro', pozitie: 'Ce se vede pe ecran',
    ziClienti: 'Ce reprezintă ei, pe web.', ziAtelier: 'Animații din studio.', ziJoaca: 'Jocuri din studio.', curand: 'în curând', liber: 'În pregătire', nClienti: 'Proiectul apare în curând.', nAtelier: 'Animațiile apar în curând.', nJoaca: 'Jocul apare în curând.', inainte: 'Precedentul', dupa: 'Următorul' },
  en: { titlu: 'Prodius web studio', descriere: 'Websites, copy and design for businesses.', portret: 'Portrait of a chrome woman with a black visor and headphones', lucrari: 'Work', clienti: 'Clients', atelier: 'Workshop', joaca: 'Play', sari: 'Skip intro', pozitie: 'What’s on screen',
    ziClienti: 'What they stand for, on the web.', ziAtelier: 'Studio animations.', ziJoaca: 'Studio games.', curand: 'soon', liber: 'In the works', nClienti: 'This project is coming soon.', nAtelier: 'Animations are coming soon.', nJoaca: 'The game is coming soon.', inainte: 'Previous', dupa: 'Next' },
  ru: { titlu: 'Веб-студия Prodius', descriere: 'Сайты, тексты и дизайн для компаний.', portret: 'Портрет хромированной женщины с чёрным визором и в наушниках', lucrari: 'Работы', clienti: 'Клиенты', atelier: 'Мастерская', joaca: 'Игры', sari: 'Пропустить вступление', pozitie: 'Что на экране',
    ziClienti: 'Что за ними стоит, в сети.', ziAtelier: 'Анимации студии.', ziJoaca: 'Игры студии.', curand: 'скоро', liber: 'Готовится', nClienti: 'Проект скоро появится.', nAtelier: 'Анимации скоро появятся.', nJoaca: 'Игра скоро появится.', inainte: 'Назад', dupa: 'Вперёд' },
};
/* Primul ecran: două fraze, la aceeași mărime, și butonul. Pe telefon fiecare frază se rupe după „știi”; spațiile care nu se rup țin restul împreună. */
const PRIMUL = {
  ro: ['Tu\u00a0știi ce\u00a0reprezinți.', 'Eu\u00a0știu cum\u00a0se\u00a0arată.', 'Discutăm proiectul'],
  ru: ['Вы\u00a0знаете, что\u00a0за\u00a0вами\u00a0стоит.', 'Я\u00a0знаю, как\u00a0это\u00a0показать.', 'Обсудить проект'],
  en: ['You\u00a0know what\u00a0you\u00a0stand\u00a0for.', 'I\u00a0know how\u00a0to\u00a0show\u00a0it.', 'Discuss your project'],
};
for (const l in TEXTE) { const [m1, m2, scrie] = PRIMUL[l]; Object.assign(TEXTE[l], { m1, m2, scrie }); }
/* Ce e pe cele trei ecrane din vizieră. Deocamdată locuri goale, până vin imaginile lucrărilor. */
export const ECRANE = [
  { id: 'atelier', nota: 'nAtelier', randuri: [{ t: 'liber' }, { t: 'liber' }, { t: 'liber' }, { t: 'liber' }] },
  { id: 'clienti', nota: 'nClienti', randuri: [{ nume: 'anv.md' }, { nume: 'banel.md' }, { nume: 'dexurban.md' }, { nume: 'fototeca.md', curand: true }] },
  { id: 'joaca', nota: 'nJoaca', randuri: [{ nume: 'Café Miau' }, { nume: 'Moldova-i mică' }, { nume: 'Cine pe cine iubește?' }, { nume: 'Cât de adecvat ești?' }, { nume: 'Roșcățica' }] },
];

/* Datele de contact din subsol. De completat aici, o singură dată; cât sunt goale, pagina arată un text de umplutură, fără link. */
export const DATE = { email: '', telefon: '' };
/* Formularul (c = ce scrie pe el, i = ce spune ecranul mic, g = ce lipsește) și subsolul (s). Partea dintre [ ] apare doar după ce e completat e-mailul. */
const SUB = {
  ro: { cTitlu: 'Spune-mi ce reprezinți.', cSub: 'Un telefon sau un e-mail e destul. Restul îl discutăm.', cNume: 'Numele tău', cFirma: 'Firma', cContact: 'Telefon sau e-mail', cMesaj: 'Cu ce se ocupă firma ta?', cMesajAjutor: 'Și ce site ai în vedere, dacă știi deja.', cTrimite: 'Trimite', cAjuns: 'Mesajul a ajuns.', cRaspund: 'Îl citesc și îți răspund.', cAltul: 'Trimite alt mesaj',
    iGata: 'Durează un minut.', iFirma: 'Se poate lăsa gol.', iContact: 'Telefon sau e-mail, cum preferi.', iPlin: 'Gata de trimis.', iLipsa: 'Aproape gata.', iPleaca: 'Se trimite…', iNelegat: 'Formularul nu e conectat încă. Mesajul n-a plecat.', iCazut: 'Mesajul n-a plecat. Încearcă din nou[ sau scrie la {email}]. Textul e tot aici.',
    gNume: 'Cum să mă adresez?', gGol: 'Lasă un telefon sau un e-mail, ca să pot răspunde.', gContact: 'Verifică numărul sau adresa.', gMesaj: 'Se poate lăsa gol.',
    sTitlu: 'Contact', sDespre: 'Site-ul meu se termină aici. Al tău poate\u00a0începe.', sEmail: 'E-mail', sTelefon: 'Telefon', sEmailGol: 'e-mailul studioului', sTelefonGol: 'telefonul studioului', sSus: 'Sus', },
  en: { cTitlu: 'Tell me what you stand for.', cSub: 'A phone number or an e-mail is enough. We’ll discuss the rest.', cNume: 'Your name', cFirma: 'Company', cContact: 'Phone or e-mail', cMesaj: 'What does your company do?', cMesajAjutor: 'And the site you have in mind, if you know.', cTrimite: 'Send', cAjuns: 'Message received.', cRaspund: 'I’ll read it and get back to you.', cAltul: 'Send another message',
    iGata: 'It takes a minute.', iFirma: 'Can be left empty.', iContact: 'Phone or e-mail, as you prefer.', iPlin: 'Ready to send.', iLipsa: 'Almost there.', iPleaca: 'Sending…', iNelegat: 'The form isn’t connected yet. Nothing was sent.', iCazut: 'The message didn’t go. Try again[ or write to {email}]. Your text is still here.',
    gNume: 'How should I address you?', gGol: 'Leave a phone number or e-mail so I can reply.', gContact: 'Please check the number or address.', gMesaj: 'Can be left empty.',
    sTitlu: 'Contact', sDespre: 'My website ends here. Yours can\u00a0begin.', sEmail: 'E-mail', sTelefon: 'Phone', sEmailGol: 'studio e-mail', sTelefonGol: 'studio phone', sSus: 'Top', },
  ru: { cTitlu: 'Расскажите, что\u00a0за\u00a0вами стоит.', cSub: 'Достаточно телефона или e-mail. Остальное обсудим.', cNume: 'Ваше имя', cFirma: 'Компания', cContact: 'Телефон или e-mail', cMesaj: 'Чем занимается ваша компания?', cMesajAjutor: 'И какой нужен сайт, если уже знаете.', cTrimite: 'Отправить', cAjuns: 'Сообщение получено.', cRaspund: 'Прочитаю и отвечу вам.', cAltul: 'Отправить ещё одно',
    iGata: 'Это займёт минуту.', iFirma: 'Можно не заполнять.', iContact: 'Телефон или e-mail, как удобнее.', iPlin: 'Можно отправлять.', iLipsa: 'Почти готово.', iPleaca: 'Отправляется…', iNelegat: 'Форма ещё не подключена. Сообщение не ушло.', iCazut: 'Сообщение не отправилось. Попробуйте ещё раз[ или напишите на {email}]. Ваш текст на месте.',
    gNume: 'Как к вам обращаться?', gGol: 'Оставьте телефон или e-mail, чтобы я мог ответить.', gContact: 'Проверьте номер или адрес.', gMesaj: 'Можно не заполнять.',
    sTitlu: 'Контакты', sDespre: 'Мой сайт заканчивается здесь. Ваш может\u00a0начаться.', sEmail: 'E-mail', sTelefon: 'Телефон', sEmailGol: 'e-mail студии', sTelefonGol: 'телефон студии', sSus: 'Наверх', },
};
const legat = s => s.replace(/([\p{L}\p{N}}])-(?=\p{L})/gu, '$1-\u2060').replace(/\[(.*?)\]/, (_, x) => DATE.email ? x.replace('{email}', DATE.email) : ''); // „e-mail”, „Scrie-mi” și „{n}-lea” nu se rup la cratimă
for (const l in SUB) for (const k in SUB[l]) TEXTE[l][k] = legat(SUB[l][k]);
for (const l in TEXTE) for (const k of ['m1', 'm2', 'scrie']) TEXTE[l][k] = legat(TEXTE[l][k]);
/* Formularul, runda 5: doar contactul e necesar. {sugestie} și {max} se completează în contact.js. */
const FORMULAR = {
  ro: { cObligatoriu: 'obligatoriu', cOptional: 'opțional', gSugestie: 'Ai vrut să scrii {sugestie}?', cDaSugestie: 'Da, corectează', cPastreaza: 'E corect așa', gDomeniu: 'Nu găsesc domeniul de după @. Verifică adresa.', gTelScurt: 'Numărul pare prea scurt.', gTelLung: 'Numărul pare prea lung.', gLung: 'Limita e de {max} de semne.', gLinkuri: 'Încap cel mult trei linkuri.', iPreaDes: 'Au plecat mai multe mesaje la rând. Peste câteva minute merge din nou.',
    gTelPrefix: 'Nu recunosc începutul numărului. Dacă e din altă țară, merge cu + și prefixul.', gTelFals: 'Pare un număr de probă. Scrie numărul real.', gTemporar: 'Pare o adresă temporară. Ai una permanentă?' },
  en: { cObligatoriu: 'required', cOptional: 'optional', gSugestie: 'Did you mean {sugestie}?', cDaSugestie: 'Yes, fix it', cPastreaza: 'It’s right as it is', gDomeniu: 'I can’t find the domain after the @. Please check the address.', gTelScurt: 'The number looks too short.', gTelLung: 'The number looks too long.', gLung: 'The limit is {max} characters.', gLinkuri: 'Three links at most.', iPreaDes: 'Several messages in a row. It will work again in a few minutes.',
    gTelPrefix: 'I don’t recognise how this number starts. If it’s from abroad, + and the country code will sort it.', gTelFals: 'This looks like a test number. Please enter your real one.', gTemporar: 'This looks like a temporary address. Do you have a permanent one?' },
  ru: { cObligatoriu: 'обязательно', cOptional: 'необязательно', gSugestie: 'Вы имели в виду {sugestie}?', cDaSugestie: 'Да, исправить', cPastreaza: 'Всё верно', gDomeniu: 'Не нахожу домен после @. Проверьте адрес.', gTelScurt: 'Номер выглядит слишком коротким.', gTelLung: 'Номер выглядит слишком длинным.', gLung: 'Лимит: {max} знаков.', gLinkuri: 'Не больше трёх ссылок.', iPreaDes: 'Несколько сообщений подряд. Через несколько минут получится снова.',
    gTelPrefix: 'Не узнаю начало номера. Если он из другой страны, поможет + и код страны.', gTelFals: 'Похоже на пробный номер. Укажите настоящий.', gTemporar: 'Похоже на временный адрес. Есть постоянный?' },
};
for (const l in FORMULAR) for (const k in FORMULAR[l]) TEXTE[l][k] = legat(FORMULAR[l][k]);
for (const l in TEXTE) for (const k in TEXTE[l]) if (/^[csg][A-Z]/.test(k)) TEXTE[l][k] = TEXTE[l][k].replace(/(?<![\p{L}\p{N}’'-])(\p{L}) (?=\S)/gu, '$1\u00a0'); // „Я”, „С”, „o” nu rămân singure la capăt de rând
/* Jucăria din subsol (j), contorul (k) și biletul de după câștig (p). {n}, {r}, {c} se completează pe loc. Pe ecranul jucăriei încap 12–13 semne; ce e mai lung se arată pe bucăți. */
const JOC = {
  ro: { jTitlu: 'Un joc cu site-ul', jInvita: 'Jucăm X și 0?', jRand: 'Rândul tău', jGandesc: 'Mă gândesc…', jCastig: 'Ai câștigat!', jEgal: 'Egal!', jDinNou: 'Încă o dată?', jPune: 'Pune X', jNou: 'Joc nou', jLiber: 'Rândul {r}, coloana {c}: liber', jAlTau: 'Rândul {r}, coloana {c}: X', jAlSau: 'Rândul {r}, coloana {c}: 0',
    kCat: 'Ești vizitatorul nr. {n}.', kPrimul: 'Ești primul vizitator.', kPa: 'Mulțumesc că ai trecut.',
    pTitlu: 'Frumos jucat!', pText: 'Partida e a ta. Iar prețul e încă în joc.', pNume: 'Numele (dacă vrei)', pContact: 'Telefon sau e-mail', pTrimite: 'Negociem', pNu: 'Altă dată', pGata: 'A ajuns. Țin minte cine a câștigat.', pBilet: 'Biletul tău' },
  en: { jTitlu: 'A game with the site', jInvita: 'Tic-tac-toe?', jRand: 'Your move', jGandesc: 'Thinking…', jCastig: 'You won!', jEgal: 'A draw!', jDinNou: 'One more?', jPune: 'Place X', jNou: 'New game', jLiber: 'Row {r}, column {c}: empty', jAlTau: 'Row {r}, column {c}: X', jAlSau: 'Row {r}, column {c}: O',
    kCat: 'You’re visitor no. {n}.', kPrimul: 'You’re the first visitor.', kPa: 'Thanks for stopping by.',
    pTitlu: 'Nicely played!', pText: 'You beat me. The price isn’t set in stone either.', pNume: 'Your name (if you like)', pContact: 'Phone or e-mail', pTrimite: 'Let’s deal', pNu: 'Another time', pGata: 'Got it. I’ll remember who won.', pBilet: 'Your ticket' },
  ru: { jTitlu: 'Игра с сайтом', jInvita: 'Сыграем?', jRand: 'Ваш ход', jGandesc: 'Думаю…', jCastig: 'Вы выиграли!', jEgal: 'Ничья!', jDinNou: 'Ещё раз?', jPune: 'Поставить крестик', jNou: 'Новая игра', jLiber: 'Ряд {r}, столбец {c}: пусто', jAlTau: 'Ряд {r}, столбец {c}: крестик', jAlSau: 'Ряд {r}, столбец {c}: нолик',
    kCat: 'Вы посетитель № {n}.', kPrimul: 'Вы первый посетитель.', kPa: 'Спасибо, что заглянули.',
    pTitlu: 'Красивая игра!', pText: 'Партия ваша. И цена тоже ещё в игре.', pNume: 'Имя (если хотите)', pContact: 'Телефон или e-mail', pTrimite: 'Договоримся', pNu: 'В другой раз', pGata: 'Дошло. Я запомню, кто выиграл.', pBilet: 'Ваш билет' },
};
for (const l in JOC) for (const k in JOC[l]) TEXTE[l][k] = legat(JOC[l][k]);
