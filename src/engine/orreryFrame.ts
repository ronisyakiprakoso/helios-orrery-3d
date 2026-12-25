import * as THREE from 'three';
import { getContactShadowTexture, getOrreryDialTexture } from './proceduralTextures';

/**
 * Builds a composite multi-part mechanical brass & anodized dark-steel armillary
 * orrery cradle surrounding the active star system (10+ distinct beveled/lathed parts).
 */
export function buildOrreryFrame(frameRadius: number, maxAnisotropy: number): THREE.Group {
  const root = new THREE.Group();
  root.name = 'orrery_armillary_frame';

  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xc9a05b,
    metalness: 0.92,
    roughness: 0.26,
    clearcoat: 0.25,
    clearcoatRoughness: 0.3,
  });

  const agedBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x7d623a,
    metalness: 0.85,
    roughness: 0.42,
  });

  const gunmetalMat = new THREE.MeshStandardMaterial({
    color: 0x1d2433,
    metalness: 0.72,
    roughness: 0.56,
  });

  // 1. Engraved azimuth degree bezel ring (outer horizontal compass plate)
  const innerDial = frameRadius * 0.93;
  const outerDial = frameRadius * 1.1;
  const dialGeo = new THREE.RingGeometry(innerDial, outerDial, 128, 1);
  dialGeo.rotateX(-Math.PI / 2);
  // Remap UVs so the circular engraved texture aligns cleanly around the ring
  const posAttr = dialGeo.attributes.position;
  const uvAttr = dialGeo.attributes.uv;
  const maxR = outerDial / 0.955; // match outer ring radius (488/512)
  for (let i = 0; i < posAttr.count; i++) {
    const px = posAttr.getX(i);
    const pz = posAttr.getZ(i);
    uvAttr.setXY(i, 0.5 + px / (maxR * 2), 0.5 + pz / (maxR * 2));
  }
  const dialMat = new THREE.MeshStandardMaterial({
    map: getOrreryDialTexture(maxAnisotropy),
    transparent: true,
    metalness: 0.45,
    roughness: 0.52,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const dialMesh = new THREE.Mesh(dialGeo, dialMat);
  dialMesh.position.y = -0.36;
  root.add(dialMesh);

  // 2. Outer beveled brass torus rim
  const outerRimGeo = new THREE.TorusGeometry(outerDial * 1.002, frameRadius * 0.011, 14, 128);
  outerRimGeo.rotateX(Math.PI / 2);
  const outerRim = new THREE.Mesh(outerRimGeo, brassMat);
  outerRim.position.y = -0.36;
  root.add(outerRim);

  // 3. Inner anodized gunmetal collar ring
  const innerRimGeo = new THREE.TorusGeometry(innerDial * 0.996, frameRadius * 0.0085, 12, 128);
  innerRimGeo.rotateX(Math.PI / 2);
  const innerRim = new THREE.Mesh(innerRimGeo, gunmetalMat);
  innerRim.position.y = -0.36;
  root.add(innerRim);

  // 4. Lower orthogonal brass meridian cradles (sweeping underneath so top view is unobstructed)
  const cradleArcGeo = new THREE.TorusGeometry(frameRadius * 1.02, frameRadius * 0.009, 12, 96, Math.PI);
  const cradleA = new THREE.Mesh(cradleArcGeo, agedBronzeMat);
  cradleA.rotation.x = Math.PI; // arch below Y=0
  cradleA.position.y = -0.36;
  root.add(cradleA);

  const cradleB = new THREE.Mesh(cradleArcGeo, agedBronzeMat);
  cradleB.rotation.x = Math.PI;
  cradleB.rotation.y = Math.PI / 2;
  cradleB.position.y = -0.36;
  root.add(cradleB);

  // 5. Four cardinal brass vernier mounting stanchions & rivet caps
  const bracketShape = new THREE.Shape();
  const bw = frameRadius * 0.028;
  const bh = frameRadius * 0.042;
  bracketShape.moveTo(-bw, 0);
  bracketShape.lineTo(bw, 0);
  bracketShape.lineTo(bw * 0.72, bh);
  bracketShape.lineTo(-bw * 0.72, bh);
  bracketShape.closePath();
  const bracketGeo = new THREE.ExtrudeGeometry(bracketShape, {
    depth: frameRadius * 0.024,
    bevelEnabled: true,
    bevelThickness: frameRadius * 0.004,
    bevelSize: frameRadius * 0.004,
    bevelSegments: 2,
  });
  bracketGeo.center();

  const rivetGeo = new THREE.CylinderGeometry(
    frameRadius * 0.009,
    frameRadius * 0.011,
    frameRadius * 0.02,
    16,
  );

  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const holder = new THREE.Group();
    const r = outerDial * 1.015;
    holder.position.set(Math.cos(angle) * r, -0.36, Math.sin(angle) * r);
    holder.rotation.y = -angle;

    const bracket = new THREE.Mesh(bracketGeo, gunmetalMat);
    holder.add(bracket);

    const rivet = new THREE.Mesh(rivetGeo, brassMat);
    rivet.position.y = bh * 0.52;
    holder.add(rivet);

    root.add(holder);
  }

  // 6. Central stepped pedestal hub (LatheGeometry) beneath the host star
  const pedPoints = [
    new THREE.Vector2(0.01, -frameRadius * 1.04 - 0.8),
    new THREE.Vector2(frameRadius * 0.14, -frameRadius * 1.04 - 0.8),
    new THREE.Vector2(frameRadius * 0.12, -frameRadius * 1.04 - 0.2),
    new THREE.Vector2(frameRadius * 0.055, -frameRadius * 1.04 + 0.6),
    new THREE.Vector2(frameRadius * 0.04, -frameRadius * 0.45),
    new THREE.Vector2(frameRadius * 0.072, -frameRadius * 0.42),
    new THREE.Vector2(frameRadius * 0.032, -frameRadius * 0.36),
    new THREE.Vector2(frameRadius * 0.024, -frameRadius * 0.115),
    new THREE.Vector2(frameRadius * 0.068, -frameRadius * 0.105),
    new THREE.Vector2(0.01, -frameRadius * 0.1),
  ];
  const pedGeo = new THREE.LatheGeometry(pedPoints, 32);
  const pedMesh = new THREE.Mesh(pedGeo, gunmetalMat);
  root.add(pedMesh);

  // Brass collar ring at the top of the pedestal
  const collarGeo = new THREE.TorusGeometry(frameRadius * 0.072, frameRadius * 0.006, 10, 48);
  collarGeo.rotateX(Math.PI / 2);
  const collar = new THREE.Mesh(collarGeo, brassMat);
  collar.position.y = -frameRadius * 0.105;
  root.add(collar);

  // 7. Subtle equatorial astrolabe reticle crosshairs beneath the ecliptic
  const gridLinePts: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 6;
    const x1 = Math.cos(a) * innerDial * 0.99;
    const z1 = Math.sin(a) * innerDial * 0.99;
    gridLinePts.push(-x1, -0.42, -z1, x1, -0.42, z1);
  }
  const crossGeo = new THREE.BufferGeometry();
  crossGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridLinePts, 3));
  const crossMat = new THREE.LineBasicMaterial({
    color: 0xc9a05b,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
  });
  root.add(new THREE.LineSegments(crossGeo, crossMat));

  // Subtle inner reference rings at 25%, 50%, 75% radius
  [0.28, 0.52, 0.74].forEach((f) => {
    const g = new THREE.RingGeometry(frameRadius * f - 0.04, frameRadius * f + 0.04, 96);
    g.rotateX(-Math.PI / 2);
    const m = new THREE.MeshBasicMaterial({
      color: 0xc9a05b,
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(g, m);
    ring.position.y = -0.43;
    root.add(ring);
  });

  // 8. Soft radial contact shadow beneath the central cradle base
  const shadowGeo = new THREE.PlaneGeometry(frameRadius * 0.55, frameRadius * 0.55);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: getContactShadowTexture(),
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.position.y = -frameRadius * 1.04 - 0.82;
  root.add(shadow);

  return root;
}

/** Disposes geometries & materials created for the orrery frame (keeping shared cached textures alive) */
export function disposeOrreryFrame(frame: THREE.Group): void {
  frame.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
      obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => m.dispose());
    }
  });
}
