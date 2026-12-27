/* Textele. Mottoul e propunerea din runda a doua, neaprobată încă; celelalte variante se văd pe pagină cu ?motto=2 … ?motto=5. */
export const TEXTE = {
  ro: { titlu: 'Prodius studio web', clienti: 'Clienți', atelier: 'Atelier', joaca: 'Joacă', sari: 'Sari peste intro', scrie: 'Scrie-mi despre firma ta', pozitie: 'Ce se vede pe ecran',
    ziClienti: 'Ei au trecut deja.', ziAtelier: 'Aici încerc lucruri.', ziJoaca: 'Astea-s de plăcere.', curand: 'în curând', liber: 'Loc liber', nClienti: 'Aici vine lucrarea.', nAtelier: 'Aici vin animațiile.', nJoaca: 'Aici vine jocul.', inainte: 'Înapoi', dupa: 'Înainte' },
  en: { titlu: 'Prodius web studio', clienti: 'Clients', atelier: 'Workshop', joaca: 'Play', sari: 'Skip intro', scrie: 'Tell me about your company', pozitie: 'What is on the screen',
    ziClienti: 'They went first.', ziAtelier: 'Where I try things.', ziJoaca: 'Just for fun.', curand: 'soon', liber: 'Free slot', nClienti: 'The work goes here.', nAtelier: 'Animations go here.', nJoaca: 'The game goes here.', inainte: 'Back', dupa: 'Next' },
  ru: { titlu: 'Веб-студия Prodius', clienti: 'Клиенты', atelier: 'Мастерская', joaca: 'Игры', sari: 'Пропустить', scrie: 'Расскажите о компании', pozitie: 'Что на экране',
    ziClienti: 'Эти уже прошли.', ziAtelier: 'Здесь я пробую.', ziJoaca: 'Это для удовольствия.', curand: 'скоро', liber: 'Свободно', nClienti: 'Здесь будет работа.', nAtelier: 'Здесь будут анимации.', nJoaca: 'Здесь будет игра.', inainte: 'Назад', dupa: 'Дальше' },
};
/* fel: „crește” = mic în stânga, uriaș în dreapta; „scade” = invers; „egal” = un singur rând, la fel de mare. */
const MOTTO = [
  { fel: 'creste', ro: ['Ceilalți?', 'După tine.', 'Mesajul, imaginea și site-ul le fac eu. Tu treci înainte.'], ru: ['Остальные?', 'После вас.', 'Слова, образ и сайт беру на себя. Вы проходите вперёд.'], en: ['The competition?', 'After you.', 'I do the message, the image and the website. You go first.'] },
  { fel: 'creste', ro: ['Sunt alții.', 'Și ești tu.', 'Tu știi diferența. Eu o pun în mesaj, în imagine și pe site.'], ru: ['Есть другие.', 'А есть вы.', 'Вы эту разницу знаете. Я покажу её в словах, в образе и на сайте.'], en: ['There’s them.', 'Then there’s you.', 'You know the difference. I put it in the message, the image and the site.'] },
  { fel: 'egal', ro: ['Închide', 'celelalte taburi.', 'Așa să facă și clienții tăi când te găsesc. Mesajul, imaginea și site-ul le fac eu.'], ru: ['Закройте', 'другие вкладки.', 'Пусть и ваши клиенты так делают. Слова, образ и сайт беру на себя.'], en: ['Close the', 'other tabs.', 'Your clients should do the same when they find you. I do the message, the image and the website.'] },
  { fel: 'scade', ro: ['Să te ajungă,', 'dacă pot.', 'Avansul ți-l dau eu: mesajul, imaginea și site-ul.'], ru: ['Догонят,', 'если смогут.', 'Фору даю я: слова, образ и сайт.'], en: ['Catch you?', 'Let them try.', 'I give you the head start: the message, the image, the website.'] },
  { fel: 'egal', ro: ['N-au cu cine', 'să te compare.', 'Când toți arată la fel, se alege după preț. Mesajul, imaginea și site-ul tău le fac eu.'], ru: ['Вас не с кем', 'сравнить.', 'Когда все одинаковы, выбирают по цене. Слова, образ и сайт беру на себя.'], en: ['Good luck', 'comparing.', 'When everyone looks the same, people pick on price. I do your message, image and website.'] },
][Math.min(5, Math.max(1, +(new URLSearchParams(location.search).get('motto')) || 1)) - 1];
export const FEL = MOTTO.fel; for (const l in TEXTE) { const [m1, m2, sub] = MOTTO[l]; Object.assign(TEXTE[l], { m1, m2, sub }); }
/* Ce e pe cele trei ecrane din vizieră. Deocamdată locuri goale, până vin imaginile lucrărilor. */
export const ECRANE = [
  { id: 'atelier', nota: 'nAtelier', randuri: [{ t: 'liber' }, { t: 'liber' }, { t: 'liber' }, { t: 'liber' }] },
  { id: 'clienti', nota: 'nClienti', randuri: [{ nume: 'anv.md' }, { nume: 'banel.md' }, { nume: 'dexurban.md' }, { nume: 'fototeca.md', curand: true }] },
  { id: 'joaca', nota: 'nJoaca', randuri: [{ nume: 'Café Miau' }, { nume: 'Moldova-i mică' }, { nume: 'Cine pe cine iubește?' }, { nume: 'Cât de adecvat ești?' }, { nume: 'Roșcățica' }] },
];
