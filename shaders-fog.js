import { head, light } from './shaders-common.js'

export const fog = `
uniform float u_radius;
vec2 fogBoth(vec2 h) {
vec2 at = vec2(1.73205 * (h.x + h.y * .5), 1.5 * h.y) / u_extent * .5 + .5;
if (max(abs(at.x - .5), abs(at.y - .5)) >= .5) return vec2(0.);
return step(.5, vec2(textureLod(u_maskOld, at, 0.).r, textureLod(u_maskNew, at, 0.).r));
}
float fogSeen(vec2 h) { vec2 both = fogBoth(h); return mix(both.x, both.y, u_reveal); }
void fogCell(vec2 p, out vec2 k, out vec2 l) {
vec2 f = vec2(p.x * .57735 - p.y / 3., p.y * .66667); vec3 cube = vec3(f, -f.x - f.y), n = round(cube), d = abs(n - cube);
if (d.x > d.y && d.x > d.z) n.x = -n.y - n.z; else if (d.y > d.z) n.y = -n.x - n.z;
k = n.xy; l = p - vec2(1.73205 * (n.x + n.y * .5), 1.5 * n.y);
}
float fogHex(vec2 p) {
const vec3 h = vec3(-.866025, .5, .57735);
p = abs(p.yx); p -= 2. * min(dot(h.xy, p), 0.) * h.xy; p -= vec2(clamp(p.x, -h.z * .866, h.z * .866), .866);
return length(p) * sign(p.y);
}
vec2 fogStep(int i) { return i == 0 ? vec2(1, 0) : i == 1 ? vec2(0, 1) : i == 2 ? vec2(-1, 1) : i == 3 ? vec2(-1, 0) : i == 4 ? vec2(0, -1) : vec2(1, -1); }
vec4 fogEdge(vec2 k, vec2 l) {
float own = fogSeen(k), best = 2., closed = 1. - step(.999, own); vec2 toward = vec2(0.);
for (int i = 0; i < 6; i++) {
vec2 s = fogStep(i);
if (step(.999, fogSeen(k + s)) != closed) continue;
vec2 off = vec2(1.73205 * (s.x + s.y * .5), 1.5 * s.y);
float d = fogHex(l - off);
if (d < best) { best = d; toward = normalize(off - l); }
}
return vec4(closed > .5 ? best : -best, closed > .5 ? -toward : toward, own);
}
`

export const fogGround = `
vec3 fogLand(vec3 land, vec2 p, vec4 edge) {
float cast_ = smoothstep(.8, .2, textureLod(u_maskNew, (p + u_light.xz / max(u_light.y, .35) * 1.15) / u_extent * .5 + .5, 0.).r);
land = mix(land, land * vec3(.68, .61, .54), cast_ * .58);
if (edge.x <= 0.) return mix(land, land * vec3(.77, .72, .65), 1. - smoothstep(0., .12, -edge.x));
return mix(mix(land * vec3(.77, .70, .61), mix(chartInk, chartMist, .26), smoothstep(.1, .85, edge.x)), land, edge.w);
}
`

export const mist = [head + `
layout(location=0) in vec2 a_pos; out vec3 v_pos; uniform vec3 u_target;
void main() { v_pos = vec3(a_pos.x * 160. + u_target.x, -2., a_pos.y * 160. + u_target.z); gl_Position = u_view * vec4(v_pos, 1.); }`, head + light + `
in vec3 v_pos; out vec4 o;
void main() {
vec2 p = u_eye.xz + (v_pos.xz - u_eye.xz) * u_eye.y / (u_eye.y - v_pos.y);
o = vec4(mix(chartInk, chartMist, .26) * (.9 + .2 * texture(u_noise, p * .21).r), 1.);
}`]

const horizonTone = `
const vec3 horizon = vec3(.782, .820, .862);
`

