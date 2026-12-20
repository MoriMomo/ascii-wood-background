/*!
 * wood-presets.js — Real-life botanical wood ASCII backgrounds on asciify-engine
 *
 * 8 species: Burmese Teak, Black Walnut, White Oak, Mediterranean Olivewood,
 * Shou Sugi Ban, African Zebrawood, Curly Tiger Maple, End-Grain Redwood.
 *
 * Per-instance isolated: multiple independent wood backgrounds can run on the
 * same page with different species, themes, color modes, and clear zones.
 */
import { background, defineBackground } from 'asciify-engine/backgrounds';
import { defineFieldEffect } from 'asciify-engine/field';

const WOOD_CHARSET = '  ·.,:;+=*#%@';
const CHAR_CHARSET = '  ·.:;=+*#%@';

let instanceCounter = 0;

const RAKING_LIGHT_GLSL = /* glsl */ `
  float breath = sin(time * 0.35 * motion + px * 1.8 + py * 1.1) * 0.0025 * motion;
  vec2 lightVec = (uv - pointer) * vec2(aspect, 1.0);
  float lightDist = length(lightVec);
  float spot = pointerOn * exp(-lightDist * lightDist * 4.5) * params.lightStrength;
  float raking = pointerOn * clamp(dot(normalize(vec2(lightVec.x, lightVec.y * 0.45) + 1e-4), vec2(grainSlope, 0.25)), -1.0, 1.0);
  float luster = spot * (0.55 + 0.45 * max(raking, 0.0) + raySheen * 0.85);
`;

function createKnockTapEffect(suffix = '') {
  return defineFieldEffect({
    name: `wood-knock-tap${suffix}`,
    animate: true,
    params: {
      strength: 0.48,
    },
    shade: /* glsl */ `
      float knock = 0.0;
      for (int i = 0; i < 4; i++) {
        vec4 tp = tapAt(i);
        if (tp.w <= 0.0) continue;
        vec2 d = (uv - tp.xy) * vec2(aspect, 1.0);
        float anisoDist = length(vec2(d.x * 1.55, d.y * 0.68));
        float front = tp.z * 0.68;
        float ring = exp(-pow((anisoDist - front) / 0.055, 2.0));
        float decay = exp(-tp.z * 1.55) * tp.w;
        knock += ring * decay;
      }
      if (knock > 0.002) {
        tone = clamp(tone + knock * params.strength * 0.36, 0.0, 1.0);
        ink = mix(ink, min(ink * 1.30 + vec3(0.10, 0.07, 0.04), vec3(1.0)), clamp(knock * params.strength * 0.9, 0.0, 1.0));
        inkAmount = clamp(inkAmount + knock * 0.28, 0.0, 1.0);
      }
    `,
  });
}

// ---------------------------------------------------------------------------
// 8 Botanical GLSL Wood Shaders (high-clarity earlywood/latewood separation)
// ---------------------------------------------------------------------------

