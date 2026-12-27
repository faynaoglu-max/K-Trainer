'use strict';
/* ---------- Übungen: Name, Hinweis, Wiederholungen, mit Kettlebell? ---------- */
const UEB = [
  ['rows', 'Rows', 'Rudern, Rücken gerade', 5, true],
  ['cleans', 'Cleans', 'Umsetzen an die Schulter', 5, true],
  ['swings', 'Swings', 'Schwung aus der Hüfte', 5, true],
  ['squats', 'Goblet Squats', 'Kniebeuge, Kugel vor der Brust', 5, true],
  ['curls', 'Bicep Curls', 'Ellbogen am Körper', 5, true],
  ['triceps', 'Tricep Extensions', 'Über Kopf strecken', 5, true],
  ['pullovers', 'Pullovers', 'Im Liegen über den Kopf', 5, true],
  ['halos', 'Alternating Halos', 'Um den Kopf, Seite wechseln', 10, true],
  ['pushups', 'Push-ups', 'Liegestütze', 10, false],
].map(([id, name, tipp, reps, kb]) => ({ id, name, tipp, reps, kb }));
const TECHNIK = {
  rows: ['Oberkörper vorbeugen, Rücken gerade', 'Ellbogen nah am Körper nach hinten ziehen', 'Langsam ablassen'],
  cleans: ['Schwung kommt aus der Hüfte, nicht aus dem Arm', 'Kugel nah am Körper führen', 'Weich am Unterarm ablegen, Handgelenk gerade'],
  swings: ['Hüfte nach hinten schieben, nicht in die Knie gehen', 'Hüfte kräftig strecken, Arme bleiben locker', 'Höchstens bis Schulterhöhe'],
  squats: ['Kugel dicht vor der Brust halten', 'Fersen bleiben am Boden', 'Knie zeigen in Richtung der Zehen'],
  curls: ['Ellbogen bleiben am Körper', 'Kein Schwung aus dem Rücken', 'Langsam ablassen'],
  triceps: ['Oberarme bleiben neben dem Kopf', 'Nur die Unterarme bewegen', 'Bauch anspannen, kein Hohlkreuz'],
  pullovers: ['Auf dem Rücken liegen, Füße aufstellen', 'Unterer Rücken bleibt am Boden', 'Nur so weit nach hinten, wie es angenehm ist'],
  halos: ['Kugel eng um den Kopf führen', 'Kopf und Rumpf bleiben ruhig', 'Nach jeder Runde die Richtung wechseln'],
  pushups: ['Körper bildet eine gerade Linie', 'Ellbogen schräg nach hinten', 'Zu schwer? Knie ablegen'],
};
const KG = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 48];
// Farben wie bei Wettkampf-Kettlebells
const farbe = kg => kg < 8 ? '#cdd1d4' : kg < 12 ? '#f79abf' : kg < 16 ? '#79b8f7' : kg < 20 ? '#ffd02e' : kg < 24 ? '#bda2f5' : kg < 28 ? '#74d186' : kg < 32 ? '#ffa24a' : kg < 36 ? '#ff8172' : '#b9bec3';
const GEFUEHL = ['Leicht', 'Genau richtig', 'Hart'], TAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

