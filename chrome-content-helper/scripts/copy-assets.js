const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const distDir = path.join(__dirname, '..', 'dist');
const srcDir = path.join(__dirname, '..', 'src');

function copyFile(src, dest) {
  const destDir = path.dirname(dest);
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }
  fs.copyFileSync(src, dest);
  console.log(`Copied: ${src} -> ${dest}`);
}

function crc32(data) {
  let crc = 0xFFFFFFFF;
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c;
  }
  for (let i = 0; i < data.length; i++) {
    crc = (crc >>> 8) ^ table[(crc ^ data[i]) & 0xFF];
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function createChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeBuffer = Buffer.from(type, 'ascii');
  const crcData = Buffer.concat([typeBuffer, data]);
  const crc = crc32(crcData);
  const crcBuffer = Buffer.alloc(4);
  crcBuffer.writeUInt32BE(crc >>> 0, 0);
  return Buffer.concat([length, typeBuffer, data, crcBuffer]);
}

function createPngFromPixels(width, height, pixels) {
  const signature = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.writeUInt8(8, 8);
  ihdr.writeUInt8(6, 9);
  ihdr.writeUInt8(0, 10);
  ihdr.writeUInt8(0, 11);
  ihdr.writeUInt8(0, 12);
  const ihdrChunk = createChunk('IHDR', ihdr);
  
  const rawData = Buffer.alloc(height * (1 + width * 4));
  let offset = 0;
  for (let y = 0; y < height; y++) {
    rawData[offset++] = 0;
    for (let x = 0; x < width; x++) {
      const pixelOffset = (y * width + x) * 4;
      rawData[offset++] = pixels[pixelOffset];
      rawData[offset++] = pixels[pixelOffset + 1];
      rawData[offset++] = pixels[pixelOffset + 2];
      rawData[offset++] = pixels[pixelOffset + 3];
    }
  }
  
  const compressed = zlib.deflateSync(rawData);
  const idatChunk = createChunk('IDAT', compressed);
  const iendChunk = createChunk('IEND', Buffer.alloc(0));
  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function createSimplePng(size, r, g, b) {
  const pixels = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cx = size / 2;
      const cy = size / 2;
      const radius = size / 2 - 1;
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (dist <= radius) {
        pixels.push(r, g, b, 255);
      } else {
        pixels.push(0, 0, 0, 0);
      }
    }
  }
  return createPngFromPixels(size, size, pixels);
}

function createPngIcon(size, color = '1976d2') {
  const iconsDir = path.join(distDir, 'icons');
  if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true });
  }
  const r = parseInt(color.substr(0, 2), 16);
  const g = parseInt(color.substr(2, 2), 16);
  const b = parseInt(color.substr(4, 2), 16);
  const pngData = createSimplePng(size, r, g, b);
  const iconPath = path.join(iconsDir, `icon${size}.png`);
  fs.writeFileSync(iconPath, pngData);
  console.log(`Created: ${iconPath}`);
  return iconPath;
}

function createIcons() {
  const iconsDir = path.join(distDir, 'icons');
  if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true });
  }
  
  createPngIcon(16, '1976d2');
  createPngIcon(48, '1976d2');
  createPngIcon(128, '1976d2');
  
  createPngIcon(16, '4caf50');
  fs.renameSync(
    path.join(iconsDir, 'icon16.png'),
    path.join(iconsDir, 'icon16-active.png')
  );
  createPngIcon(16, '1976d2');
  
  createPngIcon(48, '4caf50');
  fs.renameSync(
    path.join(iconsDir, 'icon48.png'),
    path.join(iconsDir, 'icon48-active.png')
  );
  createPngIcon(48, '1976d2');
}

function inlineContentScript() {
  const extractorPath = path.join(distDir, 'utils', 'extractor.js');
  const contentPath = path.join(distDir, 'content', 'content.js');
  
  let extractorCode = fs.readFileSync(extractorPath, 'utf8');
  let contentCode = fs.readFileSync(contentPath, 'utf8');
  
  extractorCode = extractorCode.replace(/^import .*?;\s*$/gm, '');
  extractorCode = extractorCode.replace(/^export /gm, '');
  contentCode = contentCode.replace(/^import .*?;\s*$/gm, '');
  
  const inlinedCode = `// Inlined extractor module
${extractorCode}

// Content script
${contentCode}`;
  
  fs.writeFileSync(contentPath, inlinedCode);
  console.log(`Inlined: ${contentPath}`);
}

function inlinePopupScript() {
  const markdownPath = path.join(distDir, 'utils', 'markdown.js');
  const popupPath = path.join(distDir, 'popup', 'popup.js');
  
  let markdownCode = fs.readFileSync(markdownPath, 'utf8');
  let popupCode = fs.readFileSync(popupPath, 'utf8');
  
  markdownCode = markdownCode.replace(/^import .*?;\s*$/gm, '');
  markdownCode = markdownCode.replace(/^export /gm, '');
  popupCode = popupCode.replace(/^import .*?;\s*$/gm, '');
  
  const inlinedCode = `// Inlined markdown module
${markdownCode}

// Popup script
${popupCode}`;
  
  fs.writeFileSync(popupPath, inlinedCode);
  console.log(`Inlined: ${popupPath}`);
}

function inlineBackgroundScript() {
  const backgroundPath = path.join(distDir, 'background', 'background.js');
  let backgroundCode = fs.readFileSync(backgroundPath, 'utf8');
  backgroundCode = backgroundCode.replace(/^import .*?;\s*$/gm, '');
  fs.writeFileSync(backgroundPath, backgroundCode);
  console.log(`Inlined: ${backgroundPath}`);
}

function main() {
  console.log('Building Chrome Extension...\n');
  
  copyFile(
    path.join(srcDir, 'popup', 'popup.html'),
    path.join(distDir, 'popup', 'popup.html')
  );
  copyFile(
    path.join(srcDir, 'popup', 'popup.css'),
    path.join(distDir, 'popup', 'popup.css')
  );
  copyFile(
    path.join(srcDir, 'content', 'content.css'),
    path.join(distDir, 'content', 'content.css')
  );
  
  createIcons();
  
  console.log('\nInlining modules...');
  inlineContentScript();
  inlinePopupScript();
  inlineBackgroundScript();
  
  console.log('\nBuild complete!');
}

main();
