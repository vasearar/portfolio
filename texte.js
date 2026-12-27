/* Textele. Mottoul e propunerea din runda a treia, neaprobată încă; celelalte variante se văd pe pagină cu ?motto=2 … ?motto=5. */
export const TEXTE = {
  ro: { titlu: 'Prodius studio web', clienti: 'Clienți', atelier: 'Atelier', joaca: 'Joacă', sari: 'Sari peste intro', scrie: 'Scrie-mi despre firma ta', pozitie: 'Ce se vede pe ecran',
    ziClienti: 'Le-am făcut împreună.', ziAtelier: 'Aici încerc lucruri.', ziJoaca: 'Aici ne jucăm.', curand: 'în curând', liber: 'Loc liber', nClienti: 'Aici vine lucrarea.', nAtelier: 'Aici vin animațiile.', nJoaca: 'Aici vine jocul.', inainte: 'Înapoi', dupa: 'Înainte' },
  en: { titlu: 'Prodius web studio', clienti: 'Clients', atelier: 'Workshop', joaca: 'Play', sari: 'Skip intro', scrie: 'Tell me about your company', pozitie: 'What is on the screen',
    ziClienti: 'Made together.', ziAtelier: 'Where I try things.', ziJoaca: 'Where we play.', curand: 'soon', liber: 'Free slot', nClienti: 'The work goes here.', nAtelier: 'Animations go here.', nJoaca: 'The game goes here.', inainte: 'Back', dupa: 'Next' },
  ru: { titlu: 'Веб-студия Prodius', clienti: 'Клиенты', atelier: 'Мастерская', joaca: 'Игры', sari: 'Пропустить', scrie: 'Расскажите о компании', pozitie: 'Что на экране',
    ziClienti: 'Сделали вместе.', ziAtelier: 'Тут я пробую разное.', ziJoaca: 'Тут играем.', curand: 'скоро', liber: 'Свободно', nClienti: 'Здесь будет работа.', nAtelier: 'Здесь будут анимации.', nJoaca: 'Здесь будет игра.', inainte: 'Назад', dupa: 'Дальше' },
};
/* fel: „crește” = mic în stânga, uriaș în dreapta; „scade” = invers; „egal” = un singur rând, la fel de mare. max: cât de mari au voie să fie literele, ca un salut liniștit să nu pară strigat. */
const MOTTO = [
  { fel: 'creste', ro: ['Dar destul despre mine.', 'Tu ce faci?', 'Fac mesajul, imaginea și site-ul. Încep cu întrebarea asta.'], ru: ['Но хватит обо мне.', 'Как ваши дела?', 'Я отвечаю за слова, образ и сайт. И начинаю с этого вопроса.'], en: ['But enough about me.', 'How’s business?', 'I do the words, the look and the website. This question comes first.'] },
  { fel: 'egal', max: 150, ro: ['Bine', 'c-ai venit.', 'Povestește-mi de firma ta. Mesajul, imaginea și site-ul pornesc de acolo.'], ru: ['Хорошо,', 'что зашли.', 'Расскажите о компании. С этого начнутся слова, образ и сайт.'], en: ['Good thing', 'you came by.', 'Tell me about your company. The words, the look and the website start there.'] },
  { fel: 'creste', ro: ['Fac site-uri.', 'Fără grabă.', 'Întâi te ascult. Apoi fac mesajul, imaginea și site-ul firmei tale.'], ru: ['Делаю сайты.', 'Без спешки.', 'Сначала слушаю. Потом берусь за слова, образ и сайт.'], en: ['I make websites.', 'No rush.', 'First I listen. Then I do the words, the look and the website.'] },
  { fel: 'creste', ro: ['Firma ta are', 'ceva al ei.', 'Îl găsim împreună. Apoi îl pun în mesaj, în imagine și pe site.'], ru: ['В вашей компании', 'что-то есть.', 'Вместе поймём, что именно. Потом это будет видно в словах, в образе и на сайте.'], en: ['You’ve got', 'something there.', 'We’ll work out what it is. Then I’ll put it in the words, the look and the website.'] },
  { fel: 'egal', max: 150, ro: ['Bei', 'o cafea?', 'Tu îmi povestești de firmă, iar eu îi fac mesajul, imaginea și site-ul.'], ru: ['Кофе', 'будете?', 'Вы расскажете о компании, а я займусь словами, образом и сайтом.'], en: ['How about', 'a coffee?', 'You tell me about your company. I do the words, the look and the website.'] },
][Math.min(5, Math.max(1, +(new URLSearchParams(location.search).get('motto')) || 1)) - 1];
export const FEL = MOTTO.fel, CEL_MULT = MOTTO.max || 1e3; for (const l in TEXTE) { const [m1, m2, sub] = MOTTO[l]; Object.assign(TEXTE[l], { m1, m2, sub }); }
/* Ce e pe cele trei ecrane din vizieră. Deocamdată locuri goale, până vin imaginile lucrărilor. */
export const ECRANE = [
  { id: 'atelier', nota: 'nAtelier', randuri: [{ t: 'liber' }, { t: 'liber' }, { t: 'liber' }, { t: 'liber' }] },
  { id: 'clienti', nota: 'nClienti', randuri: [{ nume: 'anv.md' }, { nume: 'banel.md' }, { nume: 'dexurban.md' }, { nume: 'fototeca.md', curand: true }] },
  { id: 'joaca', nota: 'nJoaca', randuri: [{ nume: 'Café Miau' }, { nume: 'Moldova-i mică' }, { nume: 'Cine pe cine iubește?' }, { nume: 'Cât de adecvat ești?' }, { nume: 'Roșcățica' }] },
];
