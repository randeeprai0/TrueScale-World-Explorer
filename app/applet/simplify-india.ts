import { writeFileSync } from 'fs';
import simplify from '@turf/simplify';

async function run() {
  console.log('fetching...');
  const res = await fetch('https://raw.githubusercontent.com/datameet/maps/master/Country/india-composite.geojson');
  const geojson = await res.json();
  console.log('fetched, simplifying...');
  const options = {tolerance: 0.05, highQuality: false};
  const simplified = simplify(geojson, options);
  writeFileSync('public/india.geojson', JSON.stringify(simplified));
  console.log('done! size:', JSON.stringify(simplified).length);
}
run();