const SPECIES_SHADERS = {
  // 1. Burmese Teak — bold sweeping flat-sawn cathedral arches + deflected knots
  teak: {
    id: 'wood-teak',
    name: 'Burmese Teak',
    latin: 'Tectona grandis',
    cut: 'Flat-sawn cathedral grain',
    note: 'Golden-brown heartwood with sweeping cathedral arches, dark mineral streaks, and deflected knots.',
    swatch: '#9B632E',
    accentLight: '#8F5A2B',
    accentDark: '#D29B62',
    cellSize: 10,
    charset: WOOD_CHARSET,
    shade: /* glsl */ `
      vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5) * params.grainScale;
      float px = p.x;
      float py = p.y;

      float slow = time * 0.022 * motion;
      float warp = (fbm(vec2(px * 1.7 + slow * 0.16, py * 1.0)) - 0.5) * 0.14;

      // Two realistic knots deflecting the cathedral arches
      vec2 kd1 = vec2((px - 0.26) * 1.4, (py + 0.10) * 2.2);
      vec2 kd2 = vec2((px + 0.36) * 1.5, (py - 0.20) * 2.4);
      float r1 = length(kd1);
      float r2 = length(kd2);
      float deflect = exp(-r1 * r1 * 14.0) * 0.45 + exp(-r2 * r2 * 18.0) * 0.36;

      // Steep tilted cylinder slice -> sweeping nested U-shaped cathedral arches
      float cx = -0.04 + warp * 0.25;
      float cyl = length(vec2((px - cx) * 2.45, 0.12 + (py + 0.34) * 1.38 + warp * 0.32)) + deflect;
      float ringCoord = cyl * 6.2 + noise(vec2(px * 6.5, py * 1.6)) * 0.12;
      float ph = fract(ringCoord);

      float latewood = smoothstep(0.46, 0.78, ph) * (1.0 - smoothstep(0.84, 0.98, ph));
      float subRing = smoothstep(0.20, 0.32, ph) * (1.0 - smoothstep(0.32, 0.44, ph)) * 0.24;
      float fiber = (noise(vec2(px * 70.0, py * 2.0)) - 0.5) * 0.04;
      float mineral = smoothstep(0.65, 0.80, fbm(vec2(px * 6.5 + 3.1, py * 0.7))) * 0.38;

      float knotCore = smoothstep(0.11, 0.025, r1) + smoothstep(0.095, 0.02, r2);
      float knotRing = sin(r1 * 42.0) * 0.5 + 0.5;
      float knotDark = clamp(knotCore + smoothstep(0.16, 0.05, r1) * knotRing * 0.42, 0.0, 1.0);

      float grainSlope = cos(ringCoord * 6.28318);
      float raySheen = 0.0;
      ${RAKING_LIGHT_GLSL}

      float density = clamp(0.14 + latewood * 0.70 + subRing + fiber + mineral * 0.32 + knotDark * 0.48 + breath, 0.12, 0.98);
      tone = clamp(density + luster * 0.16, 0.12, 1.0);

      vec3 earlyLight = vec3(0.66, 0.44, 0.21);
      vec3 lateLight  = vec3(0.26, 0.14, 0.06);
      vec3 streakCol  = vec3(0.14, 0.07, 0.03);

      vec3 earlyDark  = vec3(0.66, 0.46, 0.24);
      vec3 lateDark   = vec3(0.94, 0.74, 0.47);
      vec3 streakDark = vec3(0.42, 0.26, 0.13);

      float isDark = params.darkMode;
      vec3 woodCol = mix(
        mix(earlyLight, lateLight, clamp(latewood * 0.92 + subRing, 0.0, 1.0)),
        mix(earlyDark, lateDark, clamp(latewood * 0.92 + subRing, 0.0, 1.0)),
        isDark
      );
      woodCol = mix(woodCol, mix(streakCol, streakDark, isDark), clamp(mineral * 0.65 + knotDark * 0.78, 0.0, 1.0));
      woodCol += vec3(0.16, 0.11, 0.05) * luster;

      ink = woodCol;
      inkAmount = params.colorMix;
    `,
  },

  // 2. American Black Walnut — bold crown arches + clear heartwood/sapwood contrast
  walnut: {
    id: 'wood-walnut',
    name: 'Black Walnut',
    latin: 'Juglans nigra',
    cut: 'Crown-cut figure & sapwood',
    note: 'Espresso-chocolate heartwood transitioning into a creamy-taupe sapwood edge with sweeping crown arches.',
    swatch: '#5C3B28',
    accentLight: '#5C3B28',
    accentDark: '#C39472',
    cellSize: 10,
    charset: WOOD_CHARSET,
    shade: /* glsl */ `
      vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5) * params.grainScale;
      float px = p.x;
      float py = p.y;

      float slow = time * 0.02 * motion;
      float figureWave = sin(py * 13.0 + fbm(vec2(px * 2.8, py * 2.8)) * 3.6) * 0.5 + 0.5;
      float warp = (fbm(vec2(px * 1.8 + slow * 0.12, py * 1.0)) - 0.5) * 0.20;

      float cyl = length(vec2((px + 0.08 + warp * 0.22) * 2.2, 0.14 + (py + 0.30) * 1.25 + warp * 0.36));
      float ringCoord = cyl * 5.2 + figureWave * 0.14;
      float ph = fract(ringCoord);

      float latewood = smoothstep(0.45, 0.78, ph) * (1.0 - smoothstep(0.84, 0.98, ph));
      float fiber = (noise(vec2(px * 70.0, py * 1.8)) - 0.5) * 0.04;

      float sapEdge = 0.24 + (fbm(vec2(px * 2.5 + 1.7, py * 1.6)) - 0.5) * 0.22;
      float sapwood = smoothstep(sapEdge - 0.05, sapEdge + 0.07, px);

      float grainSlope = cos(ringCoord * 6.28318);
      float raySheen = figureWave * 0.35;
      ${RAKING_LIGHT_GLSL}

      float density = clamp(0.16 + latewood * 0.68 + fiber + (1.0 - sapwood) * 0.14 + breath, 0.12, 0.98);
      tone = clamp(density + luster * 0.15, 0.12, 1.0);

      vec3 heartEarlyL = vec3(0.32, 0.19, 0.12);
      vec3 heartLateL  = vec3(0.12, 0.07, 0.04);
      vec3 sapEarlyL   = vec3(0.68, 0.56, 0.42);
      vec3 sapLateL    = vec3(0.42, 0.31, 0.20);

      vec3 heartEarlyD = vec3(0.48, 0.32, 0.22);
      vec3 heartLateD  = vec3(0.82, 0.62, 0.46);
      vec3 sapEarlyD   = vec3(0.84, 0.74, 0.61);
      vec3 sapLateD    = vec3(0.66, 0.54, 0.41);

      float isDark = params.darkMode;
      vec3 hCol = mix(mix(heartEarlyL, heartLateL, latewood), mix(heartEarlyD, heartLateD, latewood), isDark);
      vec3 sCol = mix(mix(sapEarlyL, sapLateL, latewood), mix(sapEarlyD, sapLateD, latewood), isDark);

      vec3 woodCol = mix(hCol, sCol, sapwood);
      woodCol += vec3(0.12, 0.08, 0.05) * (figureWave * 0.35 + luster);

      ink = woodCol;
      inkAmount = params.colorMix;
    `,
  },

  // 3. Quarter-Sawn White Oak — straight rings + crisp visible medullary ray flecks
  whiteOak: {
    id: 'wood-white-oak',
    name: 'White Oak',
    latin: 'Quercus alba',
    cut: 'Quarter-sawn medullary rays',
    note: 'Crisp parallel annual rings crossed by bold horizontal medullary ray flecks that flare in raking light.',
    swatch: '#9B7846',
    accentLight: '#856537',
    accentDark: '#D8BE8E',
    cellSize: 10,
    charset: WOOD_CHARSET,
    shade: /* glsl */ `
      vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5) * params.grainScale;
      float px = p.x;
      float py = p.y;

      float slow = time * 0.018 * motion;
      float wander = (fbm(vec2(px * 2.2 + slow * 0.08, py * 1.0)) - 0.5) * 0.04;
      float ringCoord = (px + wander) * 15.0;
      float ph = fract(ringCoord);

      float latewood = smoothstep(0.50, 0.80, ph) * (1.0 - smoothstep(0.86, 0.99, ph));
      float fiber = (noise(vec2(px * 90.0, py * 2.2)) - 0.5) * 0.04;

      // Bold quarter-sawn medullary ray ribbons crossing vertical rings
      float rayBand = noise(vec2(px * 4.2 + 4.2, py * 22.0 + px * 1.8));
      float rayMask = smoothstep(0.36, 0.64, fbm(vec2(px * 3.4, py * 5.2 + 2.0)));
      float rayRibs = noise(vec2(px * 12.0, py * 10.0));
      float rays = smoothstep(0.44, 0.64, rayBand * 0.72 + rayRibs * 0.36) * rayMask;

      float grainSlope = cos(ringCoord * 6.28318);
      float raySheen = rays * 1.25;
      ${RAKING_LIGHT_GLSL}

      float density = clamp(0.14 + latewood * 0.64 + fiber + rays * 0.44 + breath, 0.12, 0.98);
      tone = clamp(density + luster * 0.18, 0.12, 1.0);

      vec3 earlyL = vec3(0.65, 0.50, 0.31);
      vec3 lateL  = vec3(0.30, 0.20, 0.10);
      vec3 rayL   = vec3(0.56, 0.39, 0.17);

      vec3 earlyD = vec3(0.62, 0.50, 0.34);
      vec3 lateD  = vec3(0.84, 0.72, 0.50);
      vec3 rayD   = vec3(0.98, 0.92, 0.78);

      float isDark = params.darkMode;
      vec3 woodCol = mix(mix(earlyL, lateL, latewood), mix(earlyD, lateD, latewood), isDark);
      woodCol = mix(woodCol, mix(rayL, rayD, isDark), clamp(rays * (0.88 + luster * 0.35), 0.0, 1.0));
      woodCol += vec3(0.12, 0.10, 0.06) * luster;

      ink = woodCol;
      inkAmount = params.colorMix;
    `,
  },

  // 4. Mediterranean Olivewood — dramatic swirling marbled honey-gold & umber grain
  olivewood: {
    id: 'wood-olivewood',
    name: 'Olivewood',
    latin: 'Olea europaea',
    cut: 'Marbled swirl grain',
    note: 'Dramatic swirling Mediterranean grain with warm honey-gold eddies and deep chocolate-umber ribbons.',
    swatch: '#9B7538',
    accentLight: '#7D5B24',
    accentDark: '#DFB96E',
    cellSize: 10,
    charset: WOOD_CHARSET,
    shade: /* glsl */ `
      vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5) * params.grainScale;
      float px = p.x;
      float py = p.y;

      float slow = time * 0.015 * motion;
      vec2 q = vec2(fbm(p * 2.4), fbm(p * 2.4 + vec2(5.2, 1.3)));
      vec2 r = vec2(
        fbm(p * 3.0 + q * 2.1 + slow),
        fbm(p * 3.0 + q * 2.1 + vec2(1.7, 9.2))
      );

      float swirlCoord = (px * 2.8 + r.x * 2.6 + r.y * 1.4) * 3.2;
      float ph = fract(swirlCoord);

      float vein = smoothstep(0.46, 0.78, ph) * (1.0 - smoothstep(0.84, 0.99, ph));
      float subVein = smoothstep(0.18, 0.30, ph) * (1.0 - smoothstep(0.30, 0.42, ph)) * 0.32;
      float fiber = (noise(vec2(px * 65.0 + r.x * 4.0, py * 3.5)) - 0.5) * 0.04;

      float grainSlope = cos(swirlCoord * 6.28318);
      float raySheen = 0.28;
      ${RAKING_LIGHT_GLSL}

      float density = clamp(0.16 + vein * 0.68 + subVein + fiber + breath, 0.12, 0.98);
      tone = clamp(density + luster * 0.16, 0.12, 1.0);

      vec3 earlyL = vec3(0.75, 0.56, 0.27);
      vec3 lateL  = vec3(0.22, 0.13, 0.06);

      vec3 earlyD = vec3(0.68, 0.52, 0.27);
      vec3 lateD  = vec3(0.95, 0.78, 0.48);

      float isDark = params.darkMode;
      vec3 woodCol = mix(
        mix(earlyL, lateL, clamp(vein * 0.92 + subVein, 0.0, 1.0)),
        mix(earlyD, lateD, clamp(vein * 0.92 + subVein, 0.0, 1.0)),
        isDark
      );
      woodCol += vec3(0.14, 0.10, 0.05) * luster;

      ink = woodCol;
      inkAmount = params.colorMix;
    `,
  },

  // 5. Shou Sugi Ban — stark polygonal alligator-char scales + deep open fissures
  shouSugiBan: {
    id: 'wood-shou-sugi-ban',
    name: 'Shou Sugi Ban',
    latin: 'Cryptomeria japonica',
    cut: 'Charred cedar fissures',
    note: 'Deep vertical cedar grain fractured into polygonal alligator-char scales with soot fissures and ash ridges.',
    swatch: '#2D2926',
    accentLight: '#2D2926',
    accentDark: '#BA8759',
    cellSize: 10,
    charset: CHAR_CHARSET,
    shade: /* glsl */ `
      vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5) * params.grainScale;
      float px = p.x;
      float py = p.y;

      float warp = (fbm(vec2(px * 2.4, py * 1.4)) - 0.5) * 0.055;
      float ringCoord = (px + warp) * 16.0;
      float ph = fract(ringCoord);
      float latewood = smoothstep(0.48, 0.82, ph) * (1.0 - smoothstep(0.86, 0.98, ph));
      float fiber = (noise(vec2(px * 80.0, py * 2.4)) - 0.5) * 0.05;

      vec2 cellP = vec2(px * 6.4, py * 3.8) + warp * 2.0;
      vec2 ip = floor(cellP);
      vec2 fp = fract(cellP);
      float d1 = 8.0;
      float d2 = 8.0;
      float cellTone = 0.5;

      for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
          vec2 neighbor = vec2(float(x), float(y));
          vec2 id = ip + neighbor;
          vec2 rnd = vec2(hash(id), hash(id + vec2(37.2, 19.7)));
          vec2 diff = neighbor + (0.20 + 0.60 * rnd) - fp;
          float d = dot(diff, diff);
          if (d < d1) {
            d2 = d1;
            d1 = d;
            cellTone = rnd.x;
          } else if (d < d2) {
            d2 = d;
          }
        }
      }

      float edgeDist = sqrt(d2) - sqrt(d1);
      float fissure = 1.0 - smoothstep(0.03, 0.14, edgeDist);
      float charPlate = smoothstep(0.10, 0.28, edgeDist) * (0.65 + 0.35 * cellTone);

      float grainSlope = cos(ringCoord * 6.28318);
      float raySheen = charPlate * 0.6;
      ${RAKING_LIGHT_GLSL}

      float plateDensity = clamp(0.44 + latewood * 0.38 + fiber + charPlate * 0.14 + breath, 0.28, 0.98);
      float density = mix(plateDensity, 0.02, fissure * 0.95);
      tone = clamp(density + luster * 0.16 * (1.0 - fissure * 0.75), 0.02, 1.0);

      vec3 charL  = vec3(0.20, 0.17, 0.15);
      vec3 crackL = vec3(0.05, 0.04, 0.04);
      vec3 ashL   = vec3(0.44, 0.39, 0.34);

      vec3 charD  = vec3(0.48, 0.43, 0.38);
      vec3 crackD = vec3(0.12, 0.10, 0.09);
      vec3 ashD   = vec3(0.80, 0.73, 0.64);

      float isDark = params.darkMode;
      vec3 woodCol = mix(
        mix(charL, ashL, clamp(latewood * 0.65 + charPlate * 0.30, 0.0, 1.0)),
        mix(charD, ashD, clamp(latewood * 0.65 + charPlate * 0.30, 0.0, 1.0)),
        isDark
      );
      woodCol = mix(woodCol, mix(crackL, crackD, isDark), fissure * 0.92);
      woodCol += vec3(0.18, 0.11, 0.05) * luster * (1.0 - fissure * 0.6);

      ink = woodCol;
      inkAmount = params.colorMix;
    `,
  },

  // 6. African Zebrawood — bold alternating dark espresso & golden-ochre zebra bands
  zebrawood: {
    id: 'wood-zebrawood',
    name: 'Zebrawood',
    latin: 'Microberlinia brazzavillensis',
    cut: 'Quartered interlocked stripe',
    note: 'Dramatic alternating espresso-black and golden-ochre stripes with a gentle interlocked wave.',
    swatch: '#7C5324',
    accentLight: '#6B441A',
    accentDark: '#DDA75C',
    cellSize: 10,
    charset: WOOD_CHARSET,
    shade: /* glsl */ `
      vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5) * params.grainScale;
      float px = p.x;
      float py = p.y;

      float slow = time * 0.02 * motion;
      float interlock = sin(py * 3.8 + slow * 0.15 + fbm(vec2(px * 2.0, py * 1.4)) * 2.4) * 0.045;
      float stripeCoord = (px + interlock) * 10.5;
      float ph = fract(stripeCoord);

      // Sharp dual-tone zebra bands: crisp dark stripe + warm ochre band
      float zebra = smoothstep(0.18, 0.34, ph) * (1.0 - smoothstep(0.56, 0.72, ph));
      float subStripe = smoothstep(0.76, 0.84, ph) * (1.0 - smoothstep(0.86, 0.94, ph)) * 0.55;
      float band = clamp(zebra + subStripe, 0.0, 1.0);
      float fiber = (noise(vec2(px * 80.0, py * 2.5)) - 0.5) * 0.04;

      float grainSlope = cos(stripeCoord * 6.28318);
      float raySheen = 0.25;
      ${RAKING_LIGHT_GLSL}

      float density = clamp(0.18 + band * 0.72 + fiber + breath, 0.14, 0.98);
      tone = clamp(density + luster * 0.14, 0.14, 1.0);

      vec3 ochreL  = vec3(0.73, 0.53, 0.25);
      vec3 stripeL = vec3(0.16, 0.09, 0.04);

      vec3 ochreD  = vec3(0.52, 0.36, 0.17);
      vec3 stripeD = vec3(0.92, 0.74, 0.44);

      float isDark = params.darkMode;
      vec3 woodCol = mix(mix(ochreL, stripeL, band), mix(ochreD, stripeD, band), isDark);
      woodCol += vec3(0.14, 0.10, 0.05) * luster;

      ink = woodCol;
      inkAmount = params.colorMix;
    `,
  },

  // 7. Curly Tiger Maple — shimmering horizontal flame curls + birdseye dimples
  curlyMaple: {
    id: 'wood-curly-maple',
    name: 'Curly Maple',
    latin: 'Acer saccharum',
    cut: 'Tiger-flame & birdseye figure',
    note: 'Lustrous horizontal tiger-stripe curl waves crossing fine vertical maple grain with scattered birdseye knots.',
    swatch: '#C29258',
    accentLight: '#966830',
    accentDark: '#E6B87A',
    cellSize: 10,
    charset: WOOD_CHARSET,
    shade: /* glsl */ `
      vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5) * params.grainScale;
      float px = p.x;
      float py = p.y;

      float slow = time * 0.025 * motion;
      float verticalGrain = fract((px + (fbm(vec2(px * 2.0, py * 1.2)) - 0.5) * 0.03) * 18.0);
      float fineRing = smoothstep(0.55, 0.85, verticalGrain) * (1.0 - smoothstep(0.88, 1.0, verticalGrain)) * 0.28;

      // Iconic horizontal/tilted tiger-flame curl bands
      float curlWarp = (fbm(vec2(px * 3.2, py * 2.5 + slow * 0.1)) - 0.5) * 1.4;
      float curlCoord = py * 13.5 + px * 1.6 + curlWarp;
      float curl = 0.5 + 0.5 * sin(curlCoord);
      float flame = pow(curl, 1.7);

      // Subtle scattered birdseye dimples
      vec2 eyeGrid = vec2(px * 5.2, py * 4.5);
      vec2 eId = floor(eyeGrid);
      vec2 eFp = fract(eyeGrid) - 0.5;
      float eRnd = hash(eId + vec2(11.3, 7.1));
      float eDist = length(eFp - (vec2(hash(eId), hash(eId + 5.7)) - 0.5) * 0.45);
      float birdseye = (eRnd > 0.62) ? smoothstep(0.16, 0.04, eDist) * 0.55 : 0.0;

      float grainSlope = cos(curlCoord);
      float raySheen = flame * 0.9;
      ${RAKING_LIGHT_GLSL}

      // Chatoyance: raking light reverses/amplifies tiger-stripe sheen
      float chatoyant = mix(flame, 1.0 - flame, clamp(spot * 0.75, 0.0, 1.0));
      float density = clamp(0.16 + chatoyant * 0.58 + fineRing + birdseye + breath, 0.12, 0.96);
      tone = clamp(density + luster * 0.18, 0.12, 1.0);

      vec3 mapleLightL = vec3(0.78, 0.61, 0.39);
      vec3 mapleCurlL  = vec3(0.46, 0.28, 0.13);

      vec3 mapleLightD = vec3(0.70, 0.54, 0.34);
      vec3 mapleCurlD  = vec3(0.95, 0.80, 0.55);

      float isDark = params.darkMode;
      vec3 woodCol = mix(
        mix(mapleLightL, mapleCurlL, clamp(chatoyant * 0.85 + birdseye, 0.0, 1.0)),
        mix(mapleLightD, mapleCurlD, clamp(chatoyant * 0.85 + birdseye, 0.0, 1.0)),
        isDark
      );
      woodCol += vec3(0.16, 0.12, 0.06) * luster;

      ink = woodCol;
      inkAmount = params.colorMix;
    `,
  },

  // 8. End-Grain Redwood — concentric trunk cross-section rings + radial drying checks
  endGrain: {
    id: 'wood-end-grain',
    name: 'End-Grain Redwood',
    latin: 'Sequoia sempervirens',
    cut: 'Cross-section trunk rings',
    note: 'Concentric annual growth rings radiating from an off-center pith with natural radial drying checks.',
    swatch: '#8B3E2B',
    accentLight: '#7D3422',
    accentDark: '#D47B63',
    cellSize: 10,
    charset: WOOD_CHARSET,
    shade: /* glsl */ `
      vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5) * params.grainScale;
      vec2 pith = vec2(0.14, 0.04);
      vec2 d = p - pith;
      float px = p.x;
      float py = p.y;

      float angle = atan(d.y, d.x);
      float rad = length(d);

      // Organic radial growth wobble
      float wobble = (fbm(vec2(cos(angle) * 2.4 + 1.3, sin(angle) * 2.4 + 2.7)) - 0.5) * 0.07
                   + (noise(vec2(rad * 6.0, angle * 3.0)) - 0.5) * 0.02;
      float ringCoord = (rad + wobble) * 18.0;
      float ph = fract(ringCoord);

      float latewood = smoothstep(0.50, 0.80, ph) * (1.0 - smoothstep(0.86, 0.99, ph));
      float pithDark = smoothstep(0.06, 0.01, rad) * 0.65;

      // 3 natural radial drying checks (splits radiating outward from pith)
      float c1 = exp(-pow(abs(sin(angle - 0.55)), 2.0) * 1400.0) * smoothstep(0.04, 0.14, rad) * (1.0 - smoothstep(0.32, 0.48, rad));
      float c2 = exp(-pow(abs(sin(angle + 1.95)), 2.0) * 1600.0) * smoothstep(0.05, 0.16, rad) * (1.0 - smoothstep(0.28, 0.42, rad));
      float c3 = exp(-pow(abs(sin(angle - 2.40)), 2.0) * 1500.0) * smoothstep(0.03, 0.12, rad) * (1.0 - smoothstep(0.24, 0.36, rad));
      float checkSplit = clamp(c1 + c2 + c3, 0.0, 1.0);

      // Heartwood to lighter sapwood rim
      float sapRim = smoothstep(0.38, 0.58, rad + wobble);

      float grainSlope = cos(ringCoord * 6.28318);
      float raySheen = 0.15;
      ${RAKING_LIGHT_GLSL}

      float baseDensity = clamp(0.16 + latewood * 0.68 + pithDark + breath, 0.14, 0.96);
      float density = mix(baseDensity, 0.02, checkSplit * 0.92);
      tone = clamp(density + luster * 0.15 * (1.0 - checkSplit), 0.02, 1.0);

      vec3 heartE_L = vec3(0.64, 0.30, 0.20);
      vec3 heartL_L = vec3(0.31, 0.12, 0.08);
      vec3 sapE_L   = vec3(0.76, 0.58, 0.42);
      vec3 sapL_L   = vec3(0.49, 0.32, 0.19);

      vec3 heartE_D = vec3(0.62, 0.30, 0.22);
      vec3 heartL_D = vec3(0.90, 0.53, 0.40);
      vec3 sapE_D   = vec3(0.76, 0.60, 0.44);
      vec3 sapL_D   = vec3(0.94, 0.78, 0.59);

      float isDark = params.darkMode;
      vec3 hCol = mix(mix(heartE_L, heartL_L, latewood), mix(heartE_D, heartL_D, latewood), isDark);
      vec3 sCol = mix(mix(sapE_L, sapL_L, latewood), mix(sapE_D, sapL_D, latewood), isDark);
      vec3 woodCol = mix(hCol, sCol, sapRim);
      woodCol = mix(woodCol, mix(vec3(0.08, 0.04, 0.03), vec3(0.18, 0.10, 0.08), isDark), checkSplit * 0.9);
      woodCol += vec3(0.14, 0.08, 0.05) * luster;

      ink = woodCol;
      inkAmount = params.colorMix;
    `,
  },
};

