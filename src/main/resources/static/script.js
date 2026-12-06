const API = "/weather/forecast";

const $ = id => document.getElementById(id);
let state = { data: null, sel: 0 };

// condition text -> icon file
function iconFor(text = "") {
  const t = text.toLowerCase();
  if (/thunder|storm/.test(t)) return "storm";
  if (/snow|sleet|blizzard|ice|hail/.test(t)) return "snow";
  if (/rain|drizzle|shower/.test(t)) return "rain";
  if (/mist|fog|haze|smoke|smoky|dust|sand/.test(t)) return "haze";
  if (/overcast|cloudy$|^cloudy/.test(t)) return "cloud";
  if (/partly|few clouds|scattered|patchy/.test(t)) return "partly-cloudy";
  if (/cloud/.test(t)) return "cloud";
  return "sun";
}

const fmt = n => Math.round(n);
const dayName = (s, i) => i === 0 ? "Today" : new Date(s + "T00:00").toLocaleDateString("en-US", { weekday: "short" });

async function load(city, days) {
  const btns = document.querySelectorAll("form button");
  btns.forEach(b => b.disabled = true);
  $("askerr").hidden = true;
  try {
    const res = await fetch(`${API}?city=${encodeURIComponent(city)}&days=${days}`);
    if (!res.ok) throw new Error(res.status === 404 ? `No weather found for "${city}".` : "Server returned " + res.status);
    state.data = await res.json();
    state.sel = 0;
    $("ask").hidden = true;
    $("results").hidden = false;
    $("city").value = city;
    $("days").value = days;
    render();
  } catch (err) {
    console.error(err);
    const msg = err instanceof TypeError
      ? "Couldn't reach the API at " + API + ". Check the server is running and CORS is enabled."
      : err.message;
    // stay on whichever screen the user is on
    if ($("results").hidden) { $("askerr").textContent = msg; $("askerr").hidden = false; }
    else alert(msg);
  } finally {
    btns.forEach(b => b.disabled = false);
  }
}

function render() {
  const { weatherResponse: w, dayTemp: d } = state.data;
  const today = d[0];
  $("place").textContent = `${w.city}, ${w.country}`;
  $("cond").textContent = w.condition;
  $("when").textContent = new Date().toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  $("icon").src = `icons/${iconFor(w.condition)}.svg`;
  $("icon").alt = w.condition;
  $("temp").textContent = fmt(w.temperature);
  $("hi").textContent = fmt(today.maxTemp) + "°";
  $("lo").textContent = fmt(today.minTemp) + "°";
  document.title = `${fmt(w.temperature)}° ${w.city}`;
  drawChart(d);
  drawDays(d);
}

function drawDays(d) {
  const box = $("daylist");
  box.innerHTML = "";
  d.forEach((x, i) => {
    const b = document.createElement("button");
    b.className = "day" + (i === state.sel ? " on" : "");
    // today's icon follows the live condition; other days: infer from temperature spread
    const ic = i === 0 ? iconFor(state.data.weatherResponse.condition) : (x.maxTemp - x.minTemp > 9 ? "sun" : "partly-cloudy");
    b.innerHTML = `<small>${dayName(x.date, i)}</small><img src="icons/${ic}.svg" alt=""><b>${fmt(x.maxTemp)}° <span>/ ${fmt(x.minTemp)}°</span></b>`;
    b.onclick = () => {
      state.sel = i;
      $("hi").textContent = fmt(x.maxTemp) + "°";
      $("lo").textContent = fmt(x.minTemp) + "°";
      drawDays(d); drawChart(d);
    };
    box.appendChild(b);
  });
}

// smooth line path through points
function smooth(p) {
  let s = `M${p[0][0]},${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const mx = (p[i][0] + p[i + 1][0]) / 2;
    s += ` C${mx},${p[i][1]} ${mx},${p[i + 1][1]} ${p[i + 1][0]},${p[i + 1][1]}`;
  }
  return s;
}

function drawChart(d) {
  const W = 600, H = 190, padX = 40, top = 28, bot = 20;
  const all = d.flatMap(x => [x.maxTemp, x.minTemp]);
  const lo = Math.min(...all) - 2, hi = Math.max(...all) + 2;
  const X = i => d.length === 1 ? W / 2 : padX + i * (W - padX * 2) / (d.length - 1);
  const Y = v => top + (hi - v) / (hi - lo) * (H - top - bot);
  const series = k => d.map((x, i) => [X(i), Y(x[k])]);
  const mx = series("maxTemp"), av = series("avgTemp"), mn = series("minTemp");
  const line = (pts, c, w) => d.length > 1 ? `<path d="${smooth(pts)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` : "";
  let svg = `<defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8962a" stop-opacity=".55"/><stop offset="1" stop-color="#b8962a" stop-opacity="0"/></linearGradient></defs>`;
  if (d.length > 1) svg += `<path d="${smooth(mx)} L${X(d.length - 1)},${H - bot} L${X(0)},${H - bot} Z" fill="url(#fill)"/>`;
  svg += line(mx, "#ffb347", 2) + line(av, "#e6e6ea", 2.5) + line(mn, "#6db6ff", 2);
  d.forEach((x, i) => {
    const on = i === state.sel;
    svg += `<line x1="${X(i)}" x2="${X(i)}" y1="${Y(x.maxTemp)}" y2="${Y(x.minTemp)}" stroke="#555" stroke-width="${on ? 2 : 1}" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>`;
    [["maxTemp", "#ffb347", -9], ["avgTemp", "#e6e6ea", -9], ["minTemp", "#6db6ff", 16]].forEach(([k, c, dy]) => {
      svg += `<circle cx="${X(i)}" cy="${Y(x[k])}" r="${on ? 5 : 3.5}" fill="${c}"/>`;
      if (k !== "avgTemp") svg += `<text x="${X(i)}" y="${Y(x[k]) + dy}" fill="${c}" font-size="12" text-anchor="middle" font-family="Inter,sans-serif">${fmt(x[k])}°</text>`;
    });
  });
  $("chart").innerHTML = svg;
  $("chart-x").innerHTML = d.map((x, i) => `<span>${dayName(x.date, i)}</span>`).join("");
}

$("askform").addEventListener("submit", e => {
  e.preventDefault();
  load($("askcity").value.trim(), $("askdays").value);
});

$("search").addEventListener("submit", e => {
  e.preventDefault();
  const c = $("city").value.trim();
  if (c) load(c, $("days").value || 3);
});