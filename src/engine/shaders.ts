/**
 * Custom GLSL shaders for animated host star photospheres, solar corona shells,
 * Rayleigh/Mie planetary atmospheres, and the deep-space galactic nebula backdrop.
 */

export const STAR_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vObjPos;

  void main() {
    vObjPos = normalize(position);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const STAR_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorCore;
  uniform vec3 uColorEdge;
  uniform vec3 uColorCorona;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vObjPos;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x),
        f.y
      ),
      mix(
        mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.07 + vec3(1.7, 9.2, 4.3);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float ndv = clamp(dot(normalize(vNormal), viewDir), 0.0, 1.0);

    vec3 p = vObjPos * 4.5 + vec3(uTime * 0.08, -uTime * 0.05, uTime * 0.04);
    float warp = fbm(p);
    float gran = fbm(vObjPos * 10.5 + warp * 1.45 - vec3(0.0, uTime * 0.14, 0.0));
    float flare = smoothstep(0.60, 0.92, gran * 0.72 + warp * 0.42);
    float spot = smoothstep(0.28, 0.14, gran * warp);

    // Limb darkening blend from incandescent core to fiery edge
    vec3 baseCol = mix(uColorEdge, uColorCore, pow(ndv, 0.55));
    baseCol = mix(baseCol, uColorEdge * 0.52, spot * 0.48);
    baseCol = mix(baseCol, vec3(1.0, 0.98, 0.92), flare * 0.55);

    // Bright chromospheric rim glow
    float rim = pow(1.0 - ndv, 3.0);
    baseCol += uColorCorona * rim * 0.72;

    gl_FragColor = vec4(baseCol * 1.15, 1.0);
  }
`;

export const CORONA_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const CORONA_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uPower;

  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    // BackSide shell: dot(-vNormal, viewDir) is strongest near silhouette interior
    float facing = clamp(dot(-normalize(vNormal), viewDir), 0.0, 1.0);
    float glow = pow(facing, uPower) * uIntensity;
    gl_FragColor = vec4(uColor * glow, glow);
  }
`;

export const ATMOSPHERE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const ATMOSPHERE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform vec3 uLightPos;

  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 lightDir = normalize(uLightPos - vWorldPos);

    float fresnel = pow(clamp(1.0 - max(0.0, dot(n, viewDir)), 0.0, 1.0), 3.1);
    float daySide = smoothstep(-0.35, 0.45, dot(n, lightDir));
    float alpha = fresnel * uIntensity * (0.18 + 0.82 * daySide);
    gl_FragColor = vec4(uColor * alpha * 1.25, alpha);
  }
`;

export const NEBULA_VERTEX_SHADER = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const NEBULA_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uTintA;
  uniform vec3 uTintB;
  varying vec3 vDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x),
        f.y
      ),
      mix(
        mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec3(3.1, 1.7, 5.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    // Tilt galactic plane ~28 degrees
    vec3 d = normalize(vec3(vDir.x, vDir.y * 0.88 + vDir.z * 0.47, -vDir.y * 0.47 + vDir.z * 0.88));
    float band = exp(-abs(d.y) * 5.2);
    float n1 = fbm(d * 2.8);
    float n2 = fbm(d * 5.6 + n1 * 1.1);
    float dust = smoothstep(0.35, 0.72, n2);

    vec3 deepSpace = vec3(0.014, 0.019, 0.036);
    vec3 milky = mix(uTintA, uTintB, smoothstep(0.3, 0.8, n1)) * band * dust * 0.24;
    vec3 subtle = uTintA * pow(n1, 3.0) * 0.06;
    gl_FragColor = vec4(deepSpace + milky + subtle, 1.0);
  }
`;
