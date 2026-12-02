import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  CharacterProfile,
  HitActionType,
  SceneId,
  ToyPropId,
} from '../types/app';
import { buildExactFaceCanvas } from '../utils/photoToCaricature';

export interface ThreeHitEvent {
  action: HitActionType;
  swipeDir?: 'left' | 'right';
  nonce: number;
  isCritical?: boolean;
}

interface ThreeArenaStageProps {
  profile: CharacterProfile;
  scene: SceneId;
  toyProp: ToyPropId;
  lastHit: ThreeHitEvent | null;
  targetActive: boolean;
  cameraYawOffset: number;
  usePhotoMask: boolean;
  compactPreview?: boolean;
  onStageHit: (info: {
    action: HitActionType;
    swipeDir?: 'left' | 'right';
    screenX: number;
    screenY: number;
    hitCritical: boolean;
    hitZone: 'head' | 'body';
  }) => void;
}

interface Particle3D {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  life: number;
  maxLife: number;
}

function makeToonMat(color: string | number, roughness = 0.45, metalness = 0.05) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
  });
}

function disposeObjectTree(root: THREE.Object3D) {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (m && typeof m.dispose === 'function') {
          if ('map' in m && m.map instanceof THREE.Texture) {
            m.map.dispose();
          }
          m.dispose();
        }
      });
    }
  });
}

function buildHairGroup(
  hairStyle: CharacterProfile['traits']['hairStyle'],
  hairColor: string
): THREE.Group {
  const group = new THREE.Group();
  const mat = makeToonMat(hairColor, 0.55);

  if (hairStyle === 'bald') {
    const shine = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 })
    );
    shine.scale.set(1.2, 0.35, 0.7);
    shine.position.set(-0.22, 0.62, 0.38);
    group.add(shine);
    return group;
  }

  if (hairStyle === 'pompadour') {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.79, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), mat);
    base.position.set(0, 0.08, -0.02);
    group.add(base);

    const wave = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.55, 8, 16), mat);
    wave.rotation.z = Math.PI * 0.48;
    wave.rotation.x = -0.3;
    wave.position.set(0.05, 0.74, 0.32);
    wave.castShadow = true;
    group.add(wave);
    return group;
  }

  if (hairStyle === 'spiky') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.76, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), mat);
    cap.position.y = 0.08;
    group.add(cap);
    const spikeGeo = new THREE.ConeGeometry(0.18, 0.55, 10);
    const offsets: Array<[number, number, number, number, number]> = [
      [0, 0.92, 0.1, 0.2, 0],
      [-0.36, 0.82, 0.15, 0.2, 0.45],
      [0.36, 0.82, 0.15, 0.2, -0.45],
      [-0.55, 0.58, 0.05, 0.1, 0.85],
      [0.55, 0.58, 0.05, 0.1, -0.85],
      [-0.2, 0.85, -0.25, -0.35, 0.25],
      [0.2, 0.85, -0.25, -0.35, -0.25],
    ];
    offsets.forEach(([x, y, z, rx, rz]) => {
      const spike = new THREE.Mesh(spikeGeo, mat);
      spike.position.set(x, y, z);
      spike.rotation.set(rx, 0, rz);
      spike.castShadow = true;
      group.add(spike);
    });
    return group;
  }

  if (hairStyle === 'curly') {
    const puffGeo = new THREE.SphereGeometry(0.28, 14, 12);
    const puffs: Array<[number, number, number]> = [
      [0, 0.76, 0.15],
      [-0.38, 0.7, 0.12],
      [0.38, 0.7, 0.12],
      [-0.64, 0.42, 0.05],
      [0.64, 0.42, 0.05],
      [-0.4, 0.62, -0.28],
      [0.4, 0.62, -0.28],
      [0, 0.72, -0.34],
      [-0.6, 0.18, -0.22],
      [0.6, 0.18, -0.22],
    ];
    puffs.forEach(([x, y, z]) => {
      const puff = new THREE.Mesh(puffGeo, mat);
      puff.position.set(x, y, z);
      puff.castShadow = true;
      group.add(puff);
    });
    return group;
  }

  if (hairStyle === 'bob') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.8, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), mat);
    cap.position.y = 0.08;
    group.add(cap);
    const sideGeo = new THREE.CapsuleGeometry(0.22, 0.68, 8, 12);
    const leftSide = new THREE.Mesh(sideGeo, mat);
    leftSide.position.set(-0.68, -0.15, -0.05);
    leftSide.rotation.z = 0.14;
    const rightSide = new THREE.Mesh(sideGeo, mat);
    rightSide.position.set(0.68, -0.15, -0.05);
    rightSide.rotation.z = -0.14;
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.85, 0.35), mat);
    back.position.set(0, -0.18, -0.58);
    group.add(leftSide, rightSide, back);
    return group;
  }

  if (hairStyle === 'bun') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.78, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), mat);
    cap.position.y = 0.08;
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 14), mat);
    bun.position.set(0, 0.96, -0.18);
    bun.castShadow = true;
    group.add(cap, bun);
    return group;
  }

  // side_part default
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.78, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), mat);
  cap.position.y = 0.08;
  const sweep = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.65, 6, 12), mat);
  sweep.rotation.z = Math.PI * 0.44;
  sweep.position.set(0.12, 0.62, 0.34);
  group.add(cap, sweep);
  return group;
}

