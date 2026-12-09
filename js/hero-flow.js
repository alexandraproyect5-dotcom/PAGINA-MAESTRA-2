/* ==========================================================================
   HERO ELECTRIC BLUE IRIDESCENT SILK CONTOUR SHADER (WebGL)
   - Animated 8-step Perlin curl/flow silk folds in Abyssal Navy -> Cobalt -> Cyan -> Aqua-Mint
   - Mouse-tracked SDF sculptural silk fold with metallic crest highlights
   - Subtle diagonal silk micro-weave sheen & seamless exponential fade to #000000
   ========================================================================== */

(() => {
  "use strict";

  const canvas = document.getElementById("heroFlowCanvas");
  if (!canvas) return;

  const gl =
    canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" }) ||
    canvas.getContext("webgl", { alpha: false, antialias: true });

  if (!gl) {
    canvas.style.display = "none";
    return;
  }

  const vertSrc = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const fragSrc = `
    precision highp float;
    varying vec2 vUv;

    uniform vec2 uRes;
    uniform float uTime;
    uniform vec2 uMouse;
    uniform float uHeroRatio;

    // 3D hash & Perlin-style gradient noise
    vec3 hash33(vec3 p) {
      p = vec3(
        dot(p, vec3(127.1, 311.7, 74.7)),
        dot(p, vec3(269.5, 183.3, 246.1)),
        dot(p, vec3(113.5, 271.9, 124.6))
      );
      return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
    }

    float perlin3(vec3 p) {
      vec3 i = floor(p);
      vec3 f = fract(p);
      vec3 u = f * f * (3.0 - 2.0 * f);

      float n000 = dot(hash33(i + vec3(0.0, 0.0, 0.0)), f - vec3(0.0, 0.0, 0.0));
      float n100 = dot(hash33(i + vec3(1.0, 0.0, 0.0)), f - vec3(1.0, 0.0, 0.0));
      float n010 = dot(hash33(i + vec3(0.0, 1.0, 0.0)), f - vec3(0.0, 1.0, 0.0));
      float n110 = dot(hash33(i + vec3(1.0, 1.0, 0.0)), f - vec3(1.0, 1.0, 0.0));
      float n001 = dot(hash33(i + vec3(0.0, 0.0, 1.0)), f - vec3(0.0, 0.0, 1.0));
      float n101 = dot(hash33(i + vec3(1.0, 0.0, 1.0)), f - vec3(1.0, 0.0, 1.0));
      float n011 = dot(hash33(i + vec3(0.0, 1.0, 1.0)), f - vec3(0.0, 1.0, 1.0));
      float n111 = dot(hash33(i + vec3(1.0, 1.0, 1.0)), f - vec3(1.0, 1.0, 1.0));

      float nx00 = mix(n000, n100, u.x);
      float nx10 = mix(n010, n110, u.x);
      float nx01 = mix(n001, n101, u.x);
      float nx11 = mix(n011, n111, u.x);

      float nxy0 = mix(nx00, nx10, u.y);
      float nxy1 = mix(nx01, nx11, u.y);

      return mix(nxy0, nxy1, u.z);
    }

    // 2D SDF equilateral triangle (warped into fluid silk creases)
    float sdTriangle(vec2 p, float r) {
      const float k = 1.7320508;
      p.x = abs(p.x) - r;
      p.y = p.y + r / k;
      if (p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0;
      p.x -= clamp(p.x, -2.0 * r, 0.0);
      return -length(p) * sign(p.y);
    }

    vec3 blendOverlay(vec3 base, vec3 blend) {
      vec3 lo = 2.0 * base * blend;
      vec3 hi = 1.0 - 2.0 * (1.0 - base) * (1.0 - blend);
      return mix(lo, hi, step(0.5, base));
    }

    float grain(vec2 co, float t) {
      return fract(sin(dot(co + fract(t), vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 uv = vUv;
      float aspect = uRes.x / max(uRes.y, 1.0);
      float t = uTime * 0.14;

      // 5-step Perlin curl flow advection (high-FPS sculptural liquid silk folds)
      vec2 st = uv;
      vec2 aspectVec = vec2(aspect, 1.0);
      vec2 mouseOffset = (uMouse - 0.5) * 0.45;

      for (int i = 0; i < 5; i++) {
        float fi = float(i);
        vec3 p = vec3((st - 0.5) * aspectVec * (1.52 + fi * 0.095) + mouseOffset * 0.26, t * 0.42 + fi * 0.11);
        float ang = perlin3(p) * 6.2831853 * 0.64;
        st += vec2(cos(ang), sin(ang)) * 0.042;
      }

      // Directional surface normals / sharp metallic silk folds (matching uploaded blue silk)
      float fA = perlin3(vec3((st - 0.5) * aspectVec * 1.65, t * 0.36));
      float fB = perlin3(vec3((st - 0.5) * aspectVec * 1.65 + vec2(0.055, -0.055), t * 0.36));
      float fC = perlin3(vec3((st - 0.5) * aspectVec * 2.25 + vec2(-0.04, 0.06), t * 0.30));

      float slope = fA - fB;
      float valley = smoothstep(-0.32, 0.18, fA + fC * 0.35);
      float ridge = smoothstep(-0.10, 0.38, slope + 0.14);
      float sharpCrest = pow(clamp(1.0 - abs(slope * 3.8 - 0.35), 0.0, 1.0), 4.0) * smoothstep(0.05, 0.55, ridge);

      // Electric Blue -> Turquoise -> Iridescent Aqua-Mint palette (sampled from reference)
      vec3 cAbyss   = vec3(0.015, 0.028, 0.055); // #04070E Deep silk shadow
      vec3 cNavy    = vec3(0.032, 0.145, 0.420); // #08256B Deep ocean blue
      vec3 cCobalt  = vec3(0.055, 0.310, 0.820); // #0E4FD1 Rich electric cobalt
      vec3 cCyan    = vec3(0.110, 0.680, 0.780); // #1CADC7 Luminous turquoise
      vec3 cMint    = vec3(0.560, 0.960, 0.780); // #8FF5C7 Iridescent mint-aqua
      vec3 cIce     = vec3(0.840, 1.000, 0.800); // #D6FFCC Specular silk crest

      // Flow-driven tonal wave
      float wave = clamp((st.x * 0.48 + (1.0 - st.y) * 0.52) * 0.62 + valley * 0.58, 0.0, 1.0);

      vec3 col = mix(cAbyss, cNavy, smoothstep(0.06, 0.34, wave));
      col = mix(col, cCobalt, smoothstep(0.24, 0.58, wave));
      col = mix(col, cCyan, smoothstep(0.54, 0.82, wave + ridge * 0.22));
      col = mix(col, cMint, smoothstep(0.76, 0.98, wave + ridge * 0.28) * 0.82);

      // Carve deep dark velvet shadow troughs like the diagonal creases in the reference
      float shadowFold = smoothstep(0.18, -0.34, slope) * smoothstep(0.65, 0.15, valley);
      col = mix(col, cAbyss, shadowFold * 0.78);

      // Mouse-tracked warped SDF silk fold
      vec2 triUv = (st - uMouse) * aspectVec;
      float rot = t * 0.18 + (uMouse.x - 0.5) * 0.6;
      float cr = cos(rot), sr = sin(rot);
      triUv = mat2(cr, -sr, sr, cr) * triUv;

      float d = sdTriangle(triUv, 0.42);
      float foldMask = 1.0 - smoothstep(-0.16, 0.24, d);
      float foldRim  = exp(-abs(d) * 7.8) * 0.72;

      vec3 foldTone = mix(cCobalt, cMint, 0.42 + 0.58 * ridge);
      col = mix(col, blendOverlay(col, foldTone), foldMask * 0.48);
      col += mix(cCyan, cIce, 0.62) * foldRim * 0.42;

      // Soft elliptical readability cushion behind centered Hero typography (deep midnight blue, zero hard edges)
      float hRatioV = clamp(uHeroRatio, 0.25, 1.0);
      vec2 vHeroUv = vec2(uv.x, 1.0 - (1.0 - uv.y) / hRatioV);
      vec2 textDelta = (vHeroUv - vec2(0.50, 0.50)) * vec2(1.75, 2.25);
      float textCushion = exp(-dot(textDelta, textDelta) * 1.15);

      // Sharp iridescent aqua-mint crest highlights (softened behind text so white letters never wash out)
      float crestDamp = mix(1.0, 0.28, textCushion);
      col += mix(cMint, cIce, 0.55) * sharpCrest * 0.55 * crestDamp;
      col += cCyan * pow(ridge, 3.0) * 0.18 * crestDamp;

      // Ultra-subtle diagonal silk micro-mesh texture along bright highlights (matches reference sheen)
      vec2 meshCoord = gl_FragCoord.xy * 0.42;
      float mesh = (sin(meshCoord.x + meshCoord.y) * sin(meshCoord.x - meshCoord.y)) * 0.5 + 0.5;
      float highlightAmt = smoothstep(0.35, 0.85, dot(col, vec3(0.2, 0.5, 0.3)));
      col *= 1.0 + (mesh - 0.5) * 0.08 * highlightAmt;

      // Deep sapphire-navy atmospheric darkening directly behind the Hero text block
      vec3 cTextDepth = vec3(0.010, 0.032, 0.105);
      col = mix(col, mix(col * 0.42, cTextDepth, 0.48), textCushion * 0.72);

      // Smooth exponential fade to pure black across bottom half of extended canvas (zero hard seam)
      float bottomFade = smoothstep(0.02, 0.58, uv.y);
      col *= bottomFade * bottomFade;

      // Subtle top depth so floating navbar stays crisp
      float topShade = mix(0.72, 1.0, smoothstep(1.0, 0.62, vHeroUv.y));
      col *= topShade;

      // Fine analog film grain (fades out cleanly into pure #000 at bottom)
      float g = (grain(gl_FragCoord.xy, uTime * 2.0) - 0.5) * 0.044 * bottomFade;
      col = clamp(col + g, 0.0, 1.0);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }

  const vs = compile(gl.VERTEX_SHADER, vertSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, "uRes");
  const uTime = gl.getUniformLocation(prog, "uTime");
  const uMouse = gl.getUniformLocation(prog, "uMouse");
  const uHeroRatio = gl.getUniformLocation(prog, "uHeroRatio");

  let targetX = 0.58,
    targetY = 0.48;
  let curX = targetX,
    curY = targetY;

  const hero = canvas.closest(".hero-story-wrap") || canvas.closest(".hero-block") || document.body;

  window.addEventListener(
    "pointermove",
    (e) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.height <= 0) return;
      targetX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      targetY = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
    },
    { passive: true }
  );

  let width = 1,
    height = 1,
    heroRatio = 0.65;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.0);
    width = Math.max(1, Math.floor(rect.width * dpr));
    height = Math.max(1, Math.floor(rect.height * dpr));
    heroRatio = Math.min(1, Math.max(0.3, (window.innerHeight || 800) / Math.max(1, rect.height)));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
  };
  resize();
  window.addEventListener("resize", resize);

  let visible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
    }).observe(hero);
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const start = performance.now();
  let drawnFirst = false;

  const tick = (now) => {
    const loaderActive = !document.body.classList.contains("hero-revealed");
    if (visible && !document.hidden && (!loaderActive || !drawnFirst)) {
      drawnFirst = true;
      const elapsed = reduced ? 0.5 : (now - start) * 0.001;
      const idleX = targetX + Math.sin(elapsed * 0.35) * 0.04;
      const idleY = targetY + Math.cos(elapsed * 0.28) * 0.03;
      curX += (idleX - curX) * 0.055;
      curY += (idleY - curY) * 0.055;

      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, curX, curY);
      gl.uniform1f(uHeroRatio, heroRatio);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    if (!reduced) requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
})();
