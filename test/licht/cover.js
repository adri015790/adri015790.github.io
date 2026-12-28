// Kräftigste Farbe eines Covers, als "#rrggbb". weiß, wenn das Cover fast farblos ist.
// Das Bild wird nur im Speicher ausgewertet, nicht verändert oder gespeichert.
export async function coverColor(url) {
  if (!url) return null;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = url;
  await img.decode();
  const ctx = Object.assign(document.createElement('canvas'), { width: 32, height: 32 }).getContext('2d');
  ctx.drawImage(img, 0, 0, 32, 32);
  const px = ctx.getImageData(0, 0, 32, 32).data;

  // Pixel nach Farbton in 12 Gruppen sammeln, bunte und helle zählen mehr
  const groups = Array.from({ length: 12 }, () => [0, 0, 0, 0]);
  for (let i = 0; i < px.length; i += 4) {
    const [r, g, b] = [px[i], px[i + 1], px[i + 2]];
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    if (max < 40 || d / max < 0.25) continue; // zu dunkel oder zu grau
    const hue = max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    const group = groups[Math.floor(((hue + 6) % 6) * 2)];
    const weight = d / 255;
    [r, g, b, 1].forEach((v, k) => group[k] += v * weight);
  }
  const best = groups.reduce((a, c) => c[3] > a[3] ? c : a);
  if (best[3] < 5) return '#ffffff';
  const rgb = best.slice(0, 3).map(v => v / best[3]);
  const scale = 255 / Math.max(...rgb); // volle Leuchtkraft
  return '#' + rgb.map(v => Math.round(v * scale).toString(16).padStart(2, '0')).join('');
}
