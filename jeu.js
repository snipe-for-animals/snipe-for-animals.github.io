/* Snipe For Animals FR – mini-jeu 3D de fans. Code, modèles et noms originaux. */
(function () {
'use strict';
var root = document.getElementById('sfa');
if (!root || !window.THREE) return;
var T = THREE;

/* ---------------- DONNÉES ---------------- */
var RAR = [
  { n: 'Commun', c: '#c9d1cc', w: 50, m: 1 },
  { n: 'Peu commun', c: '#5fd46b', w: 25, m: 1.6 },
  { n: 'Rare', c: '#4aa3ff', w: 12, m: 2.6 },
  { n: 'Épique', c: '#b46bff', w: 5, m: 4.5 },
  { n: 'Légendaire', c: '#ffc233', w: 1.5, m: 8 }
];
var SIZES = [ // nom, mult $, échelle, proba
  ['Normal', 1, 1, 0], ['Grand', 2, 1.15, 0.18], ['Gros', 3, 1.3, 0.09], ['Énorme', 5, 1.5, 0.045],
  ['Massif', 10, 1.75, 0.018], ['Géant', 20, 2, 0.006], ['Colossal', 30, 2.3, 0.002], ['Titanesque', 40, 2.6, 0.0007]
];
var MUTS = [ // nom, mult, proba, couleur
  ['', 1, 0, null], ['Argent', 1.5, 0.06, 0xd8dee6], ['Or', 3, 0.025, 0xffc93c], ['Rubis', 5, 0.01, 0xe0213b],
  ['Arc-en-ciel', 10, 0.004, 'rainbow'], ['Givre', 15, 0.0012, 0x9fe3ff]
];
(function fill(t, pi) { var s = 0; for (var i = 1; i < t.length; i++) s += t[i][pi]; t[0][pi] = 1 - s; })(SIZES, 3);
(function fill(t, pi) { var s = 0; for (var i = 1; i < t.length; i++) s += t[i][pi]; t[0][pi] = 1 - s; })(MUTS, 2);

var GUNS = [
  { n: 'Fronde', r: 'Commun', d: 1, p: 0 },
  { n: 'Mousqueton', r: 'Commun', d: 2, p: 400 },
  { n: 'Épervier', r: 'Peu commun', d: 3, p: 6000 },
  { n: 'Ouragan', r: 'Rare', d: 4, p: 90000 },
  { n: 'Météore', r: 'Épique', d: 5, p: 1.5e6 },
  { n: 'Aurore', r: 'Légendaire', d: 6, p: 3e7 },
  { n: 'Supernova', r: 'Légendaire', d: 7, p: 8e8 }
];
var DUMMIES = [
  { n: 'Carton', k: 1, p: 0, c: 0xe0c46a }, { n: 'Chêne', k: 3, p: 250, c: 0xa0703a },
  { n: 'Acier', k: 10, p: 4000, c: 0x9aa3ab }, { n: 'Bronze', k: 35, p: 60000, c: 0xffc93c },
  { n: 'Saphir', k: 120, p: 9e5, c: 0x9fe3ff }, { n: 'Néon', k: 400, p: 1.6e7, c: 0xc77dff },
  { n: 'Obsidienne', k: 1500, p: 4e8, c: 0x7af0ff }, { n: 'Étoile', k: 6000, p: 9e9, c: 0xff7ad9 }
];
var RLAY = [0, 0, 1, 1, 2, 2, 3, 4];
// c couleur, c2 2e couleur, b [larg,haut,long], lg jambe, nk cou, hs tête, e oreilles(0 aucune,1 droites,2 tombantes,3 lapin,4 rondes), h cornes(1 deux,2 nez), t queue, tr trompe, bp oiseau, sp taches
var BIOMES = [
  { n: 'Ferme', need: 0, sky: 0xffcf9a, g: ['#7fd34e', '#6cc43f'], wall: 0x9c6b3f, trail: ['argent', 2], a: [
    ['Poussin', { c: 0xffe14d, c2: 0xff9b2e, bp: 1, b: [.8, .8, .8], hs: .55 }],
    ['Cochon', { c: 0xffa6b9, c2: 0xff7f9a, b: [1, .85, 1.5], lg: .35, hs: .75, e: 2, t: .2 }],
    ['Mouton', { c: 0xf4f4ef, c2: 0x3a3a3a, b: [1.1, 1, 1.4], lg: .45, hs: .6, e: 2 }],
    ['Chèvre', { c: 0xd9d4c5, c2: 0x9e9686, b: [.8, .75, 1.3], lg: .6, hs: .55, e: 1, h: 1, nk: .3 }],
    ['Cheval', { c: 0x9a5a2e, c2: 0x3b2414, b: [.9, .9, 1.9], lg: .95, hs: .6, e: 1, nk: .7, t: .6 }],
    ['Vache', { c: 0xf6f6f2, c2: 0x202020, b: [1.1, 1, 1.9], lg: .7, hs: .7, e: 1, h: 1, sp: 1 }],
    ['Taureau', { c: 0x4a2b1a, c2: 0xf0e8d0, b: [1.3, 1.15, 2], lg: .7, hs: .8, h: 1, e: 1 }],
    ['Lama doré', { c: 0xffd56b, c2: 0xfff3c4, b: [.9, .9, 1.5], lg: .9, hs: .5, e: 1, nk: 1.2, t: .3 }]] },
  { n: 'Forêt', need: 25, sky: 0xcbe7c0, g: ['#4fa547', '#3f9439'], wall: 0x5c4a35, trail: ['portée', 2], a: [
    ['Lapin', { c: 0xb8a48c, c2: 0xffffff, b: [.6, .6, .8], lg: .25, hs: .5, e: 3, t: .15 }],
    ['Hérisson', { c: 0x6b5138, c2: 0xe6d3b5, b: [.8, .6, .9], lg: .15, hs: .45, e: 4, sp: 1 }],
    ['Renard', { c: 0xe8742a, c2: 0xffffff, b: [.7, .65, 1.3], lg: .45, hs: .6, e: 1, t: .8 }],
    ['Écureuil', { c: 0xb5541c, c2: 0xf1c79a, b: [.5, .55, .7], lg: .25, hs: .45, e: 1, t: .7 }],
    ['Sanglier', { c: 0x4d3a2b, c2: 0xf2efe6, b: [1, .9, 1.6], lg: .45, hs: .75, e: 1, h: 2 }],
    ['Hibou', { c: 0x8a6a45, c2: 0xf3d58a, bp: 1, b: [.8, 1, .8], hs: .7, e: 1 }],
    ['Cerf royal', { c: 0x9b6638, c2: 0xf0d9b5, b: [.9, .95, 1.7], lg: 1, hs: .6, e: 1, nk: .7, h: 1 }],
    ['Ours des bois', { c: 0x5a3b22, c2: 0x2b1b10, b: [1.5, 1.4, 2.1], lg: .7, hs: .9, e: 4 }]] },
  { n: 'Savane', need: 150, sky: 0xffd27a, g: ['#e9c25a', '#dcb24a'], wall: 0xb5763a, trail: ['argent', 4], a: [
    ['Suricate', { c: 0xd8b07a, c2: 0x5a3b22, bp: 1, b: [.45, .9, .45], hs: .4, e: 4 }],
    ['Gazelle', { c: 0xd08a3e, c2: 0xffffff, b: [.7, .7, 1.3], lg: .9, hs: .45, e: 1, h: 1, nk: .4 }],
    ['Zèbre', { c: 0xf4f4f4, c2: 0x1d1d1d, b: [.9, .9, 1.7], lg: .9, hs: .6, e: 1, nk: .6, sp: 2, t: .5 }],
    ['Phacochère', { c: 0x8b6a55, c2: 0xf3efe2, b: [.9, .8, 1.3], lg: .4, hs: .75, e: 1, h: 2 }],
    ['Lion', { c: 0xe0a648, c2: 0x8a4b16, b: [1.1, 1, 1.9], lg: .75, hs: .9, e: 4, t: .8, m: 1 }],
    ['Rhinocéros', { c: 0x8e9499, c2: 0xe8e2d0, b: [1.5, 1.3, 2.4], lg: .7, hs: .9, e: 1, h: 2 }],
    ['Girafe', { c: 0xf2c04e, c2: 0x9a5a22, b: [1, 1, 1.6], lg: 1.6, hs: .55, e: 1, nk: 2.6, sp: 1, t: .5 }],
    ['Éléphant', { c: 0x9aa1a8, c2: 0xf6f2e4, b: [2, 1.8, 2.6], lg: 1.1, hs: 1.2, e: 2, tr: 1 }]] },
  { n: 'Jungle', need: 600, sky: 0xbfe6b0, g: ['#3e9a4a', '#338a3f'], wall: 0x4a6b35, trail: ['portée', 4], a: [
    ['Singe', { c: 0x8a5a32, c2: 0xf0c99a, b: [.6, .7, .8], lg: .5, hs: .55, e: 4, t: .8 }],
    ['Grenouille', { c: 0x4fd14a, c2: 0xf6f16a, b: [.7, .45, .7], lg: .15, hs: .55, e: 4 }],
    ['Perroquet', { c: 0xe8302a, c2: 0x2a86e0, bp: 1, b: [.6, .8, .6], hs: .5, t: .5 }],
    ['Toucan', { c: 0x1d1d1d, c2: 0xff9b2e, bp: 1, b: [.6, .8, .6], hs: .55 }],
    ['Tapir', { c: 0x2b2b2b, c2: 0xf0f0f0, b: [1.1, .95, 1.7], lg: .55, hs: .7, e: 4, tr: 1 }],
    ['Jaguar', { c: 0xe0a648, c2: 0x2b1b10, b: [1, .85, 1.9], lg: .6, hs: .75, e: 4, t: 1, sp: 1 }],
    ['Gorille', { c: 0x2f2f33, c2: 0x8a8f96, bp: 2, b: [1.4, 1.5, 1], hs: .8 }],
    ['Serpent à plumes', { c: 0x2fbf8a, c2: 0xff4fa0, b: [.6, .5, 3], lg: .05, hs: .6, h: 1, t: 1.5, m: 1 }]]},
  { n: 'Neige', need: 2000, sky: 0xdfeaf7, g: ['#f4f8ff', '#e3ecf8'], wall: 0x8fa6c4, trail: ['argent', 6], a: [
    ['Pingouin', { c: 0x1f2633, c2: 0xffffff, bp: 1, b: [.7, 1, .7], hs: .5 }],
    ['Phoque', { c: 0x9aa6b2, c2: 0xdfe6ee, b: [.8, .6, 1.6], lg: .05, hs: .6 }],
    ['Renard polaire', { c: 0xf6f9ff, c2: 0xc9d6e6, b: [.7, .65, 1.3], lg: .45, hs: .6, e: 1, t: .8 }],
    ['Loup gris', { c: 0x8a8f96, c2: 0xe6e8ea, b: [.9, .85, 1.7], lg: .75, hs: .7, e: 1, t: .7 }],
    ['Yack', { c: 0x3d2a1d, c2: 0xe8e0d0, b: [1.4, 1.3, 2.1], lg: .7, hs: .8, h: 1, e: 2 }],
    ['Ours polaire', { c: 0xf2f5fa, c2: 0x1d1d1d, b: [1.5, 1.4, 2.3], lg: .75, hs: .9, e: 4 }],
    ['Mammouth', { c: 0x7a4a2a, c2: 0xf4efe0, b: [2.2, 2, 2.8], lg: 1.2, hs: 1.3, e: 2, tr: 1, h: 1 }],
    ['Yéti', { c: 0xeef6ff, c2: 0x7fb4ff, bp: 2, b: [1.4, 1.8, 1], hs: .9 }]] },
  { n: 'Désert', need: 8000, sky: 0xffe0a8, g: ['#f2d08a', '#e6c072'], wall: 0xd09a55, trail: ['portée', 6], a: [
    ['Fennec', { c: 0xf0c890, c2: 0xffffff, b: [.6, .55, .9], lg: .35, hs: .5, e: 3, t: .5 }],
    ['Gerboise', { c: 0xe2b27a, c2: 0xfff0d6, bp: 1, b: [.45, .5, .45], hs: .35, e: 3 }],
    ['Lézard', { c: 0x8fbf4a, c2: 0xf1d36a, b: [.6, .35, 1.4], lg: .15, hs: .45, t: 1 }],
    ['Coyote', { c: 0xb48a5e, c2: 0xefe1c8, b: [.8, .75, 1.5], lg: .7, hs: .6, e: 1, t: .7 }],
    ['Chameau', { c: 0xd3a15e, c2: 0x8a5a2a, b: [1.2, 1.1, 2], lg: 1.3, hs: .55, e: 1, nk: 1, sp: 3 }],
    ['Oryx', { c: 0xefe6d6, c2: 0x2b2b2b, b: [1, .95, 1.7], lg: 1, hs: .55, e: 1, h: 1, nk: .5 }],
    ['Sphinx-chat', { c: 0xe6b54a, c2: 0x2a6bd1, b: [1, 1, 1.6], lg: .6, hs: .8, e: 1, t: .7 }],
    ['Scarabée royal', { c: 0x1f8a7a, c2: 0xffc93c, b: [1.4, .8, 1.8], lg: .25, hs: .6, h: 2 }]] },
  { n: 'Marais', need: 30000, sky: 0xc9d6a8, g: ['#6b8a4a', '#5e7d40'], wall: 0x4f5a3a, trail: ['argent', 8], a: [
    ['Crapaud', { c: 0x7a8a3a, c2: 0xd9c96a, b: [.8, .5, .8], lg: .15, hs: .6, e: 4 }],
    ['Canard', { c: 0xf4f4ef, c2: 0xff9b2e, bp: 1, b: [.7, .7, .8], hs: .5 }],
    ['Castor', { c: 0x7a4a26, c2: 0xf0e0b0, b: [.8, .65, 1.1], lg: .2, hs: .6, e: 4, t: .6 }],
    ['Tortue', { c: 0x4f8a3a, c2: 0x9a7a4a, b: [1.2, .7, 1.3], lg: .25, hs: .45, sp: 3 }],
    ['Héron', { c: 0xb8c4cc, c2: 0xf0d04a, bp: 1, b: [.6, .9, .7], hs: .45, h: 2 }],
    ['Crocodile', { c: 0x3f6b3a, c2: 0xd9d0a0, b: [1, .55, 2.6], lg: .2, hs: .6, t: 1.6 }],
    ['Hippopotame', { c: 0x8a7a8f, c2: 0xffb3c6, b: [1.8, 1.4, 2.4], lg: .5, hs: 1.1, e: 4 }],
    ['Troll des marais', { c: 0x5f8a4a, c2: 0x3a2a1a, bp: 2, b: [1.4, 1.6, 1], hs: .9, e: 1 }]]},
  { n: 'Océan', need: 120000, sky: 0xa8dcff, g: ['#3a8fd1', '#2f80c2'], wall: 0x2a5a7a, trail: ['portée', 8], a: [
    ['Crabe', { c: 0xe8442a, c2: 0xffd0a0, b: [1, .4, .7], lg: .25, hs: .3, e: 4 }],
    ['Poisson-clown', { c: 0xff7a1a, c2: 0xffffff, b: [.5, .6, .9], lg: .05, hs: .45, sp: 2, t: .3 }],
    ['Pieuvre', { c: 0xb04aa0, c2: 0xffb3e6, bp: 2, b: [.9, .8, .9], hs: .9 }],
    ['Tortue de mer', { c: 0x3a9a6a, c2: 0xb08a4a, b: [1.3, .6, 1.5], lg: .15, hs: .5, sp: 3 }],
    ['Dauphin', { c: 0x7aa6c8, c2: 0xeaf4ff, b: [.8, .8, 2.2], lg: .05, hs: .6, t: .6, sp: 3 }],
    ['Requin', { c: 0x6b7f8f, c2: 0xf4f4f4, b: [1, .9, 2.6], lg: .05, hs: .7, t: .8, sp: 3 }],
    ['Orque', { c: 0x1d1d22, c2: 0xffffff, b: [1.4, 1.2, 3], lg: .05, hs: .9, t: .8, sp: 3 }],
    ['Baleine bleue', { c: 0x2f5f9a, c2: 0xcfe6ff, b: [2.4, 1.8, 4], lg: .05, hs: 1.4, t: 1.2 }]]},
  { n: 'Dino', need: 500000, sky: 0xffc98a, g: ['#8aa04a', '#7a9040'], wall: 0x6b4a2f, trail: ['argent', 10], a: [
    ['Compso', { c: 0x6fbf4a, c2: 0xf1e06a, bp: 2, b: [.5, .6, .8], hs: .45, t: .7 }],
    ['Raptor', { c: 0x5a8a3a, c2: 0xd9a03a, bp: 2, b: [.7, .8, 1.3], hs: .55, t: 1 }],
    ['Tricératops', { c: 0x8a6a3a, c2: 0xf3efe2, b: [1.6, 1.4, 2.6], lg: .7, hs: 1.1, h: 1, t: .7 }],
    ['Stégosaure', { c: 0x4f7f4a, c2: 0xe87a3a, b: [1.5, 1.4, 2.8], lg: .8, hs: .6, t: 1, sp: 4 }],
    ['Ankylosaure', { c: 0x7d6a4f, c2: 0xc9b48a, b: [1.8, 1, 2.6], lg: .5, hs: .7, t: 1, sp: 1 }],
    ['Ptérodactyle', { c: 0xb05a3a, c2: 0xf0d09a, bp: 1, b: [.8, .8, .9], hs: .6, h: 2 }],
    ['T-Rex', { c: 0x3f6b3a, c2: 0xe6d6a0, bp: 2, b: [1.4, 1.8, 2], hs: 1.2, t: 1.6 }],
    ['Brachiosaure', { c: 0x6a8fb0, c2: 0xdfe9f2, b: [2, 1.8, 3], lg: 1.6, hs: .7, nk: 4, t: 1.6 }]] },
  { n: 'Volcan', need: 2000000, sky: 0xff9a6a, g: ['#4a2a22', '#3a201a'], wall: 0x2b1a14, trail: ['portée', 10], a: [
    ['Salamandre', { c: 0xff6a1a, c2: 0x2b1b10, b: [.5, .35, 1.2], lg: .15, hs: .4, t: .8, sp: 1 }],
    ['Coq de feu', { c: 0xff3a1a, c2: 0xffc93c, bp: 1, b: [.7, .8, .7], hs: .5, e: 1, t: .5 }],
    ['Bouquetin de lave', { c: 0x3a2a2a, c2: 0xff6a1a, b: [.8, .8, 1.3], lg: .7, hs: .55, h: 1, e: 1, nk: .3 }],
    ['Tortue volcanique', { c: 0x3a3030, c2: 0xff6a1a, b: [1.5, .9, 1.7], lg: .3, hs: .55, sp: 4 }],
    ['Loup de braise', { c: 0x2b1b18, c2: 0xff7a2a, b: [1, .9, 1.8], lg: .75, hs: .75, e: 1, t: .8, m: 1 }],
    ['Golem de magma', { c: 0x3a2a24, c2: 0xff5a1a, bp: 2, b: [1.6, 1.8, 1.1], hs: .9 }],
    ['Phénix', { c: 0xff8a1a, c2: 0xffe14d, bp: 1, b: [.9, 1.1, .9], hs: .6, e: 1, t: 1 }],
    ['Dragon de lave', { c: 0x8a1a1a, c2: 0xffb03a, b: [1.6, 1.4, 2.8], lg: .9, hs: 1, h: 1, nk: 1, t: 1.6, sp: 4 }]]},
  { n: 'Sakura', need: 8000000, sky: 0xffe0ee, g: ['#ffc6dc', '#ffb3d0'], wall: 0xb0607a, trail: ['argent', 12], a: [
    ['Tanuki', { c: 0x8a6a4a, c2: 0x2b1b10, b: [.8, .7, 1.1], lg: .3, hs: .6, e: 4, t: .6 }],
    ['Koï', { c: 0xffffff, c2: 0xff5a1a, b: [.5, .5, 1.1], lg: .05, hs: .4, sp: 1, t: .4 }],
    ['Grue', { c: 0xffffff, c2: 0xe0213b, bp: 1, b: [.6, .9, .7], hs: .45, h: 2 }],
    ['Panda roux', { c: 0xd0602a, c2: 0xffffff, b: [.7, .6, 1.1], lg: .35, hs: .6, e: 1, t: .8, sp: 2 }],
    ['Cerf sika', { c: 0xb5743a, c2: 0xffffff, b: [.9, .9, 1.6], lg: .95, hs: .55, e: 1, nk: .6, h: 1, sp: 1 }],
    ['Panda', { c: 0xf4f4f4, c2: 0x1d1d1d, b: [1.4, 1.3, 1.8], lg: .6, hs: .9, e: 4, sp: 2 }],
    ['Kitsune', { c: 0xfff4e0, c2: 0xff4f6a, b: [.8, .75, 1.4], lg: .55, hs: .65, e: 1, t: 1.3, m: 1 }],
    ['Dragon des nuages', { c: 0xf0f6ff, c2: 0x7fb4ff, b: [.9, .8, 3.2], lg: .5, hs: .8, h: 1, nk: 1.2, t: 2, m: 1 }]]},
  { n: 'Planète Alien', need: 30000000, sky: 0x2a1a5a, g: ['#6a3fbf', '#5a32a8'], wall: 0x2a1a4a, trail: ['portée', 12], a: [
    ['Blob', { c: 0x57e3a8, c2: 0x1d4a3a, b: [1, .8, 1], lg: .05, hs: .5, e: 1 }],
    ['Zorgle', { c: 0x7ad0ff, c2: 0xff5adf, bp: 2, b: [.7, .9, .6], hs: .8, e: 1 }],
    ['Cristalope', { c: 0x9fe3ff, c2: 0xc77dff, b: [.9, .9, 1.5], lg: .9, hs: .55, h: 1, nk: .6, sp: 4 }],
    ['Méduse astrale', { c: 0xff7ad9, c2: 0xc77dff, bp: 2, b: [1, .8, 1], hs: .8, e: 3 }],
    ['Bête flottante', { c: 0x8a5adf, c2: 0x57e3a8, b: [1.4, 1, 1.4], lg: .05, hs: .8, e: 3, t: .6 }],
    ['Élan à antennes', { c: 0x3a2a7a, c2: 0x57e3a8, b: [1.1, 1, 1.9], lg: 1.1, hs: .65, e: 3, nk: .7, h: 1 }],
    ['Titan stellaire', { c: 0x1d1d3a, c2: 0xffe14d, bp: 2, b: [1.8, 2, 1.2], hs: 1, e: 1, sp: 0 }],
    ['Cosmo-baleine', { c: 0x4a2a9a, c2: 0x9fe3ff, b: [2.4, 1.8, 4], lg: .05, hs: 1.4, t: 1.2, sp: 1 }]]}
];
var ZN = BIOMES.length, ZL = 50, Z0 = 12, NEEDS = BIOMES.map(function (b) { return b.need; }).concat([1.2e8]);
var ALL = []; BIOMES.forEach(function (b, bi) { b.a.forEach(function (a, i) { ALL.push({ id: bi * 8 + i, bi: bi, n: a[0], r: RLAY[i], p: a[1] }); }); });

/* ---------------- ÉTAT ---------------- */
var S = { cash: 0, range: 12, gun: 0, guns: [0], dum: 0, dums: [0], pen: [], bag: [], idx: {} };
try { var sv = JSON.parse(localStorage.getItem('sfa_gh_fr')); if (sv && typeof sv.cash === 'number') S = Object.assign(S, sv); } catch (e) {}
function save() { try { localStorage.setItem('sfa_gh_fr', JSON.stringify(S)); } catch (e) {} }
function fmt(n) { var u = ['', 'K', 'M', 'B', 'T', 'Qa']; var i = 0; while (Math.abs(n) >= 1000 && i < u.length - 1) { n /= 1000; i++; } return (i ? (n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : Math.floor(n)) : Math.floor(n)) + u[i]; }
function fmtInt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
function trailBonus(kind) { var s = 0; BIOMES.forEach(function (b, bi) { if (b.trail[0] === kind && biomeDone(bi)) s += b.trail[1]; }); return 1 + s / 100; }
function biomeDone(bi) { for (var i = 0; i < 8; i++) if (!S.idx[bi * 8 + i]) return false; return true; }
function income() { return S.pen.reduce(function (s, p) { return s + p.inc; }, 0) * trailBonus('argent'); }

/* ---------------- DOM ---------------- */
var $ = function (s) { return root.querySelector(s); };
var cv = $('#sfaC');
var R = new T.WebGLRenderer({ canvas: cv, antialias: true });
R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));

