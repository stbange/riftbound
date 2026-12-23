import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "@fontsource/cinzel/700.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-700.css";
import "./style.css";
import {
  Map,
  Layers,
  Backpack,
  UserRound,
  Settings,
  MapPin,
  ChevronDown,
  LocateFixed,
  Plus,
  Minus,
  X,
  Heart,
  Coins,
  Footprints,
  Satellite,
  Shield,
  Swords,
  Zap,
  Skull,
  FlaskConical,
} from "lucide";
import { art } from "./art";
import {
  home,
  world,
  cards,
  effects,
  enemies,
  health,
  pick,
  fresh,
  battle,
  intent,
  play,
  endTurn,
  shuffle,
} from "./game";
const $ = (q) => document.querySelector(q),
  modal = $("dialog");
function icon(nodes, size = 20) {
  return (
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
    nodes
      .map(
        ([t, a]) =>
          "<" +
          t +
          " " +
          Object.entries(a)
            .map(([k, v]) => k + '="' + v + '"')
            .join(" ") +
          "/>",
      )
      .join("") +
    "</svg>"
  );
}
let timer;
function toast(t) {
  $("#toast").textContent = t;
  $("#toast").className = "show";
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").className = ""), 3000);
}
const btn = (a, t, c = "", label = "") =>
  `<button data-a="${a}" class="${c}" ${label ? 'aria-label="' + label + '"' : ""}>${t}</button>`;
const map = L.map("map", {
  zoomControl: false,
  zoomSnap: 0.25,
  zoomDelta: 0.5,
  attributionControl: false,
  maxZoom: 19,
  minZoom: 15,
});
const center = L.latLng(home),
  bounds = L.latLngBounds(
    map.unproject(map.project(center, 17).subtract([850, 850]), 17),
    map.unproject(map.project(center, 17).add([850, 850]), 17),
  );
const paper = L.imageOverlay("./world.png", bounds),
  streets = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  });
const credit = L.control.attribution({ prefix: false }),
  pins = L.layerGroup().addTo(map);
let streetTest = false,
  sim = true,
  pos = center,
  watch,
  ready = false,
  s,
  events = [],
  active,
  b,
  ignored = new Set(),
  accuracy,
  extras = [],
  generation = 0,
  fixTime = 0;
const dist = (e) => Math.round(pos.distanceTo(e.p)),
  local = () => pos.distanceTo(center) < 5000,
  radius = () => (local() ? 100 : 75);
const key = () =>
  streetTest ? "rift-street-1" : sim ? "rift-demo-1" : "rift-gps-1";
function save() {
  try {
    localStorage.setItem(key(), JSON.stringify(s));
  } catch {
    toast("Storage unavailable. Progress is temporary.");
  }
}
function marker(p, html, size, cls) {
  return L.marker(p, {
    icon: L.divIcon({ html, iconSize: [size, size], className: cls }),
    keyboard: false,
  });
}
const player = marker(center, art("hero"), 76, "player").setZIndexOffset(2000);
const ring = L.circle(center, {
  color: "#fff4c2",
  dashArray: "7 8",
  weight: 2,
  fillColor: "#ffdf84",
  fillOpacity: 0.11,
  interactive: false,
});
function offset(p, x, y) {
  return map.unproject(map.project(p, 17).add([x, y]), 17);
}
const kind = (e) =>
  e.type === "fight" ? (e.n >= 5 ? "skull" : "wolf") : e.type;
const name = (e) =>
  e.type === "fight"
    ? enemies[e.n]
    : e.type === "gem"
      ? "Crystal Shrine"
      : "Treasure Chest";
