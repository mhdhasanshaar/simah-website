import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import {
  BrandLogoKey,
  LogoLayerRole,
  buildLayerSvgMarkup,
  headerIcons,
  sanitizeAndClassifySvg,
} from './svgSanitizer';

export const LUXURY_EXTRUDE_DEFAULTS = {
  bevelEnabled: true,
  bevelThickness: 0.04,
  bevelSize: 0.03,
  bevelSegments: 5,
  curveSegments: 24,
} as const;

export interface LayerExtrudeStyle {
  depth: number;
  bevelThickness?: number;
  bevelSize?: number;
  bevelSegments?: number;
  curveSegments?: number;
  zOffset: number;
  frontMaterial: THREE.Material;
  sideMaterial: THREE.Material;
  /** When true, remaps planar UVs to [0..1] across the layer's bounding box for crisp gradients */
  normalizeUv?: boolean;
  /** Optional subtle backing plate behind the primary extrusion for refined badge relief */
  backingPlate?: {
    depth: number;
    bevelSize: number;
    zOffset: number;
    material: THREE.Material;
  };
  /** Optional translucent or metallic front veneer aligned identically to the layer */
  frontOverlay?: {
    depth: number;
    bevelSize: number;
    zOffset: number;
    frontMaterial: THREE.Material;
    sideMaterial: THREE.Material;
    renderOrder?: number;
  };
}

export interface LogoBuildOptions {
  key: BrandLogoKey;
  svgSource: string;
  targetWidth: number;
  curveDivisions?: number;
  compact?: boolean;
  layers: Partial<Record<LogoLayerRole, LayerExtrudeStyle>>;
}

const svgLoader = new SVGLoader();

/**
 * Removes microscopic consecutive duplicate points (e.g. Illustrator h0 artifacts)
 * so bevel miter expansion stays crisp and never spikes.
 */
function cleanContourPoints(
  points: THREE.Vector2[],
  minDistSq = 0.2,
): THREE.Vector2[] {
  const cleaned: THREE.Vector2[] = [];
  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    if (cleaned.length === 0) {
      cleaned.push(new THREE.Vector2(pt.x, -pt.y));
      continue;
    }
    const prev = cleaned[cleaned.length - 1];
    const dx = pt.x - prev.x;
    const dy = -pt.y - prev.y;
    if (dx * dx + dy * dy >= minDistSq) {
      cleaned.push(new THREE.Vector2(pt.x, -pt.y));
    }
  }
  if (cleaned.length > 2) {
    const first = cleaned[0];
    const last = cleaned[cleaned.length - 1];
    if (first.distanceToSquared(last) < minDistSq) {
      cleaned.pop();
    }
  }
  return cleaned;
}

/**
 * Converts an SVGLoader shape (Y-down) into an upright right-handed 2D THREE.Shape (Y-up)
 * so ExtrudeGeometry produces true outward-facing front, back, and bevel normals.
 * Filters out microscopic zero-area Illustrator debris subpaths (< 8 sq SVG units).
 */
function toUprightCleanShape(
  shape: THREE.Shape,
  divisions: number,
): THREE.Shape | null {
  const extracted = shape.extractPoints(divisions);
  const outer = cleanContourPoints(extracted.shape, 0.18);
  if (outer.length < 3) return null;

  const outerArea = Math.abs(THREE.ShapeUtils.area(outer));
  if (outerArea < 8) return null;

  const upright = new THREE.Shape(outer);
  for (const rawHole of extracted.holes) {
    const holePts = cleanContourPoints(rawHole, 0.18);
    if (holePts.length < 3) continue;
    if (Math.abs(THREE.ShapeUtils.area(holePts)) < 8) continue;
    upright.holes.push(new THREE.Path(holePts));
  }
  return upright;
}

/**
 * Parses an original SIMAH SVG into a sleek, razor-sharp, chamfered, properly
 * pivot-centered 3D sculptural Group with exact world-space extrusion depth and bevels.
 */