var W = 1, H = 1;
function resize() { var r = root.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); R.setSize(W, H, false); [camHub, camScope, camShow].forEach(function (c) { c.aspect = W / H; c.updateProjectionMatrix(); }); placeHub(); camShow.position.z = W < H ? 9 + 5 * (H / W - 1) : 9; }

/* ---------------- MODÈLES ---------------- */
var BOX = new T.BoxGeometry(1, 1, 1);
function mat(c) { return new T.MeshLambertMaterial({ color: c }); }
function box(g, c, w, h, d, x, y, z, tag) { var m = new T.Mesh(BOX, mat(c)); m.scale.set(w, h, d); m.position.set(x, y, z); if (tag) m.userData.keep = 1; g.add(m); return m; }
function buildAnimal(def) {
  var p = def.p, g = new T.Group(), c = p.c, c2 = p.c2 || c, b = p.b, lg = p.lg || 0, hs = p.hs || .6, nk = p.nk || 0;
  var legs = [];
  if (p.bp) { // oiseau / bipède
    var by = (p.bp === 2 ? b[1] * .55 : .25) + b[1] / 2;
    box(g, c, b[0], b[1], b[2], 0, by, 0);
    box(g, c2, b[0] * .7, b[1] * .55, .05, 0, by - b[1] * .1, b[2] / 2 + .01);
    var ll = p.bp === 2 ? b[1] * .55 : .25;
    [-1, 1].forEach(function (s) { var l = box(g, p.bp === 2 ? c : 0xff9b2e, .18 * (p.bp === 2 ? b[0] * 2 : 1), ll, .2, s * b[0] * .25, ll / 2, 0); legs.push(l); });
    var hy = by + b[1] / 2 + hs * .4, hz = p.bp === 2 ? b[2] * .3 : 0;
    box(g, c, hs, hs, hs, 0, hy, hz);
    box(g, p.bp === 2 ? c2 : 0xff9b2e, hs * .45, hs * .25, hs * .4, 0, hy - hs * .1, hz + hs / 2 + hs * .15);
    eyes(g, hs, hy + hs * .12, hz + hs / 2);
    if (p.e === 1) [-1, 1].forEach(function (s) { box(g, c, hs * .15, hs * .4, hs * .15, s * hs * .3, hy + hs * .6, hz); });
    if (p.e === 3) [-1, 1].forEach(function (s) { box(g, c, hs * .18, hs * .9, hs * .12, s * hs * .22, hy + hs * .9, hz); });
    if (p.e === 4) [-1, 1].forEach(function (s) { box(g, c2, hs * .25, hs * .25, hs * .1, s * hs * .4, hy + hs * .5, hz); });
    if (p.h === 2) box(g, c2, hs * .2, hs * .2, hs * .8, 0, hy + hs * .5, hz - hs * .4);
    if (p.bp === 1) [-1, 1].forEach(function (s) { box(g, c2, .1, b[1] * .6, b[2] * .6, s * (b[0] / 2 + .05), by, 0); });
    if (p.t) box(g, c, b[0] * .3, b[0] * .3, p.t * 1.5, 0, by, -b[2] / 2 - p.t * .7);
  } else {
    var y0 = lg + b[1] / 2;
    box(g, c, b[0], b[1], b[2], 0, y0, 0);
    if (lg > .06) [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (q) { var l = box(g, c, b[0] * .26, lg, b[0] * .26, q[0] * b[0] * .3, lg / 2, q[1] * b[2] * .35); legs.push(l); });
    if (p.sp === 1) for (var i = 0; i < 4; i++) box(g, c2, b[0] * .3, b[1] * .3, b[2] * .22, (i % 2 ? 1 : -1) * b[0] * .36, y0 + (i < 2 ? .1 : -.1) * b[1], (i - 1.5) * b[2] * .22);
    if (p.sp === 2) for (var j = 0; j < 5; j++) box(g, c2, b[0] * 1.02, b[1] * 1.02, .1, 0, y0, (j - 2) * b[2] * .18);
    if (p.sp === 3) box(g, c, b[0] * .7, b[1] * .5, b[2] * .35, 0, y0 + b[1] * .6, 0);
    if (p.sp === 4) for (var k = 0; k < 4; k++) box(g, c2, .15, b[1] * .45, b[2] * .14, 0, y0 + b[1] * .65, (k - 1.5) * b[2] * .2);
    var hy = y0 + b[1] * .25 + nk * .75, hz = b[2] / 2 + hs * .35 + nk * .2;
    if (nk) { var nm = box(g, c, b[0] * .35, nk + .2, b[0] * .35, 0, y0 + b[1] * .2 + nk / 2, b[2] / 2 - .05 + nk * .1); nm.rotation.x = .25; }
    if (p.m) box(g, c2, hs * 1.5, hs * 1.4, hs * .5, 0, hy, hz - hs * .35);
    box(g, c, hs, hs * .9, hs, 0, hy, hz);
    box(g, c2, hs * .6, hs * .4, hs * .35, 0, hy - hs * .2, hz + hs / 2 + .1);
    eyes(g, hs, hy + hs * .15, hz + hs / 2);
    if (p.e === 1) [-1, 1].forEach(function (s) { box(g, c, hs * .2, hs * .38, hs * .14, s * hs * .32, hy + hs * .6, hz - hs * .1); });
    if (p.e === 2) [-1, 1].forEach(function (s) { box(g, c2, hs * .14, hs * .5, hs * .35, s * (hs * .55), hy + hs * .05, hz); });
    if (p.e === 3) [-1, 1].forEach(function (s) { box(g, c, hs * .18, hs * 1.1, hs * .12, s * hs * .22, hy + hs * 1, hz - hs * .1); });
    if (p.e === 4) [-1, 1].forEach(function (s) { box(g, c, hs * .28, hs * .28, hs * .12, s * hs * .38, hy + hs * .5, hz - hs * .1); });
    if (p.h === 1) [-1, 1].forEach(function (s) { var hm = box(g, 0xf3eedc, hs * .14, hs * .55, hs * .14, s * hs * .32, hy + hs * .7, hz - hs * .15); hm.rotation.z = -s * .35; });
    if (p.h === 2) box(g, 0xf3eedc, hs * .2, hs * .45, hs * .2, 0, hy + hs * .15, hz + hs * .75);
    if (p.tr) { var tr = box(g, c, hs * .3, hs * 1.1, hs * .3, 0, hy - hs * .7, hz + hs * .55); tr.rotation.x = .2; }
    if (p.t) { var tm = box(g, c, b[0] * .15, b[0] * .15, p.t, 0, y0 + b[1] * .25, -b[2] / 2 - p.t / 2); tm.rotation.x = .4; }
  }
  g.userData.legs = legs;
  g.traverse(function (o) { if (o.isMesh) { o.userData.base = o.material.color.getHex(); } });
  return g;
}
function eyes(g, hs, y, z) { [-1, 1].forEach(function (s) { var e = box(g, 0x111111, hs * .14, hs * .18, .04, s * hs * .25, y, z + .02, 1); e.userData.eye = 1; }); }
function paint(g, mut) {
  var mc = MUTS[mut][3];
  g.traverse(function (o) {
    if (!o.isMesh || o.userData.eye) return;
    var b = new T.Color(o.userData.base);
    if (mc && mc !== 'rainbow') { var m = new T.Color(mc); b.lerp(m, .72); o.material.emissive = new T.Color(mc).multiplyScalar(mut === 5 ? .25 : .08); }
    o.material.color.copy(b);
  });
  g.userData.rainbow = mc === 'rainbow';
}
function rainbowTick(g, t) { if (!g.userData.rainbow) return; var i = 0; g.traverse(function (o) { if (o.isMesh && !o.userData.eye) { o.material.color.setHSL((t * .25 + i * .07) % 1, .85, .58); i++; } }); }