export const veil = [head + `
layout(location=0) in vec2 a_pos; out vec3 v_pos; uniform vec3 u_target;
void main() { v_pos = vec3(a_pos.x * 90. + u_target.x, .42, a_pos.y * 90. + u_target.z); gl_Position = u_view * vec4(v_pos, 1.); }`, head + light + horizonTone + `
in vec3 v_pos; out vec4 o; uniform vec3 u_target; uniform float u_shimmer, u_seed;
float puffDice(vec2 k) { vec3 q = fract(vec3(k.xyx) * .1031 + u_seed * .0137); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float puff(vec2 p) {
vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f);
return mix(mix(puffDice(i), puffDice(i + vec2(1, 0)), f.x), mix(puffDice(i + vec2(0, 1)), puffDice(i + 1.), f.x), f.y);
}
void main() {
vec2 p = v_pos.xz, ground = u_eye.xz + (p - u_eye.xz) * u_eye.y / (u_eye.y + .2); float open = 0., behind = 0., wide = 0.;
for (int i = 0; i < 6; i++) {
float a = float(i) * 1.0472; vec2 by = vec2(cos(a), sin(a));
open += textureLod(u_maskNew, (p + by * .9) / u_extent * .5 + .5, 0.).r / 6.;
behind += textureLod(u_maskNew, (ground + by * .9) / u_extent * .5 + .5, 0.).r / 6.;
wide += textureLod(u_maskNew, (p + by * 3.6) / u_extent * .5 + .5, 0.).r / 6.;
}
if (open >= .72 || behind >= .3) discard;
float time = u_time * u_shimmer;
float n = texture(u_noise, p * .16 + time * vec2(.006, .0035)).r * .65 + texture(u_noise, p * .47 - time * vec2(.009, -.005)).g * .35;
float hidden = (1. - smoothstep(.12, .72, open)) * (1. - smoothstep(.02, .3, behind)), alpha = smoothstep(.34, .72, n) * hidden * mix(.05, .5, smoothstep(0., .2, open));
float away = distance(v_pos, u_eye) / distance(u_eye, u_target), far = smoothstep(.88, 1.38, away), clear_ = 1. - smoothstep(0., .3, wide);
vec2 g = p + time * vec2(.037, .022), bent = g + (vec2(puff(g * .9), puff(g * .9 + 19.)) - .5) * 1.3;
float body = puff(bent * .62) * .6 + puff(bent * 1.55 + 7.) * .28 + puff(bent * 3.7) * .12;
float group = smoothstep(.68, .82, puff(g * .13 + 3.)), lone = smoothstep(.72, .84, puff(g * .09 + 41.));
float thick = smoothstep(.36, .72, body + group * .12 - .06) * group;
float wisp = smoothstep(.56, .86, puff(vec2(bent.x * .35, bent.y * 1.5) + 23.)) * lone * (1. - group) * .7;
vec2 drawn = g + (vec2(puff(g * .31 + 5.), puff(g * .31 + 71.)) - .5) * 5.;
float field = puff(drawn * vec2(.11, .17)) * .62 + puff(drawn * vec2(.27, .4) + 13.) * .26 + body * .12;
float bank = smoothstep(mix(.66, .2, far), mix(.92, .74, far), field) * smoothstep(0., .8, far) * mix(.2, 1., clear_);
float heap = max(thick, wisp) * hidden * .82, mist = bank * hidden * .94;
float total = max(max(alpha, heap), mist);
if (total < .01) discard;
vec3 cloud = mix(vec3(.73, .69, .63), chartMist, smoothstep(.36, .7, n)) * (.92 + .16 * n);
cloud = mix(cloud, mix(vec3(.74, .75, .77), vec3(.965, .955, .935), smoothstep(.4, .75, body)), smoothstep(0., .4, heap));
cloud = mix(cloud, mix(horizon, vec3(.93, .935, .94), smoothstep(.35, .8, field) * (1. - far * .5)), smoothstep(0., .3, mist));
float haze = smoothstep(.96, 1.4, away);
o = vec4(mix(cloud, horizon, haze * .75), total * (1. - haze * .3 * (1. - smoothstep(0., .3, mist))));
}`]

