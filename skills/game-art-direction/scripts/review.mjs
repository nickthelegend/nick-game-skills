#!/usr/bin/env node
// Make a local review sheet from captures. Only basenames are shown.
import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';

const usage = 'node review.mjs shot.png [more.jpg ...] [--out review.html]';

function figure(path, index) {
  const data = readFileSync(path);
  const type = data.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' ? 'png'
    : data.subarray(0, 3).toString('hex') === 'ffd8ff' ? 'jpeg'
    : data.toString('latin1', 0, 4) === 'RIFF' && data.toString('latin1', 8, 12) === 'WEBP' ? 'webp'
    : null;
  if (!type) throw Error(`Expected a PNG, JPEG or WebP capture at ${path}`);
  const name = basename(path).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  return `<figure>
    <figcaption>${index + 1} / ${name} <small></small></figcaption>
    <div class="scroll"><div class="frame"><img src="data:image/${type};base64,${data.toString('base64')}" alt="${name}"></div></div>
  </figure>`;
}

function sheet(files) {
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gameplay review</title>
<style>
* { box-sizing: border-box }
body { margin: 0; background: #151617; color: #faf9f6; font: 16px/1.4 system-ui, sans-serif; color-scheme: dark; accent-color: #fcc47a }
header { position: sticky; top: 0; z-index: 1; background: #202325; display: flex; flex-wrap: wrap; align-items: center; gap: .6em 1.25em; padding: .85em 1.3em }
strong { margin-right: auto; color: #fcc47a }
select,input { font: inherit; vertical-align: middle; cursor: pointer }
select { padding: .2em }
main { display: grid; gap: 1.4em; padding: 1.3em; grid-template-columns: repeat(auto-fit,minmax(min(26em,100%),1fr)) }
main[data-size="small"] { grid-template-columns: repeat(auto-fit,minmax(min(200px,100%),200px)) }
main[data-size="full"], main.wipe { grid-template-columns: minmax(0,1fr) }
main[data-size="small"].wipe { grid-template-columns: minmax(0,200px) }
figure { margin: 0; min-width: 0 }
figcaption { font-size: .94em; overflow-wrap: anywhere; margin-bottom: .5em }
small { margin-left: .5em; color: #b1b8bc; white-space: nowrap }
.scroll { overflow: auto }
.frame { position: relative; overflow: hidden }
img { display: block; width: 100% }
main[data-size="full"] .frame { width: max-content }
main[data-size="full"] img { width: auto }
.mono img { filter: grayscale(1) }
.blur .frame { filter: blur(4px) }
.wipe figure:not(:first-child) { display: none }
.overlay { display: none }
.wipe .overlay { display: block; position: absolute; inset: 0; clip-path: inset(0 0 0 var(--cut,50%)) }
.wipe .frame::after { content: ""; position: absolute; inset: 0 auto 0 var(--cut,50%); border-left: 1px solid white }
</style>
<header>
  <strong>Gameplay review</strong>
  <label>View <select id="size"><option value="fit">Grid</option><option value="small">Thumbnail</option><option value="full">1:1 CSS pixels</option></select></label>
  <label><input id="mono" type="checkbox"> Grayscale</label>
  <label><input id="blur" type="checkbox"> Blur</label>
  <label id="compare" hidden><input id="wipe" type="checkbox"> Wipe 1 / 2</label>
  <input hidden id="cut" aria-label="Wipe position" type="range" min="0" max="100" value="50">
</header>
<main>${files.map(figure).join('\n')}</main>
<script>
const main = document.querySelector('main');
const get = id => document.getElementById(id);
const shots = [...main.querySelectorAll('img')];
function update() {
  main.dataset.size = get('size').value;
  for (const id of ['mono', 'blur', 'wipe']) main.classList.toggle(id, get(id).checked);
  get('cut').hidden = !get('wipe').checked;
  main.style.setProperty('--cut', get('cut').value + '%');
}
document.querySelector('header').addEventListener('input', update);
get('wipe').checked = false;
update();
window.addEventListener('load', () => {
  for (const img of shots) {
    img.closest('figure').querySelector('small').textContent = img.naturalWidth
      ? img.naturalWidth + ' × ' + img.naturalHeight : 'Image did not decode';
  }
  const [a,b] = shots;
  if (b && a.naturalWidth && a.naturalWidth === b.naturalWidth && a.naturalHeight === b.naturalHeight) {
    const copy = b.cloneNode();
    copy.className = 'overlay';
    a.after(copy);
    get('compare').hidden = false;
  }
});
</script>
</html>`;
}

try {
  const files = process.argv.slice(2);
  if (files.includes('--help')) {
    console.log(usage);
  } else {
    let out = 'review.html';
    const index = files.indexOf('--out');
    if (index !== -1) {
      if (!/\.html?$/i.test(files[index + 1])) throw Error('Expected --out followed by an HTML filename.');
      out = files.splice(index, 2)[1];
    }
    if (!files.length || files.some(path => path.startsWith('--'))) throw Error(usage);
    writeFileSync(out, sheet(files), { flag: 'wx' });
    console.log(`Saved ${files.length} capture(s) to ${out}`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