function build3DCharacter(
  profile: CharacterProfile,
  usePhotoMask: boolean,
  onTextureReady?: (tex: THREE.Texture) => void
) {
  const root = new THREE.Group();
  const { traits, exaggeration, accessories } = profile;

  const skinMat = makeToonMat(traits.skinTone, 0.5);
  const outfitMat = makeToonMat(traits.outfitColor, 0.55);
  const darkMat = makeToonMat('#18181B', 0.4);
  const whiteMat = makeToonMat('#FFFFFF', 0.3);
  const hairMat = makeToonMat(traits.hairColor, 0.6);

  // Body pivot for squash/stretch & sway
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  // Pedestal shadow disc
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 32),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.16 })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.02;
  root.add(shadowDisc);

  // Legs / Shoes
  const shoeGeo = new THREE.CapsuleGeometry(0.2, 0.25, 6, 12);
  const leftShoe = new THREE.Mesh(shoeGeo, darkMat);
  leftShoe.rotation.x = Math.PI / 2;
  leftShoe.position.set(-0.34, 0.2, 0.1);
  leftShoe.castShadow = true;
  const rightShoe = new THREE.Mesh(shoeGeo, darkMat);
  rightShoe.rotation.x = Math.PI / 2;
  rightShoe.position.set(0.34, 0.2, 0.1);
  rightShoe.castShadow = true;
  bodyPivot.add(leftShoe, rightShoe);

  // Torso (Suit / Shirt)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 0.55, 10, 20), outfitMat);
  torso.scale.set(1.08, 1, 0.78);
  torso.position.y = 0.92;
  torso.castShadow = true;
  torso.receiveShadow = true;
  torso.userData = { hitZone: 'body' };
  bodyPivot.add(torso);

  // White Collar
  const collar = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.36, 4), whiteMat);
  collar.rotation.x = Math.PI;
  collar.rotation.y = Math.PI / 4;
  collar.position.set(0, 1.32, 0.42);
  bodyPivot.add(collar);

  // Boss Tie
  let tieMesh: THREE.Mesh | null = null;
  if (accessories.includes('tie')) {
    tieMesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.62, 4),
      makeToonMat('#FF4D2D', 0.4)
    );
    tieMesh.rotation.z = Math.PI;
    tieMesh.scale.set(1, 1, 0.35);
    tieMesh.position.set(0, 1.0, 0.54);
    tieMesh.castShadow = true;
    bodyPivot.add(tieMesh);
  }

  // Cartoon Arms + Fists
  const leftArmGroup = new THREE.Group();
  leftArmGroup.position.set(-0.74, 1.24, 0);
  const armGeo = new THREE.CapsuleGeometry(0.16, 0.45, 6, 12);
  const leftArmMesh = new THREE.Mesh(armGeo, outfitMat);
  leftArmMesh.position.set(-0.1, -0.25, 0.08);
  leftArmMesh.rotation.z = 0.35;
  leftArmMesh.castShadow = true;
  const leftFist = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), skinMat);
  leftFist.position.set(-0.22, -0.55, 0.22);
  leftFist.castShadow = true;
  leftArmGroup.add(leftArmMesh, leftFist);

  const rightArmGroup = new THREE.Group();
  rightArmGroup.position.set(0.74, 1.24, 0);
  const rightArmMesh = new THREE.Mesh(armGeo, outfitMat);
  rightArmMesh.position.set(0.1, -0.25, 0.08);
  rightArmMesh.rotation.z = -0.35;
  rightArmMesh.castShadow = true;
  const rightFist = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), skinMat);
  rightFist.position.set(0.22, -0.55, 0.22);
  rightFist.castShadow = true;
  rightArmGroup.add(rightArmMesh, rightFist);
  bodyPivot.add(leftArmGroup, rightArmGroup);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.34, 16), skinMat);
  neck.position.y = 1.56;
  bodyPivot.add(neck);

  // Spring Head Group
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.72, 0);
  bodyPivot.add(headPivot);

  const headScale = 0.92 + (exaggeration - 1) * 0.28;
  const headMeshGroup = new THREE.Group();
  headMeshGroup.position.set(0, 0.62, 0);
  headMeshGroup.scale.set(headScale, headScale, headScale);
  headPivot.add(headMeshGroup);

  // Cranium / Jaw or Exact-Face Cutout Medallion on 3D Caricature Body
  const hasPhotoFace = Boolean(usePhotoMask && profile.sourcePhotoDataUrl);
  const headMat = makeToonMat(traits.skinTone, 0.5);
  const headGeo = new THREE.SphereGeometry(0.76, 32, 24);
  const headSphere = new THREE.Mesh(headGeo, headMat);
  if (hasPhotoFace) {
    headSphere.scale.set(1.04, 1.04, 0.45);
  } else {
    headSphere.scale.set(traits.jawWidth, 1.05, 0.94);
  }
  headSphere.castShadow = true;
  headSphere.receiveShadow = true;
  headSphere.userData = { hitZone: 'head' };
  headMeshGroup.add(headSphere);

  // Mount the EXACT uploaded face cleanly & undistorted on the front of the 3D head
  if (hasPhotoFace && profile.sourcePhotoDataUrl) {
    const facePlateMat = new THREE.MeshBasicMaterial({
      color: traits.skinTone,
      toneMapped: false,
    });
    const facePlate = new THREE.Mesh(new THREE.CircleGeometry(0.75, 48), facePlateMat);
    facePlate.position.set(0, 0, 0.355);
    facePlate.userData = { hitZone: 'head' };
    headMeshGroup.add(facePlate);

    // Crisp comic border ring around the exact face
    const rimRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.75, 0.042, 10, 48),
      darkMat
    );
    rimRing.position.set(0, 0, 0.345);
    headMeshGroup.add(rimRing);

    buildExactFaceCanvas(profile.sourcePhotoDataUrl, (canvas) => {
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      facePlateMat.color.set('#FFFFFF');
      facePlateMat.map = tex;
      facePlateMat.needsUpdate = true;
      onTextureReady?.(tex);
    });
  }

  // Ears
  const earGeo = new THREE.SphereGeometry(0.18, 14, 12);
  const earX = hasPhotoFace ? 0.78 : 0.76 * traits.jawWidth;
  const leftEar = new THREE.Mesh(earGeo, skinMat);
  leftEar.scale.set(0.65, 1.15, 0.7);
  leftEar.position.set(-earX, 0, 0);
  const rightEar = new THREE.Mesh(earGeo, skinMat);
  rightEar.scale.set(0.65, 1.15, 0.7);
  rightEar.position.set(earX, 0, 0);
  headMeshGroup.add(leftEar, rightEar);

  // Rosy Cheeks
  const cheekMat = new THREE.MeshBasicMaterial({ color: '#FB7185', transparent: true, opacity: 0.42 });
  const cheekGeo = new THREE.SphereGeometry(0.14, 12, 10);
  const leftCheek = new THREE.Mesh(cheekGeo, cheekMat);
  leftCheek.scale.set(1.2, 0.75, 0.4);
  leftCheek.position.set(-0.42, -0.14, 0.62);
  const rightCheek = new THREE.Mesh(cheekGeo, cheekMat);
  rightCheek.scale.set(1.2, 0.75, 0.4);
  rightCheek.position.set(0.42, -0.14, 0.62);
  if (!hasPhotoFace) {
    headMeshGroup.add(leftCheek, rightCheek);
  }

  // Eyes + Pupils
  const eyeGeo = new THREE.SphereGeometry(0.18, 16, 14);
  const leftEye = new THREE.Mesh(eyeGeo, whiteMat);
  leftEye.scale.set(1, 1.15, 0.55);
  leftEye.position.set(-0.27, 0.14, 0.65);

  const rightEye = new THREE.Mesh(eyeGeo, whiteMat);
  rightEye.scale.set(1, 1.15, 0.55);
  rightEye.position.set(0.27, 0.14, 0.65);

  const pupilGeo = new THREE.SphereGeometry(0.085, 12, 10);
  const leftPupil = new THREE.Mesh(pupilGeo, darkMat);
  leftPupil.position.set(profile.expression === 'goofy' ? -0.21 : -0.25, 0.14, 0.74);
  const rightPupil = new THREE.Mesh(pupilGeo, darkMat);
  rightPupil.position.set(profile.expression === 'goofy' ? 0.21 : 0.25, 0.14, 0.74);

  // Eyebrows
  const browGeo = new THREE.CapsuleGeometry(0.055, 0.24, 4, 8);
  const leftBrow = new THREE.Mesh(browGeo, hairMat);
  leftBrow.rotation.z =
    profile.expression === 'angry' ? Math.PI / 2 - 0.35 : profile.expression === 'sheepish' ? Math.PI / 2 + 0.22 : Math.PI / 2;
  leftBrow.position.set(-0.27, 0.37, 0.68);
  const rightBrow = new THREE.Mesh(browGeo, hairMat);
  rightBrow.rotation.z =
    profile.expression === 'angry' ? Math.PI / 2 + 0.35 : profile.expression === 'sheepish' ? Math.PI / 2 - 0.22 : Math.PI / 2;
  rightBrow.position.set(0.27, 0.37, 0.68);

  // Oversized Nose
  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.15 * traits.noseScale, 16, 14),
    makeToonMat('#F59E7B', 0.45)
  );
  nose.scale.set(1.1, 0.9, 1.15);
  nose.position.set(0, -0.02, 0.76);
  nose.castShadow = true;

  // Mouth (animated scale/rotation on hit!)
  const mouth = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.09, 0.22, 6, 12),
    makeToonMat('#7F1D1D', 0.4)
  );
  mouth.rotation.z = Math.PI / 2;
  mouth.position.set(0, -0.32, 0.68);

  if (!hasPhotoFace) {
    headMeshGroup.add(leftEye, rightEye, leftPupil, rightPupil, leftBrow, rightBrow, nose, mouth);
  }

  // Mustache, Beard, Glasses, Hair (only when using synthetic 3D Cartoon face so exact photo face stays unobstructed)
  if (!hasPhotoFace) {
    if (traits.facialHair === 'mustache' || accessories.includes('mustache')) {
      const stacheGeo = new THREE.CapsuleGeometry(0.075, 0.22, 6, 10);
      const leftStache = new THREE.Mesh(stacheGeo, hairMat);
      leftStache.rotation.z = Math.PI * 0.42;
      leftStache.position.set(-0.15, -0.17, 0.73);
      const rightStache = new THREE.Mesh(stacheGeo, hairMat);
      rightStache.rotation.z = -Math.PI * 0.42;
      rightStache.position.set(0.15, -0.17, 0.73);
      headMeshGroup.add(leftStache, rightStache);
    }

    if (traits.facialHair === 'beard') {
      const beard = new THREE.Mesh(
        new THREE.SphereGeometry(0.7, 20, 14, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45),
        hairMat
      );
      beard.scale.set(traits.jawWidth * 1.03, 1.02, 0.96);
      beard.position.set(0, -0.06, 0.04);
      headMeshGroup.add(beard);
    }

    if (accessories.includes('glasses')) {
      const frameMat = darkMat;
      const lensMat = new THREE.MeshStandardMaterial({
        color: '#BAE6FD',
        transparent: true,
        opacity: 0.35,
        roughness: 0.1,
      });
      const rimGeo = new THREE.TorusGeometry(0.21, 0.032, 8, 20);
      const leftRim = new THREE.Mesh(rimGeo, frameMat);
      leftRim.position.set(-0.28, 0.14, 0.76);
      const rightRim = new THREE.Mesh(rimGeo, frameMat);
      rightRim.position.set(0.28, 0.14, 0.76);
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.04), frameMat);
      bridge.position.set(0, 0.16, 0.77);
      const lensGeo = new THREE.CircleGeometry(0.19, 18);
      const leftLens = new THREE.Mesh(lensGeo, lensMat);
      leftLens.position.set(-0.28, 0.14, 0.75);
      const rightLens = new THREE.Mesh(lensGeo, lensMat);
      rightLens.position.set(0.28, 0.14, 0.75);
      headMeshGroup.add(leftRim, rightRim, bridge, leftLens, rightLens);
    }

    headMeshGroup.add(buildHairGroup(traits.hairStyle, traits.hairColor));
  }

  // Party Hat
  if (accessories.includes('party_hat')) {
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 16), makeToonMat('#FACC15', 0.35));
    hat.position.set(0.12, 1.04, 0.05);
    hat.rotation.z = -0.18;
    hat.castShadow = true;
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), makeToonMat('#FF4D2D', 0.4));
    pom.position.set(0.18, 1.4, 0.05);
    headMeshGroup.add(hat, pom);
  }

  // Crown
  if (accessories.includes('crown')) {
    const crownGroup = new THREE.Group();
    const goldMat = makeToonMat('#FACC15', 0.25, 0.35);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.22, 16), goldMat);
    crownGroup.add(band);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 6), goldMat);
      tip.position.set(Math.cos(a) * 0.34, 0.2, Math.sin(a) * 0.34);
      crownGroup.add(tip);
    }
    crownGroup.position.set(0, 0.96, 0);
    headMeshGroup.add(crownGroup);
  }

  // Orbiting Dizzy Stars Group
  const dizzyGroup = new THREE.Group();
  dizzyGroup.position.set(0, 1.15, 0);
  const starGeo = new THREE.OctahedronGeometry(0.12, 0);
  const starMat = makeToonMat('#FACC15', 0.2, 0.2);
  for (let i = 0; i < 4; i++) {
    const star = new THREE.Mesh(starGeo, starMat);
    const angle = (i / 4) * Math.PI * 2;
    star.position.set(Math.cos(angle) * 0.82, 0, Math.sin(angle) * 0.82);
    dizzyGroup.add(star);
  }
  dizzyGroup.visible = false;
  headMeshGroup.add(dizzyGroup);

  return {
    root,
    bodyPivot,
    headPivot,
    headMeshGroup,
    leftArmGroup,
    rightArmGroup,
    tieMesh,
    leftEye,
    rightEye,
    leftPupil,
    rightPupil,
    leftBrow,
    rightBrow,
    mouth,
    dizzyGroup,
  };
}