function textSprite(txt, col, bg, size) {
  var c = document.createElement('canvas'), x = c.getContext('2d'); size = size || 48;
  x.font = '900 ' + size + 'px system-ui,Segoe UI,Arial'; var w = x.measureText(txt).width + size;
  c.width = Math.ceil(w); c.height = Math.ceil(size * 1.5);
  x.font = '900 ' + size + 'px system-ui,Segoe UI,Arial'; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (bg) { x.fillStyle = bg; roundRect(x, 0, 0, c.width, c.height, size * .4); x.fill(); }
  x.lineWidth = size * .16; x.strokeStyle = '#2a1608'; x.strokeText(txt, c.width / 2, c.height / 2);
  x.fillStyle = col; x.fillText(txt, c.width / 2, c.height / 2);
  var tx = new T.CanvasTexture(c); 
  var s = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false, transparent: true }));
  s.scale.set(c.width / c.height, 1, 1); s.renderOrder = 10; return s;
}
function roundRect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function checker(c1, c2, n) { var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'); x.fillStyle = c1; x.fillRect(0, 0, 64, 64); x.fillStyle = c2; x.fillRect(0, 0, 32, 32); x.fillRect(32, 32, 32, 32); var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(n[0], n[1]); t.magFilter = T.NearestFilter; return t; }
function skyTex(top, bot) { var c = document.createElement('canvas'); c.width = 4; c.height = 256; var x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, top); g.addColorStop(1, bot); x.fillStyle = g; x.fillRect(0, 0, 4, 256); return new T.CanvasTexture(c); }
function lights(sc, sky) { sc.add(new T.HemisphereLight(0xffffff, 0x88a070, .62)); sc.add(new T.AmbientLight(0xffffff, .18)); var d = new T.DirectionalLight(0xffffff, .55); d.position.set(5, 12, 6); sc.add(d); }
function tree(g, x, z, s, c) { var t = new T.Group(); box(t, 0x6b4426, .35 * s, 2 * s, .35 * s, 0, s, 0); box(t, c || 0x7ccf4a, 1.8 * s, 1 * s, 1.8 * s, 0, 2.2 * s, 0); box(t, c || 0x8fdc5a, 1.2 * s, .8 * s, 1.2 * s, 0, 2.9 * s, 0); t.position.set(x, 0, z); g.add(t); return t; }

