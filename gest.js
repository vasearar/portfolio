/* Unde se termină un gest de scroll și unde începe altul. Browserul nu spune: trimite la fel și mișcarea degetelor, și inerția de după ea (pe un MacBook, 1–1,5 s).
   Se vede din viteză: într-un gest urcă o dată, apoi inerția doar o scade. Un gest nou pornește mereu de jos, deci îl trădează o pauză, o schimbare de direcție sau viteza care, după ce a scăzut, urcă iar.
   Timpul e al evenimentului, nu al paginii: după un cadru lung mai multe mișcări vin lipite, iar viteza rămâne cea adevărată. */
export function gesturi() {
  let t1 = -1e4, d1 = 0, g1 = 8, v1 = 0, semn = 0, invers = 0, inceput = 0, varf = 0, laVarf = 0, fund = 0, laFund = 0, trepte = 0;
  const nou = (t, s) => { inceput = laVarf = laFund = t; semn = s; invers = 0; d1 = 0; g1 = 0; v1 = varf = fund = trepte = 0; };
  return (t, dy) => { // când a început gestul din care face parte mișcarea asta
    const d = Math.abs(dy), s = Math.sign(dy), g = Math.max(1, t - t1); if (!d) return inceput;
    if (g > 600) nou(t, s);
    else if (s !== semn) { if ((invers += d) < 8) return inceput; nou(t, s); } // câțiva pixeli înapoi sunt doar degetul care se ridică
    else if (g > 90 && d / g < v1 * .4) nou(t, s);
    else {
      const v = (d + d1) / (g + g1), cazut = fund < varf * .5 || (fund < varf * .85 && laFund - laVarf > 80); invers = 0; // media a două mișcări: una singură poate veni ciuntită
      if (v <= fund) { fund = v; laFund = t; trepte = 0; } else if (v > v1 * 1.06) trepte++;
      if (cazut && trepte > 1 && v > fund * 2.2 && v > .35) { inceput = laFund; varf = fund = v; laVarf = laFund = t; trepte = 0; }
      else if (v > varf && !cazut) { varf = fund = v; laVarf = laFund = t; trepte = 0; }
      else if (t - laFund > 120 && trepte < 2) { fund = v; laFund = t; trepte = 0; } // o scăpare trecută nu mai contează
      v1 = v; d1 = d; g1 = g;
    }
    t1 = t; return inceput;
  };
}