function buildSpeciesPreset(spec, effect, tapEffect) {
  return defineBackground({
    id: spec.id,
    name: spec.name,
    description: spec.note,
    cellSize: spec.cellSize,
    speed: 1,
    cursor: true,
    opacity: 0.95,
    scene: 'none',
    charset: spec.charset,
    hover: 'none',
    graphite: { light: '#3A2E26', dark: '#C8B9A6' },
    tune: (s) => ({
      effects: s.tap === false ? [effect] : [effect, tapEffect],
    }),
  });
}

function createSingletonPreset(key) {
  const spec = SPECIES_SHADERS[key];
  const fx = defineFieldEffect({
    name: spec.id,
    animate: true,
    params: { colorMix: 1.0, darkMode: 0.0, lightStrength: 0.85, grainScale: 1.0 },
    shade: spec.shade,
  });
  return { fx, preset: buildSpeciesPreset(spec, fx, woodKnockTap) };
}

export const woodKnockTap = createKnockTapEffect('');

const SINGLETONS = {
  teak: createSingletonPreset('teak'),
  walnut: createSingletonPreset('walnut'),
  whiteOak: createSingletonPreset('whiteOak'),
  olivewood: createSingletonPreset('olivewood'),
  shouSugiBan: createSingletonPreset('shouSugiBan'),
  zebrawood: createSingletonPreset('zebrawood'),
  curlyMaple: createSingletonPreset('curlyMaple'),
  endGrain: createSingletonPreset('endGrain'),
};

