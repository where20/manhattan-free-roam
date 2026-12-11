// The play area. Change the bbox (and spawn point) to build a different city or district,
// then re-run:  npm run data
//
// `profile` picks the city-specific parts: the landmark list (tools/landmarks.mjs), the far
// field around the map (src/surroundings-*.js) and the screens in the middle of town.
export const AREA = {
  name: '广州珠江新城',
  // the short name the interface shows
  label: '广州',
  profile: 'guangzhou',
  // a few place names for the search box
  hint: '广州塔、花城广场、周大福金融中心',
  // Canton Tower in the south, the CBD (West Tower, East Tower, the library) in the middle,
  // Tianhe Park in the north.
  bbox: { south: 23.1040, west: 113.3130, north: 23.1420, east: 113.3450 },
  // Where the player starts: above the north end of Huacheng Square, looking south down
  // the axis to the Pearl River and Canton Tower (yaw in degrees clockwise from north).
  spawn: { lat: 23.1265, lon: 113.3270, alt: 260, yaw: 187 },
};
