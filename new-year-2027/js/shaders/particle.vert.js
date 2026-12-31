export const particleVertexShader = /* glsl */ `
  attribute vec3 aTarget;
  attribute vec3 aRandom;
  attribute float aSize;
  uniform float uTime;
  uniform float uMorph;
  uniform float uExplode;
  uniform float uPixelRatio;
  uniform vec2 uMouse;
  uniform float uBlast;
  varying float vMix;
  varying float vEnergy;
  void main() {
    vec3 basePos = mix(position, aTarget, smoothstep(0.0, 1.0, uMorph));
    vec3 scatterDir = normalize(aRandom * 2.0 - 1.0);
    float scatterAmount = (uExplode * 5.2 + uBlast * 4.5) * (0.4 + aRandom.x * 1.1);
    vec3 pos = basePos + scatterDir * scatterAmount;
    float wave = sin(uTime * 1.4 + basePos.x * 0.65 + aRandom.y * 6.2831);
    pos.y += wave * 0.055;
    pos.z += cos(uTime * 1.1 + basePos.y * 0.8 + aRandom.z * 6.2831) * 0.06;
    vec2 mouseWorld = uMouse * vec2(5.5, 3.0);
    vec2 diff = pos.xy - mouseWorld;
    float dist = length(diff);
    float force = smoothstep(2.2, 0.0, dist);
    pos.xy += normalize(diff + 0.0001) * force * 0.65;
    pos.z += force * 0.85;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    float sizeFactor = aSize * (1.0 + uExplode * 0.45 + force * 0.55);
    gl_PointSize = sizeFactor * uPixelRatio * (240.0 / max(-mvPosition.z, 1.0));
    vMix = uMorph;
    vEnergy = clamp(force * 0.9 + uExplode * 0.8 + uBlast * 1.2 + aRandom.z * 0.35, 0.0, 1.0);
  }
`;
