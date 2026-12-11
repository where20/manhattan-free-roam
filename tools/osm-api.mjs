// Reads raw OSM data for a bounding box from the OSM main API (api.openstreetmap.org)
// and returns it in the same shape Overpass gives it, so tools/build-city.mjs cannot tell
// the difference.
//
// The main API answers in XML for a bbox, so this turns the XML into Overpass-style elements:
// ways carry their own geometry, and relation members carry theirs too.
//
//   node     { type: 'node', id, lat, lon, tags }
//   way      { type: 'way', id, tags, geometry: [{ lat, lon }, ...] }
//   relation { type: 'relation', id, tags, members: [{ type, ref, role, geometry }] }

const API = 'https://api.openstreetmap.org/api/0.6/map';
const UA = 'osm-city-prototype/0.1 (manhattan-free-roam)';

// The API refuses a bbox that holds too many nodes, so ask for it in squares.
const TILE = 0.004; // degrees

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
function unescape(s) {
  return s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, code) => {
    if (code[0] === '#') {
      const n = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[code.toLowerCase()] ?? m;
  });
}

function attrs(text) {
  const out = {};
  for (const m of text.matchAll(/([\w:.-]+)="([^"]*)"/g)) out[m[1]] = unescape(m[2]);
  return out;
}

// The XML the API returns is machine-made and very regular, so a scanner is enough.
function parseOsmXml(xml) {
  const nodes = new Map();
  const ways = new Map();
  const relations = new Map();

  for (const m of xml.matchAll(/<node\s([^>]*?)\/>/g)) {
    const a = attrs(m[1]);
    nodes.set(Number(a.id), { type: 'node', id: Number(a.id), lat: Number(a.lat), lon: Number(a.lon), tags: {} });
  }
  for (const m of xml.matchAll(/<node\s([^>]*?)>([\s\S]*?)<\/node>/g)) {
    const a = attrs(m[1]);
    const tags = {};
    for (const t of m[2].matchAll(/<tag\s([^>]*?)\/>/g)) {
      const ta = attrs(t[1]);
      if (ta.k != null) tags[ta.k] = ta.v;
    }
    nodes.set(Number(a.id), { type: 'node', id: Number(a.id), lat: Number(a.lat), lon: Number(a.lon), tags });
  }
  for (const m of xml.matchAll(/<way\s([^>]*?)>([\s\S]*?)<\/way>/g)) {
    const a = attrs(m[1]);
    const tags = {};
    const refs = [];
    for (const t of m[2].matchAll(/<tag\s([^>]*?)\/>/g)) {
      const ta = attrs(t[1]);
      if (ta.k != null) tags[ta.k] = ta.v;
    }
    for (const n of m[2].matchAll(/<nd\s([^>]*?)\/>/g)) refs.push(Number(attrs(n[1]).ref));
    ways.set(Number(a.id), { type: 'way', id: Number(a.id), tags, refs });
  }
  for (const m of xml.matchAll(/<relation\s([^>]*?)>([\s\S]*?)<\/relation>/g)) {
    const a = attrs(m[1]);
    const tags = {};
    const members = [];
    for (const t of m[2].matchAll(/<tag\s([^>]*?)\/>/g)) {
      const ta = attrs(t[1]);
      if (ta.k != null) tags[ta.k] = ta.v;
    }
    for (const n of m[2].matchAll(/<member\s([^>]*?)\/>/g)) {
      const ma = attrs(n[1]);
      members.push({ type: ma.type, ref: Number(ma.ref), role: ma.role || '' });
    }
    relations.set(Number(a.id), { type: 'relation', id: Number(a.id), tags, members });
  }
  return { nodes, ways, relations };
}

