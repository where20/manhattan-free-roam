// Downloads raw OpenStreetMap data for the play area.
// Usage: node tools/fetch-osm.mjs [--force] [--api]
// Output: data/raw/{buildings,roads,nature}.json  (© OpenStreetMap contributors, ODbL)
//
// Two ways in:
//   Overpass (the default) asks a public mirror for the three layers in one go each.
//   The OSM main API (--api, or automatically when every Overpass mirror fails) reads the
//   whole bbox instead and sorts the elements into the same three files. The public
//   Overpass mirrors go down and ban busy IPs now and then, so there is a way back.

import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { AREA } from './area.mjs';
import { fetchArea } from './osm-api.mjs';

const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.osm.ch/api/interpreter',
];

const { south, west, north, east } = AREA.bbox;
const B = `(${south},${west},${north},${east})`;

// The nature layer is asked for in pieces: one query for all of it is heavy enough that
// mirrors time out on it.
const QUERIES = {
  buildings: `
    [out:json][timeout:240][maxsize:1073741824];
    (
      way["building"]${B};
      relation["building"]${B};
      way["building:part"]${B};
      relation["building:part"]${B};
    );
    out geom;`,
  roads: `
    [out:json][timeout:240];
    way["highway"]${B};
    out geom;`,
  'nature-park': `
    [out:json][timeout:240];
    (
      way["leisure"~"^(park|garden|pitch|playground|dog_park)$"]${B};
      relation["leisure"~"^(park|garden)$"]${B};
      way["landuse"~"^(grass|forest|meadow|recreation_ground|village_green)$"]${B};
      relation["landuse"~"^(grass|forest|meadow|recreation_ground|village_green)$"]${B};
    );
    out geom;`,
  'nature-water': `
    [out:json][timeout:240];
    (
      way["natural"~"^(water|wood|scrub|coastline)$"]${B};
      relation["natural"="water"]${B};
      way["man_made"="pier"]${B};
    );
    out geom;`,
  'nature-tree': `
    [out:json][timeout:240];
    node["natural"="tree"]${B};
    out;`,
};

const LAYERS = { buildings: ['buildings'], roads: ['roads'], nature: ['nature-park', 'nature-water', 'nature-tree'] };
const force = process.argv.includes('--force');

async function alreadyThere(name) {
  if (force) return false;
  try {
    const raw = await readFile(`data/raw/${name}.json`, 'utf8');
    const json = JSON.parse(raw);
    return Array.isArray(json.elements) && json.elements.length > 0;
  } catch {
    return false;
  }
}

async function askOverpass(name, query) {
  let lastErr;
  // One try per mirror, and not a long one: a mirror that is down should not hold the
  // whole build up. If none of them answers, the main API takes over.
  for (let attempt = 0; attempt < ENDPOINTS.length; attempt++) {
    const url = ENDPOINTS[attempt];
    try {
      console.log(`${name}: requesting ${new URL(url).host} …`);
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'osm-city-prototype/0.1',
        },
        body: 'data=' + encodeURIComponent(query),
        signal: AbortSignal.timeout(60000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const json = JSON.parse(text); // a mirror that is down answers with an HTML page
      if (!Array.isArray(json.elements)) throw new Error('no elements in response');
      // Some mirrors only hold their own region and answer an empty result instead of an
      // error. An empty city is not what we are after, so treat it as a failed attempt.
      if (!json.elements.length) throw new Error('empty result (this mirror may not cover the area)');
      if (json.remark) console.log(`${name}: server remark: ${json.remark}`);
      return json.elements;
    } catch (e) {
      lastErr = e;
      console.log(`${name}: failed (${e.message}), trying the next mirror`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  throw new Error(`${name}: no mirror answered (${lastErr?.message})`);
}

// The Overpass way: one file per layer, nature assembled from its pieces.
async function fetchWithOverpass() {
  for (const [layer, queries] of Object.entries(LAYERS)) {
    if (await alreadyThere(layer)) {
      console.log(`${layer}: already downloaded, skipping`);
      continue;
    }
    const elements = [];
    for (const q of queries) elements.push(...(await askOverpass(q, QUERIES[q])));
    if (!elements.length) throw new Error(`${layer}: the mirrors came back with nothing`);
    await writeFile(`data/raw/${layer}.json`, JSON.stringify({ elements }));
    console.log(`${layer}: ${elements.length} elements`);
  }
}

// The other way: the main API reads the whole bbox, and the elements are sorted here.
async function fetchWithApi() {
  const area = await fetchArea(AREA.bbox);
  for (const layer of Object.keys(LAYERS)) {
    await writeFile(`data/raw/${layer}.json`, JSON.stringify({ elements: area[layer] }));
    console.log(`${layer}: ${area[layer].length} elements`);
  }
}

await mkdir('data/raw', { recursive: true });

if (process.argv.includes('--api')) {
  await fetchWithApi();
} else {
  try {
    await fetchWithOverpass();
  } catch (e) {
    console.log(`\nOverpass could not do it (${e.message}).`);
    console.log('Falling back to the OSM main API.\n');
    await fetchWithApi();
  }
}