/* ---------------- SCÈNE BASE ---------------- */
var hub = new T.Scene(); hub.background = skyTex('#7ab8ff', '#d8ecff'); hub.fog = new T.Fog(0xcfe6ff, 28, 75); lights(hub);
var camHub = new T.PerspectiveCamera(50, 1, .1, 200); function placeHub() { var a = camHub.aspect, k = a < 1 ? Math.min(1.8, 1 / a) : 1; camHub.position.set(3.6, 4.4 + .8 * k, 12.5 + 2.6 * k); camHub.lookAt(-1, 1.4, -2); } 
(function () {
  var gr = new T.Mesh(new T.PlaneGeometry(80, 80), new T.MeshLambertMaterial({ map: checker('#8ee05a', '#7fd34e', [20, 20]) })); gr.rotation.x = -Math.PI / 2; hub.add(gr);
  var sun = new T.Mesh(new T.CircleGeometry(10, 48), new T.MeshBasicMaterial({ color: 0xfffbe6, fog: false })); sun.position.set(8, 16, -55); hub.add(sun);
  [[-12, -14, 10, 7], [2, -20, 30, 9], [14, -10, 9, 8], [-16, 0, 6, 6], [12, 2, 5, 5]].forEach(function (c) { box(hub, 0x9c6b3f, c[2], c[3], 6, c[0], c[3] / 2, c[1]); box(hub, 0x6cc43f, c[2], .5, 6, c[0], c[3] + .25, c[1]); });
  tree(hub, -7, -9, 1.1); tree(hub, 9, -6, 1.3); tree(hub, -11, -3, 1); tree(hub, 6.5, -9, 1.2, 0xc77dff); tree(hub, 3, -11, .9, 0xc77dff); tree(hub, 11, 4, 1.4);
})();
var pedestals = [], penGroups = [];
for (var pi = 0; pi < 8; pi++) {
  var px = -4.2 - (pi % 2) * 2.6, pz = 3.2 - Math.floor(pi / 2) * 2.6;
  var ped = new T.Group(); box(ped, 0xd9c7a0, 2, .3, 2, 0, .15, 0); box(ped, 0xb79f72, 2.2, .1, 2.2, 0, .02, 0);
  ped.position.set(px, 0, pz); hub.add(ped); pedestals.push(ped);
}
var fence = new T.Group(); for (var fz = -7; fz <= 5; fz += 1.3) box(fence, 0xc49a6c, .22, 1, .22, -2.6, .5, fz); box(fence, 0xc49a6c, .12, .12, 12.4, -2.6, .85, -1); hub.add(fence);
var dummy = new T.Group(); dummy.position.set(-.6, 0, 1.2); hub.add(dummy); dummy.userData.kind = 'dummy';
function buildDummy() {
  while (dummy.children.length) dummy.remove(dummy.children[0]);
  var c = DUMMIES[S.dum].c; box(dummy, 0x6b4426, .35, 1.2, .35, 0, .6, 0); box(dummy, c, 1.3, 1.5, .8, 0, 1.9, 0); box(dummy, c, 1, .9, .8, 0, 3.1, 0);
  box(dummy, 0xffffff, .8, .8, .05, 0, 1.95, .42); box(dummy, 0xe0213b, .5, .5, .06, 0, 1.95, .43); box(dummy, 0xffffff, .22, .22, .07, 0, 1.95, .44);
  box(dummy, 0x2b1b10, .14, .14, .05, -.2, 3.2, .42); box(dummy, 0x2b1b10, .14, .14, .05, .2, 3.2, .42); box(dummy, 0x2b1b10, .4, .08, .05, 0, 2.9, .42);
  var lab = textSprite('Mannequin ' + DUMMIES[S.dum].n, '#ffe08a', null, 40); lab.position.set(0, 4, 0); lab.scale.multiplyScalar(.6); dummy.add(lab);
  dummy.traverse(function (o) { o.userData.kind = 'dummy'; });
}
var shop = new T.Group(); shop.position.set(1.8, 0, -3.6); hub.add(shop);
(function () {
  box(shop, 0xa0703a, 3.6, 1.2, 1.4, 0, .6, .6); box(shop, 0x7a5228, 3.6, 2.6, .3, 0, 1.3, -.4);
  [-1.6, 1.6].forEach(function (x) { box(shop, 0x6b4426, .25, 3.2, .25, x, 1.6, 1.2); });
  box(shop, 0x4fb34a, 4.2, .25, 2.4, 0, 3.3, .4); box(shop, 0xffffff, 4.2, .18, .6, 0, 3.5, 1.1);
  box(shop, 0x3b2a1d, 1.4, .18, .3, -.6, 2, -.2); box(shop, 0x2a6bd1, 1.4, .18, .3, .6, 2.4, -.2);
  var lab = textSprite('Boutique', '#c6ff3d', null, 44); lab.position.set(0, 4.1, .4); lab.scale.multiplyScalar(.75); shop.add(lab);
  shop.traverse(function (o) { o.userData.kind = 'shop'; });
})();
var chest = new T.Group(); chest.position.set(-1.6, 0, -2.6); hub.add(chest);
box(chest, 0xb5762a, 1.6, .9, 1, 0, .45, 0); box(chest, 0xffc93c, 1.7, .35, 1.1, 0, 1.05, 0); box(chest, 0xffe08a, .3, .4, .1, 0, .75, .55);
(function () { var l = textSprite('Index', '#ffe14d', null, 40); l.position.set(0, 1.9, 0); l.scale.multiplyScalar(.55); chest.add(l); chest.traverse(function (o) { o.userData.kind = 'index'; }); })();
var hero = new T.Group(); hero.position.set(1.7, 0, 5.2); hero.rotation.y = .35; hub.add(hero);
(function () {
  var hb = function (c, w, h, d, x, y, z) { return box(hero, c, w, h, d, x, y, z); };
  hb(0x3a3f2e, .42, 1, .42, -.23, .5, 0); hb(0x3a3f2e, .42, 1, .42, .23, .5, 0); hb(0x7a4a26, .46, .22, .5, -.23, .1, .03); hb(0x7a4a26, .46, .22, .5, .23, .1, .03);
  hb(0x5f7f52, .95, 1, .5, 0, 1.5, 0); hb(0x2a3a6a, .96, .1, .52, 0, 1.08, 0); hb(0x5f7f52, .34, .95, .34, -.66, 1.5, .05); hb(0x5f7f52, .34, .95, .34, .66, 1.5, .05);
  hb(0xf0d2b0, .3, .2, .3, -.66, .98, .05); hb(0xf0d2b0, .3, .2, .3, .66, .98, .05);
  hb(0xf0d2b0, .62, .62, .62, 0, 2.32, 0); hb(0x4a2c1a, .68, .5, .66, 0, 2.38, .04); hb(0x4a2c1a, .5, .3, .1, 0, 2.1, .34);
  hb(0xc8a46a, 1.25, .08, 1.25, 0, 2.66, 0); hb(0xb08a50, .7, .3, .7, 0, 2.82, 0); hb(0x6b4426, .72, .08, .72, 0, 2.72, 0);
  var strap = hb(0x6b4426, .08, 1.2, .06, .1, 1.55, .27); strap.rotation.z = .7;
  var rifle = hb(0x5a3b22, .1, 1.3, .1, -.25, 1.7, .32); rifle.rotation.z = -.5;
})();

