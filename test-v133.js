// Tests v133 retours live v132 : annonces/toasts dans le viewport,
// tuto Retour/Commencer, Construction titre/libelles/traductions/murs,
// fantome vert, barre parcelle, chantier une etiquette/grue reduite,
// avancement actif, memoire exacte, extension mobile simulee.
// Serveur isole /tmp, aucun journal/donnee/secret/asset touche.
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { spawn } = require('child_process');
const iso = fs.readFileSync(path.join(__dirname, 'iso.html'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
const sw = fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8');
const llms = fs.readFileSync(path.join(__dirname, 'llms.txt'), 'utf8');

assert.ok(iso.includes('MimsPark · v149'));
assert.ok(iso.includes('<script data-boot="v149">'));
assert.ok(iso.includes('window.__mimsparkVersion = 149'));
assert.ok(app.includes('const VERSION_SERVEUR138 = 149'));
assert.ok(sw.includes('mimspark-v149-accueil-sans-hud-fontaine-apercu'));
assert.ok(llms.includes('Version actuelle : v149'));

// Annonces/toasts : largeur bornee viewport, texte replie, sous le
// compte a rebours, jamais sur coeur/MC.
assert.ok(iso.includes('#annonce-haut{left:50%!important'));
assert.ok(iso.includes('width:min(680px,calc(100vw - 24px'));
assert.ok(iso.includes('#annonce-haut .texte{flex:1 1 auto;min-width:0'));
assert.ok(iso.includes('overflow-wrap:anywhere'));
assert.ok(iso.includes('top:calc(94px + env(safe-area-inset-top))!important'));

// Tuto : Retour visible, carte sous countdown, finale Commencer seul.
assert.ok(iso.includes('#tuto132-carte{top:calc(100px + env(safe-area-inset-top))!important}'));
assert.ok(iso.includes('#tuto132-retour{flex:0 0 auto;min-width:112px'));
assert.ok(iso.includes('btnPasser.hidden = etape132 === liste.length - 1'));
assert.ok(iso.includes("'Commencer ✓'"));

// Construction : titre entier, categorie nommee, libelles 3 lignes.
assert.ok(iso.includes('<h2>🏗️ Construction</h2>'));
assert.ok(iso.includes('🏠 Bâtiments</button>'));
assert.ok(iso.includes('-webkit-line-clamp:3'));
assert.ok(iso.includes('#catalogue-grille{grid-auto-rows:104px!important}'));

// Fantome vert translucide + barre parcelle coherente + avancement.
assert.ok(iso.includes("spriteCreation92(ab.sprite, ab.x, ab.y, ab.taille || 100,\n        .48, '#22c55e')"));
assert.ok(iso.includes("if (panneauConstruction.style.display === 'block')"));
assert.ok(iso.includes("bouton.textContent = 'Voir l’avancement';\n      bouton.disabled = false;"));
assert.ok(iso.includes('Chantier à '));
assert.ok(iso.includes('encore environ '));
// Une seule etiquette chantier : echafaudage seulement.
assert.ok(iso.includes("e.o.decorationChantier === 'echafaudage'"));

// Fonctions reelles catalogue/decorations/memoire extraites.
function extraire(debut, fin) {
  const a = iso.indexOf(debut), b = iso.indexOf(fin, a);
  assert.ok(a > 0 && b > a, debut);
  return iso.slice(a, b);
}
const codeCatalogue = extraire('function categorieAsset',
  'function filtrerCatalogue') +
  extraire('function filtrerCatalogue', '\n\n\n/* v92');
const codeMemoire = extraire('function formatOctets',
  'function octetsObjet') +
  extraire('var MEMOIRE_SEUIL_VOTE_KO', 'function memoireMonde') +
  extraire('function memoireMonde', '\n\n/* v90');
const bac = { console, Math, String, Number, Object, Array };
bac.window = bac;
vm.createContext(bac);
vm.runInContext(codeCatalogue + '\n' + codeMemoire +
  '\nthis.__api133={nomAsset,catalogueAssets,decorationsChantier91,' +
  'formatOctets,poidsMemoireCreation,memoireMonde};', bac);
const api = bac.__api133;

const metaExt = JSON.parse(fs.readFileSync(
  path.join(__dirname, 'iso-meta/meta.json'), 'utf8'));
const metaInt = JSON.parse(fs.readFileSync(
  path.join(__dirname, 'iso-meta/meta-interieur.json'), 'utf8'));
const catalogue = api.catalogueAssets(metaExt, metaInt);
const libelles = catalogue.map(e => e.nom);
assert.strictEqual(new Set(libelles).size, libelles.length,
  'libelles catalogue en double: ' + libelles.filter((x, i) =>
    libelles.indexOf(x) !== i).join(', '));
for (const brut of ['Turnout', ' lamp ', ' bench', ' tile',
    'supermarket', 'Road barrier', 'Cons stage'])
  assert.ok(!libelles.some(x => x.includes(brut)),
    'traduction mixte restante: ' + brut);
assert.strictEqual(api.nomAsset('sunny_floor_lamp_on'),
  'Lampadaire allumé');
assert.strictEqual(api.nomAsset('sunny_shoe_bench'),
  'Banc à chaussures');
assert.strictEqual(api.nomAsset('ta_fire_wall_plain_left'),
  'Mur uni gauche · pompiers');
assert.strictEqual(api.nomAsset('ta_supermarket_wall_plain_left'),
  'Mur uni gauche · supermarché');
assert.notStrictEqual(api.nomAsset('ta_office_wall_end_right'),
  api.nomAsset('ta_police_wall_end_right'));

// Decorations chantier : grue reduite, bases dans la parcelle.
const parcelle = { x: 10, y: 20, w: 4, h: 4 };
const batiment = { etat: 'chantier', x: 10, y: 20 };
const decos = api.decorationsChantier91(batiment, parcelle, 0);
assert.strictEqual(decos.length, 5);
const grue = decos.find(d => d.role === 'grue');
assert.strictEqual(grue.echelle, .34);
for (const d of decos) {
  assert.ok(d.x >= parcelle.x && d.x < parcelle.x + parcelle.w,
    'base hors parcelle x ' + d.role);
  assert.ok(d.y >= parcelle.y && d.y < parcelle.y + parcelle.h,
    'base hors parcelle y ' + d.role);
}
assert.strictEqual(decos.filter(d => d.role === 'echafaudage').length, 1);

// Memoire exacte identique : 263 Ko partout, pas 260 Ko.
const poids = api.poidsMemoireCreation('batiment', 100,
  'une petite maison avec un jardin fleuri');
assert.strictEqual(poids, 263);
assert.strictEqual(api.formatOctets(poids * 1024), '263 Ko');
assert.strictEqual(api.memoireMonde({
  creationsLibres: [],
  batiments: [{ poidsMemoireKo: poids, taille: 100,
    description: 'une petite maison avec un jardin fleuri' }],
}).utiliseeKo, poids);

// DOM/CSS viewport mobile simule : poignee Construction 46 -> 92 -> 46.
{
  assert.ok(iso.includes('--hauteur-construction131:46dvh'));
  assert.ok(iso.includes('max-height:min(92dvh'));
  const codePoignee = extraire('function installerPoignees89()',
    '  installerPoignees89();') + 'installerPoignees89();';
  function element(id) {
    const el = {
      id: id || '', children: [], dataset: {}, attrs: {},
      listeners: {}, scrollTop: 0,
      style: {
        _vars: {},
        setProperty(k, v) { this._vars[k] = v; },
        removeProperty(k) { delete this._vars[k]; },
      },
      classList: {
        _s: new Set(),
        add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); },
        contains(c) { return this._s.has(c); },
        toggle(c, force) {
          if (force === undefined) force = !this._s.has(c);
          if (force) this._s.add(c); else this._s.delete(c);
          return force;
        },
      },
      setAttribute(k, v) { this.attrs[k] = String(v); },
      addEventListener(type, fn) {
        (this.listeners[type] = this.listeners[type] || []).push(fn);
      },
      dispatch(type, ev) {
        (this.listeners[type] || []).forEach(fn => fn(ev || {}));
      },
      querySelector() { return null; },
      insertBefore(child) { this.children.unshift(child); return child; },
      setPointerCapture() {},
      getBoundingClientRect() {
        const v = this.style._vars['--hauteur-construction131'];
        return { height: v ? parseFloat(v) : 844 * .46,
          width: 374, left: 8, top: 844 - (v ? parseFloat(v) : 844 * .46) };
      },
    };
    return el;
  }
  const panneau = element('panneau-construction-catalogue');
  panneau.style.display = 'block';
  const sandbox = {
    console, Math, String, Number,
    innerWidth: 390, innerHeight: 844,
    addEventListener: () => {},
    MutationObserver: class { observe() {} },
    document: {
      querySelectorAll: () => [panneau],
      createElement: () => element(''),
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(codePoignee, sandbox);
  const poignee = panneau.children[0];
  assert.ok(poignee && poignee.className === 'poignee-panneau');
  assert.ok(Math.abs(panneau.getBoundingClientRect().height -
    844 * .46) < 1, 'depart 46dvh');
  poignee.dispatch('click');
  assert.ok(Math.abs(panneau.getBoundingClientRect().height -
    844 * .92) < 1, 'extension 92dvh: ' +
    panneau.getBoundingClientRect().height);
  assert.strictEqual(poignee.attrs['aria-expanded'], 'true');
  poignee.dispatch('click');
  assert.ok(Math.abs(panneau.getBoundingClientRect().height -
    844 * .52) < 1, 'retour defaut v134 52dvh');
  // Glisser vers le haut depuis 46 % : hauteur libre bornee 92 %.
  poignee.dispatch('pointerdown',
    { clientY: 700, pointerId: 1, preventDefault() {} });
  poignee.dispatch('pointermove',
    { clientY: 300, pointerId: 1, preventDefault() {} });
  assert.ok(panneau.getBoundingClientRect().height > 844 * .46);
  assert.ok(panneau.getBoundingClientRect().height <= 844 * .92);
  poignee.dispatch('pointerup', {});
}

(async () => {
  // Serveur isole : sante 133 + maison + memoire stockee exacte.
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'mimspark-v142-'));
  for (const f of ['app.js', 'ia-muse.js', 'iso.html', 'llms.txt',
      'mimspark.md', 'robots.txt', 'sitemap.xml',
      'manifest.webmanifest', 'sw.js', 'offline.html'])
    fs.copyFileSync(path.join(__dirname, f), path.join(dossier, f));
  fs.mkdirSync(path.join(dossier, 'iso-meta'));
  for (const f of fs.readdirSync(path.join(__dirname, 'iso-meta')))
    fs.copyFileSync(path.join(__dirname, 'iso-meta', f),
      path.join(dossier, 'iso-meta', f));
  const port = 18733;
  const serveur = spawn(process.execPath, ['app.js'], { cwd: dossier,
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'] });
  let sortie = '';
  serveur.stdout.on('data', d => { sortie += d; });
  serveur.stderr.on('data', d => { sortie += d; });
  const base = 'http://127.0.0.1:' + port;
  const pseudo = 'Test133';
  const machine = 'machine-test-133-1234567890';
  let compteur = 0;
  const getEntete = async (route, corps) => {
    const complet = { pseudo, machineId: machine,
      __requeteId131: 'r-test133-' + (++compteur), ...corps };
    const r = await fetch(base + route, { headers: {
      'x-mimspark-transport': 'get-entete',
      'x-mimspark-corps': Buffer.from(JSON.stringify(complet),
        'utf8').toString('base64url') } });
    return { statut: r.status, d: await r.json().catch(() => ({})) };
  };
  try {
    let sante = null;
    for (let i = 0; i < 50 && !sante; i++) {
      try { const r = await fetch(base + '/api/sante');
        if (r.ok) sante = await r.json(); } catch {}
      if (!sante) await new Promise(r => setTimeout(r, 200));
    }
    assert.ok(sante, 'serveur muet: ' + sortie);
    assert.strictEqual(sante.version, 149);
    assert.strictEqual((await getEntete('/api/visite', {})).statut, 200);
    assert.strictEqual((await getEntete('/api/iso/action',
      { action: 'reserver', parcelleId: 'parcelle-1' })).statut, 200);
    const construire = await getEntete('/api/iso/action',
      { action: 'construire', parcelleId: 'parcelle-1',
        description: 'une petite maison avec un jardin fleuri',
        taille: 100 });
    assert.strictEqual(construire.statut, 200,
      JSON.stringify(construire.d).slice(0, 400));
    const maison = construire.d.iso52.batiments.find(
      b => b.parcelleId === 'parcelle-1');
    assert.ok(maison && maison.etat === 'chantier');
    assert.strictEqual(maison.poidsMemoireKo, 263,
      'memoire serveur stockee exacte');
    assert.ok(construire.d.iso52.memoire.utiliseeKo >= 263);
    const page = await (await fetch(base + '/')).text();
    assert.ok(page.includes('MimsPark · v149'));
    assert.ok(page.includes('🏗️ Construction'));
    await new Promise(r => setTimeout(r, 300));
    assert.ok(!sortie.includes(pseudo), 'pseudo dans les logs');
    assert.ok(!sortie.includes(machine), 'machine dans les logs');
    console.log('test-v133 : OK (annonces viewport, tuto Retour/' +
      'Commencer, Construction libelles/murs, fantome vert, chantier ' +
      'une etiquette/grue reduite, avancement actif, memoire 263 Ko, ' +
      'mobile 46-92 simule, sante 133)');
  } finally {
    serveur.kill();
  }
})().catch(e => { console.error(e); process.exit(1); });
