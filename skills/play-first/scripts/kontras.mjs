// Kontras warna menurut rumus WCAG 2. Batas untuk tulisan biasa adalah 4,5.

function terang(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function kontras(a, b) {
  const [gelap, cerah] = [terang(a), terang(b)].sort((x, y) => x - y);
  return (cerah + 0.05) / (gelap + 0.05);
}

export function kontrasDenganPutih(hex) {
  return kontras(hex, '#ffffff');
}
