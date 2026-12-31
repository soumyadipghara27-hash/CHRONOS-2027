export const particleFragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorAccent;
  uniform float uTime;
  varying float vMix;
  varying float vEnergy;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float core = smoothstep(0.22, 0.0, d);
    float halo = pow(1.0 - d * 2.0, 2.4);
    vec3 baseColor = mix(uColorA, uColorB, vMix);
    float shimmer = 0.5 + 0.5 * sin(uTime * 2.2 + vEnergy * 6.0);
    vec3 finalColor = mix(baseColor, uColorAccent, vEnergy * 0.65 + shimmer * 0.15);
    float alpha = (core * 0.95 + halo * 0.72);
    gl_FragColor = vec4(finalColor * (1.15 + core * 0.6), alpha);
  }
`;