/* ---------- Speicher ---------- */
const KEY = 'kettlebell-trainer-v1';
const leer = () => ({ kg: 16, runden: 5, min: 120, max: 180, ton: true, reps: {}, eigen: {}, wochentage: [], plan: {}, saetze: [], lauf: null });
const ganz = (x, a, b, sonst) => Number.isFinite(+x) && x !== null && x !== '' ? Math.min(b, Math.max(a, Math.round(+x))) : sonst;
const gew = (x, sonst) => Number.isFinite(+x) && +x > 0 && +x <= 200 ? Math.round(+x * 10) / 10 : sonst;
const istTag = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s);
function pruefeSatz(s) {        // nur bekannte Felder übernehmen, auch bei geladenen Dateien
  if (!s || !istTag(s.tag) || !Array.isArray(s.runden)) return null;
  const runden = s.runden.slice(0, 50).map(r => Object.fromEntries(UEB.map(u => [u.id, ganz(r?.[u.id], 0, 999, 0)])));
  return runden.length ? { id: String(s.id || Math.random()).slice(0, 40), tag: s.tag, zeit: ganz(s.zeit, 0, 9e15, 0), dauer: ganz(s.dauer, 0, 86400, 0), kg: gew(s.kg, 16),
    gewichte: Object.fromEntries(UEB.filter(u => u.kb).map(u => [u.id, gew(s.gewichte?.[u.id], gew(s.kg, 16))])), runden,
    gefuehl: GEFUEHL[s.gefuehl] ? +s.gefuehl : null, notiz: String(s.notiz || '').slice(0, 500) } : null;
}
function lade(o) {
  const n = leer();
  if (!o || typeof o !== 'object') return n;
  n.kg = gew(o.kg, 16); n.runden = ganz(o.runden, 1, 20, 5); n.min = ganz(o.min, 0, 900, 120); n.max = Math.max(n.min, ganz(o.max, 0, 900, 180)); n.ton = o.ton !== false;
  for (const u of UEB) { if (o.reps?.[u.id] != null) n.reps[u.id] = ganz(o.reps[u.id], 0, 100, u.reps); if (u.kb && gew(o.eigen?.[u.id], 0)) n.eigen[u.id] = gew(o.eigen[u.id]); }
  n.wochentage = [0, 1, 2, 3, 4, 5, 6].filter(i => Array.isArray(o.wochentage) && o.wochentage.includes(i));
  for (const k in o.plan || {}) if (istTag(k)) n.plan[k] = !!o.plan[k];
  n.saetze = (Array.isArray(o.saetze) ? o.saetze : []).map(pruefeSatz).filter(Boolean);
  if (o.lauf?.start && Array.isArray(o.lauf.runden) && o.lauf.jetzt && o.lauf.gewichte) n.lauf = o.lauf;
  return n;
}
let S; try { S = lade(JSON.parse(localStorage.getItem(KEY))); } catch { S = leer(); }
let fehler = '';
function speichere() { try { localStorage.setItem(KEY, JSON.stringify(S)); fehler = ''; } catch { fehler = 'Speichern nicht möglich. Der private Modus ist an oder der Speicher ist voll.'; } }

/* ---------- Helfer ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const zahl = x => Number(x).toLocaleString('de-DE', { maximumFractionDigits: 1 });
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const datum = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const heute = () => iso(new Date());
const plus = (s, n) => { const d = datum(s); d.setDate(d.getDate() + n); return iso(d); };
const montag = s => plus(s, -((datum(s).getDay() + 6) % 7));
const uhr = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const lang = s => datum(s).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
const reps = u => S.reps[u.id] ?? u.reps;
const kgVon = u => S.eigen[u.id] ?? S.kg;
const sollReps = () => Object.fromEntries(UEB.map(u => [u.id, reps(u)]));
const volumen = s => s.runden.reduce((a, r) => a + UEB.reduce((b, u) => b + (u.kb ? r[u.id] * s.gewichte[u.id] : 0), 0), 0);
const wdh = s => s.runden.reduce((a, r) => a + UEB.reduce((b, u) => b + r[u.id], 0), 0);
const geplant = t => S.plan[t] ?? S.wochentage.includes((datum(t).getDay() + 6) % 7);
const amTag = t => S.saetze.filter(s => s.tag === t).sort((a, b) => a.zeit - b.zeit);
const gewText = s => { const w = [...new Set(Object.values(s.gewichte))].sort((a, b) => a - b); return w.length > 1 ? `${zahl(w[0])} bis ${zahl(w.at(-1))} kg` : `${zahl(w[0])} kg`; };
const kugel = (kg, text = true, leerForm = false) => { const f = leerForm ? 'none' : text ? '#17181a' : farbe(kg), l = leerForm ? 'var(--leise)' : f, b = leerForm ? 5 : 13;
  return `<svg class="${text ? 'kugel' : ''}" viewBox="0 0 100 112" aria-hidden="true"><path d="M27 46C17 20 28 9 50 9S83 20 73 46" fill="none" stroke="${l}" stroke-width="${b}" ${leerForm ? 'stroke-dasharray="8 6"' : ''}/><path d="M31 106A39 39 0 1 1 69 106Z" fill="${f}" stroke="${l}" stroke-width="${leerForm ? 5 : 0}" ${leerForm ? 'stroke-dasharray="8 6"' : ''}/>${text ? `<text x="50" y="82">${zahl(kg)}</text>` : ''}</svg>`; };

/* ---------- Ton und Bildschirm ---------- */
let ac, wach;
function tonAn() { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { } }
function piep(folge) { if (!S.ton || !ac) return; let t = ac.currentTime; for (const [hz, s] of folge) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz; g.gain.value = .3; o.connect(g).connect(ac.destination); o.start(t); o.stop(t + s); t += s + .08; } navigator.vibrate?.(200); }
async function wachbleiben(an) { try { if (an && !document.hidden) wach = await navigator.wakeLock?.request('screen'); else { await wach?.release(); wach = null; } } catch { } }

