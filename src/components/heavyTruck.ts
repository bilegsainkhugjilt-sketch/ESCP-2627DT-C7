// A tractor with a semi-trailer, built from simple shapes in code (no model file, no network; NFR-09).
// Used for the heavy trucks (> 18 t, 5 axles: domain.ts). The front of the truck points to +Z.
// Meshes named "wheel-…" are spun by the scene; "windscreen" gets the dark material.
import * as THREE from 'three';

export const HEAVY_TRUCK_LENGTH = 3.8;

export function buildTractorTrailer(electric: boolean): THREE.Group {
  const g = new THREE.Group();
  const add = (name: string, geometry: THREE.BufferGeometry, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geometry);
    m.name = name;
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  const box = (name: string, w: number, h: number, l: number, x: number, y: number, z: number) =>
    add(name, new THREE.BoxGeometry(w, h, l), x, y, z);

  // semi-trailer: box body, frame, rear underrun bar
  box('trailer', 1.0, 1.12, 2.55, 0, 1.06, -0.62);
  box('trailer-frame', 0.78, 0.08, 2.4, 0, 0.45, -0.66);
  box('underrun', 0.9, 0.06, 0.05, 0, 0.3, -1.88);

  // tractor: chassis, cab, windscreen, bumper, roof fairing that slopes up to the trailer
  box('chassis', 0.72, 0.14, 1.35, 0, 0.36, 1.12);
  box('cab', 1.0, 1.0, 0.72, 0, 0.93, 1.5);
  box('windscreen', 0.86, 0.34, 0.02, 0, 1.14, 1.871);
  box('bumper', 1.0, 0.16, 0.08, 0, 0.36, 1.87);
  const wedge = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.6, 0), new THREE.Vector2(0, 0.19)]);
  const fairing = new THREE.ExtrudeGeometry(wedge, { depth: 0.9, bevelEnabled: false });
  fairing.rotateY(-Math.PI / 2);
  add('fairing', fairing, 0.45, 1.43, 1.14);

  // what drives it: a battery pack between the tractor axles, or two diesel tanks
  if (electric) {
    box('battery', 0.98, 0.26, 0.44, 0, 0.37, 1.08);
  } else {
    for (const side of [-1, 1]) {
      const tank = new THREE.CylinderGeometry(0.13, 0.13, 0.44, 16);
      tank.rotateX(Math.PI / 2);
      add('tank', tank, side * 0.4, 0.37, 1.08);
    }
  }

  // five axles: two on the tractor, three under the trailer
  const axles = [1.55, 0.62, -1.02, -1.33, -1.64];
  axles.forEach((z, i) => {
    for (const side of [-1, 1]) {
      const tyre = new THREE.CylinderGeometry(0.2, 0.2, 0.16, 20);
      tyre.rotateZ(Math.PI / 2); // axle along X, so rotation.x spins the wheel
      add(`wheel-${i}-${side < 0 ? 'left' : 'right'}`, tyre, side * 0.43, 0.2, z);
    }
  });
  return g;
}