function build3DEnvironment(sceneId: SceneId): THREE.Group {
  const env = new THREE.Group();

  // Floor
  const floorColor =
    sceneId === 'workplace' ? '#E2E8F0' : sceneId === 'home' ? '#FEF3C7' : '#DCFCE7';
  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(7.5, 7.5, 0.2, 48),
    makeToonMat(floorColor, 0.85)
  );
  floor.position.y = -0.1;
  floor.receiveShadow = true;
  env.add(floor);

  if (sceneId === 'workplace') {
    // Back office wall panel
    const wall = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.8, 0.2), makeToonMat('#DBEAFE', 0.8));
    wall.position.set(0, 2.3, -3.2);
    wall.receiveShadow = true;
    env.add(wall);

    // Desk behind/to the side
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 1.3), makeToonMat('#D97706', 0.55));
    deskTop.position.set(-2.1, 1.0, -1.7);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    env.add(deskTop);

    const legGeo = new THREE.BoxGeometry(0.14, 1.0, 0.14);
    const legMat = makeToonMat('#334155', 0.4);
    [[-3.5, -2.2], [-0.7, -2.2], [-3.5, -1.2], [-0.7, -1.2]].forEach(([x, z]) => {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(x, 0.5, z);
      leg.castShadow = true;
      env.add(leg);
    });

    // Laptop on desk
    const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.55), makeToonMat('#475569', 0.3));
    laptopBase.position.set(-2.2, 1.11, -1.6);
    const laptopScreen = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.52, 0.05), makeToonMat('#1E293B', 0.3));
    laptopScreen.position.set(-2.2, 1.36, -1.86);
    laptopScreen.rotation.x = -0.18;
    const screenGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.7, 0.42),
      new THREE.MeshBasicMaterial({ color: '#38BDF8' })
    );
    screenGlow.position.set(-2.2, 1.36, -1.83);
    screenGlow.rotation.x = -0.18;
    env.add(laptopBase, laptopScreen, screenGlow);

    // Coffee mug + stack of urgent papers
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.22, 14), makeToonMat('#FF4D2D', 0.35));
    mug.position.set(-1.3, 1.19, -1.55);
    const papers = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.42), makeToonMat('#FFFFFF', 0.7));
    papers.position.set(-2.95, 1.22, -1.65);
    papers.rotation.y = 0.22;
    env.add(mug, papers);

    // Funny wall chart board
    const chartBoard = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.3, 0.08), makeToonMat('#FFFFFF', 0.6));
    chartBoard.position.set(1.8, 2.6, -3.05);
    const chartBar1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.7, 0.1), makeToonMat('#FF4D2D', 0.4));
    chartBar1.position.set(1.3, 2.45, -3.02);
    const chartBar2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.45, 0.1), makeToonMat('#FACC15', 0.4));
    chartBar2.position.set(1.75, 2.33, -3.02);
    const chartBar3 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.85, 0.1), makeToonMat('#2563EB', 0.4));
    chartBar3.position.set(2.2, 2.52, -3.02);
    env.add(chartBoard, chartBar1, chartBar2, chartBar3);
    return env;
  }

  if (sceneId === 'home') {
    // Cozy Rug
    const rug = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.04, 32), makeToonMat('#FB7185', 0.9));
    rug.position.set(0, 0.01, -0.3);
    rug.receiveShadow = true;
    env.add(rug);

    // Living room sofa
    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.65, 1.2), makeToonMat('#7C3AED', 0.75));
    sofaBase.position.set(-1.9, 0.35, -2.0);
    sofaBase.castShadow = true;
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 0.32), makeToonMat('#6D28D9', 0.75));
    sofaBack.position.set(-1.9, 0.85, -2.45);
    sofaBack.castShadow = true;
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.25), makeToonMat('#FACC15', 0.7));
    cushion.position.set(-2.9, 0.82, -2.05);
    cushion.rotation.z = -0.25;
    env.add(sofaBase, sofaBack, cushion);

    // Floor Lamp
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.4, 10), makeToonMat('#D97706', 0.4));
    pole.position.set(2.2, 1.2, -2.1);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.65, 16, 1, true), makeToonMat('#FDE047', 0.4));
    shade.position.set(2.2, 2.45, -2.1);
    env.add(pole, shade);

    // Potted Plant
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.48, 14), makeToonMat('#EA580C', 0.6));
    pot.position.set(2.6, 0.24, -0.8);
    const leafMat = makeToonMat('#10B981', 0.55);
    for (let i = 0; i < 4; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 8), leafMat);
      leaf.position.set(2.6 + Math.cos(i * 1.5) * 0.16, 0.72, -0.8 + Math.sin(i * 1.5) * 0.16);
      leaf.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.35;
      env.add(leaf);
    }
    env.add(pot);
    return env;
  }

  // Social: Cafe / Park
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.1, 24), makeToonMat('#F472B6', 0.45));
  tableTop.position.set(-2.1, 1.05, -1.4);
  tableTop.castShadow = true;
  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.28, 1.05, 12), makeToonMat('#334155', 0.4));
  tableLeg.position.set(-2.1, 0.52, -1.4);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.2, 12), makeToonMat('#FFFFFF', 0.3));
  cup.position.set(-1.95, 1.2, -1.35);
  env.add(tableTop, tableLeg, cup);

  // Cartoon Park Tree
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.8, 12), makeToonMat('#92400E', 0.8));
  trunk.position.set(2.3, 0.9, -2.0);
  trunk.castShadow = true;
  const canopyMat = makeToonMat('#22C55E', 0.6);
  const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 14), canopyMat);
  c1.position.set(2.3, 2.2, -2.0);
  c1.castShadow = true;
  const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.72, 14, 12), canopyMat);
  c2.position.set(1.7, 1.9, -1.8);
  const c3 = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 12), canopyMat);
  c3.position.set(2.8, 1.95, -1.85);
  env.add(trunk, c1, c2, c3);

  return env;
}