/* ---------- Ansichten ---------- */
let tab = 'training', monat = heute().slice(0, 7), tag = heute(), nachtrag = false, sicher = '', entwurf = null, meldung = '';
const V = {
  training() {
    if (entwurf) return V.fertig();
    const L = S.lauf;
    if (!L) {
      const t = heute(), da = amTag(t).length;
      return `<header class="feld"><div class="start"><div><h1>${da ? 'Heute schon trainiert' : geplant(t) ? 'Heute ist Trainingstag' : 'Bereit für die Kettlebell?'}</h1><p>${S.runden} ${S.runden === 1 ? 'Runde' : 'Runden'}, dazwischen ${pausentext()} Pause</p></div>${kugel(S.kg)}</div></header>
      <div class="inhalt">${warnung()}<div><h2>Gewicht heute</h2><div class="kgwahl" role="group" aria-label="Gewicht in Kilogramm">${[...new Set([...KG, S.kg])].sort((a, b) => a - b).map(k => `<button data-act="kg" data-v="${k}" aria-pressed="${k === S.kg}" aria-label="${zahl(k)} Kilogramm" style="background:${farbe(k)}">${zahl(k)}</button>`).join('')}</div></div>
      <button class="haupt" data-act="los">Training starten</button>
      <div><h2>Eine Runde</h2><ul class="plan fig-l">${UEB.map(u => `<li>${zeig(u)}<span><strong>${u.name}</strong><small>${u.tipp}</small></span><span class="menge"><b>${reps(u)}×</b><br><small>${u.kb ? zahl(kgVon(u)) + ' kg' : ''}</small></span></li>`).join('')}</ul></div>
      <p class="leise">Wärm dich vorher ein paar Minuten auf. Brich bei Schmerzen ab.</p></div>`;
    }
    const n = L.runden.length, leiste = `<div class="runden" role="img" aria-label="${n} von ${L.ziel} Runden geschafft">${Array.from({ length: Math.max(L.ziel, n + 1) }, (_, i) => i < L.ziel || i <= n ? `<i class="${i < n ? 'ok' : i === n && !L.pause ? 'jetzt' : ''}"></i>` : '').slice(0, Math.max(L.ziel, n)).join('')}</div>`;
    if (L.pause) return `<header class="feld pause"><p id="ptext"></p><b id="puhr" role="timer"></b><div class="pbalken"><i id="pbalken"></i></div>${leiste}</header>
      <div class="inhalt">${warnung()}<button class="haupt" data-act="weiter">Runde ${n + 1} starten</button>${ende()}</div>`;
    return `<header class="feld"><h1>Runde ${n + 1} von ${L.ziel}</h1><p id="dauer"></p>${leiste}</header>
      <div class="inhalt">${warnung()}<ul class="plan fig-l">${UEB.map(u => `<li>${zeig(u)}<span><strong>${u.name}</strong><small>${u.kb ? zahl(L.gewichte[u.id]) + ' kg' : 'Körpergewicht'}</small></span><span class="zaehl"><button data-act="r" data-id="${u.id}" data-v="-1" aria-label="${u.name}: eine weniger">−</button><b>${L.jetzt[u.id]}×</b><button data-act="r" data-id="${u.id}" data-v="1" aria-label="${u.name}: eine mehr">+</button></span></li>`).join('')}</ul>
      <button class="haupt fest" data-act="runde">Runde geschafft</button>${ende()}</div>`;
  },
  fertig() {
    const s = entwurf;
    return `<header class="feld"><div class="start"><div><h1>${s.runden.length >= S.runden ? 'Geschafft!' : 'Gut gemacht'}</h1><p>${s.runden.length} ${s.runden.length === 1 ? 'Runde' : 'Runden'} in ${Math.max(1, Math.round(s.dauer / 60))} Minuten</p></div>${kugel(s.kg)}</div></header>
      <div class="inhalt">${warnung()}<div class="zahlen"><div><b>${zahl(Math.round(volumen(s)))}</b>kg bewegt</div><div><b>${wdh(s)}</b>Wiederholungen</div></div>
      <div><h2>Wie war es?</h2><div class="drei" style="margin-top:8px">${GEFUEHL.map((g, i) => `<button data-act="gef" data-v="${i}" class="${s.gefuehl === i ? 'an' : ''}" aria-pressed="${s.gefuehl === i}">${g}</button>`).join('')}</div></div>
      <label>Notiz<textarea id="notiz" rows="2" maxlength="500" placeholder="optional">${esc(s.notiz)}</textarea></label>
      <button class="haupt" data-act="sichern">Training speichern</button>${knopf('verwerfen', 'Verwerfen', 'Wirklich verwerfen?')}</div>`;
  },
  kalender() {
    const [y, m] = monat.split('-').map(Number), erster = `${monat}-01`, vor = (datum(erster).getDay() + 6) % 7, tage = new Date(y, m, 0).getDate(), h = heute();
    const imMonat = new Set(S.saetze.filter(s => s.tag.startsWith(monat)).map(s => s.tag)).size;
    const zellen = Array.from({ length: tage }, (_, i) => {
      const t = `${monat}-${String(i + 1).padStart(2, '0')}`, s = amTag(t), p = !s.length && t >= h && geplant(t);
      return `<button data-act="tag" data-v="${t}" class="${s.length ? 'da' : ''} ${t === h ? 'heute' : ''}" aria-pressed="${t === tag}" aria-label="${lang(t)}${s.length ? ', trainiert' : p ? ', geplant' : ''}">${s.length ? kugel(s.at(-1).kg, false) : p ? kugel(0, false, true) : ''}<em>${i + 1}</em></button>`;
    }).join('');
    const s = amTag(tag);
    return `<header class="feld"><div class="kalkopf"><button data-act="monat" data-v="-1" aria-label="Vorheriger Monat">‹</button><div><h1 style="font-size:28px">${datum(erster).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</h1><p>${imMonat} ${imMonat === 1 ? 'Trainingstag' : 'Trainingstage'}</p></div><button data-act="monat" data-v="1" aria-label="Nächster Monat">›</button></div></header>
      <div class="inhalt">${warnung()}<div class="kal">${TAGE.map(t => `<span>${t}</span>`).join('')}${'<div></div>'.repeat(vor)}${zellen}</div>
      <p class="leise">Volle Kugel: trainiert, Farbe nach Gewicht. Gestrichelte Kugel: geplant.</p>
      <div class="karte"><h2>${lang(tag)}</h2>${s.map(details).join('') || `<p class="leise">${tag >= h && geplant(tag) ? 'Training geplant.' : tag > h ? 'Noch nichts geplant.' : 'Kein Training eingetragen.'}</p>`}
      ${tag >= h && !s.length ? `<button data-act="planen">${geplant(tag) ? 'Planung entfernen' : 'Training planen'}</button>` : ''}
      ${tag <= h ? nachtrag ? `<div class="zwei"><label>Runden<input id="nr" type="number" inputmode="numeric" min="1" max="20" value="${S.runden}"></label><label>Gewicht (kg)<input id="nk" type="text" inputmode="decimal" value="${zahl(S.kg)}"></label></div><button class="haupt" data-act="eintragen">Eintragen</button><button data-act="nachtrag">Abbrechen</button>` : '<button data-act="nachtrag">Training nachtragen</button>' : ''}</div></div>`;
  },
  fortschritt() {
    const A = [...S.saetze].sort((a, b) => a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : a.zeit - b.zeit);
    if (!A.length) return `<header class="feld"><h1>Fortschritt</h1></header><div class="inhalt">${warnung()}<p>Noch keine Trainings gespeichert. Nach dem ersten siehst du hier, wie du dich steigerst.</p></div>`;
    const w0 = montag(heute()), wochen = new Set(A.map(s => montag(s.tag))); let serie = 0, w = wochen.has(w0) ? w0 : plus(w0, -7); while (wochen.has(w)) { serie++; w = plus(w, -7); }
    const woche = new Set(A.filter(s => montag(s.tag) === w0).map(s => s.tag)).size, L = A.slice(-10), v = L.map(volumen), max = Math.max(...v, 1), best = A.reduce((a, b) => volumen(b) > volumen(a) ? b : a);
    return `<header class="feld"><h1>${A.length} ${A.length === 1 ? 'Training' : 'Trainings'}</h1><p>seit ${datum(A[0].tag).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}</p></header>
      <div class="inhalt">${warnung()}<div class="zahlen"><div><b>${woche}</b>${woche === 1 ? 'Trainingstag' : 'Trainingstage'} diese Woche</div><div><b>${serie}</b>${serie === 1 ? 'Woche' : 'Wochen'} in Folge</div><div><b>${zahl(Math.round(A.reduce((a, s) => a + volumen(s), 0) / 100) / 10)}</b>Tonnen insgesamt</div><div><b>${zahl(Math.max(...A.flatMap(s => Object.values(s.gewichte))))}</b>kg schwerste Kugel</div></div>
      <div><h2>Bewegtes Gewicht je Training</h2><p class="leise">Kilogramm ohne Push-ups, die letzten ${L.length}. Bestwert: ${zahl(Math.round(volumen(best)))} kg am ${datum(best.tag).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' })}</p>
      <div class="balken" style="margin-top:12px">${L.map((s, i) => `<div>${Math.round(v[i])}<i style="height:${Math.max(3, v[i] / max * 78)}%;background:${farbe(s.kg)}"></i></div>`).join('')}</div><div class="balken" style="height:auto;border:0">${L.map(s => `<div style="height:auto">${datum(s.tag).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' })}</div>`).join('')}</div></div>
      <div><h2>Je Übung</h2>${UEB.map(u => { const g = A.reduce((a, s) => a + s.runden.reduce((b, r) => b + r[u.id], 0), 0), e = A[0].gewichte[u.id], j = A.at(-1).gewichte[u.id]; return `<div class="zeile"><strong>${u.name}</strong><b>${zahl(g)} Wdh.</b>${u.kb ? `<span class="leise">${e === j ? `${zahl(j)} kg` : `von ${zahl(e)} auf ${zahl(j)} kg`}</span>` : '<span class="leise">Körpergewicht</span>'}</div>`; }).join('')}</div></div>`;
  },
  plan() {
    const st = (act, id, wert, name) => `<span class="step"><button data-act="${act}" data-id="${id}" data-v="-1" aria-label="${name} verringern">−</button><button data-act="${act}" data-id="${id}" data-v="1" aria-label="${name} erhöhen">+</button></span>`;
    return `<header class="feld"><h1>Dein Plan</h1><p>Änderungen gelten ab dem nächsten Training.</p></header><div class="inhalt">${warnung()}
      <div><h2>Feste Trainingstage</h2><p class="leise">Sie erscheinen im Kalender als geplant.</p><div class="tage" style="margin-top:8px">${TAGE.map((t, i) => `<button data-act="wt" data-v="${i}" class="${S.wochentage.includes(i) ? 'an' : ''}" aria-pressed="${S.wochentage.includes(i)}">${t}</button>`).join('')}</div></div>
      <div><h2>Ablauf</h2><ul class="plan"><li><b>${S.runden}</b><strong>Runden</strong>${st('zahl', 'runden', S.runden, 'Runden')}</li><li><b>${uhr(S.min)}</b><span><strong>Pause mindestens</strong><small>erster Ton</small></span>${st('zahl', 'min', S.min, 'Mindestpause')}</li><li><b>${uhr(S.max)}</b><span><strong>Pause höchstens</strong><small>zweiter Ton</small></span>${st('zahl', 'max', S.max, 'Höchstpause')}</li></ul></div>
      <div><h2>Wiederholungen und Gewicht</h2><p class="leise">Ohne eigenes Gewicht zählt das, was du beim Start wählst.</p><ul class="plan">${UEB.map(u => `<li><b>${reps(u)}×</b><span><strong>${u.name}</strong>${u.kb ? `<select data-eigen="${u.id}" aria-label="Eigenes Gewicht für ${u.name}" style="margin-top:6px"><option value="">wie beim Start</option>${[...new Set([...KG, ...(S.eigen[u.id] ? [S.eigen[u.id]] : [])])].sort((a, b) => a - b).map(k => `<option value="${k}" ${S.eigen[u.id] === k ? 'selected' : ''}>${zahl(k)} kg</option>`).join('')}</select>` : ''}</span>${st('soll', u.id, 0, u.name)}</li>`).join('')}</ul></div>
      <button data-act="ton" class="${S.ton ? 'an' : ''}" aria-pressed="${S.ton}">Töne in der Pause: ${S.ton ? 'an' : 'aus'}</button>
      <div class="karte"><h2>Daten sichern</h2><p class="leise">Alles liegt nur auf diesem Gerät. Sichere es ab und zu als Datei.</p><div class="zwei"><button data-act="export">Sichern</button><button data-act="import">Laden</button></div><p role="status">${esc(meldung)}</p></div></div>`;
  },
};
const zeig = u => `<button class="zeig" data-act="gross" data-id="${u.id}" aria-label="${u.name} groß zeigen">${FIG.bild(u.id)}</button>`;
const pausentext = () => S.min === S.max ? `${uhr(S.min)} min` : `${uhr(S.min)} bis ${uhr(S.max)} min`;
const warnung = () => fehler ? `<p class="fehler" role="alert">${fehler}</p>` : '';
const knopf = (act, text, frage, v = '') => `<button class="text breit" data-act="${act}" data-v="${v}" data-frage="1">${sicher === act + v ? frage : text}</button>`;
const ende = () => S.lauf.runden.length ? '<button class="breit" data-act="beenden">Training beenden</button>' : knopf('abbruch', 'Abbrechen', 'Wirklich abbrechen?');
const details = s => `<div><div class="zeile"><strong>${s.runden.length} ${s.runden.length === 1 ? 'Runde' : 'Runden'} mit ${gewText(s)}</strong><b>${zahl(Math.round(volumen(s)))} kg</b><span class="leise">${[wdh(s) + ' Wiederholungen', s.dauer ? Math.max(1, Math.round(s.dauer / 60)) + ' min' : '', GEFUEHL[s.gefuehl] || ''].filter(Boolean).join(', ')}</span></div>${s.notiz ? `<p style="margin-top:8px">${esc(s.notiz)}</p>` : ''}${knopf('loeschen', 'Löschen', 'Wirklich löschen?', esc(s.id))}</div>`;

function zeichne(oben) {
  const f = farbe(entwurf?.kg ?? S.lauf?.kg ?? S.kg);
  document.documentElement.style.setProperty('--kb', f); $('meta[name=theme-color]').content = f;
  const alt = $('.kgwahl')?.scrollLeft, fokus = document.activeElement?.dataset;
  const wahl = fokus?.act ? `[data-act="${fokus.act}"]${fokus.v !== undefined ? `[data-v="${CSS.escape(fokus.v)}"]` : ''}${fokus.id ? `[data-id="${fokus.id}"]` : ''}` : '';
  $('#app').innerHTML = V[tab]();
  document.querySelectorAll('nav button').forEach(b => b.dataset.v === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  const k = $('.kgwahl'); if (k) { if (alt != null) k.scrollLeft = alt; else { const b = k.querySelector('[aria-pressed=true]'); k.scrollLeft = b.offsetLeft - k.clientWidth / 2 + 29; } }
  if (wahl) $('#app').querySelector(wahl)?.focus({ preventScroll: true });
  if (oben) scrollTo(0, 0);
  FIG.suche();
  takt();
}
let gemeldet = 0;
function takt() {
  const L = S.lauf; if (!L) return;
  if (L.pause) {
    const s = (Date.now() - L.pause) / 1000, stufe = s >= S.max ? 2 : s >= S.min ? 1 : 0;
    if (stufe > gemeldet) { gemeldet = stufe; if (s - (stufe === 2 ? S.max : S.min) < 5) piep(stufe === 2 ? [[1100, .5]] : [[800, .15], [800, .15]]); }
    if ($('#puhr')) {
      $('#puhr').textContent = uhr(Math.ceil(stufe === 0 ? S.min - s : stufe === 1 ? S.max - s : 0));
      $('#ptext').textContent = ['Pause', 'Du kannst weitermachen, spätestens in', 'Weiter geht’s'][stufe];
      $('#pbalken').style.width = Math.min(100, s / Math.max(1, S.max) * 100) + '%';
    }
  } else if ($('#dauer')) $('#dauer').textContent = `Seit ${uhr((Date.now() - L.start) / 1000)} min`;
}
setInterval(takt, 250);

/* ---------- Aktionen ---------- */
const A = {
  tab(v) { tab = v; nachtrag = false; meldung = ''; if (v === 'kalender') { tag = heute(); monat = tag.slice(0, 7); } return true; },
  gross(v, id) { const u = UEB.find(x => x.id === id), d = $('#gross'); d.innerHTML = `${FIG.bild(id)}<h2 id="gname">${u.name}</h2><ul>${TECHNIK[id].map(t => `<li>${t}</li>`).join('')}</ul><button class="haupt" data-act="zu">Schließen</button>`; d.showModal(); },
  zu() { $('#gross').close(); $('#gross').innerHTML = ''; },
  kg(v) { S.kg = +v; },
  los() { tonAn(); wachbleiben(true); S.lauf = { start: Date.now(), kg: S.kg, ziel: S.runden, gewichte: Object.fromEntries(UEB.filter(u => u.kb).map(u => [u.id, kgVon(u)])), soll: sollReps(), jetzt: sollReps(), runden: [], pause: 0 }; return true; },
  r(v, id) { S.lauf.jetzt[id] = Math.min(999, Math.max(0, S.lauf.jetzt[id] + +v)); },
  runde() { tonAn(); const L = S.lauf; L.runden.push(L.jetzt); L.jetzt = { ...L.soll }; if (L.runden.length >= L.ziel) return A.beenden(); L.pause = Date.now(); gemeldet = 0; return true; },
  weiter() { S.lauf.pause = 0; return true; },
  beenden() { const L = S.lauf; entwurf = { id: L.start.toString(36), tag: iso(new Date(L.start)), zeit: L.start, dauer: Math.round(((L.pause || Date.now()) - L.start) / 1000), kg: L.kg, gewichte: L.gewichte, runden: L.runden, gefuehl: null, notiz: '' }; S.lauf.fertig = entwurf; wachbleiben(false); return true; },
  abbruch() { S.lauf = null; wachbleiben(false); return true; },
  gef(v) { entwurf.notiz = $('#notiz').value; entwurf.gefuehl = +v; },
  sichern() { entwurf.notiz = $('#notiz').value.trim(); S.saetze.push(entwurf); tag = entwurf.tag; monat = tag.slice(0, 7); entwurf = null; S.lauf = null; tab = 'kalender'; navigator.storage?.persist?.(); return true; },
  verwerfen() { entwurf = null; S.lauf = null; return true; },
  monat(v) { const d = datum(monat + '-01'); d.setMonth(d.getMonth() + +v); monat = iso(d).slice(0, 7); tag = heute().startsWith(monat) ? heute() : monat + '-01'; nachtrag = false; },
  tag(v) { tag = v; nachtrag = false; },
  planen() { S.plan[tag] = !geplant(tag); },
  nachtrag() { nachtrag = !nachtrag; },
  eintragen() { const n = ganz($('#nr').value, 1, 20, S.runden), k = gew($('#nk').value.replace(',', '.'), S.kg); S.saetze.push({ id: Date.now().toString(36), tag, zeit: Date.now(), dauer: 0, kg: k, gewichte: Object.fromEntries(UEB.filter(u => u.kb).map(u => [u.id, S.eigen[u.id] ?? k])), runden: Array.from({ length: n }, sollReps), gefuehl: null, notiz: '' }); nachtrag = false; },
  loeschen(v) { S.saetze = S.saetze.filter(s => s.id !== v); },
  wt(v) { v = +v; S.wochentage = S.wochentage.includes(v) ? S.wochentage.filter(x => x !== v) : [...S.wochentage, v]; for (const k in S.plan) if (k >= heute() && (datum(k).getDay() + 6) % 7 === v) delete S.plan[k]; },
  zahl(v, id) { if (id === 'runden') S.runden = Math.min(20, Math.max(1, S.runden + +v)); else { S[id] = Math.min(900, Math.max(0, S[id] + 15 * v)); if (id === 'min') S.max = Math.max(S.max, S.min); else S.min = Math.min(S.min, S.max); } },
  soll(v, id) { const u = UEB.find(x => x.id === id); S.reps[id] = Math.min(100, Math.max(0, reps(u) + +v)); },
  ton() { S.ton = !S.ton; tonAn(); if (S.ton) piep([[800, .15]]); },
  async export() {
    const f = new File([JSON.stringify({ ...S, lauf: null })], `kettlebell-${heute()}.json`, { type: 'application/json' });
    if (/iPhone|iPad|Android/.test(navigator.userAgent) && navigator.canShare?.({ files: [f] })) try { return void await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
  },
  import() { $('#datei').click(); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const { act, v, id, frage } = b.dataset;
  if (frage && sicher !== act + v) { sicher = act + v; if ($('#notiz')) entwurf.notiz = $('#notiz').value; return zeichne(); }
  sicher = '';
  if ($('#notiz') && entwurf) entwurf.notiz = $('#notiz').value;
  const oben = A[act](v, id); speichere(); zeichne(oben === true);
});
document.addEventListener('change', async e => {
  if (e.target.dataset.eigen) { const w = +e.target.value; if (w) S.eigen[e.target.dataset.eigen] = w; else delete S.eigen[e.target.dataset.eigen]; speichere(); }
  if (e.target.id === 'datei') {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const o = JSON.parse(await f.text()); if (!Array.isArray(o.saetze)) throw 0;
      const n = lade(o), ids = new Set(S.saetze.map(s => s.id)), neu = n.saetze.filter(s => !ids.has(s.id));
      S = { ...n, lauf: S.lauf, saetze: [...S.saetze, ...neu] }; meldung = `Geladen: ${neu.length} neue Trainings und dein Plan.`;
    } catch { meldung = 'Diese Datei ist keine Sicherung aus dieser App.'; }
    speichere(); zeichne();
  }
});
document.addEventListener('input', e => { if (e.target.id === 'notiz') { entwurf.notiz = e.target.value; speichere(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (S.lauf && !entwurf) wachbleiben(true); ac?.resume?.(); zeichne(); } });
if (S.lauf?.fertig) entwurf = S.lauf.fertig;
if (S.lauf?.pause) { const s = (Date.now() - S.lauf.pause) / 1000; gemeldet = s >= S.max ? 2 : s >= S.min ? 1 : 0; }
zeichne();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