var freeChest = new T.Group(); freeChest.position.set(-3.4, 0, -6.5); hub.add(freeChest);
box(freeChest, 0xb5762a, 1.8, 1, 1.1, 0, .5, 0); box(freeChest, 0xffc93c, 1.9, .4, 1.2, 0, 1.15, 0); box(freeChest, 0x7a4a1a, 1.92, .12, 1.22, 0, .95, 0); box(freeChest, 0xffe08a, .35, .45, .1, 0, .8, .6);
var freeLab = textSprite('CADEAU', '#ffe14d', null, 44); freeLab.position.set(0, 2.1, 0); freeLab.scale.multiplyScalar(.6); freeChest.add(freeLab);
freeChest.traverse(function (o) { o.userData.kind = 'free'; });
function freeReady() { return !S.free || Date.now() - S.free > 120000; }
function claimFree() { if (!freeReady()) { toast('Cadeau dans ' + Math.ceil((120000 - (Date.now() - S.free)) / 1000) + ' s'); return; } var g = Math.max(25, income() * 60); S.cash += g; S.free = Date.now(); save(); hud(); popText('+' + fmt(g) + ' $', '#ffe14d'); }
function rebuildPen() {
  penGroups.forEach(function (g) { hub.remove(g); }); penGroups = [];
  S.pen.forEach(function (pet, i) {
    if (i >= 8) return;
    var def = ALL[pet.id], g = buildAnimal(def); paint(g, pet.mu);
    var sc = SIZES[pet.sz][2] * .75; g.scale.setScalar(Math.min(sc, 1.6) * fitScale(def));
    g.position.copy(pedestals[i].position); g.position.y = .35; g.rotation.y = .4 - Math.random() * .8;
    var lab = textSprite('+' + fmt(pet.inc) + ' $/s', '#9bff6a', null, 40); lab.position.set(0, 0, 0); lab.scale.multiplyScalar(.55);
    var holder = new T.Group(); holder.add(g); holder.add(lab); lab.position.set(pedestals[i].position.x, 2.6, pedestals[i].position.z);
    hub.add(holder); penGroups.push(holder); holder.userData.pet = g;
  });
}
function fitScale(def) { var b = def.p.b, h = (def.p.lg || .4) + b[1] + (def.p.nk || 0) + (def.p.hs || .6); var m = Math.max(b[2], h, b[0]); return Math.min(1, 2.2 / m); }