function build3DToyProp(toyProp: ToyPropId): THREE.Group {
  const group = new THREE.Group();

  if (toyProp === 'glove') {
    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 16), makeToonMat('#EF4444', 0.3));
    glove.scale.set(1.05, 0.95, 1.25);
    const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), makeToonMat('#DC2626', 0.3));
    thumb.position.set(-0.34, 0.14, 0.08);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.32, 14), makeToonMat('#FFFFFF', 0.45));
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, 0, -0.45);
    group.add(glove, thumb, cuff);
    return group;
  }

  if (toyProp === 'foam_hand') {
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.18), makeToonMat('#2563EB', 0.5));
    const fingerGeo = new THREE.CapsuleGeometry(0.08, 0.32, 6, 10);
    [-0.2, -0.07, 0.07, 0.2].forEach((x, idx) => {
      const f = new THREE.Mesh(fingerGeo, makeToonMat('#3B82F6', 0.5));
      f.position.set(x, 0.52 + (idx === 1 ? 0.06 : 0), 0);
      group.add(f);
    });
    group.add(palm);
    return group;
  }

  if (toyProp === 'squeaky_hammer') {
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.82, 16), makeToonMat('#FACC15', 0.35));
    head.rotation.z = Math.PI / 2;
    const cap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 16), makeToonMat('#FF4D2D', 0.35));
    cap1.rotation.z = Math.PI / 2;
    cap1.position.x = 0.42;
    const cap2 = cap1.clone();
    cap2.position.x = -0.42;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.95, 12), makeToonMat('#2563EB', 0.4));
    handle.position.y = -0.5;
    group.add(head, cap1, cap2, handle);
    return group;
  }

  if (toyProp === 'rubber_duck') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), makeToonMat('#FACC15', 0.3));
    body.scale.set(1, 0.85, 1.25);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), makeToonMat('#FACC15', 0.3));
    head.position.set(0, 0.34, 0.24);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 10), makeToonMat('#F97316', 0.35));
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.32, 0.5);
    group.add(body, head, beak);
    return group;
  }

  // feather
  const quill = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.2, 8), makeToonMat('#FFFFFF', 0.4));
  const plume = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), makeToonMat('#EC4899', 0.5));
  plume.scale.set(0.9, 1.9, 0.28);
  plume.position.y = 0.32;
  group.add(quill, plume);
  return group;
}

