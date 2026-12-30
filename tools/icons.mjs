// Project-specific parcel/customs icon artwork for kr-overseas-duty.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}
mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;
      const inBox = nx >= 0.24 && nx <= 0.76 && ny >= 0.32 && ny <= 0.78;
      const inBorder = inBox && (nx <= 0.29 || nx >= 0.71 || ny <= 0.37 || ny >= 0.73);
      const inHandle = nx >= 0.38 && nx <= 0.62 && ny >= 0.20 && ny <= 0.34 && (nx <= 0.43 || nx >= 0.57 || ny <= 0.25);
      const inBar = nx >= 0.36 && nx <= 0.64 && ny >= 0.51 && ny <= 0.57;
      const ink = inBorder || inHandle || inBar;
      data.writeUIntBE(ink ? 0xf5f3ee : 0x1b4965, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
