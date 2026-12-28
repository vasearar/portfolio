/* Unde se termină un gest de scroll și unde începe altul. Browserul nu spune: trimite la fel și mișcarea degetelor, și inerția de după ea (pe un MacBook, 1–1,5 s).
   Se vede din viteză: într-un gest urcă o dată, apoi inerția doar o scade. Un gest nou pornește mereu de jos, deci îl trădează o pauză, o schimbare de direcție sau viteza care, după ce a scăzut, urcă iar.
   Pe un calculator încărcat mișcările vin târziu sau grămadă și viteza pare că sare. De aceea trebuie să crească și mărimea lor: într-o inerție ea doar scade.
   Timpul e al evenimentului, nu al paginii: după un cadru lung mai multe mișcări vin lipite, iar viteza rămâne cea adevărată. */
export function gesturi() {
  let urma = [], ultime = [], pas = 0, inainte = 0, prima = 0, pasMic = 0, ta = -1e4, da = 0, semn = 0, invers = 0, inceput = 0, v1 = 0, varf = 0, laVarf = 0, fund = 0, laFund = 0, trepte = 0;
  const nou = t => { inceput = laVarf = laFund = t; invers = v1 = varf = fund = trepte = pasMic = 0; urma = [[t, 0]]; ultime = []; };
  const vezi = (t, d) => { // o mișcare încheiată
    const g = t - urma.at(-1)[0]; if (g > 90 && d / g < v1 * .4 && prima < inainte * .6) nou(t);
    urma.push([t, d]); while (urma.length > 2 && t - urma[1][0] >= 80) urma.shift(); // viteza pe ultimele 80 ms: un singur eveniment poate veni ciuntit sau cu ceasul strâmb
    const v = urma.reduce((a, x, i) => a + (i && x[1]), 0) / Math.max(24, t - urma[0][0]), cazut = fund < varf * .5 || (fund < varf * .85 && laFund - laVarf > 80);
    pasMic = Math.min(pasMic, pas); if (v <= fund) { fund = v; laFund = t; trepte = 0; } else if (v > v1 * 1.06) trepte++;
    if (cazut && trepte > 1 && v > fund * 2.2 && v > .35 && pas > pasMic * 1.5) { inceput = laFund; varf = fund = v; laVarf = laFund = t; trepte = 0; pasMic = pas; }
    else if (v > varf && !cazut) { varf = fund = v; laVarf = laFund = t; trepte = 0; pasMic = pas; }
    else if (t - laFund > 120 && trepte < 2) { fund = v; laFund = t; trepte = 0; pasMic = pas; } // o scăpare trecută nu mai contează
    v1 = v;
  };
  return (t, dy) => { // când a început gestul din care face parte mișcarea asta
    const d = Math.abs(dy), s = Math.sign(dy); if (!d) return inceput;
    if (t - ta > 600 || (s !== semn && (invers += d) >= 8)) { nou(t); semn = s; ta = t; da = 0; return inceput; } if (s !== semn) return inceput; invers = 0; // câțiva pixeli înapoi sunt doar degetul care se ridică
    if (t - ta >= 5) { if (da) vezi(ta, da); ta = t; da = 0; inainte = pas; prima = d; } // cele venite deodată se socotesc împreună
    da += d; ultime.push(d); if (ultime.length > 3) ultime.shift(); pas = ultime.reduce((a, x) => a + x, 0) / ultime.length; return inceput;
  };
}