export const ThreeArenaStage: React.FC<ThreeArenaStageProps> = ({
  profile,
  scene,
  toyProp,
  lastHit,
  targetActive,
  cameraYawOffset,
  usePhotoMask,
  compactPreview = false,
  onStageHit,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onStageHitRef = useRef(onStageHit);
  onStageHitRef.current = onStageHit;

  const targetActiveRef = useRef(targetActive);
  targetActiveRef.current = targetActive;

  const cameraYawOffsetRef = useRef(cameraYawOffset);
  cameraYawOffsetRef.current = cameraYawOffset;

  const compactPreviewRef = useRef(compactPreview);
  compactPreviewRef.current = compactPreview;

  // Physics & animation state stored in ref so Three loop runs at 60fps without React re-renders
  const simRef = useRef({
    headVelX: 0,
    headVelY: 0,
    headVelZ: 0,
    headRotX: 0,
    headRotY: 0,
    headRotZ: 0,
    bodyVelX: 0,
    bodyVelZ: 0,
    bodyPosX: 0,
    bodyPosZ: 0,
    squashY: 1,
    squashVel: 0,
    spinVel: 0,
    spinAngle: 0,
    dizzyTimer: 0,
    shockTimer: 0,
    shakeTimer: 0,
    propTimer: 0,
    propDir: 1,
    propMode: 'punch' as HitActionType,
    orbitYaw: 0,
    orbitPitch: 0.18,
    targetOrbitYaw: 0,
    targetOrbitPitch: 0.18,
  });

  const sceneRefs = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    character?: ReturnType<typeof build3DCharacter>;
    environment?: THREE.Group;
    propGroup?: THREE.Group;
    targetRing?: THREE.Mesh;
    particles: Particle3D[];
    hitObjects: THREE.Object3D[];
    loadedTextures: THREE.Texture[];
  } | null>(null);

  const spawnBurstParticles = (origin: THREE.Vector3, isCritical = false) => {
    const refs = sceneRefs.current;
    if (!refs) return;
    const count = isCritical ? 18 : 10;
    const palette = ['#FACC15', '#FF4D2D', '#38BDF8', '#EC4899', '#10B981'];
    for (let i = 0; i < count; i++) {
      const geo = i % 2 === 0 ? new THREE.OctahedronGeometry(0.11, 0) : new THREE.BoxGeometry(0.12, 0.12, 0.12);
      const mat = new THREE.MeshBasicMaterial({
        color: palette[i % palette.length],
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(origin);
      refs.scene.add(mesh);
      refs.particles.push({
        mesh,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 6.5,
          Math.random() * 4.5 + 1.5,
          (Math.random() - 0.5) * 5.0 + 1.5
        ),
        rotVel: new THREE.Vector3(Math.random() * 9, Math.random() * 9, Math.random() * 9),
        life: 0,
        maxLife: 0.55 + Math.random() * 0.3,
      });
    }
  };

  // Initialize Three.js WebGL scene once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const threeScene = new THREE.Scene();
    threeScene.background = new THREE.Color('#E0F2FE');
    threeScene.fog = new THREE.Fog('#E0F2FE', 10, 22);

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 440;
    const initialAspect = width / height;

    const camera = new THREE.PerspectiveCamera(
      initialAspect < 0.95 ? 50 : 42,
      initialAspect,
      0.1,
      60
    );
    camera.position.set(0, 2.35, 6.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting: warm studio key + sky hemisphere + playful rim light
    const hemi = new THREE.HemisphereLight('#FFFFFF', '#94A3B8', 1.15);
    threeScene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFFBEB', 1.55);
    keyLight.position.set(4, 7, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    threeScene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#60A5FA', 0.65);
    rimLight.position.set(-4, 4, -4);
    threeScene.add(rimLight);

    // Floating Target Ring ("Critical Boing Spot!")
    const targetRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.055, 10, 28),
      new THREE.MeshBasicMaterial({ color: '#FACC15' })
    );
    targetRing.position.set(0.45, 2.35, 0.85);
    threeScene.add(targetRing);

    sceneRefs.current = {
      scene: threeScene,
      camera,
      renderer,
      targetRing,
      particles: [],
      hitObjects: [],
      loadedTextures: [],
    };

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const sim = simRef.current;
      const refs = sceneRefs.current;
      if (!refs) return;

      // Spring physics for bobblehead
      const headK = 145;
      const headDamp = 9.5;
      sim.headVelX += (-headK * sim.headRotX - headDamp * sim.headVelX) * dt;
      sim.headVelY += (-headK * sim.headRotY - headDamp * sim.headVelY) * dt;
      sim.headVelZ += (-headK * sim.headRotZ - headDamp * sim.headVelZ) * dt;
      sim.headRotX += sim.headVelX * dt;
      sim.headRotY += sim.headVelY * dt;
      sim.headRotZ += sim.headVelZ * dt;

      // Body bounce & knockback spring
      const bodyK = 110;
      const bodyDamp = 10;
      sim.bodyVelX += (-bodyK * sim.bodyPosX - bodyDamp * sim.bodyVelX) * dt;
      sim.bodyVelZ += (-bodyK * sim.bodyPosZ - bodyDamp * sim.bodyVelZ) * dt;
      sim.bodyPosX += sim.bodyVelX * dt;
      sim.bodyPosZ += sim.bodyVelZ * dt;

      // Squash & stretch spring
      sim.squashVel += (190 * (1 - sim.squashY) - 11 * sim.squashVel) * dt;
      sim.squashY = Math.max(0.45, Math.min(1.45, sim.squashY + sim.squashVel * dt));

      // Spin decay
      if (Math.abs(sim.spinVel) > 0.05) {
        sim.spinAngle += sim.spinVel * dt;
        sim.spinVel *= Math.exp(-4.2 * dt);
      } else {
        sim.spinVel = 0;
        sim.spinAngle += (0 - sim.spinAngle) * Math.min(1, dt * 8);
      }

      if (sim.dizzyTimer > 0) sim.dizzyTimer = Math.max(0, sim.dizzyTimer - dt);
      if (sim.shockTimer > 0) sim.shockTimer = Math.max(0, sim.shockTimer - dt);
      if (sim.shakeTimer > 0) sim.shakeTimer = Math.max(0, sim.shakeTimer - dt);

      // Update Character rig
      const char = refs.character;
      if (char) {
        const idleBob = Math.sin(elapsed * 2.6) * 0.035;
        char.bodyPivot.position.set(sim.bodyPosX, idleBob, sim.bodyPosZ);
        char.bodyPivot.rotation.y = sim.spinAngle;
        char.bodyPivot.rotation.z = -sim.bodyPosX * 0.25;
        char.bodyPivot.rotation.x = sim.bodyPosZ * 0.2;

        const invXZ = 1 / Math.sqrt(sim.squashY);
        char.bodyPivot.scale.set(invXZ, sim.squashY, invXZ);

        char.headPivot.rotation.set(sim.headRotX, sim.headRotY, sim.headRotZ);

        // Arms swing playfully on impact or idle
        const armFlail = Math.sin(elapsed * 16) * Math.min(1, sim.shockTimer * 2.5) * 0.65;
        char.leftArmGroup.rotation.z = -0.1 + armFlail + Math.abs(sim.headRotZ) * 0.5;
        char.rightArmGroup.rotation.z = 0.1 - armFlail - Math.abs(sim.headRotZ) * 0.5;
        if (char.tieMesh) {
          char.tieMesh.rotation.z = Math.PI + sim.headRotZ * 0.55;
        }

        // Dizzy orbiting stars
        char.dizzyGroup.visible = sim.dizzyTimer > 0;
        if (char.dizzyGroup.visible) {
          char.dizzyGroup.rotation.y += dt * 5.2;
        }

        // Reactive facial expressions on hit!
        if (sim.shockTimer > 0) {
          char.leftEye.scale.set(1.25, 1.4, 0.6);
          char.rightEye.scale.set(1.25, 1.4, 0.6);
          char.mouth.scale.set(1.4, 1.6, 1.2);
          char.leftBrow.position.y = 0.44;
          char.rightBrow.position.y = 0.44;
        } else {
          char.leftEye.scale.set(1, 1.15, 0.55);
          char.rightEye.scale.set(1, 1.15, 0.55);
          char.mouth.scale.set(1, 1, 1);
          char.leftBrow.position.y = 0.37;
          char.rightBrow.position.y = 0.37;
        }
      }

      // Update 3D Toy Prop strike animation
      if (refs.propGroup) {
        if (sim.propTimer > 0) {
          sim.propTimer = Math.max(0, sim.propTimer - dt);
          refs.propGroup.visible = true;
          const progress = 1 - sim.propTimer / 0.28; // 0 -> 1
          const punchCurve = Math.sin(progress * Math.PI);
          if (sim.propMode === 'slap') {
            refs.propGroup.position.set(
              sim.propDir * (1.8 - punchCurve * 2.0),
              2.15,
              0.95
            );
            refs.propGroup.rotation.set(0, sim.propDir * -0.5, sim.propDir * punchCurve * 0.9);
          } else if (sim.propMode === 'squish') {
            refs.propGroup.position.set(0, 3.6 - punchCurve * 1.45, 0.3);
            refs.propGroup.rotation.set(0.2, 0, 0);
          } else {
            refs.propGroup.position.set(
              sim.propDir * 0.25,
              1.95 + Math.sin(progress * Math.PI) * 0.2,
              2.6 - punchCurve * 1.9
            );
            refs.propGroup.rotation.set(-0.2, 0, sim.propDir * 0.2);
          }
        } else {
          refs.propGroup.visible = false;
        }
      }

      // Target ring animation
      if (refs.targetRing) {
        refs.targetRing.visible = targetActiveRef.current;
        if (targetActiveRef.current) {
          refs.targetRing.position.set(
            Math.sin(elapsed * 1.9) * 0.72,
            2.1 + Math.cos(elapsed * 2.4) * 0.36,
            0.92
          );
          const pulse = 0.9 + Math.sin(elapsed * 7) * 0.14;
          refs.targetRing.scale.set(pulse, pulse, pulse);
        }
      }

      // Update particles
      for (let i = refs.particles.length - 1; i >= 0; i--) {
        const p = refs.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          refs.scene.remove(p.mesh);
          p.mesh.geometry.dispose();
          (p.mesh.material as THREE.Material).dispose();
          refs.particles.splice(i, 1);
          continue;
        }
        p.vel.y -= 9.5 * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.x += p.rotVel.x * dt;
        p.mesh.rotation.y += p.rotVel.y * dt;
        const alpha = 1 - p.life / p.maxLife;
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = alpha;
        p.mesh.scale.setScalar(0.6 + alpha * 0.6);
      }

      // Smooth frame-rate-independent orbit camera + hit screen-shake
      const smoothFactor = 1 - Math.exp(-10 * dt);
      const targetYaw = sim.targetOrbitYaw + cameraYawOffsetRef.current;
      sim.orbitYaw += (targetYaw - sim.orbitYaw) * smoothFactor;
      sim.orbitPitch += (sim.targetOrbitPitch - sim.orbitPitch) * smoothFactor;

      const radius = compactPreviewRef.current ? 4.45 : 6.35;
      const shakeAmt = sim.shakeTimer > 0 ? sim.shakeTimer * 0.55 : 0;
      const sx = (Math.random() - 0.5) * shakeAmt;
      const sy = (Math.random() - 0.5) * shakeAmt;

      camera.position.set(
        Math.sin(sim.orbitYaw) * Math.cos(sim.orbitPitch) * radius + sx,
        (compactPreviewRef.current ? 1.8 : 1.65) + Math.sin(sim.orbitPitch) * radius * 0.65 + sy,
        Math.cos(sim.orbitYaw) * Math.cos(sim.orbitPitch) * radius
      );
      camera.lookAt(0, compactPreviewRef.current ? 1.78 : 1.55, 0);

      renderer.render(threeScene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container || !sceneRefs.current) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 440;
      const aspect = w / h;
      sceneRefs.current.camera.fov = aspect < 0.95 ? 50 : 42;
      sceneRefs.current.camera.aspect = aspect;
      sceneRefs.current.camera.updateProjectionMatrix();
      sceneRefs.current.renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      window.cancelAnimationFrame(rafId);
      if (sceneRefs.current) {
        sceneRefs.current.particles.forEach((p) => {
          p.mesh.geometry.dispose();
          (p.mesh.material as THREE.Material).dispose();
        });
        sceneRefs.current.loadedTextures.forEach((t) => t.dispose());
        if (sceneRefs.current.character) disposeObjectTree(sceneRefs.current.character.root);
        if (sceneRefs.current.environment) disposeObjectTree(sceneRefs.current.environment);
        if (sceneRefs.current.propGroup) disposeObjectTree(sceneRefs.current.propGroup);
        sceneRefs.current.renderer.dispose();
        sceneRefs.current = null;
      }
    };
  }, []);

  // Rebuild 3D Character whenever profile traits / accessories / photo mask change
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;
    if (refs.character) {
      refs.scene.remove(refs.character.root);
      disposeObjectTree(refs.character.root);
    }
    const built = build3DCharacter(profile, usePhotoMask, (tex) => {
      refs.loadedTextures.push(tex);
    });
    refs.character = built;
    refs.scene.add(built.root);

    // Update raycast hit targets
    const targets: THREE.Object3D[] = [];
    built.root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) targets.push(obj);
    });
    refs.hitObjects = targets;
  }, [profile, usePhotoMask]);

  // Rebuild 3D Environment whenever scene changes
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;
    if (refs.environment) {
      refs.scene.remove(refs.environment);
      disposeObjectTree(refs.environment);
    }
    const bgHex =
      scene === 'workplace' ? '#E0F2FE' : scene === 'home' ? '#FFFBEB' : '#ECFDF5';
    refs.scene.background = new THREE.Color(bgHex);
    refs.scene.fog = new THREE.Fog(bgHex, 11, 24);
    const builtEnv = build3DEnvironment(scene);
    refs.environment = builtEnv;
    refs.scene.add(builtEnv);
  }, [scene]);

  // Rebuild 3D Toy Prop whenever toyProp changes
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;
    if (refs.propGroup) {
      refs.scene.remove(refs.propGroup);
      disposeObjectTree(refs.propGroup);
    }
    const prop = build3DToyProp(toyProp);
    prop.visible = false;
    refs.propGroup = prop;
    refs.scene.add(prop);
  }, [toyProp]);

  // Trigger 3D physics reaction whenever lastHit updates
  useEffect(() => {
    if (!lastHit) return;
    const sim = simRef.current;
    const dir = lastHit.swipeDir === 'left' ? -1 : lastHit.swipeDir === 'right' ? 1 : Math.random() > 0.5 ? 1 : -1;

    sim.propTimer = 0.28;
    sim.propDir = dir;
    sim.propMode = lastHit.action;
    sim.shockTimer = 0.45;
    sim.shakeTimer = lastHit.isCritical ? 0.35 : 0.22;

    if (lastHit.action === 'slap') {
      sim.headVelY += dir * 18;
      sim.headVelZ -= dir * 13;
      sim.bodyVelX += dir * 4.5;
      sim.dizzyTimer = 1.1;
    } else if (lastHit.action === 'punch') {
      sim.headVelX -= 18;
      sim.bodyVelZ -= 6.5;
      sim.squashVel -= 4.5;
      sim.dizzyTimer = 1.4;
    } else if (lastHit.action === 'squish') {
      sim.squashY = 0.56;
      sim.squashVel = 5.5;
      sim.headVelX += 6;
    } else if (lastHit.action === 'spin') {
      sim.spinVel = dir * 24;
      sim.dizzyTimer = 2.0;
    } else {
      sim.headVelZ += dir * 8;
      sim.squashY = 0.85;
    }

    spawnBurstParticles(new THREE.Vector3(0, 2.2, 0.75), Boolean(lastHit.isCritical));
  }, [lastHit]);

  // Pointer handling: click/swipe on character hits in 3D, drag on background orbits camera
  const dragRef = useRef<{
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    hitCharacter: boolean;
    hitZone: 'head' | 'body';
    moved: boolean;
  } | null>(null);

  const raycastStage = (clientX: number, clientY: number) => {
    const refs = sceneRefs.current;
    const container = containerRef.current;
    if (!refs || !container) return { hitCharacter: false, hitCritical: false, hitZone: 'head' as const };
    const rect = container.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(ndc, refs.camera);

    let hitCritical = false;
    if (refs.targetRing && targetActiveRef.current) {
      const ringHits = raycaster.intersectObject(refs.targetRing, false);
      if (ringHits.length > 0) hitCritical = true;
    }

    const charHits = raycaster.intersectObjects(refs.hitObjects, false);
    if (charHits.length > 0) {
      const zone = charHits[0].object.userData?.hitZone === 'body' ? 'body' : 'head';
      return { hitCharacter: true, hitCritical, hitZone: zone as 'head' | 'body' };
    }
    return { hitCharacter: false, hitCritical, hitZone: 'head' as const };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const res = raycastStage(e.clientX, e.clientY);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      hitCharacter: res.hitCharacter || res.hitCritical,
      hitZone: res.hitZone,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.lastX;
    const dy = e.clientY - d.lastY;
    if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 10) {
      d.moved = true;
    }
    d.lastX = e.clientX;
    d.lastY = e.clientY;

    // If user dragged on the background, rotate 3D camera around the character
    if (!d.hitCharacter) {
      const sim = simRef.current;
      sim.targetOrbitYaw = Math.max(-1.4, Math.min(1.4, sim.targetOrbitYaw - dx * 0.008));
      sim.targetOrbitPitch = Math.max(0.02, Math.min(0.65, sim.targetOrbitPitch + dy * 0.005));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d) return;

    const totalDx = e.clientX - d.startX;
    const totalDy = e.clientY - d.startY;
    const res = raycastStage(e.clientX, e.clientY);

    if (d.hitCharacter || res.hitCritical || !d.moved) {
      if (Math.abs(totalDx) > 35) {
        onStageHitRef.current({
          action: 'slap',
          swipeDir: totalDx > 0 ? 'right' : 'left',
          screenX: e.clientX,
          screenY: e.clientY,
          hitCritical: res.hitCritical,
          hitZone: d.hitZone,
        });
      } else if (totalDy > 45) {
        onStageHitRef.current({
          action: 'squish',
          screenX: e.clientX,
          screenY: e.clientY,
          hitCritical: res.hitCritical,
          hitZone: d.hitZone,
        });
      } else {
        onStageHitRef.current({
          action: d.hitZone === 'body' ? 'squish' : 'punch',
          screenX: e.clientX,
          screenY: e.clientY,
          hitCritical: res.hitCritical,
          hitZone: d.hitZone,
        });
      }
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="w-full h-full touch-none select-none cursor-crosshair"
      role="application"
      aria-label="Interactive Three.js 3D Cartoon Arena"
    />
  );
};
