import * as THREE from 'three';

export const DIAMOND_BADGE_CONFIG = {
  /** Rounded-square edge length before 45-degree rotation */
  squareSize: 0.33,
  /** Corner fillet radius of the rounded square */
  cornerRadius: 0.056,
  /** Ultra-thin dark crystal glass extrusion depth */
  glassDepth: 0.012,
  glassBevelThickness: 0.004,
  glassBevelSize: 0.0035,
  /** Razor-thin chamfered metallic rim width & depth */
  rimWidth: 0.016,
  rimDepth: 0.02,
  rimBevelThickness: 0.0045,
  rimBevelSize: 0.0035,
  bevelSegments: 4,
  curveSegments: 20,
  /** Exact 45-degree diamond rotation (Math.PI / 4) */
  diamondRotationZ: Math.PI / 4,
  /** Upright icon orientation (0 deg — never tilted with the diamond) */
  iconRotationZ: 0,
  /** Generous upright icon size relative to the diamond interior */
  iconPlaneSize: 0.255,
  /** Smooth hover scale target (1.0 -> 1.22) */
  idleScale: 1.0,
  hoverScale: 1.22,
  /** Dark crystal glass PBR specification */
  glassMaterial: {
    colorHex: '#100a1a',
    transparent: true,
    opacity: 0.35,
    hoverOpacity: 0.5,
    roughness: 0.1,
    metalness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  },
  /** Champagne gold idle rim + brand purple/gold hover illumination */
  rimIdleHex: '#E5C158',
  hoverBrandPurpleHex: '#972587',
  hoverWarmGoldHex: '#E5C158',
} as const;

/**
 * Creates a centered rounded-square 2D path or shape suitable for sleek 3D diamond badges.
 */
export function createRoundedSquareShape(
  size: number,
  cornerRadius: number,
): THREE.Shape {
  const half = size / 2;
  const r = Math.min(cornerRadius, half * 0.48);
  const shape = new THREE.Shape();

  shape.moveTo(-half + r, -half);
  shape.lineTo(half - r, -half);
  shape.quadraticCurveTo(half, -half, half, -half + r);
  shape.lineTo(half, half - r);
  shape.quadraticCurveTo(half, half, half - r, half);
  shape.lineTo(-half + r, half);
  shape.quadraticCurveTo(-half, half, -half, half - r);
  shape.lineTo(-half, -half + r);
  shape.quadraticCurveTo(-half, -half, -half + r, -half);
  shape.closePath();

  return shape;
}

/**
 * Creates a centered hollow rounded-square frame shape so ExtrudeGeometry produces
 * a razor-thin, chamfered metallic bezel framing the dark crystal glass interior.
 */
export function createRoundedSquareFrameShape(
  outerSize: number,
  innerSize: number,
  outerRadius: number,
  innerRadius: number,
): THREE.Shape {
  const outer = createRoundedSquareShape(outerSize, outerRadius);
  const half = innerSize / 2;
  const r = Math.min(innerRadius, half * 0.48);
  const hole = new THREE.Path();

  // Clockwise inner cutout matching Three.js Shape hole winding
  hole.moveTo(-half + r, -half);
  hole.quadraticCurveTo(-half, -half, -half, -half + r);
  hole.lineTo(-half, half - r);
  hole.quadraticCurveTo(-half, half, -half + r, half);
  hole.lineTo(half - r, half);
  hole.quadraticCurveTo(half, half, half, half - r);
  hole.lineTo(half, -half + r);
  hole.quadraticCurveTo(half, -half, half - r, -half);
  hole.closePath();

  outer.holes.push(hole);
  return outer;
}

/**
 * Builds the ultra-thin chamfered dark crystal glass rounded-square geometry.
 */
export function buildDiamondGlassGeometry(): THREE.ExtrudeGeometry {
  const {
    squareSize,
    cornerRadius,
    glassDepth,
    glassBevelThickness,
    glassBevelSize,
    bevelSegments,
    curveSegments,
  } = DIAMOND_BADGE_CONFIG;

  const shape = createRoundedSquareShape(squareSize, cornerRadius);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: glassDepth,
    bevelEnabled: true,
    bevelThickness: glassBevelThickness,
    bevelSize: glassBevelSize,
    bevelSegments,
    curveSegments,
  });
  geo.center();
  return geo;
}

/**
 * Builds the razor-thin chamfered champagne-gold metallic rim frame geometry.
 */
export function buildDiamondRimGeometry(): THREE.ExtrudeGeometry {
  const {
    squareSize,
    cornerRadius,
    rimWidth,
    rimDepth,
    rimBevelThickness,
    rimBevelSize,
    bevelSegments,
    curveSegments,
  } = DIAMOND_BADGE_CONFIG;

  const outerSize = squareSize + rimWidth * 2;
  const innerSize = squareSize - 0.004;
  const outerRadius = cornerRadius + rimWidth * 0.75;
  const innerRadius = Math.max(0.015, cornerRadius - 0.003);

  const frameShape = createRoundedSquareFrameShape(
    outerSize,
    innerSize,
    outerRadius,
    innerRadius,
  );

  const geo = new THREE.ExtrudeGeometry(frameShape, {
    depth: rimDepth,
    bevelEnabled: true,
    bevelThickness: rimBevelThickness,
    bevelSize: rimBevelSize,
    bevelSegments,
    curveSegments,
  });
  geo.center();
  return geo;
}
