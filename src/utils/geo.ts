import { geoRotation, geoArea, geoCentroid, geoContains } from 'd3-geo';
import { Feature, Geometry } from 'geojson';

export function getCentroid(feature: Feature): [number, number] {
  return geoCentroid(feature);
}

export function containsPoint(feature: Feature, point: [number, number]): boolean {
  return geoContains(feature as any, point);
}

export function inverseTransformPoint(coords: [number, number], fromLonLat: [number, number], toLonLat: [number, number]): [number, number] {
  const r1 = geoRotation([-fromLonLat[0], -fromLonLat[1]]);
  const r2 = geoRotation([-toLonLat[0], -toLonLat[1]]);
  // inverse of (r2.invert(r1(x))) is r1.invert(r2(x))
  return r1.invert(r2(coords as [number, number])) as [number, number];
}

export function transformPoint(coords: [number, number], fromLonLat: [number, number], toLonLat: [number, number]): [number, number] {
  const r1 = geoRotation([-fromLonLat[0], -fromLonLat[1]]);
  const r2 = geoRotation([-toLonLat[0], -toLonLat[1]]);
  return r2.invert(r1(coords as [number, number])) as [number, number];
}

export function transformGeometry(geometry: Geometry, fromLonLat: [number, number], toLonLat: [number, number]): Geometry {
  const r1 = geoRotation([-fromLonLat[0], -fromLonLat[1]]);
  const r2 = geoRotation([-toLonLat[0], -toLonLat[1]]);

  function applyTransform(coords: any[]): any[] {
    if (typeof coords[0] === 'number') {
      return r2.invert(r1(coords as [number, number])) as [number, number];
    }
    
    const transformed = coords.map(applyTransform);

    // Anti-meridian unwrapping for rings so Leaflet draws them contiguously
    if (transformed.length > 0 && typeof transformed[0][0] === 'number') {
      for (let i = 1; i < transformed.length; i++) {
        let prev = transformed[i - 1];
        let curr = transformed[i];
        let dlng = curr[0] - prev[0];
        if (dlng > 180) curr[0] -= 360;
        else if (dlng < -180) curr[0] += 360;
      }
    }

    return transformed;
  }

  return {
    ...geometry,
    coordinates: applyTransform((geometry as any).coordinates)
  } as Geometry;
}

export function calculateStats(feature: Feature, currentCenter: [number, number]) {
  // geoArea returns area in steradians. Earth's radius ~ 6371.0088 km
  const areaSqRad = geoArea(feature.geometry);
  const areaKmSq = areaSqRad * 6371.0088 * 6371.0088;
  
  // Mercator area scale = 1 / cos^2(latitude)
  const latRads = currentCenter[1] * Math.PI / 180;
  const distortion = 1 / Math.pow(Math.cos(latRads), 2);
  const mapAreaKmSq = areaKmSq * distortion;
  
  return { areaKmSq, mapAreaKmSq, distortion };
}