/* ---------------- SCÈNE LUNETTE ---------------- */
var lane = new T.Scene(); lane.background = skyTex('#6fb0ff', '#dff0ff'); lane.fog = new T.Fog(0xd8ecff, 70, 330); lights(lane);
var camScope = new T.PerspectiveCamera(22, 1, .1, 900); camScope.position.set(0, 4.2, 6);
var yaw = 0, pitch = -.09;
var zoneZ = function (i) { return -(Z0 + i * ZL); };
(function () {
  BIOMES.forEach(function (b, i) {
    var gr = new T.Mesh(new T.PlaneGeometry(32, ZL), new T.MeshLambertMaterial({ map: checker(b.g[0], b.g[1], [8, ZL / 4]) }));
    gr.rotation.x = -Math.PI / 2; gr.position.set(0, 0, zoneZ(i) - ZL / 2); lane.add(gr);
    [-1, 1].forEach(function (s) {
      for (var k = 0; k < 5; k++) { var hh = 9 + ((i * 7 + k * 3) % 5) * 1.6; box(lane, b.wall, 8, hh, ZL / 5 + .1, s * 20, hh / 2, zoneZ(i) - k * ZL / 5 - ZL / 10); box(lane, b.g[1] === '#e3ecf8' ? 0xffffff : [0x6cc43f, 0x4fa547, 0xdcb24a, 0x338a3f, 0xffffff, 0xe6c072, 0x5e7d40, 0x2f80c2, 0x7a9040, 0x3a201a, 0xffb3d0, 0x5a32a8][i], 8, .5, ZL / 5, s * 20, hh + .25, zoneZ(i) - k * ZL / 5 - ZL / 10); }
      for (var f = 0; f < ZL; f += 5) box(lane, 0x9a8a7a, .5, 2.2, .5, s * 15.5, 1.1, zoneZ(i) - f);
      for (var tt = 0; tt < 3; tt++) tree(lane, s * (17 + (tt % 2) * 1.5), zoneZ(i) - 8 - tt * 15, 1 + (tt % 2) * .4, [null, null, 0x9ab84a, 0x2f8a3a, 0xf2f6ff, 0x8fbf4a, 0x5e7d40, 0x2fbf8a, 0x6a8a3a, 0x3a2a24, 0xff9ac0, 0x57e3a8][i]);
    });
    box(lane, 0xffffff, 32, .06, .5, 0, .05, zoneZ(i));
    var lab = textSprite(b.n.toUpperCase() + '  ' + fmt(b.need) + ' m', '#ffffff', 'rgba(0,0,0,.35)', 44); lab.position.set(0, 6.5, zoneZ(i) - 1); lab.scale.multiplyScalar(2.2); lane.add(lab);
  });
  var end = box(lane, 0x6b4a2f, 40, 30, 4, 0, 15, zoneZ(ZN) - 2);
})();
var maxLine = new T.Group(); lane.add(maxLine);
box(maxLine, 0xff3048, 31, .08, .35, 0, .08, 0);
var maxLab = rangeSprite(); maxLab.position.set(0, 2.2, 0); var maxAR = maxLab.scale.x; maxLine.add(maxLab);
function rangeSprite() {
  var c = document.createElement('canvas'), x = c.getContext('2d'), sz = 56; x.font = '900 ' + sz + 'px Arial Black,system-ui,Arial'; var tw = x.measureText('PORTÉE MAX').width;
  c.width = Math.ceil(tw + sz * 2.2); c.height = Math.ceil(sz * 1.6); x.font = '900 ' + sz + 'px Arial Black,system-ui,Arial'; x.textBaseline = 'middle';
  var cx = sz * .8, cy = c.height / 2; [[sz * .55, '#2a1608'], [sz * .48, '#ffffff'], [sz * .38, '#e0213b'], [sz * .25, '#ffffff'], [sz * .13, '#e0213b']].forEach(function (r) { x.beginPath(); x.arc(cx, cy, r[0], 0, 7); x.fillStyle = r[1]; x.fill(); });
  x.lineWidth = sz * .2; x.strokeStyle = '#2a1608'; x.lineJoin = 'round'; x.strokeText('PORTÉE MAX', sz * 1.6, cy); x.fillStyle = '#ffffff'; x.fillText('PORTÉE MAX', sz * 1.6, cy);
  var s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: false, transparent: true })); s.scale.set(c.width / c.height, 1, 1); s.renderOrder = 10; return s;
}
function distAt(z) { var d = -z - Z0; if (d < 0) return 0; var i = Math.min(ZN - 1, Math.floor(d / ZL)), t = (d - i * ZL) / ZL; return NEEDS[i] + t * (NEEDS[i + 1] - NEEDS[i]); }
function zAt(r) { for (var i = 0; i < ZN; i++) if (r < NEEDS[i + 1]) { var t = (r - NEEDS[i]) / (NEEDS[i + 1] - NEEDS[i]); return zoneZ(i) - t * ZL; } return zoneZ(ZN); }
function rangeNow() { return S.range * trailBonus('portée'); }
var mobs = [], marker = new T.ConeGeometry(.42, .7, 3);
function spawn() {
  var rr = rangeNow(), maxZone = 0; while (maxZone < ZN - 1 && NEEDS[maxZone] <= rr) maxZone++;
  var zi = Math.random() < .7 ? Math.floor(Math.random() * Math.max(1, maxZone)) : maxZone; zi = Math.min(zi, ZN - 1);
  var list = ALL.slice(zi * 8, zi * 8 + 8), tot = list.reduce(function (s, a) { return s + RAR[a.r].w; }, 0), x = Math.random() * tot, def = list[0];
  for (var i = 0; i < list.length; i++) { x -= RAR[list[i].r].w; if (x <= 0) { def = list[i]; break; } }
  var g = buildAnimal(def); g.scale.setScalar(1.25);
  var dir = Math.random() < .5 ? 1 : -1, z = zoneZ(zi) - 3 - Math.random() * (ZL - 6);
  g.position.set(-dir * (13 + Math.random() * 2), 0, z); g.rotation.y = dir * Math.PI / 2;
  var mk = new T.Mesh(marker, new T.MeshBasicMaterial({ color: 0xffd400 })); mk.rotation.x = Math.PI; mk.position.y = 4.2 / 1.25; mk.userData.keep = 1; g.add(mk); g.userData.mk = mk; g.userData.mky = mk.position.y;
  g.userData.def = def; g.userData.v = dir * (1.2 + Math.random() * 1.6); g.userData.ph = Math.random() * 6; g.userData.chance = RAR[def.r].w / tot;
  lane.add(g); mobs.push(g);
}

/* ---------------- SCÈNE ÉCLOSION ---------------- */
var show = new T.Scene(); show.background = skyTex('#7ab8ff', '#d8ecff'); lights(show);
var camShow = new T.PerspectiveCamera(40, 1, .1, 100); camShow.position.set(0, 2.6, 8); camShow.lookAt(0, 1.6, 0);
(function () {
  var gr = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshLambertMaterial({ map: checker('#b9ef8a', '#a8e57a', [15, 15]) })); gr.rotation.x = -Math.PI / 2; show.add(gr);
  box(show, 0xc98a9a, 10, 7, 4, -8, 3.5, -12); box(show, 0x6cc43f, 10, .5, 4, -8, 7.2, -12); box(show, 0xc98a9a, 12, 8, 4, 9, 4, -14); box(show, 0x6cc43f, 12, .5, 4, 9, 8.2, -14); tree(show, -5, -6, 1.3); tree(show, -6.5, -4, 1); tree(show, 5.5, -9, 1.1);
  var st = new T.Group(); box(st, 0x7a5228, 3.6, 2.6, .3, 0, 1.3, -.4); [-1.6, 1.6].forEach(function (x) { box(st, 0x6b4426, .25, 3.2, .25, x, 1.6, 1.2); }); box(st, 0x4fb34a, 4.2, .25, 2.4, 0, 3.3, .4); box(st, 0xffffff, 4.2, .18, .6, 0, 3.5, 1.1); st.position.set(3.5, 3.4, -9); show.add(st);
})();
var rays = new T.Group(); show.add(rays); rays.position.set(0, 1.8, -2);
for (var ri = 0; ri < 14; ri++) { var rm = new T.Mesh(new T.PlaneGeometry(1.6, 16), new T.MeshBasicMaterial({ color: ri % 2 ? 0xfff6c8 : 0xffa6e0, transparent: true, opacity: .45, side: T.DoubleSide, depthWrite: false })); rm.geometry.translate(0, 7, 0); rm.rotation.z = ri / 14 * Math.PI * 2; rays.add(rm); }
var eggPts = []; for (var ei = 0; ei <= 16; ei++) { var a = ei / 16 * Math.PI; eggPts.push(new T.Vector2(Math.sin(a) * (1 - .18 * Math.cos(a)) * 1.25, -Math.cos(a) * 1.6)); }
var egg = new T.Mesh(new T.LatheGeometry(eggPts, 28), new T.MeshLambertMaterial({ color: 0xc77a3a })); egg.position.set(0, 1.65, 0); show.add(egg);
var showPet = null;

