// Size guidance from recorded measurements. Everything is in centimetres. No picture is involved.

// Demo body models. Adults only.
export const bodies = [
  { id: 'w1', sizing: 'Women', height: 158, chest: 82, waist: 66, hip: 90 },
  { id: 'w2', sizing: 'Women', height: 165, chest: 92, waist: 76, hip: 100 },
  { id: 'w3', sizing: 'Women', height: 170, chest: 108, waist: 94, hip: 114 },
  { id: 'm1', sizing: 'Men', height: 168, chest: 90, waist: 77, hip: 92 },
  { id: 'm2', sizing: 'Men', height: 176, chest: 100, waist: 87, hip: 100 },
  { id: 'm3', sizing: 'Men', height: 184, chest: 112, waist: 100, hip: 110 },
];

export function clothingFit(size, body) {
  const ease = Math.round(size.chest * 2 - body.chest);
  const label = ease < 0 ? 'Too small' : ease < 7 ? 'Close' : ease < 13 ? 'Regular' : ease < 22 ? 'Relaxed' : 'Loose';
  // Seven to eight head lengths put the hip at a little over half the height, measured down from the crown.
  const hem = body.height * 0.155 + size.length;
  const hip = body.height * 0.48;
  const hemAt = hem < hip - 9 ? 'above the hip' : hem <= hip + 5 ? 'at the hip' : 'below the hip';
  return { ease, label, hemAt };
}
// The size whose room at the chest is nearest to the room the brand designed in.
export function suggestSize(fit, body) {
  const wearable = fit.sizes.filter(s => clothingFit(s, body).ease >= 0);
  if (!wearable.length) return null;
  return wearable.reduce((best, s) => Math.abs(clothingFit(s, body).ease - fit.cut) < Math.abs(clothingFit(best, body).ease - fit.cut) ? s : best).size;
}

export const mattresses = [
  { name: 'Single', width: 92, length: 190, depth: 20 }, { name: 'Double', width: 137, length: 190, depth: 25 },
  { name: 'Queen', width: 152, length: 190, depth: 28 }, { name: 'King', width: 183, length: 190, depth: 30 },
];
const TUCK = 4;     // cloth that has to turn under the mattress for a fitted sheet to hold
const known = n => Number.isFinite(n) && n > 0;

export function beddingFit(type, size, m) {
  if (![m.width, m.length, m.depth].every(known)) return { status: 'needed', text: 'Enter the width, length and depth of your mattress.' };
  const depth = m.depth + (known(m.topper) ? m.topper : 0);
  if (type === 'fitted-sheet') {
    const over = [['wide', m.width - size.width], ['long', m.length - size.length]];
    const big = over.find(([, d]) => d > 3), small = over.find(([, d]) => d < -6);
    if (big) return { status: 'outside', text: 'Your mattress is ' + big[1] + ' cm too ' + big[0] + ' for this size.' };
    if (small) return { status: 'outside', text: 'This size is ' + -small[1] + ' cm too ' + small[0] + ', so it would sit loose.' };
    const spare = size.pocket - depth;
    if (spare < TUCK) return { status: 'outside', text: 'The pocket is ' + size.pocket + ' cm deep. Your mattress' + (m.topper > 0 ? ' and topper need ' : ' needs ') + (depth + TUCK) + ' cm.' };
    return { status: 'fits', text: 'The ' + size.pocket + ' cm pocket covers ' + depth + ' cm and leaves ' + spare + ' cm to tuck under.', spare };
  }
  const drop = Math.round((size.width - m.width) / 2);
  if (drop < 10) return { status: 'outside', text: drop < 0 ? 'This cover is narrower than your mattress.' : 'It would hang only ' + drop + ' cm each side.', drop };
  if (drop > depth + 45) return { status: 'outside', text: 'It would hang ' + drop + ' cm each side and may reach the floor.', drop };
  return { status: 'fits', drop, text: 'It hangs ' + drop + ' cm each side' + (drop >= depth ? ' and hides the full ' + depth + ' cm of the mattress.' : ', so ' + (depth - drop) + ' cm of the mattress shows.') };
}
export function suggestBedding(fit, m) {
  const fits = fit.sizes.filter(s => beddingFit(fit.type, s, m).status === 'fits');
  if (!fits.length) return null;
  if (fit.type === 'fitted-sheet') return fits[0].size;
  const depth = m.depth + (known(m.topper) ? m.topper : 0);
  return (fits.find(s => beddingFit(fit.type, s, m).drop >= depth) || fits.at(-1)).size;
}
