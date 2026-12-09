// Every cat the widget can be. This is the only file to touch when adding one: the menu, the cat itself and
// its cat-shaped tooltip are all made from the entry here. Used by main (menu) and the renderer (drawing).
//
// name    label in the right-click menu
// breed   true: listed under 품종, otherwise under 코숏
// colors  fur: main coat            stripe: tabby stripes (null = a cat without stripes)
//         tip: end of the tail (null = same as the fur)
//         belly, blaze: chest + belly, lower face    (null = no patch, the fur goes all the way)
//         foreleg, hindleg, paw: legs, all four paws (null = same as the fur)
//         spot: irregular blotches (leave out = none; needs look.markings)   spot2: second colour, for 'calico' and 'rosettes'
//         faceStripe: stripes on the head, when they differ from `stripe`
//         shade: a darker back (leave out = none)
//         eyeLine: closed eyes on a black head: pure black gets no crayon grain (leave out = ink)
//         point: ears, mask and tail, when darker than the fur
//         tail: when it differs from the fur
//         ear: the ears around the pink (leave out = same as the head)
//         hair, hairLine: strokes of hair on the tail and on the body, for look.fluffy and look.ticked
//         eyeWhite: the white of the eyes (leave out = white)   eyeWhite2: the far eye's, for odd eyes (leave out = the same)
//         ink: outlines             the rest are small face parts
// tip     optional changes to the tooltip, which otherwise follows the colours above:
//         base, patch, stripe, spot, earIn, ink, text, and tailTip (colour of the tail from its last stripe on)
// look    proportions and drawing style (see rig.js). Shapes and motion are shared by all cats.
//         body, legW, tailW: how thick the body, legs and tail are
//         tailL: how long the tail is   ringW: width of the stripes on it (leave out = thin)
//         headW, headH: how wide and how high the head is
//         short: how much shorter the legs are (the body sits that much lower). Negative: longer
//         ticked: fine flecks all over the body
//         swirl: a thick swirl on the side instead of the stripes
//         fold: small ears folded forward
//         ear: how high the ears are   earX: how far out their tips are (leave out = 24, nearly upright)   smallEar: narrow ones (with a lower `ear`)
//         faceY: moves eyes and muzzle down the face   muzzleY: only the muzzle
//         fluffy: long hair (plume of a tail, ruff, cheek tufts)
//         longHair: with fluffy, even longer hair, also hanging from the body. 1 = a Persian's, less: shorter
//         fullStripes: stripes on the belly and legs too
//         blazeTop, blazeUp: height of the tip and the sides of the ㅅ on the face. With an eyeLine the sides have to
//         stay well below the closed eyes
//         mask: `blaze` is a mask over the middle of the face instead of a ㅅ
//         blazeHalf: `blaze` is the lower half of the face, and the head above it is in `spot`
//         blazeTall: a ㅅ that reaches the crown and parts the two colours
//         markings: where the `spot` blotches go, 'scattered', 'calico', 'tortie', 'cow' or 'rosettes' (MARKINGS in rig.js)
//         darkGrain: 0..1, how much of the white crayon grain stays on dark fur (leave out = all of it)
//         lineGrain: the same for the outlines, with darkGrain. On a dark cat the specks there look like a dotted line
(() => {
const SLENDER = { // visible neck, round white eyes with dot pupils, thick crayon lines
  body: 0.86, head: 0.66, neck: true, legW: 0.8, eyes: 'ring', blazeTop: -3, blush: 0, haunchLine: false,
  ol: 4.2, ear: 1.15, eyeX: 13, eyeR: 8.6, headW: 1.08, whiskerW: 0.72, pupilK: 1.3, muzzleY: 2.6, pads: 'outlined', stripeW: 3.4, crayon: true,
};
const SLIM = { ...SLENDER, body: 0.76, legW: 0.7, tailW: 0.85 };
// Scottish Fold: round head, small folded ears, short legs, eyes and muzzle close together
const FOLD = { ...SLENDER, body: 0.92, head: 0.72, headW: 1.05, headH: 1.14, tailW: 1.35, tailL: 0.88, short: 8, fold: true, eyeX: 14.5, muzzleY: 0.4, faceY: 4 };
const MUNCHKIN = { ...FOLD, fold: false, smallEar: true, ear: 0.86 }; // the same with small upright ears
const CHEESE = { ink: '#1f1d1c', fur: '#ecb94e', stripe: '#c9842a', tip: '#c9842a', belly: '#ffffff', blaze: '#ffffff', foreleg: '#ffffff', paw: '#ffffff',
  earIn: '#f2876f', blush: '#f8b2bb', nose: '#2a2421', muzzle: '#efbe52', mouthIn: '#c75a6a', tongue: '#ef7f8e' };
const WHITE = { ...CHEESE, fur: '#ffffff', stripe: null, tip: null, belly: null, blaze: null, foreleg: null, paw: null,
  earIn: '#f9b4c0', nose: '#f9b4c0', muzzle: '#ffffff' }; // nose: same pink as the paw pads
const BLACK = '#2b2827'; // a touch lighter than the outlines
const SEAL = '#5a4a3f'; // dark brown without red
const SOFT_BLACK = '#3a3634'; // for a black head: light enough for the closed eyes to show
const MACKEREL = { ...CHEESE, fur: '#796757', stripe: '#1f1d1c', tip: '#1f1d1c', earIn: WHITE.earIn, muzzle: '#917e6d' };

const CHARACTERS = { // in the order of the menu
  halfmackerel: { // half cheese in greyish brown with black stripes
    name: '하프고등어', colors: MACKEREL, tip: { tailTip: MACKEREL.tip },
    look: { ...SLENDER, blazeTop: -14, blazeUp: 8, darkGrain: 0.06, lineGrain: 0.2 },
  },
  allmackerel: {
    name: '올고등어', tip: { tailTip: MACKEREL.tip, text: '#ffffff' },
    colors: { ...MACKEREL, belly: null, blaze: null, foreleg: null, paw: null, muzzle: '#a08d7b', eyeLine: '#000000' },
    look: { ...SLENDER, fullStripes: true, darkGrain: 0.06, lineGrain: 0.2 },
  },
  cheese: { name: '하프치즈', colors: CHEESE, look: SLENDER },
  allcheese: {
    name: '올치즈',
    colors: { ...CHEESE, belly: null, blaze: null, foreleg: null, paw: null, muzzle: '#f6d68a' },
    look: { ...SLENDER, fullStripes: true },
  },
  allwhite: { name: '올화이트', colors: WHITE, look: SLENDER },
  spotcheese: { // white with cheese blotches; the upper half of the face is all cheese's
    name: '얼룩치즈',
    colors: { ...WHITE, spot: CHEESE.fur, blaze: '#ffffff', faceStripe: CHEESE.stripe, earIn: CHEESE.earIn },
    look: { ...SLENDER, markings: 'scattered', blazeHalf: true },
  },
  calico: {
    name: '삼색',
    colors: { ...WHITE, spot: CHEESE.fur, spot2: BLACK, blaze: '#ffffff' },
    look: { ...SLENDER, markings: 'calico', blazeTall: true, darkGrain: 0.2 },
  },
  tortie: {
    name: '카오스',
    colors: { ...WHITE, fur: SOFT_BLACK, spot: CHEESE.fur, spot2: SOFT_BLACK, muzzle: '#4d4845', nose: '#000000', eyeLine: '#000000' },
    look: { ...SLENDER, markings: 'tortie', darkGrain: 0.1, lineGrain: 0.4 },
    tip: { text: '#ffffff' },
  },
  cow: { name: '젖소', colors: { ...WHITE, spot: BLACK, nose: CHEESE.nose }, look: { ...SLENDER, markings: 'cow', darkGrain: 0.2 } },
  tuxedo: { // half cheese in black
    name: '턱시도',
    colors: { ...CHEESE, fur: SOFT_BLACK, stripe: null, tip: null, earIn: WHITE.earIn, muzzle: '#ffffff', eyeLine: '#000000' },
    look: { ...SLENDER, blazeUp: -7, darkGrain: 0.1, lineGrain: 0.4 },
  },
  allblack: {
    name: '올블랙',
    colors: { ...WHITE, fur: SOFT_BLACK, muzzle: '#4d4845', nose: '#000000', eyeLine: '#000000' },
    look: { ...SLENDER, darkGrain: 0.06, lineGrain: 0.2 },
    tip: { text: '#ffffff' },
  },
  russianblue: { // slimmer than the others
    name: '러시안블루', breed: true,
    colors: { ...WHITE, fur: '#5d6672', muzzle: '#7b8490', nose: '#262b33', eyeWhite: '#c9e6a6' },
    look: { ...SLIM, darkGrain: 0.08, lineGrain: 0.2 },
    tip: { text: '#ffffff' },
  },
  siamese: { // Russian Blue's build, cream with dark mask, ears, legs and tail
    name: '샴', breed: true,
    colors: { ...WHITE, fur: '#f1e5d6', blaze: SEAL, ear: SEAL, foreleg: SEAL, hindleg: SEAL, paw: SEAL, tail: SEAL,
      earIn: '#e3a9a8', muzzle: '#78665a', nose: '#000000', eyeLine: '#000000', eyeWhite: '#8fbbe0' },
    look: { ...SLIM, mask: true, darkGrain: 0.25 },
  },
  whitefold: { name: '화이트 스코티쉬폴드', breed: true, colors: WHITE, look: FOLD },
  lightgreyfold: { // light, slightly warm grey, white below the ㅅ, on the belly and the paws
    name: '연회색 스코티쉬폴드', breed: true,
    colors: { ...WHITE, fur: '#aca8a7', belly: '#ffffff', blaze: '#ffffff', foreleg: '#ffffff', paw: '#ffffff' },
    look: { ...FOLD, blazeTop: -9, blazeUp: -2, darkGrain: 0.35, lineGrain: 0.4 },
  },
  greyfold: { // darker, one colour all over, amber eyes
    name: '회색 스코티쉬폴드', breed: true,
    colors: { ...WHITE, fur: '#857c7b', muzzle: '#a09796', nose: '#000000', eyeWhite: '#f7d083' },
    look: { ...FOLD, darkGrain: 0.2, lineGrain: 0.4 },
    tip: { text: '#ffffff' },
  },
  creammunchkin: { // a Scottish Fold's build with small upright ears; cream with faint stripes on the head only, white ㅅ, belly and paws
    name: '크림 먼치킨', breed: true,
    colors: { ...WHITE, fur: '#f1dcc5', faceStripe: '#dfc0a1', belly: '#ffffff', blaze: '#ffffff', paw: '#ffffff', nose: '#ee9a98' },
    look: { ...MUNCHKIN, blazeTop: -13, blazeUp: -2 },
  },
  bengal: { // golden with leopard rosettes: dark rings (spot) with a brown middle (spot2)
    name: '벵갈', breed: true,
    colors: { ...WHITE, fur: '#e0ae6c', stripe: '#4a2f1d', tip: '#4a2f1d', spot: '#4a2f1d', spot2: '#b87a3e', earIn: '#f2a895', muzzle: '#f6dfb8', nose: '#4a2f1d' },
    look: { ...SLENDER, markings: 'rosettes', ringW: 5, darkGrain: 0.35, lineGrain: 0.4 },
    tip: { stripe: 'none', tailTip: '#4a2f1d' },
  },
  abyssinian: { // reddish brown with fine ticking, apricot belly, large ears; slimmer than a Bengal, on longer legs
    name: '아비시니안', breed: true,
    colors: { ...WHITE, fur: '#c98450', faceStripe: '#7a4626', hairLine: '#a5632f', tip: '#4a2f1d', belly: '#ecbd8c', earIn: '#f2a895', muzzle: '#f6dfc0', nose: '#a3503e', eyeWhite: '#e6e09a' },
    look: { ...SLENDER, body: 0.74, legW: 0.66, tailW: 0.88, short: -6, ear: 1.32, earX: 33, ticked: true, darkGrain: 0.35, lineGrain: 0.4 },
    tip: { tailTip: '#4a2f1d' },
  },
  americanshorthair: { // silver with bold dark swirls on the sides
    name: '아메리칸 숏헤어', breed: true,
    colors: { ...WHITE, fur: '#d0d2d4', stripe: '#55535a', tip: '#55535a', muzzle: '#e9eaeb', nose: '#c9756a' },
    look: { ...SLENDER, fullStripes: true, swirl: true, ringW: 5, darkGrain: 0.3, lineGrain: 0.4 },
    tip: { tailTip: '#55535a' },
  },
  britishshorthair: { // a munchkin's build; golden with a darker back, cream chest and lower face, blue-green eyes
    name: '브리티쉬 숏헤어', breed: true,
    colors: { ...WHITE, fur: '#cfa575', shade: '#927350', faceStripe: '#a37d52', tip: '#6b5238', belly: '#f3e3cf', blaze: '#f7ebdc', muzzle: '#fbf4ea',
      nose: '#e08c8a', eyeWhite: '#a9d3c8' },
    look: { ...MUNCHKIN, blazeTop: -4, blazeUp: -4, darkGrain: 0.35, lineGrain: 0.4 },
    tip: { tailTip: '#6b5238' },
  },
  ragdoll: { // long-haired, cream with darker ears, mask and tail, sapphire eyes
    name: '랙돌', breed: true,
    colors: { ...WHITE, fur: '#f1e5d6', point: '#8f786b', ear: '#4a3e34', blaze: '#ffffff', foreleg: '#ffffff', hindleg: '#ffffff', paw: '#ffffff',
      hair: '#6f5a4f', hairLine: '#cbb8a5', earIn: '#efb3b5', nose: '#e58f9e', eyeWhite: '#0078ff' },
    look: { ...SLENDER, fluffy: true, body: 0.92, head: 0.7, legW: 0.88, blazeTop: -17, darkGrain: 0.3 },
    tip: { patch: '#8f786b', stripe: 'none' },
  },
  persian: { // a ragdoll in white with even longer hair, a flatter face and smaller ears
    name: '페르시안', breed: true,
    colors: { ...WHITE, blaze: '#ffffff', hair: '#c9c1ba', hairLine: '#c9c1ba' },
    look: { ...SLENDER, fluffy: true, longHair: 1, body: 0.92, head: 0.72, headH: 1.06, legW: 0.95, ear: 0.98, muzzleY: 0.6, faceY: 2 },
  },
  chinchilla: { // a Persian with a little shorter hair, silver grey that gets lighter towards the white chest and belly, olive green eyes
    name: '페르시안 친칠라', breed: true,
    colors: { ...WHITE, fur: '#e1e2e5', shade: '#cacbd0', belly: '#ffffff', blaze: '#ffffff', foreleg: '#ffffff', paw: '#ffffff', hair: '#b4b5bb', hairLine: '#bdbec4',
      nose: '#c98a80', eyeWhite: '#c9d494' },
    look: { ...SLENDER, fluffy: true, longHair: 0.6, body: 0.92, head: 0.72, headH: 1.06, legW: 0.95, ear: 0.98, muzzleY: 0.6, faceY: 2, blazeTop: -7, blazeUp: 1 },
  },
  turkishangora: { // white, odd eyes (light blue and light green), slender, hair a little shorter than a chinchilla's
    name: '터키쉬 앙고라', breed: true,
    colors: { ...WHITE, blaze: '#ffffff', hair: '#c9c1ba', hairLine: '#c9c1ba', eyeWhite: '#a9d8f2', eyeWhite2: '#c4e3a0' },
    look: { ...SLENDER, fluffy: true, longHair: 0.3, head: 0.7 },
  },
  norwegianforest: { // a Persian's build: brown tabby with a white ㅅ up between the eyes, white ruff, belly and paws, green eyes, hair as full as a chinchilla's
    name: '노르웨이숲', breed: true,
    colors: { ...WHITE, fur: '#a8865f', stripe: '#4a3727', faceStripe: '#3a2c22', belly: '#ffffff', blaze: '#ffffff', foreleg: '#ffffff', paw: '#ffffff',
      hair: '#3a2c22', hairLine: '#6b5640', earIn: '#f2a8a0', nose: '#f0a2a6', eyeWhite: '#bcc78e' },
    look: { ...SLENDER, fluffy: true, longHair: 0.6, body: 0.92, head: 0.72, legW: 0.95, stripeW: 2.8, blazeTop: -24, blazeUp: 3, darkGrain: 0.35, lineGrain: 0.4 },
  },
};
const DEFAULT_CHARACTER = 'cheese';

const api = { CHARACTERS, DEFAULT_CHARACTER };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else window.Characters = api;
})();