/* ---------------- UI ---------------- */
var mode = 'hub', toastT = 0;
function toast(t) { var el = $('.sfa-toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 1800); }
function hud() {
  $('#sfaCash').textContent = fmt(S.cash) + ' $';
  $('#sfaInc').textContent = '+' + fmt(income()) + ' $/s';
  $('#sfaRange').textContent = fmt(rangeNow()) + ' m';
  $('#sfaGun').textContent = GUNS[S.gun].n + ' ' + dice(GUNS[S.gun].d);
}
function dice(n) { return '🎲'.repeat(Math.min(n, 3)) + (n > 3 ? '×' + n : ''); }
function setMode(m) {
  mode = m; root.className = 'sfa mode-' + m;
  if (m === 'scope') { maxLine.position.z = zAt(rangeNow()); }
  hud();
}
function rollBest(tbl, pi, k) { var best = 0; for (var i = 0; i < k; i++) { var x = Math.random(), acc = 0; for (var j = 0; j < tbl.length; j++) { acc += tbl[j][pi]; if (x <= acc) { if (j > best) best = j; break; } } } return best; }
function probBest(tbl, pi, j, k) { var F = 0, Fm = 0; for (var i = 0; i <= j; i++) F += tbl[i][pi]; Fm = F - tbl[j][pi]; return Math.pow(F, k) - Math.pow(Fm, k); }

/* tir */
var shooting = false;
function shoot() {
  if (mode !== 'scope' || shooting) return;
  shooting = true; setTimeout(function () { shooting = false; }, 350);
  var fl = $('.sfa-flash'); fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on');
  camScope.rotation.x += .012;
  var rc = new T.Raycaster(); rc.setFromCamera({ x: 0, y: 0 }, camScope);
  var hits = rc.intersectObjects(mobs, true);
  if (!hits.length) { toast('Raté !'); return; }
  var o = hits[0].object; while (o.parent && !o.userData.def) o = o.parent;
  var d = distAt(o.position.z);
  if (d > rangeNow()) { toast('Hors de portée (' + fmt(d) + ' m) : entraîne-toi au mannequin !'); return; }
  lane.remove(o); mobs.splice(mobs.indexOf(o), 1);
  hatch(o.userData.def, o.userData.chance);
}
function hatch(def, chance) {
  var k = GUNS[S.gun].d, sz = rollBest(SIZES, 3, k), mu = rollBest(MUTS, 2, k);
  var p = chance * probBest(SIZES, 3, sz, k) * probBest(MUTS, 2, mu, k), odds = Math.max(1, Math.round(1 / p));
  var base = Math.pow(BIOMES[def.bi].need + 6, .92) * .9 + 1;
  var inc = Math.max(1, Math.round(base * RAR[def.r].m * SIZES[sz][1] * MUTS[mu][1] * 10) / 10);
  var pet = { id: def.id, sz: sz, mu: mu, inc: inc };
  var isNew = !S.idx[def.id]; S.idx[def.id] = 1;
  S.bag.push(pet); if (S.bag.length > 60) { S.bag.sort(function (a, b) { return b.inc - a.inc; }); S.bag.length = 60; }
  if (S.pen.length < 8) S.pen.push(pet); else { var w = S.pen.reduce(function (m, q, i) { return q.inc < S.pen[m].inc ? i : m; }, 0); if (S.pen[w].inc < pet.inc) S.pen[w] = pet; }
  rebuildPen(); save();
  // scène
  if (showPet) show.remove(showPet);
  showPet = buildAnimal(def); paint(showPet, mu); showPet.scale.setScalar(fitScale(def) * 1.05 * Math.min(1.35, SIZES[sz][2])); showPet.visible = false; show.add(showPet);
  egg.visible = true; egg.scale.setScalar(1); egg.material.color.setHex(0xc77a3a);
  var el = $('.sfa-hatch'); el.classList.remove('done');
  $('#hOdds').textContent = '[1 sur ' + fmtInt(odds) + ']';
  $('#hOdds').style.color = odds > 1000 ? '#e9a6ff' : odds > 100 ? '#9fd8ff' : '#ffffff';
  $('#hSize').textContent = SIZES[sz][0] === 'Normal' ? '' : SIZES[sz][0].toUpperCase();
  var nm = (MUTS[mu][0] ? MUTS[mu][0] + ' ' : '') + def.n;
  $('#hName').textContent = nm.toUpperCase(); $('#hName').style.color = mu ? (MUTS[mu][3] === 'rainbow' ? '#ff7ad9' : mu === 3 ? '#ff4f6a' : '#' + new T.Color(MUTS[mu][3]).getHexString()) : RAR[def.r].c;
  $('#hRar').textContent = RAR[def.r].n + (isNew ? ' · NOUVEAU !' : ''); $('#hRar').style.color = '#ffffff';
  $('#hInc').textContent = '+' + fmt(inc) + ' $/s';
  hatchT = 0; setMode('hatch');
}
var hatchT = 0;

/* entraînement */
function train() {
  var g = DUMMIES[S.dum].k * (1 + S.range * .015);
  S.range = Math.round((S.range + g) * 10) / 10; save(); hud();
  dummy.userData.hit = 1; popText('+' + fmt(g) + ' portée', '#8ad8ff');
}
function popText(t, c) { var el = document.createElement('div'); el.className = 'sfa-pop'; el.textContent = t; el.style.color = c; root.appendChild(el); setTimeout(function () { el.remove(); }, 900); }

/* modales */
function openShop(tab) {
  var m = $('#sfaShop'); m.classList.add('on'); tab = tab || 'guns';
  var body = '', list = tab === 'guns' ? GUNS : DUMMIES;
  list.forEach(function (it, i) {
    var owned = (tab === 'guns' ? S.guns : S.dums).indexOf(i) >= 0, eq = (tab === 'guns' ? S.gun : S.dum) === i;
    var rc = tab === 'guns' ? (RAR.filter(function (r) { return r.n === it.r; })[0] || RAR[0]).c : '#e7d3a6';
    var btn = eq ? '<button class="eqd" disabled>ÉQUIPÉ</button>' : owned ? '<button data-eq="' + i + '">ÉQUIPER</button>' : '<button class="buy" data-buy="' + i + '"' + (S.cash < it.p ? ' disabled' : '') + '>' + fmt(it.p) + ' $</button>';
    body += '<div class="card' + (eq ? ' sel' : '') + '" style="--rc:' + rc + '"><b>' + it.n + '</b><small>' + (tab === 'guns' ? it.r : 'Mannequin') + '</small>' +
      '<div class="ic">' + (tab === 'guns' ? gunSvg(i) : '🎯') + '</div><div class="dice">' + (tab === 'guns' ? '🎲'.repeat(it.d) : '×' + it.k + ' portée/tir') + '</div>' + btn + '</div>';
  });
  m.querySelector('.cards').innerHTML = body;
  m.querySelectorAll('.tabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === tab); });
  m.dataset.tab = tab;
}
function gunSvg(i) {
  var cols = ['#7a5228', '#5a3b22', '#d9c7a0', '#4aa3ff', '#b46bff', '#ffc233'];
  return '<svg viewBox="0 0 120 50" width="120" height="50"><rect x="8" y="20" width="70" height="10" rx="2" fill="#2b2b2b"/><rect x="78" y="22" width="34" height="6" fill="#3a3a3a"/><rect x="30" y="12" width="30" height="7" rx="3" fill="#222"/><path d="M8 20 L0 40 L18 40 L26 30 Z" fill="' + cols[i] + '"/><rect x="40" y="30" width="8" height="12" fill="' + cols[i] + '"/>' + (i > 2 ? '<circle cx="45" cy="15" r="4" fill="' + cols[i] + '"/>' : '') + '</svg>';
}
var thumbR = null, thumbCache = {};
function thumb(def, sil) {
  var key = def.id + (sil ? 's' : ''); if (thumbCache[key]) return thumbCache[key];
  try {
    if (!thumbR) { thumbR = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); thumbR.setSize(96, 96); thumb }
    var sc = new T.Scene(); lights(sc); var g = buildAnimal(def); g.scale.setScalar(fitScale(def)); g.rotation.y = .6; sc.add(g); if (sil) g.traverse(function (o) { if (o.isMesh) { o.material = new T.MeshBasicMaterial({ color: 0x14181e }); } });
    var cm = new T.PerspectiveCamera(35, 1, .1, 50); cm.position.set(0, 2.2, 6.5); cm.lookAt(0, 1.1, 0);
    thumbR.render(sc, cm); thumbCache[key] = thumbR.domElement.toDataURL();
  } catch (e) { thumbCache[key] = ''; }
  return thumbCache[key];
}
var RBG = ['#9fb0c8', '#5fd46b', '#3d8bfd', '#a35cff', '#ffb703'];
var ISLE = '<svg viewBox="0 0 60 40" width="56" height="38"><ellipse cx="30" cy="22" rx="27" ry="9" fill="#6cc43f"/><path d="M4 22 Q30 48 56 22 Z" fill="#9c6b3f"/><rect x="34" y="8" width="4" height="10" fill="#6b4426"/><circle cx="36" cy="7" r="6" fill="#7ccf4a"/><rect x="14" y="12" width="12" height="9" fill="#c0392b"/><path d="M12 13 L20 6 L28 13Z" fill="#8e2a20"/></svg>';
var idxSel = null;
function openIndex(bi) {
  var m = $('#sfaIndex'); m.classList.add('on'); bi = bi || 0;
  var side = '', grid = '', got = Object.keys(S.idx).length;
  BIOMES.forEach(function (b, i) {
    var n = 0; for (var k = 0; k < 8; k++) if (S.idx[i * 8 + k]) n++;
    side += '<button class="bio' + (i === bi ? ' on' : '') + '" data-bio="' + i + '"><b>' + b.n + '</b>' + ISLE + '<small>(' + Math.round(n / 8 * 100) + '%)</small></button>';
  });
  ALL.slice(bi * 8, bi * 8 + 8).forEach(function (a) {
    var has = S.idx[a.id], img = thumb(a, !has);
    grid += '<div class="ix" data-ix="' + a.id + '" style="background:linear-gradient(' + RBG[a.r] + ',' + RBG[a.r] + 'cc)"><b>' + (has ? a.n : '???') + '</b>' + (img ? '<img src="' + img + '" alt="">' : '<span class="sil">?</span>') + '<small>' + RAR[a.r].n + '</small></div>';
  });
  var b = BIOMES[bi], done = biomeDone(bi), cnt = 0; for (var k2 = 0; k2 < 8; k2++) if (S.idx[bi * 8 + k2]) cnt++;
  var sel = idxSel !== null && Math.floor(idxSel / 8) === bi ? ALL[idxSel] : ALL[bi * 8];
  var selHas = S.idx[sel.id];
  m.querySelector('.side').innerHTML = side;
  m.querySelector('.grid').innerHTML = grid + '<div class="prog"><i style="width:' + (cnt / 8 * 100) + '%"></i><span>' + cnt + '/8</span></div>';
  m.querySelector('.foot').innerHTML = '<div class="pan sel"><img src="' + thumb(sel, !selHas) + '" alt=""><b>' + (selHas ? sel.n : '???') + '</b><small>' + RAR[sel.r].n + '</small></div>' +
    '<div class="pan tr"><b>Trail ' + b.n + '</b><span>+' + b.trail[1] + ' % ' + (b.trail[0] === 'argent' ? '💵' : '🎯') + '</span><em class="' + (done ? 'ok' : '') + '">' + (done ? 'ACTIF' : 'VERROUILLÉ') + '</em></div>' +
    '<div class="pan all">📘 Débloqués : ' + got + '/' + ALL.length + '</div>';
  var sd = m.querySelector('.side'), on = sd.querySelector('.on'); if (on && (on.offsetTop < sd.scrollTop || on.offsetTop + on.offsetHeight > sd.scrollTop + sd.clientHeight)) sd.scrollTop = on.offsetTop - 6;
  m.dataset.bio = bi;
}
function equipBest() {
  var all = S.bag.slice().sort(function (a, b) { return b.inc - a.inc; }); S.pen = all.slice(0, 8); rebuildPen(); save(); hud(); toast('Les 8 meilleurs animaux sont dans l’enclos');
}

root.addEventListener('click', function (e) {
  var t = e.target.closest('[data-act],[data-buy],[data-eq],[data-tab],[data-bio],[data-ix],.x');
  if (!t) return;
  if (t.classList.contains('x')) { t.closest('.sfa-modal').classList.remove('on'); return; }
  var shopM = $('#sfaShop'), tab = shopM.dataset.tab || 'guns';
  if (t.dataset.tab) return openShop(t.dataset.tab);
  if (t.dataset.bio) { idxSel = null; return openIndex(+t.dataset.bio); }
  if (t.dataset.ix) { idxSel = +t.dataset.ix; return openIndex(+$('#sfaIndex').dataset.bio); }
  if (t.dataset.buy) { var i = +t.dataset.buy, it = (tab === 'guns' ? GUNS : DUMMIES)[i]; if (S.cash >= it.p) { S.cash -= it.p; (tab === 'guns' ? S.guns : S.dums).push(i); if (tab === 'guns') S.gun = i; else { S.dum = i; buildDummy(); } save(); hud(); openShop(tab); toast(it.n + ' acheté !'); } return; }
  if (t.dataset.eq) { var j = +t.dataset.eq; if (tab === 'guns') S.gun = j; else { S.dum = j; buildDummy(); } save(); hud(); openShop(tab); return; }
  var a = t.dataset.act;
  if (a === 'scope') setMode('scope');
  if (a === 'back') setMode('hub');
  if (a === 'shoot') shoot();
  if (a === 'train') train();
  if (a === 'shop') openShop('guns');
  if (a === 'index') openIndex(0);
  if (a === 'best') equipBest();
  if (a === 'free') claimFree();
  if (a === 'cont' && hatchT > 2.4) setMode('scope');
  if (a === 'reset') { if (S.cash > 0 || S.bag.length) { S = { cash: 0, range: 12, gun: 0, guns: [0], dum: 0, dums: [0], pen: [], bag: [], idx: {} }; save(); buildDummy(); rebuildPen(); hud(); toast('Nouvelle partie'); } }
});

/* visée */
var drag = null;
cv.addEventListener('pointerdown', function (e) {
  if (mode === 'scope') { drag = { x: e.clientX, y: e.clientY, y0: yaw, p0: pitch, moved: 0 }; cv.setPointerCapture(e.pointerId); }
  else if (mode === 'hub') {
    var r = cv.getBoundingClientRect(), rc = new T.Raycaster();
    rc.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: -(e.clientY - r.top) / r.height * 2 + 1 }, camHub);
    var h = rc.intersectObjects([dummy, shop, chest, freeChest], true);
    if (h.length) { var k = h[0].object.userData.kind; if (k === 'dummy') train(); else if (k === 'shop') openShop('guns'); else if (k === 'index') openIndex(0); else if (k === 'free') claimFree(); }
  } else if (mode === 'hatch' && hatchT > 2.4) setMode('scope');
});
cv.addEventListener('pointermove', function (e) {
  if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
  var f = .0026 * (camScope.fov / 22);
  yaw = Math.max(-.6, Math.min(.6, drag.y0 - dx * f)); pitch = Math.max(-.42, Math.min(.06, drag.p0 - dy * f));
});
cv.addEventListener('pointerup', function () { if (drag && drag.moved < 6) shoot(); drag = null; });
root.addEventListener('keydown', function (e) { if (mode === 'scope' && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); shoot(); } });