export function buildSculptedLogoGroup(options: LogoBuildOptions): {
  group: THREE.Group;
  iconWidth: number;
  inkWidthRatio: number;
  setIconProgress: (progress: number) => void;
} {
  const {
    key,
    svgSource,
    targetWidth,
    layers,
    compact = false,
    curveDivisions = LUXURY_EXTRUDE_DEFAULTS.curveSegments,
  } = options;
  const sanitized = sanitizeAndClassifySvg(key, svgSource);

  const groupedByRole = new Map<LogoLayerRole, typeof sanitized.elements>();
  for (const el of sanitized.elements) {
    const bucket = groupedByRole.get(el.role) ?? [];
    bucket.push(el);
    groupedByRole.set(el.role, bucket);
  }

  const rawGroup = new THREE.Group();
  rawGroup.name = `svg-logo-${key}`;

  // Pass 1: Extract clean upright 2D shapes and compute exact 2D SVG bounds
  // so world-space extrusion depth & bevel dimensions are exact after normalization.
  const extractedLayers: Array<{
    role: LogoLayerRole;
    style: LayerExtrudeStyle;
    shapes: THREE.Shape[];
  }> = [];
  const bounds2D = new THREE.Box2();
  const iconBounds = new THREE.Box2();
  const icon = headerIcons[key];

  for (const [role, roleElements] of groupedByRole.entries()) {
    const style = layers[role];
    if (!style || roleElements.length === 0) continue;

    const layerMarkup = buildLayerSvgMarkup(sanitized.viewBox, roleElements);
    const parsed = svgLoader.parse(layerMarkup);
    const shapes: THREE.Shape[] = [];

    for (const shapePath of parsed.paths) {
      const rawShapes = shapePath.toShapes();
      for (const s of rawShapes) {
        const clean = toUprightCleanShape(s, curveDivisions);
        if (clean) {
          shapes.push(clean);
          for (const pt of clean.getPoints(8)) {
            bounds2D.expandByPoint(pt);
            if (icon.roles.includes(role)) iconBounds.expandByPoint(pt);
          }
        }
      }
    }

    if (shapes.length > 0) {
      extractedLayers.push({ role, style, shapes });
    }
  }

  const raw2DCenter = new THREE.Vector2();
  const raw2DSize = new THREE.Vector2();
  bounds2D.getCenter(raw2DCenter);
  bounds2D.getSize(raw2DSize);

  const maxXY = Math.max(raw2DSize.x, raw2DSize.y, 1);
  const scaleFactor = targetWidth / maxXY;
  const invScale = 1 / scaleFactor;

  const createdMeshes: THREE.Mesh[] = [];
  const lettering = new THREE.Group();
  lettering.name = `${key}-lettering`;

  // Pass 2: Extrude every layer with exact world-space sleek depth & chamfered bevels
  for (const { role, style, shapes } of extractedLayers) {
    const parent = icon.roles.includes(role) ? rawGroup : lettering;
    const bevelThickness =
      style.bevelThickness ?? LUXURY_EXTRUDE_DEFAULTS.bevelThickness;
    const bevelSize = style.bevelSize ?? LUXURY_EXTRUDE_DEFAULTS.bevelSize;
    const bevelSegments = compact ? 1 :
      style.bevelSegments ?? LUXURY_EXTRUDE_DEFAULTS.bevelSegments;
    const curveSegments =
      style.curveSegments ?? LUXURY_EXTRUDE_DEFAULTS.curveSegments;

    const prepareGeometry = (
      geo: THREE.ExtrudeGeometry,
      normalizeUv?: boolean,
    ): THREE.Vector3 => {
      // Scale into exact world units first, then center geometry cleanly while
      // preserving relative XY alignment across multi-layer brand marks.
      geo.scale(scaleFactor, scaleFactor, scaleFactor);
      geo.computeBoundingBox();
      const box = geo.boundingBox!;
      const localCenter = new THREE.Vector3();
      box.getCenter(localCenter);

      // Center each geometry around its own exact pivot using geometry.center()
      // and return the world offset relative to the unified logo center.
      geo.center();

      if (normalizeUv) {
        geo.computeBoundingBox();
        const centeredBox = geo.boundingBox;
        const posAttr = geo.getAttribute('position');
        const uvAttr = geo.getAttribute('uv');
        if (centeredBox && posAttr && uvAttr) {
          const spanX = Math.max(centeredBox.max.x - centeredBox.min.x, 1e-4);
          const spanY = Math.max(centeredBox.max.y - centeredBox.min.y, 1e-4);
          for (let i = 0; i < posAttr.count; i++) {
            const u = (posAttr.getX(i) - centeredBox.min.x) / spanX;
            const v = (posAttr.getY(i) - centeredBox.min.y) / spanY;
            uvAttr.setXY(i, u, v);
          }
          uvAttr.needsUpdate = true;
        }
      }

      // ExtrudeGeometry already supplies flat normals. Combine all coplanar caps
      // and all bevels per layer so each material needs just one draw.
      if (geo.groups.length > 2 && !geo.index) {
        const indices = new Uint32Array(geo.attributes.position.count);
        let offset = 0;
        const groups = geo.groups.slice();
        geo.clearGroups();
        for (const material of [0, 1]) {
          const begin = offset;
          for (const g of groups) {
            if (g.materialIndex !== material) continue;
            for (let i=0; i<g.count; i++) indices[offset++] = g.start + i;
          }
          geo.addGroup(begin, offset - begin, material);
        }
        geo.setIndex(new THREE.BufferAttribute(indices, 1));
      }
      return new THREE.Vector3(
        localCenter.x - raw2DCenter.x * scaleFactor,
        localCenter.y - raw2DCenter.y * scaleFactor,
        0,
      );
    };

    const mainGeo = new THREE.ExtrudeGeometry(shapes, {
      depth: style.depth * invScale,
      bevelEnabled: LUXURY_EXTRUDE_DEFAULTS.bevelEnabled,
      bevelThickness: bevelThickness * invScale,
      bevelSize: bevelSize * invScale,
      bevelSegments,
      curveSegments,
    });
    const mainOffset = prepareGeometry(mainGeo, style.normalizeUv);

    const mainMesh = new THREE.Mesh(mainGeo, [
      style.frontMaterial,
      style.sideMaterial,
    ]);
    mainMesh.name = `${key}-${role}`;
    mainMesh.position.set(mainOffset.x, mainOffset.y, style.zOffset);
    mainMesh.castShadow = true;
    mainMesh.receiveShadow = true;
    parent.add(mainMesh);
    createdMeshes.push(mainMesh);

    // The main extrusion already has a back face. Omit the extra metal plate
    // in the light mesh, retaining the same outline and interactive pivot.
    if (style.backingPlate && !compact) {
      const bp = style.backingPlate;
      const backGeo = new THREE.ExtrudeGeometry(shapes, {
        depth: bp.depth * invScale,
        bevelEnabled: true,
        bevelThickness: bp.bevelSize * invScale * 0.9,
        bevelSize: bp.bevelSize * invScale,
        bevelSegments: 2,
        curveSegments,
      });
      const backOffset = prepareGeometry(backGeo, false);
      const backMesh = new THREE.Mesh(backGeo, bp.material);
      backMesh.name = `${key}-${role}-backing`;
      backMesh.position.set(backOffset.x, backOffset.y, bp.zOffset);
      backMesh.castShadow = false;
      backMesh.receiveShadow = true;
      parent.add(backMesh);
      createdMeshes.push(backMesh);
    }

    if (style.frontOverlay) {
      const ov = style.frontOverlay;
      const ovGeo = new THREE.ExtrudeGeometry(shapes, {
        depth: ov.depth * invScale,
        bevelEnabled: true,
        bevelThickness: ov.bevelSize * invScale * 0.9,
        bevelSize: ov.bevelSize * invScale,
        bevelSegments: compact ? 1 : 2,
        curveSegments,
      });
      const ovOffset = prepareGeometry(ovGeo, false);
      const ovMesh = new THREE.Mesh(ovGeo, [ov.frontMaterial, ov.sideMaterial]);
      ovMesh.name = `${key}-${role}-overlay`;
      ovMesh.position.set(ovOffset.x, ovOffset.y, ov.zOffset);
      ovMesh.castShadow = false;
      ovMesh.receiveShadow = true;
      if (ov.renderOrder !== undefined) {
        ovMesh.renderOrder = ov.renderOrder;
      }
      parent.add(ovMesh);
      createdMeshes.push(ovMesh);
    }
  }

  // Final unified 3D pivot centering across all layers so rotations are dead-center smooth
  if (lettering.children.length) rawGroup.add(lettering);
  rawGroup.updateMatrixWorld(true);
  const finalBox = new THREE.Box3().setFromObject(rawGroup);
  const finalCenter = new THREE.Vector3();
  finalBox.getCenter(finalCenter);

  for (const mesh of createdMeshes) {
    mesh.position.sub(finalCenter);
  }

  // Recenter the surviving symbol as the type recedes. Use the un-bevelled
  // outlines so the last projected frame matches the flat header artwork.
  const center = iconBounds.getCenter(new THREE.Vector2()).sub(raw2DCenter).multiplyScalar(scaleFactor);
  const offset = new THREE.Vector3(center.x - finalCenter.x, center.y - finalCenter.y, 0);
  const width = iconBounds.getSize(new THREE.Vector2()).x;
  return {
    group: rawGroup,
    iconWidth: width * scaleFactor,
    inkWidthRatio: width / Number(icon.viewBox.split(' ')[2]),
    setIconProgress(progress) {
      rawGroup.position.copy(offset).multiplyScalar(-progress);
      lettering.position.copy(offset).multiplyScalar(progress);
      lettering.scale.setScalar(1 - progress);
      lettering.visible = progress < .999;
    },
  };
}