export const teak = SINGLETONS.teak.preset;
export const walnut = SINGLETONS.walnut.preset;
export const whiteOak = SINGLETONS.whiteOak.preset;
export const olivewood = SINGLETONS.olivewood.preset;
export const shouSugiBan = SINGLETONS.shouSugiBan.preset;
export const zebrawood = SINGLETONS.zebrawood.preset;
export const curlyMaple = SINGLETONS.curlyMaple.preset;
export const endGrain = SINGLETONS.endGrain.preset;

export const WOOD_PRESETS = {
  teak,
  walnut,
  whiteOak,
  olivewood,
  shouSugiBan,
  zebrawood,
  curlyMaple,
  endGrain,
};

export const WOOD_SPECIES = Object.keys(SPECIES_SHADERS);

export const WOOD_META = WOOD_SPECIES.map((id) => {
  const s = SPECIES_SHADERS[id];
  return {
    id,
    name: s.name,
    latin: s.latin,
    cut: s.cut,
    note: s.note,
    swatch: s.swatch,
    accentLight: s.accentLight,
    accentDark: s.accentDark,
    preset: WOOD_PRESETS[id],
  };
});

function resolveTarget(elOrSelector, scope) {
  if (!elOrSelector || typeof document === 'undefined') return null;
  if (typeof elOrSelector === 'string') {
    return (scope && scope.querySelector(elOrSelector)) || document.querySelector(elOrSelector);
  }
  if (typeof elOrSelector === 'object' && 'current' in elOrSelector) {
    return elOrSelector.current;
  }
  return elOrSelector;
}

