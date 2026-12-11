const canvas = document.querySelector('#gloss');
const photo = document.querySelector('#gloss-photo');
const replay = document.querySelector('.replay');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let animationFrame = 0;
let draw;

const vertexSource = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    gl_Position = vec4(aPosition, 0.0, 1.0);
    vUv = vec2(aPosition.x + 1.0, 1.0 - aPosition.y) * 0.5;
  }
`;

// Radial wave and slope-based reflection adapted from Paweł Płóciennik's WaterDrop (MIT).
// The angled softbox pass and single-image crop are specific to this composition.
const fragmentSource = `
  precision mediump float;
  varying vec2 vUv;
  uniform sampler2D uPhoto;
  uniform vec2 uCrop;
  uniform float uAspect;
  uniform float uProgress;

  float wave(float s, float time) {
    float envelope = smoothstep(-0.08, 0.05, s) * exp(-max(0.0, s) * 4.7);
    return envelope * sin(39.0 * s + 8.0 * time);
  }

  void main() {
    vec2 ratio = vec2(uAspect, 1.0);
    vec2 delta = (vUv - vec2(0.39, 0.41)) * ratio;
    float radius = length(delta);
    vec2 direction = delta / max(0.002, radius);
    float phase = uProgress * 1.25 - radius;
    float envelope = smoothstep(0.0, 0.13, uProgress) * (1.0 - smoothstep(0.60, 1.0, uProgress));
    float slope = (wave(phase - 0.008, uProgress) - wave(phase + 0.008, uProgress)) * 2.1 * envelope;
    vec2 bent = vUv - direction * slope * 0.029 / ratio;
    vec3 base = texture2D(uPhoto, (bent - 0.5) * uCrop + 0.5).rgb;
    float glint = max(0.0, -dot(direction, vec2(0.6, -0.8)) * slope);

    float sweep = dot(vUv, vec2(0.72, 0.46)) - mix(-0.22, 1.38, uProgress);
    float lamp = exp(-pow(abs(sweep) * 11.0, 1.7));
    float edge = exp(-pow(abs(sweep - 0.044) * 37.0, 1.7));
    vec3 light = vec3(1.0, 0.82, 0.68) * (lamp * 0.28 + edge * 0.09 + glint * 0.23);
    gl_FragColor = vec4(base + (1.0 - base) * light * envelope, 1.0);
  }
`;

function createRenderer() {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
  if (!gl) return;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return;
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
  gl.uniform1i(gl.getUniformLocation(program, 'uPhoto'), 0);
  const crop = gl.getUniformLocation(program, 'uCrop');
  const aspect = gl.getUniformLocation(program, 'uAspect');
  const progress = gl.getUniformLocation(program, 'uProgress');
  const photoAspect = photo.naturalWidth / photo.naturalHeight;

  return (time) => {
    const frameAspect = canvas.width / canvas.height;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(aspect, frameAspect);
    gl.uniform2f(crop, Math.min(1, frameAspect / photoAspect), Math.min(1, photoAspect / frameAspect));
    gl.uniform1f(progress, time);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}

function stop() {
  cancelAnimationFrame(animationFrame);
  canvas.hidden = true;
}

function play() {
  if (motion.matches || !draw) return;
  cancelAnimationFrame(animationFrame);
  const frame = photo.getBoundingClientRect();
  const density = Math.min(1.5, window.devicePixelRatio);
  canvas.width = Math.round(frame.width * density);
  canvas.height = Math.round(frame.height * density);
  if (!canvas.width || !canvas.height) return;
  canvas.hidden = false;
  draw(0);
  const start = performance.now();
  const tick = (now) => {
    const time = (now - start) / 1370;
    if (time >= 1) {
      stop();
      return;
    }
    draw(time);
    animationFrame = requestAnimationFrame(tick);
  };
  animationFrame = requestAnimationFrame(tick);
}

async function enable() {
  if (motion.matches) return;
  try {
    await photo.decode();
    if (motion.matches) return;
    draw ??= createRenderer();
    if (!draw) return;
    replay.hidden = false;
    if (photo.getBoundingClientRect().top < innerHeight && !document.hidden) play();
  } catch {
    stop();
  }
}

replay.addEventListener('click', play);
canvas.addEventListener('webglcontextlost', () => {
  stop();
  draw = undefined;
  replay.hidden = true;
});
motion.addEventListener('change', () => {
  if (motion.matches) {
    stop();
    replay.hidden = true;
  } else {
    enable();
  }
});
enable();