async function fetchTile(bbox, depth = 0) {
  const [w, s, e, n] = bbox;
  const url = `${API}?bbox=${w},${s},${e},${n}`;
  // The API refuses a bbox that holds too many nodes, so ask for it in squares.
  for (let attempt = 0; attempt < 4; attempt++) {
    let res;
    try {
      res = await fetch(url, {
        headers: { 'User-Agent': UA },
        signal: AbortSignal.timeout(180000),
      });
    } catch (err) {
      if (attempt === 3) throw err;
      console.log(`    tile ${w},${s},${e},${n}: ${err.message}, trying again`);
      await sleep(2500 * (attempt + 1));
      continue;
    }
    if (res.ok) return await res.text();
    const body = await res.text();
    // 400 = the bbox is too big, 509 = the bandwidth is spent, 429 = too many requests
    if (depth < 4 && [400, 429, 509].includes(res.status)) {
      const dw = (e - w) / 2, dn = (n - s) / 2;
      console.log(`    tile ${w},${s},${e},${n}: HTTP ${res.status}, splitting it up`);
      const parts = await Promise.all([
        fetchTile([w, s, w + dw, s + dn], depth + 1),
        fetchTile([w + dw, s, e, s + dn], depth + 1),
        fetchTile([w, s + dn, w + dw, n], depth + 1),
        fetchTile([w + dw, s + dn, e, n], depth + 1),
      ]);
      return parts.join('');
    }
    if (res.status >= 500 && attempt < 3) {
      console.log(`    tile ${w},${s},${e},${n}: HTTP ${res.status}, trying again`);
      await sleep(2500 * (attempt + 1));
      continue;
    }
    throw new Error(`HTTP ${res.status}: ${body.slice(0, 160)}`);
  }
  throw new Error(`tile ${w},${s},${e},${n}: the API did not answer`);
}

// Fetches the whole bbox and returns { buildings, roads, nature } element arrays.
export async function fetchArea({ south, west, north, east }) {
  const tiles = [];
  for (let lat = south; lat < north; lat += TILE) {
    for (let lon = west; lon < east; lon += TILE) {
      tiles.push([lon, lat, Math.min(lon + TILE, east), Math.min(lat + TILE, north)]);
    }
  }
  console.log(`OSM API: ${tiles.length} tiles`);

  const nodes = new Map();
  const ways = new Map();
  const relations = new Map();
  let done = 0;
  for (const t of tiles) {
    const xml = await fetchTile(t);
    const part = parseOsmXml(xml);
    for (const [k, v] of part.nodes) nodes.set(k, v);
    for (const [k, v] of part.ways) ways.set(k, v);
    for (const [k, v] of part.relations) relations.set(k, v);
    done++;
    console.log(`  tile ${done}/${tiles.length} — nodes ${nodes.size}, ways ${ways.size}, relations ${relations.size}`);
    await sleep(1100); // the API is a shared resource; do not hammer it
  }

  const geoOf = (way) => way.refs.map((r) => nodes.get(r)).filter(Boolean).map((n) => ({ lat: n.lat, lon: n.lon }));
  const wayElements = [];
  for (const w of ways.values()) {
    const geometry = geoOf(w);
    if (geometry.length < 2) continue;
    wayElements.push({ type: 'way', id: w.id, tags: w.tags, geometry });
  }
  const relationElements = [];
  for (const r of relations.values()) {
    const members = r.members.map((m) => {
      if (m.type !== 'way') return { type: m.type, ref: m.ref, role: m.role };
      const w = ways.get(m.ref);
      return { type: 'way', ref: m.ref, role: m.role, geometry: w ? geoOf(w) : [] };
    });
    relationElements.push({ type: 'relation', id: r.id, tags: r.tags, members });
  }
  const nodeElements = [...nodes.values()];

  const has = (tags, ...keys) => keys.some((k) => tags[k] != null);
  const isBuilding = (el) => has(el.tags || {}, 'building', 'building:part');
  const isRoad = (el) => el.type === 'way' && has(el.tags || {}, 'highway');
  const isNatureArea = (el) => {
    if (el.type === 'node') return false;
    const t = el.tags || {};
    if (t.leisure && /^(park|garden|pitch|playground|dog_park)$/.test(t.leisure)) return true;
    if (t.landuse && /^(grass|forest|meadow|recreation_ground|village_green)$/.test(t.landuse)) return true;
    if (t.natural && /^(water|wood|scrub|coastline)$/.test(t.natural)) return true;
    if (t.man_made === 'pier') return true;
    return false;
  };
  const isTree = (el) => el.type === 'node' && (el.tags || {}).natural === 'tree';

  return {
    buildings: [...wayElements, ...relationElements].filter(isBuilding),
    roads: wayElements.filter(isRoad),
    nature: [...wayElements, ...relationElements].filter(isNatureArea).concat(nodeElements.filter(isTree)),
  };
}