function resolveClearTarget(clear, container) {
  if (!clear) return false;
  if (typeof clear === 'function') return clear;
  return resolveTarget(clear, container) || false;
}

const NOOP_HANDLE = {
  handle: null,
  species: 'teak',
  setSpecies() {},
  setColorMode() {},
  setTheme() {},
  setLightStrength() {},
  setGrainScale() {},
  update() {},
  play() {},
  pause() {},
  destroy() {},
};

/**
 * Mounts an isolated, interactive real-life wood ASCII background inside `target`.
 * Safe to mount multiple independent instances simultaneously on the same page.
 */
export function createWoodBackground(target, options = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return NOOP_HANDLE;
  }
  const host = resolveTarget(target);
  if (!host) throw new Error('createWoodBackground: target element is required');

  const uid = ++instanceCounter;
  const tapEffect = createKnockTapEffect(`-${uid}`);
  const localCache = new Map();

  const {
    species = 'teak',
    colorMode = 'species',
    theme = 'light',
    lightStrength = 0.85,
    grainScale = 1,
    finish = 'plain',
    cellSize,
    charset,
    speed = 1,
    interactive = true,
    clear = false,
    opacity = 0.95,
  } = options;

  const state = {
    colorMix: colorMode === 'monochrome' ? 0 : 1,
    darkMode: theme === 'dark' ? 1 : 0,
    lightStrength,
    grainScale,
  };

  function getEntry(id) {
    const key = SPECIES_SHADERS[id] ? id : 'teak';
    if (!localCache.has(key)) {
      const spec = SPECIES_SHADERS[key];
      const fx = defineFieldEffect({
        name: `${spec.id}-${uid}`,
        animate: true,
        params: { ...state },
        shade: spec.shade,
      });
      const preset = buildSpeciesPreset(spec, fx, tapEffect);
      localCache.set(key, { id: key, fx, preset });
    }
    return localCache.get(key);
  }

  let current = getEntry(species);

  const syncEffects = () => {
    for (const { fx } of localCache.values()) {
      fx.params.colorMix = state.colorMix;
      fx.params.darkMode = state.darkMode;
      fx.params.lightStrength = state.lightStrength;
      fx.params.grainScale = state.grainScale;
    }
  };
  syncEffects();

  const handle = background(host, {
    preset: current.preset,
    finish,
    ...(cellSize != null ? { cellSize } : {}),
    ...(charset ? { charset } : {}),
    speed,
    cursor: interactive,
    tap: interactive ? tapEffect : false,
    clear: resolveClearTarget(clear, host),
    opacity,
  });

  const ensureSynced = () => {
    syncEffects();
    handle.field?.ready?.then?.(() => {
      syncEffects();
      handle.field?.redraw?.();
    });
  };

  return {
    handle,
    get species() {
      return current.id;
    },
    setSpecies(nextSpecies) {
      const next = getEntry(nextSpecies);
      if (next.id === current.id) return;
      current = next;
      syncEffects();
      handle.setPreset(next.preset);
      requestAnimationFrame(ensureSynced);
    },
    setColorMode(mode) {
      state.colorMix = mode === 'monochrome' ? 0 : 1;
      syncEffects();
    },
    setTheme(nextTheme) {
      state.darkMode = nextTheme === 'dark' ? 1 : 0;
      syncEffects();
    },
    setLightStrength(v) {
      state.lightStrength = v;
      syncEffects();
    },
    setGrainScale(v) {
      state.grainScale = v;
      syncEffects();
    },
    update(opts = {}) {
      const {
        species: nextSpecies,
        colorMode: nextColorMode,
        theme: nextTheme,
        lightStrength: nextLight,
        grainScale: nextScale,
        interactive: nextInteractive,
        clear: nextClear,
        ...rest
      } = opts;
      if (nextSpecies !== undefined) this.setSpecies(nextSpecies);
      if (nextColorMode !== undefined) this.setColorMode(nextColorMode);
      if (nextTheme !== undefined) this.setTheme(nextTheme);
      if (nextLight !== undefined) this.setLightStrength(nextLight);
      if (nextScale !== undefined) this.setGrainScale(nextScale);
      if (nextInteractive !== undefined) {
        rest.cursor = nextInteractive;
        rest.tap = nextInteractive ? tapEffect : false;
      }
      if (nextClear !== undefined) {
        rest.clear = resolveClearTarget(nextClear, host);
      }
      if (Object.keys(rest).length) handle.update(rest);
    },
    play: () => handle.play(),
    pause: () => handle.pause(),
    destroy: () => {
      handle.destroy();
      localCache.clear();
    },
  };
}

export default createWoodBackground;