/* ---------------- BOUCLE ---------------- */
var last = performance.now(), acc = 0, spawnT = 0, tt = 0;
for (var s0 = 0; s0 < 16; s0++) spawn();
mobs.forEach(function (m) { m.position.x = (Math.random() * 2 - 1) * 12; });
function frame(now) {
  var dt = Math.min(.05, (now - last) / 1000); last = now; tt += dt; acc += dt;
  if (acc >= 1) { acc -= 1; var inc = income(); if (inc > 0) { S.cash += inc; hud(); if (Math.random() < .2) save(); } }
  if (mode === 'scope' || mode === 'hatch') {
    spawnT += dt; if (spawnT > .7 && mobs.length < 22) { spawnT = 0; spawn(); }
  }
  for (var i = mobs.length - 1; i >= 0; i--) {
    var m = mobs[i], u = m.userData; m.position.x += u.v * dt; u.ph += dt * 9;
    m.position.y = Math.abs(Math.sin(u.ph)) * .12; if (u.mk) u.mk.position.y = u.mky + Math.sin(tt * 4 + u.ph * .1) * .15;
    m.userData.legs && m.userData.legs.forEach(function (l, j) { l.rotation.x = Math.sin(u.ph + (j % 2 ? Math.PI : 0)) * .5; });
    if (Math.abs(m.position.x) > 16) { lane.remove(m); mobs.splice(i, 1); }
  }
  if (mode === 'hub') {
    penGroups.forEach(function (h, i) { var g = h.userData.pet; g.rotation.y += dt * .5; rainbowTick(g, tt); });
    if (dummy.userData.hit) { dummy.userData.hit += dt * 8; dummy.rotation.z = Math.sin(dummy.userData.hit * 3) * .25 / dummy.userData.hit; if (dummy.userData.hit > 6) { dummy.userData.hit = 0; dummy.rotation.z = 0; } }
    hero.rotation.y = .35 + Math.sin(tt * .8) * .04; freeLab.visible = freeReady();
    R.render(hub, camHub);
  } else if (mode === 'scope') {
    camScope.rotation.set(0, 0, 0); camScope.rotateY(yaw); camScope.rotateX(pitch);
    var md = camScope.position.z - maxLine.position.z, ms = Math.max(.5, md * .022); maxLab.scale.set(maxAR * ms, ms, 1); maxLab.position.y = .4 + ms * .6;
    R.render(lane, camScope);
  } else if (mode === 'hatch') {
    hatchT += dt; rays.rotation.z += dt * .6;
    if (hatchT < 2.2) { egg.visible = true; egg.rotation.z = Math.sin(hatchT * (8 + hatchT * 10)) * .12 * Math.min(1, hatchT); egg.scale.setScalar(1 + Math.sin(hatchT * 20) * .02 * hatchT); }
    else if (egg.visible) { egg.visible = false; showPet.visible = true; root.querySelector('.sfa-hatch').classList.add('done'); }
    if (showPet && showPet.visible) { showPet.rotation.y += dt * .8; rainbowTick(showPet, tt); var s = Math.min(1, (hatchT - 2.2) * 4); showPet.position.y = (1 - s) * 1.5; }
    R.render(show, camShow);
  }
  requestAnimationFrame(frame);
}
buildDummy(); rebuildPen();
window.addEventListener('resize', resize); resize(); setMode('hub');
if (!S.bag.length) setTimeout(function () { toast('Touche VISER, aligne un animal dans la lunette et tire !'); }, 600);
requestAnimationFrame(frame);
})();