function demo() {
  let points = [
    [-101, -62, 0],
    [111, 58, "chest"],
    [94, -169, "gem"],
    [-126, 168, 6],
    [-284, -204, "chest"],
    [314, -101, 3],
    [-320, 77, "gem"],
    [261, 212, 7],
    [-478, 206, 2],
    [504, 82, "chest"],
    [473, -235, 5],
    [-492, -81, 1],
    [9, 308, "gem"],
    [-184, -333, 4],
    [263, -341, "chest"],
  ];
  for (let i = -3; i <= 3; i++)
    for (let j = -3; j <= 3; j++)
      if (Math.abs(i) > 2 || Math.abs(j) > 1)
        points.push([
          i * 225 + pick(75),
          j * 228 + pick(65),
          [pick(10), "chest", pick(10), "gem"][pick(4)],
        ]);
  return points.map(([x, y, n], i) => ({
    id: "s" + generation + "-" + i,
    p: offset(center, x, y),
    type: typeof n === "number" ? "fight" : n,
    n,
  }));
}
let demoEvents = demo();
function paint(auto = false) {
  pins.clearLayers();
  hud();
  if (!ready) return;
  ring.setLatLng(pos).setRadius(radius()).addTo(map);
  player.setLatLng(pos).addTo(map);
  events = [
    ...(sim && !streetTest ? demoEvents : world([pos.lat, pos.lng], local())),
    ...extras,
  ]
    .filter((e) => !s.done[e.id] && dist(e) < 1000)
    .sort((a, b) => dist(a) - dist(b));
  for (let e of events) {
    let m = marker(
      e.p,
      `<button aria-label="${name(e)}" class="pin ${kind(e)}">${art(kind(e))}</button>`,
      54,
      "point",
    );
    m.addTo(pins).on("click", () => inspect(e));
  }
  if (auto && !modal.open && (sim || accuracy <= radius())) {
    let e = events.find((e) => dist(e) <= radius() && !ignored.has(e.id));
    if (e) {
      navigator.vibrate?.(60);
      inspect(e);
    }
  }
}
function mode(test, street = false) {
  streetTest = street;
  if (watch != null) navigator.geolocation.clearWatch(watch);
  sim = test;
  extras = [];
  ignored.clear();
  pins.clearLayers();
  player.remove();
  ring.remove();
  credit.remove();
  paper.remove();
  streets.remove();
  try {
    s = JSON.parse(localStorage.getItem(key()) || "null") || fresh();
  } catch {
    s = fresh();
  }
  for (let id in s.done) if (s.done[id] < Date.now()) delete s.done[id];
  ready = sim;
  pos = center;
  map.setMaxBounds(null);
  map.setMinZoom(14);
  map.setView(pos, innerWidth < 600 ? 16.75 : 17, { animate: false });
  if (sim && !streetTest) {
    paper.addTo(map);
    map.setMaxBounds(bounds);
    fit();
    paint();
  } else {
    credit.addTo(map);
    streets.addTo(map);
    hud();
    if (streetTest) return paint();
    if (!navigator.geolocation) return gpsError();
    watch = navigator.geolocation.watchPosition(
      (r) => {
        if (sim) return;
        let first = !ready;
        ready = true;
        accuracy = Math.round(r.coords.accuracy);
        fixTime = r.timestamp;
        pos = L.latLng(r.coords.latitude, r.coords.longitude);
        if (first || !map.getBounds().pad(-0.2).contains(pos))
          map.panTo(pos, { animate: false });
        paint(true);
      },
      gpsError,
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 5000 },
    );
  }
}
streets.on("tileerror", () => {
  if (!sim || streetTest) $("#map").classList.add("offline");
});
streets.on("tileload remove", () => $("#map").classList.remove("offline"));
function gpsError() {
  if (!sim) {
    ready = false;
    ring.remove();
    player.remove();
    paint();
    if (!modal.open)
      show(
        "GPS unavailable",
        "<p>Enable location in your browser and phone settings, then retry. You can also explore Suchy Las without location access.</p>" +
          btn("gps", "Retry GPS", "primary") +
          btn("street", "Street simulation", "wide") +
          btn("sim", "Illustrated simulation", "wide"),
      );
  }
}
function fit() {
  if (sim && !streetTest)
    map.setMinZoom(
      Math.max(
        16,
        Math.min(
          17.5,
          Math.ceil(
            (17 + Math.log2(Math.max(innerWidth, innerHeight) / 1698)) * 4,
          ) / 4,
        ),
      ),
    );
}
map.on("resize", fit);
function move(p) {
  if (!streetTest && !bounds.contains(p)) return;
  pos = p;
  map.panTo(pos);
  paint(true);
}
map.on("click", (e) => {
  if (sim) move(e.latlng);
});
document.addEventListener("keydown", (e) => {
  if (!sim || modal.open) return;
  let d = {
    ArrowLeft: [-32, 0],
    ArrowRight: [32, 0],
    ArrowUp: [0, -32],
    ArrowDown: [0, 32],
  }[e.key];
  if (d) move(offset(pos, ...d));
});
setInterval(() => {
  if (streetTest) paint();
  if (!sim && ready) {
    if (Date.now() - fixTime > 40000)
      navigator.geolocation.getCurrentPosition(
        (r) => {
          if (!sim) {
            accuracy = Math.round(r.coords.accuracy);
            fixTime = r.timestamp;
            pos = L.latLng(r.coords.latitude, r.coords.longitude);
            paint(true);
          }
        },
        gpsError,
        { enableHighAccuracy: true, timeout: 15000 },
      );
    else paint();
  }
}, 30000);
function hud() {
  $("header").innerHTML =
    `<strong><svg width="35" height="42" viewBox="0 0 40 48" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M20 3L33 17 20 44 7 17Z M1 10L20 26 39 10M20 3V44"/></svg>Riftbound</strong><span class="place">${icon(MapPin, 17)}${sim && !streetTest ? "Suchy Las" : ready ? (local() ? "Suchy Las area" : "Open world") : "Finding GPS…"}</span><div class="grow"></div>${btn("mode", icon(sim ? Footprints : Satellite, 17) + (streetTest ? "Street test" : sim ? "Simulation" : ready ? "GPS ±" + accuracy + "m" : "Live GPS") + icon(ChevronDown, 14), "mode")}<span class="gold">${icon(Coins)} ${s.gold}</span>${btn("settings", icon(Settings, 22), "", "Settings")}`;
  $("aside").innerHTML = btn(
    "hero",
    `<div class="portrait">${art("hero")}<b>${1 + Math.floor(s.xp / 100)}</b></div><div class="bars"><span>${icon(Heart, 15)} ${s.hp} / 50</span><meter max="50" value="${s.hp}"></meter><small>XP　${s.xp % 100} / 100</small><meter max="100" value="${s.xp % 100}"></meter></div>`,
    "status",
  );
  $("nav").innerHTML = [
    ["Map", Map],
    ["Deck", Layers],
    ["Bag", Backpack],
    ["Hero", UserRound],
  ]
    .map(([t, i]) => btn(t.toLowerCase(), icon(i, 24) + t))
    .join("");
  $("section").innerHTML =
    btn("plus", icon(Plus), "", "Zoom in") +
    btn("minus", icon(Minus), "", "Zoom out") +
    btn("locate", icon(LocateFixed, 23), "", "Center on hero");
}
function close() {
  modal.close();
  active = null;
}
function show(title, html, locked = false) {
  modal.className = locked ? "locked" : "";
  modal.innerHTML =
    (locked ? "" : btn("close", icon(X), "close", "Close")) +
    "<h2>" +
    title +
    "</h2>" +
    html;
  if (!modal.open) modal.showModal();
}
modal.oncancel = (e) => {
  e.preventDefault();
  if (!modal.className) close();
};
modal.onclick = (e) => {
  if (e.target === modal && !modal.className) {
    let r = modal.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      close();
  }
};
function inspect(e) {
  active = e;
  ignored.add(e.id);
  let near = dist(e) <= radius() && (sim || accuracy <= radius()),
    fight = e.type === "fight";
  show(
    name(e),
    `<div class="illustration ${kind(e)}">${art(kind(e))}</div><h4>${dist(e)} m away · ${near ? "In range" : "Range " + radius() + " m"}</h4><p>${fight ? health[e.n] + " HP · " + intent({ n: e.n, turn: 1 }) + " opening damage<br>Win gold, XP and a new card." : e.type === "gem" ? "Restore all health and gain 15 XP." : "Discover gold and a choice of cards."}</p>` +
      (near
        ? btn(
            "engage",
            fight
              ? "Engage in battle"
              : e.type === "gem"
                ? "Restore health"
                : "Open chest",
            "primary",
          )
        : sim
          ? btn("walk", "Move to encounter", "primary")
          : accuracy > radius()
            ? "<p>Waiting for a more precise GPS fix. Reopen this marker when accuracy improves.</p>"
            : "<p>Move closer only if safe and publicly accessible.</p>") +
      btn("close", "Ignore", "wide"),
  );
}
function card(id, action, extra = "", off = false) {
  let [name, cost, ...stats] = cards[id];
  let type = stats[2] ? 2 : stats[0] ? 0 : stats[1] ? 1 : 3;
  return `<button class="card c${type}" data-a="${action}" ${off ? "disabled" : ""}><b>${cost}</b>${icon([Swords, Shield, FlaskConical, Zap][type], 25)}<strong>${name}</strong><small>${stats
    .map((n, i) => (n ? n + " " + effects[i] : ""))
    .filter(Boolean)
    .join(" · ")}</small>${extra}</button>`;
}
function combat() {
  if (b.hp <= 0) {
    b = null;
    return reward(true);
  }
  if (s.hp <= 0) {
    b = null;
    s.hp = 50;
    save();
    paint();
    return show(
      "Defeated",
      "<p>You recovered at camp with full health. The monster awaits a rematch.</p>" +
        btn("close", "Return to map", "primary"),
    );
  }
  show(
    enemies[b.n],
    `<div class="enemy">${art(kind(active))}<div>Turn ${b.turn} · ${b.hp} HP${b.poison ? " · ☠ " + b.poison : ""}<meter max="${health[b.n]}" value="${b.hp}"></meter>Attacking for ${intent(b)}${b.n === 4 ? " · Heals 3" : b.n === 6 ? " · Life steal" : ""}</div></div><h4>${icon(Heart)} ${s.hp} / 50　 ${icon(Shield)} ${b.block}　 ${icon(Zap)} ${b.energy} / 3</h4><div class="hand">${b.hand.map((id, i) => card(id, "play-" + i, "", cards[id][1] > b.energy)).join("") || "<p>Hand empty</p>"}</div><div class="row">${btn("flee", "Flee")}${btn("end", "End turn", "primary")}</div>`,
    true,
  );
}
function claim() {
  s.done[active.id] = active.end || Date.now() + 7200000;
  save();
  paint();
}
let choice;
function reward(fight) {
  let gold = 20 + pick(21),
    xp = fight ? 35 : 15;
  s.gold += gold;
  s.xp += xp;
  if (fight) s.wins++;
  else s.opened++;
  choice = shuffle(
    cards
      .map((_, i) => i)
      .filter((i) => s.bag.filter((j) => i === j).length < 3),
  ).slice(0, 3);
  claim();
  show(
    fight ? "Victory" : "Treasure found",
    `<h4>+${gold} gold　 +${xp} XP</h4><p>Choose a card for your collection.</p><div class="hand">${choice.map((i) => card(i, "take-" + i)).join("")}</div>` +
      btn("skip", "Skip for 15 gold", "wide"),
    true,
  );
}
let draft;
function deck() {
  let scroll = modal.scrollTop;
  show(
    "Deck builder",
    `<p>${draft.length} / 25 equipped · Minimum 12<br>Tap a card to move one copy.</p>${btn("save", "Save deck", "primary")}<h4>Equipped</h4>${list(draft, "remove")}<h4>Reserve</h4>${list(
      s.bag.filter(
        (v, i, a) =>
          a.slice(0, i + 1).filter((j) => j === v).length >
          draft.filter((j) => j === v).length,
      ),
      "add",
    )}`,
  );
  modal.scrollTop = scroll;
}
function list(ids, a) {
  return (
    '<div class="hand">' +
    [...new Set(ids)]
      .map((id) =>
        card(
          id,
          a + "-" + id,
          "<em>×" + ids.filter((j) => j === id).length + "</em>",
        ),
      )
      .join("") +
    "</div>"
  );
}
function settings() {
  show(
    "Settings",
    btn("mode", "Location mode", "wide") +
      btn("help", "How to play", "wide") +
      (sim ? btn("dev", "Developer tools", "wide") : "") +
      "<p>Progress saves in this browser separately for each mode.</p>",
  );
}
function modes() {
  show(
    "Location mode",
    btn(
      "sim",
      "Suchy Las simulation",
      sim && !streetTest ? "primary" : "wide",
    ) +
      "<p>Tap the illustrated map to move, or use arrow keys. This fictional landscape is for testing only.</p>" +
      btn("street", "Street simulation", streetTest ? "primary" : "wide") +
      "<p>Test the live encounter layout in Suchy Las by tapping streets to move. No GPS needed.</p>" +
      btn("gps", "Use live GPS", sim ? "wide" : "primary") +
      "<p>Allow location while playing. Nearby encounters open automatically. Stay on public paths and stop before playing. Map tiles come from OpenStreetMap.</p>",
  );
}
function developer() {
  show(
    "Developer tools",
    btn("spawn", "Spawn monster", "primary") +
      btn("loot", "Spawn chest", "wide") +
      btn("home", "Return to Suchy Las center", "wide") +
      btn("refresh", "Refresh encounters", "wide") +
      btn("unlock", "Unlock all 30 cards", "wide") +
      btn("heal", "Restore health", "wide"),
  );
}
document.addEventListener("click", (ev) => {
  let el = ev.target.closest("[data-a]");
  if (!el) return;
  let [a, num] = el.dataset.a.split("-"),
    i = Number(num);
  switch (a) {
    case "close":
      close();
      break;
    case "map":
    case "locate":
      if (ready) map.panTo(pos);
      else modes();
      break;
    case "plus":
      map.zoomIn(0.5);
      break;
    case "minus":
      map.zoomOut(0.5);
      break;
    case "settings":
      settings();
      break;
    case "help":
      show(
        "Field guide",
        "<p>Tap a marker to inspect it. The dashed ring shows your reach. Wolves and skulls start fights, chests give loot, and crystals heal.</p><p>Tap cards to spend energy. Block absorbs damage for one turn. Poison damages enemies each turn and decreases by one. Draw up to eight cards. End your turn to refill energy and draw five.</p><p>Equip new cards in Deck. XP grants a level every 100 points.</p>",
      );
      break;
    case "mode":
      modes();
      break;
    case "street":
    case "gps":
    case "sim":
      close();
      mode(a !== "gps", a === "street");
      break;
    case "walk": {
      let e = active;
      pos = offset(e.p, 0, 85);
      map.panTo(pos);
      paint();
      inspect(e);
      break;
    }
    case "engage":
      if (
        !ready ||
        dist(active) > radius() ||
        (!sim &&
          (accuracy > radius() ||
            Date.now() - fixTime > 60000 ||
            Date.now() > active.end))
      ) {
        close();
        return toast("Check GPS and approach the encounter again.");
      }
      if (active.type === "fight") {
        b = battle(active.n, s.deck);
        combat();
      } else if (active.type === "gem") {
        s.hp = 50;
        s.xp += 15;
        claim();
        close();
        toast("Health restored · +15 XP");
      } else reward(false);
      break;
    case "flee":
      b = null;
      save();
      close();
      hud();
      break;
    case "play":
      play(b, i, s);
      combat();
      break;
    case "end":
      endTurn(b, s);
      combat();
      break;
    case "take":
    case "skip":
      if (a === "take") s.bag.push(i);
      else s.gold += 15;
      save();
      close();
      hud();
      toast(a === "take" ? cards[i][0] + " added to reserve" : "+15 gold");
      break;
    case "hero":
      show(
        "Wanderer",
        art("hero") +
          `<h4>Level ${1 + Math.floor(s.xp / 100)} · ${s.xp} XP</h4><p>${s.hp} / 50 health<br>${s.wins} battles won · ${s.opened} chests opened</p>` +
          btn("help", "Field guide", "wide"),
      );
      break;
    case "bag":
      show(
        "Bag",
        `<h4>${s.gold} gold · ${s.bag.length} cards</h4><p>${new Set(s.bag).size} of 30 discovered</p>` +
          btn("deck", "Edit deck", "primary") +
          list(s.bag, "info"),
      );
      break;
    case "info":
      show(
        cards[i][0],
        card(i, "bag") +
          "<p>Costs " +
          cards[i][1] +
          " energy. Tap the card to return.</p>" +
          btn("deck", "Edit deck", "wide"),
      );
      break;
    case "deck":
      draft = [...s.deck];
      modal.scrollTop = 0;
      deck();
      break;
    case "remove":
      draft.splice(draft.indexOf(i), 1);
      deck();
      break;
    case "add":
      if (draft.length >= 25) {
        el.textContent = "Deck full";
        break;
      }
      draft.push(i);
      deck();
      break;
    case "save":
      if (draft.length < 12) {
        el.textContent = "Equip at least 12 cards";
        break;
      }
      s.deck = draft;
      save();
      close();
      toast("Deck saved");
      break;
    case "dev":
      developer();
      break;
    case "home":
      close();
      move(center);
      break;
    case "spawn":
    case "loot": {
      let e = {
        p: offset(pos, 58, -32),
        type: a === "loot" ? "chest" : "fight",
        n: pick(10),
        id: "dev" + Date.now(),
      };
      extras.push(e);
      paint();
      inspect(e);
      break;
    }
    case "unlock":
      s.bag = cards.flatMap((_, i) => [i, i, i]);
      save();
      close();
      toast("All cards unlocked");
      break;
    case "heal":
      s.hp = 50;
      save();
      hud();
      close();
      break;
    case "refresh":
      s.done = {};
      save();
      extras = [];
      ignored.clear();
      demoEvents = demo();
      paint();
      close();
      toast("Encounters refreshed");
      break;
  }
});
mode(true);
