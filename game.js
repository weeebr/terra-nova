import { createTips } from "./tips.js";
import { actions } from "./actions.js";
import { draw } from "./hud.js";
import "./fade.js";
import { joinByLink } from "./input.js";
import { beat, begin, request, say } from "./link.js";
import { listen, showMoment, soundLevel, soundOn, wake } from "./moments.js";
import { dropTip } from "./war.js";
import {
$,
bindSound,
bindTips,
fill,
fine,
game,
paint,
sound,
unitWord,
verbs,
} from "./page.js";
import { drawHint, drawNews } from "./panels.js";
import { versusAt } from "./versus-view.js";
import { choose, coming } from "./play.js";
import { wayTo } from "./way.js";
import {
drawSwitches,
openEnd,
openHome,
openLog,
openNations,
openNew,
openSaves,
pairing,
} from "./screens.js";
import { openResearch } from "./tree.js";
import { drawSound } from "./theme.js";
import "./input.js";
import "./options.js";
import "./new-rivals.js";
import "./bar.js";

drawSwitches();
sound.volume(soundLevel());
let former = localStorage.volume ?? 0.8;
for (const slider of document.querySelectorAll(".loud input")) {
for (const type of ["focus", "pointerdown"])
slider.addEventListener(type, () => (former = +localStorage.volume || former));
slider.addEventListener("input", () => {
const level = +slider.value, back = level > 0 && !soundOn();
if (level > 0) localStorage.volume = level;
localStorage.audio = level > 0 ? "on" : "off";
sound.volume(level);
if (back) wake();
drawSound();
});
slider.addEventListener("change", () => {
if (+slider.value > 0) return;
localStorage.volume = former;
slider.blur();
});
}
setInterval(listen, 600);
$("home").live = true;
if ($("home").early?.dataset.act === "sound") {
$("home").early.click();
$("home").early = null;
}

if (location.hash.startsWith("#showroom")) await import("./showroom.js").then((m) => m.open()), await new Promise(() => {});
addEventListener("hashchange", () => location.hash.startsWith("#showroom") && location.reload());
let arrived;
game.ready = new Promise((done) => (arrived = done));
beat();
const [rules, state] = await Promise.all([
request("/rules"),
request("/game"),
]).catch((error) => {
$("home").close();
$("news").hidden = false;
paint($("news"), fill("load-error", { text: error.message }));
$("main").textContent = "Try again";
$("main").disabled = false;
$("main").onclick = () => location.reload();
return new Promise(() => {});
});
game.rules = rules;
bindTips(
createTips({
dropTip,
fill,
rules,
coming,
state: () => game.state,
tiles: () => game.tiles,
sel: () => game.sel,
place: (h, up) => game.world.place(h, up),
pick: (x, y) => game.world.pick(x, y),
way: wayTo,
word: unitWord,
versusAt,
fine: () => fine.matches,
}),
);
const joining = location.hash.startsWith("#join=");
const fresh = state.turn === 1 && !state.cities.length;
const gesture = new Promise((done) => {
for (const type of ["pointerdown", "keydown"]) addEventListener(type, done, { once: true, capture: true });
});
const trial = soundOn() && !navigator.webdriver ? new AudioContext() : null;
const allowed = new Promise((done) => trial?.addEventListener("statechange", () => trial.state === "running" && done()));
const free = Promise.race([gesture, allowed]);
free.then(() => trial?.close());
setTimeout(async () => {
for (const sheet of document.querySelectorAll("link[data-href]")) sheet.href = sheet.dataset.href;
await game.ready;
const probe = document.createElement("div");
probe.style.cssText = "position:fixed;left:-2000px;top:0;visibility:hidden";
probe.innerHTML = [12, 14, 16, 18, 22, 28].flatMap((size) => ["var(--serif)", "var(--sans)"].flatMap((face) => ["400", "600", "700", "italic 400"].map((weight) => `<span style="font:${weight} ${size}px ${face}">Ag 0 \u00b7</span>`))).join("");
document.body.append(probe);
probe.offsetWidth;
probe.remove();
await Promise.race([free, new Promise((done) => setTimeout(done, 4000))]);
const made = (await import("./sound.js")).createSound();
if (localStorage.audio !== "off") made.prepare();
await free;
await new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
bindSound(made);
if (soundOn() && !navigator.webdriver) made.warm();
sound.volume(soundLevel());
if ($("home").open) sound.bed("menu");
wake();
}, 1500);
if (!joining) {
game.arriving = state;
const alive = await request("/alive").catch(() => null);
if (alive?.pair !== undefined) {
$("home-multi").hidden = false;
pairing(alive.pair);
}
if (!sessionStorage.playing || fresh) {
await openHome();
$("home").onclick = null;
if (!state.home && !$("home").early?.hidden) $("home").early?.click();
await new Promise((done) => setTimeout(done, 30));
}
}
await begin(state);
arrived();
if (joining) joinByLink();
else if (location.hash.startsWith("#sim=")) actions.simulate({ b: location.hash.slice(5) });
else if (location.hash.startsWith("#case=")) import("./case.js").then(({ openCase }) => openCase(location.hash.slice(6)));
else if (fresh) {
game.hint = null;
await new Promise((done) => setTimeout(done));
draw();
}
addEventListener("hashchange", () => /^#(case|sim)=/.test(location.hash) && location.reload());
navigator.serviceWorker?.register("sw.js").catch(() => {});