export const plates = [head + fog + `
uniform vec3 u_target; uniform usampler2D u_hexes; uniform sampler2D u_fogFar; uniform float u_span, u_seed;
const vec3 slate = vec3(.468, .508, .552), bluePale = vec3(.590, .628, .668), greige = vec3(.585, .530, .455), sand = vec3(.640, .575, .462), ivory = vec3(.702, .678, .625), chalk = vec3(.716, .708, .674), stone = vec3(.650, .625, .570);
float fogDice(vec2 k, float salt) { vec3 q = fract(vec3(k.xyx) * .1031 + salt + u_seed * .0137); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 fogPaper(vec2 k) {
float one = fogDice(k, .13), two = fogDice(k, .57), three = fogDice(k, .91);
ivec2 cell = ivec2(k) + textureSize(u_fogFar, 0) / 2;
vec2 ages = any(lessThan(cell, ivec2(0))) || any(greaterThanEqual(cell, textureSize(u_fogFar, 0))) ? vec2(128. / 255.) : texelFetch(u_fogFar, cell, 0).rg;
float tone = (mix(ages.x, ages.y, u_reveal) * 255. - 128.) / 127.;
if (one < .34 && abs(tone) < .95) return mix(ivory, chalk, two) * (.985 + .03 * three);
float strong = clamp(abs(tone) * (1. + (two - .5) * .5), 0., 1.);
vec3 c = mix(stone, mix(mix(vec3(.34, .46, .64), vec3(.42, .53, .70), three), mix(vec3(.60, .47, .32), vec3(.66, .53, .37), three), step(0., tone)), abs(tone) > .95 ? 1. : min(strong * 1.25, 1.) * .6);
c = mix(c, three < .5 ? chalk : greige, (1. - strong) * max(0., two - .4) * .9);
return c * (.965 + .07 * fogDice(k, .29));
}
out vec3 v_pos, v_n, v_paper; out vec2 v_l; flat out vec2 v_k; flat out float v_face, v_gone, v_rim, v_wide;
void main() {
vec2 k0, unused; fogCell(u_target.xz, k0, unused);
int span = int(u_span); float col = float(gl_InstanceID % span) - floor(u_span * .5), row = float(gl_InstanceID / span) - floor(u_span * .5);
vec2 k = k0 + vec2(col - floor((k0.y + row) * .5) + floor(k0.y * .5), row);
float own = fogSeen(k);
bool marked = max(abs(k.x), abs(k.y)) <= u_radius && (texelFetch(u_hexes, ivec2(k + u_radius + 1.), 0).g & 128u) > 0u;
if (own >= .999 || marked) { gl_Position = vec4(2., 2., 2., 1.); return; }
vec2 centre = vec2(1.73205 * (k.x + k.y * .5), 1.5 * k.y), toEye = normalize(u_eye.xz - u_target.xz);
float beside = 0.;
for (int i = 0; i < 6; i++) beside = max(beside, fogSeen(k + fogStep(i)));
float high = -.2 - fogDice(k, .37) * .035 + (beside > .5 && fogDice(k, .71) < .2 ? .12 : 0.), wide = 1., bevel = .035, thick = .3;
int v = gl_VertexID, corner; float y = high, inset = bevel; vec3 n = vec3(0., 1., 0.);
if (v < 12) { int t = v / 3, c = v % 3; corner = c == 0 ? 0 : t + c; v_face = 0.; }
else {
int w = v - 12, e = (w / 6) % 6, c = w % 6;
bool next = c == 1 || c == 2 || c == 4, low = c == 2 || c == 4 || c == 5;
corner = (e + (next ? 1 : 0)) % 6;
float a = float(e) * 1.0472 + 1.0472;
vec3 out_ = vec3(cos(a), 0., sin(a));
if (w < 36) { inset = low ? 0. : bevel; y = low ? high - bevel * .7 : high; n = normalize(out_ + vec3(0., 1., 0.)); v_face = 1.; }
else if (fogSeen(k + fogStep((e + 1) % 6)) > .999) { inset = 0.; y = low ? high - bevel * .7 : .004; n = -out_; v_face = 3.; }
else { inset = 0.; y = low ? high - thick : high - bevel * .7; n = out_; v_face = 2.; }
}
float a = float(corner) * 1.0472 + .5236;
vec2 l = vec2(cos(a), sin(a)) * (wide - inset * 1.155);
vec3 p = vec3(centre.x + l.x, y, centre.y + l.y);
v_gone = own;
if (own > 0.) {
float c = cos(own * .7), s = sin(own * .7), dz = p.z - centre.y, dy = p.y - high;
p.z = centre.y + dz * c - dy * s; p.y = high + dy * c + dz * s + own * .9;
}
v_rim = beside; v_wide = wide - bevel * 1.155;
vec3 paper = fogPaper(k); v_paper = 1. - (1. - paper) * .6; v_pos = p; v_n = n; v_l = l; v_k = k; gl_Position = u_view * vec4(p, 1.);
}`, head + light + fog + horizonTone + `
uniform sampler2D u_fogInk, u_fogBig, u_fogPlan; uniform vec3 u_target;
in vec3 v_pos, v_n, v_paper; in vec2 v_l; flat in vec2 v_k; flat in float v_face, v_gone, v_rim, v_wide; out vec4 o;
float fogLine(float d, float wide, float px) { return 1. - smoothstep(wide, wide + px, abs(d)); }
float fogRose(vec2 p, float cell, float px) {
vec2 id = floor(p / cell), c = (id + .3 + .4 * textureLod(u_noise, id * .137 + .31, 0.).rg) * cell, v = p - c;
float a = atan(v.y, v.x) / .392699, off = abs(a - round(a)) * .392699 * length(v);
return fogLine(off, .004, px) * smoothstep(cell * .95, cell * .25, length(v)) * smoothstep(.3, 1.2, length(v));
}
vec3 engrave(vec3 c, sampler2D atlas, vec2 uv, vec2 cell, vec2 cells, float scale, mat2 turn, float haze) {
vec2 corner = turn * vec2(-.0055, -.0055), dx = turn * dFdx(v_pos.xz), dy = turn * dFdy(v_pos.xz);
if (any(lessThan(uv, vec2(.004))) || any(greaterThan(uv, vec2(.996)))) return c;
vec2 gx = dx * scale / cells * (.6 + haze * haze * 4.), gy = dy * scale / cells * (.6 + haze * haze * 4.);
float ink = textureGrad(atlas, (cell + uv) / cells, gx, gy).r, upper = textureGrad(atlas, (cell + uv + corner) / cells, gx, gy).r, lower = textureGrad(atlas, (cell + uv - corner) / cells, gx, gy).r;
float keep = 1. - haze * .55; ink = min(ink * 2.1, 1.) * keep; upper = min(upper * 2.1, 1.) * keep; lower = min(lower * 2.1, 1.) * keep;
float light = smoothstep(.6, .66, dot(v_paper, vec3(.3, .59, .11)));
c = mix(c, mix(mix(v_paper, vec3(.97, .94, .86), .85), v_paper * .24, light), ink * .95);
c *= 1. - ink * (1. - upper) * .5;
c += vec3(.11, .10, .08) * ink * (1. - lower) * (1. - light * .6) + vec3(.085, .078, .065) * clamp(upper - ink, 0., 1.);
return c;
}
void main() {
if (v_gone > 0. && fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) < v_gone) discard;
vec2 p = v_pos.xz, l = v_l;
float px = max(fwidth(p.x), fwidth(p.y)), random = textureLod(u_noise, v_k * .0917 + .53, 0.).b, other = textureLod(u_noise, v_k * .071 + .11, 0.).g;
int stone = int(clamp((other - .2) * 6.6, 0., 3.));
vec3 broad = texture(u_noise, p * .11).rgb, grain = texture(u_noise, p * 2.3).rgb, speck = texture(u_noise, p * 12.7).rgb;
float crisp = smoothstep(.02, .007, px), sand = fract(sin(dot(floor(p / .011), vec2(12.9898, 78.233))) * 43758.5453) - .5;
float tint = stone == 0 ? 1. : stone == 1 ? .95 : stone == 2 ? 1.035 : .98;
vec3 c = v_paper * tint * (1. + (random - .5) * .08 + (broad.r - .5) * .13 + (grain.g - .5) * .06 + (speck.r - .5) * (stone == 3 ? .055 : .03) + sand * (stone == 3 ? .045 : .028) * crisp);
vec3 n = normalize(v_n); float sun = max(dot(n, u_light), 0.);
float haze = smoothstep(.96, 1.4, length(v_pos - u_eye) / length(u_eye - u_target)), soft = px * (1. + haze * 7.);
if (v_face > 2.5) {
float bed = texture(u_noise, vec2((p.x + p.y) * .7, v_pos.y * 9.)).g;
o = vec4(mix(mix(vec3(.40, .30, .20), vec3(.24, .18, .13), clamp(-v_pos.y * 4.5, 0., 1.)) * (.72 + .6 * bed + .3 * (speck.g - .5)), horizon, haze * .92), 1.); return;
}
if (v_face > 1.5) {
float strata = texture(u_noise, vec2((p.x + p.y) * .6, v_pos.y * 5.)).g;
vec3 side = mix(c * (.46 + .52 * sun) * (.86 + .28 * strata) * (.72 + .5 * clamp(v_pos.y * 1.6, 0., 1.)), chartMist, .06);
o = vec4(mix(mix(side, c, haze * .7), horizon, haze * .88), 1.); return;
}
if (v_face > .5) { float facing = dot(normalize(n.xz), normalize(u_light.xz)); o = vec4(mix(c * (1. + facing * (facing > 0. ? .55 : .4) * (1. - haze)), horizon, haze * .88), 1.); return; }
float inward = v_wide * .866 - .866 - fogHex(l);
float cast_ = smoothstep(.1, .9, textureLod(u_maskNew, (p + u_light.xz / max(u_light.y, .35) * .55) / u_extent * .5 + .5, 0.).r);
c *= 1. - cast_ * .1;
float near_ = smoothstep(.028, .006, px), pit = smoothstep(.7, .82, texture(u_noise, p * 6.1).g), blot = texture(u_noise, p * .9).r;
c *= 1. + (blot - .5) * .1 * (1. - haze) + ((grain.b - .5) * .1 + (speck.b - .5) * .09 - pit * .09) * near_;
c *= 1. + (fogLine(inward - .014, .006, px) * (.1 + .13 * max(dot(normalize(l + .001), normalize(u_light.xz)), 0.)) - fogLine(inward - .045, .004, px) * .08) * (1. - haze);
float away = texture(u_noise, p * .033).r;
c *= .97 + .08 * away + dot(l, normalize(u_light.xz)) * .035;
float angle = random * 40.; vec2 along = vec2(cos(angle), sin(angle)), across = vec2(-along.y, along.x);
float layer = dot(l, across) * (stone == 1 ? 13. : 7.) + (texture(u_noise, p * .5).b - .5) * .7 + (grain.r - .5) * .1, nth = floor(layer);
float broken = smoothstep(.5, .68, texture(u_noise, vec2(dot(l, along) * 1.5 + nth * .31, nth * .17) + other).g);
float cleft = (fract(layer) - .5) / (stone == 1 ? 13. : 7.), shown = broken * smoothstep(.035, .012, px) * (stone == 1 ? 1. : .25);
c *= 1. - fogLine(cleft, .0012, px) * shown * .11;
c += fogLine(cleft - .009, .0015, px) * shown * .022;
c *= 1. + (fract(sin(nth * 91.7) * 4375.85) - .5) * (stone == 1 ? .04 : .014);
float vein = abs(texture(u_noise, p * .34 + other).g - .5 + (texture(u_noise, p * 1.3).r - .5) * .22);
if (stone == 2) { c = mix(c, chartMist, fogLine(vein, .001, px * .15) * .14 * smoothstep(.45, .65, broad.b)); }
if (random > .72) {
float cut = dot(l, across) + (texture(u_noise, p * .9).b - .5) * .22, reach = smoothstep(.3, .45, dot(l, along));
c *= 1. - fogLine(cut, .003 * reach, px) * reach * .22; c += fogLine(cut - .016, .002, px) * reach * .045;
}
if (random < .2) { float chip = dot(l, vec2(cos(floor(random * 30.) * 1.0472 + .5236), sin(floor(random * 30.) * 1.0472 + .5236))) - .76 + (texture(u_noise, p * 2.).r - .5) * .09; c *= 1. - smoothstep(0., px, chip) * .3; c += fogLine(chip, .006, px) * .12; }
float fine = smoothstep(.09, .03, px);
vec2 g = abs(fract(p / 2.6 + .5) - .5) * 2.6;
float degree = fogLine(min(g.x, g.y), .003, px) * .5 * fine;
vec2 marks = abs(fract(p / .26 + .5) - .5) * .26;
degree = max(degree, max(fogLine(g.x, .04, px) * fogLine(marks.y, .003, px), fogLine(g.y, .04, px) * fogLine(marks.x, .003, px)) * .7 * fine);
float lines = max(degree, max(fogRose(p, 17., px), fogRose(p + vec2(8.5, 6.), 23., px)) * .8);
c = mix(c, chartMist, lines * .28 * (1. - haze));
vec4 plan = texelFetch(u_fogPlan, ivec2(mod(v_k, 128.)), 0) * 255. + .5;
int kind = int(plan.r);
if (plan.b >= 1.) {
vec2 off = vec2(float(int(plan.a) % 3 - 1), float(int(plan.a) / 3 - 1));
vec2 from = p - vec2(1.73205 * (v_k.x - off.x + (v_k.y - off.y) * .5), 1.5 * (v_k.y - off.y));
c = engrave(c, u_fogBig, from / 4.6 + .5, vec2(float((int(plan.b) - 1) % 4), float((int(plan.b) - 1) / 4)), vec2(4., 2.), 1. / 4.6, mat2(1.), haze);
} else if (kind > 0) {
float turn = (float(int(plan.g)) / 255. - .5) * .19; mat2 spin = mat2(cos(turn), -sin(turn), sin(turn), cos(turn));
c = engrave(c, u_fogInk, spin * l / 1.34 + .5, vec2(float((kind - 1) % 5), float((kind - 1) / 5)), vec2(5., 4.), 1. / 1.34, spin, haze);
float along_ = (atan(l.y, l.x) + 3.14159) * .9, art;
if (kind == 5 || kind == 6 || kind == 16 || kind == 18) art = fogLine(inward - .115 - .022 * sin(along_ * 34.), .005, soft);
else if (kind == 3 || kind == 8 || kind == 15) art = 1. - smoothstep(.016, .016 + soft, length(vec2((fract(along_ * 3.4) - .5) * .29, inward - .115)));
else art = fogLine(inward - .095 - .045 * abs(sin(along_ * 13.)), .005, soft);
float border = max(art, max(fogLine(inward - .075, .004, soft), fogLine(inward - .165, .003, soft) * .7));
c = mix(c, dot(v_paper, vec3(.3, .59, .11)) > .62 ? v_paper * .42 : mix(v_paper, vec3(.95, .92, .84), .7), border * .75 * (1. - haze * .7));
}
o = vec4(mix(c, horizon * (.98 + .04 * broad.g), haze * .88), 1.);
}`]
