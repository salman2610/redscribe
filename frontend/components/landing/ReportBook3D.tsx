'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const W = 2.5;
const H = 3.5;
const TW = 800;
const TH = 1120;
const INK = '#111110';
const RED = '#B81D24';

export function ReportBook3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;

    let R: THREE.WebGLRenderer;
    try {
      R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    } catch {
      return;
    }

    const G = 'Inter, system-ui, sans-serif';
    const S = '"Instrument Serif", Georgia, serif';
    const M = '"JetBrains Mono", monospace';

    R.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    cam.position.z = 8.6;

    // Warm studio lighting for realistic matte 120gsm uncoated paper
    scene.add(new THREE.AmbientLight(0xfffdf9, 2.15));
    const dl = new THREE.DirectionalLight(0xffffff, 0.72);
    dl.position.set(-2.5, 4.5, 6.5);
    scene.add(dl);
    const rim = new THREE.DirectionalLight(0xfff5eb, 0.25);
    rim.position.set(3.5, -2, 3);
    scene.add(rim);

    const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
    const sm = (v: number) => v * v * (3 - 2 * v);
    const rs = (() => {
      let s = 11;
      return () => (s = (s * 16807) % 2147483647) / 2147483647;
    })();

    const mk = () => {
      const c = document.createElement('canvas');
      c.width = TW;
      c.height = TH;
      return c;
    };

    const tex = (c: HTMLCanvasElement, fl?: number) => {
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      if (fl) {
        t.repeat.x = -1;
        t.offset.x = 1;
      }
      return t;
    };

    const pg = (d: (ctx: CanvasRenderingContext2D) => void, fl?: number) => {
      const c = mk();
      d(c.getContext('2d')!);
      return tex(c, fl);
    };

    const T = (
      x: CanvasRenderingContext2D,
      s: string,
      a: number,
      b: number,
      f: string,
      c: string,
      al?: CanvasTextAlign
    ) => {
      x.font = f;
      x.fillStyle = c;
      x.textAlign = al || 'left';
      x.fillText(s, a, b);
    };

    const wr = (
      x: CanvasRenderingContext2D,
      s: string,
      a: number,
      b: number,
      w: number,
      l: number
    ) => {
      x.textAlign = 'left';
      let t = '';
      for (const k of s.split(' ')) {
        if (x.measureText(t + k).width > w && t) {
          x.fillText(t, a, b);
          b += l;
          t = '';
        }
        t += k + ' ';
      }
      x.fillText(t, a, b);
      return b + l;
    };

    // Warm ivory paper matching the website (#FAF8F3 / #F2EDE4)
    const base = (x: CanvasRenderingContext2D) => {
      x.fillStyle = '#FAF8F3';
      x.fillRect(0, 0, TW, TH);
      for (let i = 0; i < 900; i++) {
        x.fillStyle = `rgba(20,20,19,${rs() * 0.018})`;
        x.fillRect(rs() * TW, rs() * TH, 2, 2);
      }
    };

    /* ---- Page Art (White & Red Editorial) ---- */
    let coverLogo: HTMLImageElement | null = null;
    const cover = (x: CanvasRenderingContext2D) => {
      base(x);
      if (coverLogo && coverLogo.complete && coverLogo.naturalWidth > 0) {
        x.drawImage(coverLogo, 60, 86, 300, 101);
      } else {
        x.fillStyle = RED;
        x.beginPath();
        x.moveTo(74, 152);
        x.lineTo(94, 96);
        x.lineTo(132, 96);
        x.lineTo(126, 122);
        x.lineTo(140, 152);
        x.lineTo(120, 152);
        x.lineTo(108, 128);
        x.lineTo(96, 128);
        x.lineTo(90, 152);
        x.fill();
        T(x, 'RedScribe', 152, 142, `700 38px ${G}`, INK);
      }
      T(x, 'SECURITY', 740, 106, `500 16px ${M}`, '#666', 'right');
      T(x, 'ASSESSMENT', 740, 128, `500 16px ${M}`, '#666', 'right');
      T(x, 'REPORT v1.0', 740, 150, `500 16px ${M}`, '#666', 'right');

      ['Security', 'Assessment', 'Report'].forEach((s, i) =>
        T(x, s, 64, 370 + i * 108, `italic 400 116px ${S}`, INK)
      );

      [
        ['CLIENT', 660, 'Acme Technologies'] as const,
        ['ASSESSMENT', 760, 'Web Application VAPT'] as const,
        ['DATE', 860, '10 Dec 2026'] as const,
      ].forEach(([k, y, v]) => {
        T(x, k, 66, y, `500 16px ${M}`, '#777');
        T(x, v, 66, y + 36, `italic 500 26px ${G}`, INK);
      });

      // Clean architectural grey + crimson bottom block
      x.fillStyle = '#E6E2DA';
      x.fillRect(0, 930, TW, 190);
      x.fillStyle = '#D2CCC1';
      x.beginPath();
      x.moveTo(0, 1120);
      x.lineTo(520, 930);
      x.lineTo(520, 1120);
      x.fill();

      x.fillStyle = RED;
      x.beginPath();
      x.moveTo(430, 930);
      x.lineTo(760, 930);
      x.lineTo(760, 1120);
      x.lineTo(580, 1120);
      x.lineTo(580, 995);
      x.lineTo(430, 995);
      x.fill();
    };

    const raw = (x: CanvasRenderingContext2D) => {
      base(x);
      T(x, 'Raw scan output', 60, 90, `500 20px ${M}`, RED);
      T(x, 'nmap · nessus · burp · zap · nuclei', 740, 90, `500 16px ${M}`, '#777', 'right');
      const L = [
        'PORT STATE SERVICE VERSION',
        '22/tcp open ssh OpenSSH 8.2p1',
        '80/tcp open http nginx 1.18',
        '443/tcp open ssl/http nginx',
        '3306/tcp open mysql MySQL 5.7',
        '8080/tcp open http-proxy',
        '| http-title: Acme Portal',
        '| ssl-cert: TLSv1.0 weak',
        'nessus 10335 TCP timestamps',
        'nessus 11219 SYN scan',
        'zap 10021 X-Content-Type',
        'zap 10038 CSP not set',
        'nuclei [tech-detect] nginx',
        'nuclei [cookie-no-httponly]',
        'burp GET /api/v1/users 200',
        'burp POST /login 500',
      ];
      x.font = `500 17px ${M}`;
      x.textAlign = 'left';
      for (let i = 0, y = 130; y < 1070; i++, y += 22) {
        x.fillStyle = `rgba(30,30,30,${0.32 + rs() * 0.45})`;
        x.fillText(1000 + i * 7 + '  ' + L[(i * 5 + (i % 3)) % L.length], 60, y);
      }
      x.fillStyle = RED;
      x.fillRect(40, 588, 720, 40);
      T(x, '>> SQLi  POST /login  param: username', 60, 615, `500 19px ${M}`, '#fff');
    };

    const finding = (x: CanvasRenderingContext2D) => {
      base(x);
      T(x, 'Finding 01', 60, 96, `500 20px ${M}`, RED);
      T(x, 'SQL Injection', 60, 190, `italic 400 76px ${S}`, INK);
      T(x, 'in the login form', 60, 262, `italic 400 76px ${S}`, INK);
      x.fillStyle = RED;
      x.fillRect(60, 300, 170, 44);
      T(x, 'CRITICAL', 145, 331, `700 22px ${G}`, '#fff', 'center');
      T(x, '9.8', 740, 330, `italic 400 120px ${S}`, RED, 'right');
      T(x, 'CVSS 3.1', 740, 364, `500 18px ${M}`, '#555', 'right');
      [
        ['Weakness', 'CWE-89'],
        ['OWASP', 'A03 Injection'],
        ['Asset', 'app.acme-corp.com/login'],
      ].forEach(([k, v], i) => {
        const y = 430 + i * 52;
        x.fillStyle = 'rgba(14,14,14,.18)';
        x.fillRect(60, y - 32, 680, 1);
        T(x, k, 60, y, `500 18px ${M}`, '#666');
        T(x, v, 740, y, `700 24px ${G}`, INK, 'right');
      });
      T(x, 'Impact', 60, 640, `500 18px ${M}`, RED);
      x.font = `500 24px ${G}`;
      x.fillStyle = '#222';
      wr(
        x,
        'The username parameter accepts unsanitized input, so an attacker can change the SQL query and sign in as any user without a password.',
        60,
        682,
        680,
        34
      );
      T(x, 'Fix', 60, 860, `500 18px ${M}`, RED);
      x.font = `500 24px ${G}`;
      x.fillStyle = '#222';
      wr(
        x,
        'Use parameterized queries, validate input on the server, and give the database account only the access it needs.',
        60,
        902,
        680,
        34
      );
      for (let i = 0; i < 5; i++) {
        x.fillStyle = i === 4 ? RED : '#e5e0d8';
        x.fillRect(60 + i * 140, 1040, 128, 12);
      }
    };

    const evid = (x: CanvasRenderingContext2D) => {
      base(x);
      T(x, 'Evidence', 60, 96, `500 20px ${M}`, RED);
      x.fillStyle = '#141413';
      x.fillRect(50, 140, 700, 300);
      x.fillRect(50, 470, 700, 260);
      const L = (a: string, y: number, c?: string) =>
        T(x, a, 74, y, `500 19px ${M}`, c || '#e8e4dc');
      L('POST /login HTTP/1.1', 185);
      L('Host: app.acme-corp.com', 215);
      L('Content-Type: application/x-www-form-urlencoded', 245);
      L("username=' OR 1=1--&password=x", 320, '#ff5a62');
      L('HTTP/1.1 200 OK', 520);
      L('Set-Cookie: session=eyJhZG1pbiI6dHJ1ZX0', 550);
      L('{"user":"admin","role":"superuser"}', 620, '#ff5a62');
      T(x, 'Fig 1. Login bypassed with a single quote.', 60, 800, `italic 400 32px ${S}`, '#222');
    };

    const lines: [string, number][][] = [
      [['Prepared for ', 0], ['Acme Technologies Pvt Ltd', 1]],
      [['Lead tester: ', 0], ['J. Doe, OSCP', 1]],
      [['Target: ', 0], ['app.acme-corp.com', 1], [' at ', 0], ['203.0.113.42', 1]],
      [['Recovered login: ', 0], ['admin / hunter2!', 1]],
      [['Findings: ', 0], ['9 total, 1 critical', 1]],
      [['Next review: ', 0], ['Q1 2027', 1]],
    ];

    const redact = (x: CanvasRenderingContext2D, r: number) => {
      base(x);
      T(x, 'Client briefing', 60, 100, `500 18px ${M}`, RED);
      T(x, 'Declassified', 60, 200, `italic 400 84px ${S}`, INK);
      lines.forEach((ln, i) => {
        let px = 60;
        const y = 340 + i * 84;
        ln.forEach(([s, k]) => {
          x.font = `500 28px ${G}`;
          x.textAlign = 'left';
          x.fillStyle = '#1a1a1a';
          x.fillText(s, px, y);
          const w = x.measureText(s).width;
          if (k && r < 0.995) {
            x.fillStyle = INK;
            x.fillRect(px + w * r - 4, y - 30, w * (1 - r) + 8, 42);
          }
          px += w;
        });
      });
      T(x, Math.round(r * 100) + '% declassified', 60, 1040, `500 20px ${M}`, RED);
    };

    const fmts = (x: CanvasRenderingContext2D) => {
      base(x);
      T(x, 'Delivered', 60, 150, `italic 400 74px ${S}`, INK);
      T(x, 'in every format', 60, 230, `italic 400 74px ${S}`, INK);
      [
        ['PDF', 'Client-ready, paginated, branded'],
        ['DOCX', 'Editable in Word for your team'],
        ['Share link', 'Live, read-only, no login'],
      ].forEach(([a, b], i) => {
        const y = 300 + i * 250;
        x.strokeStyle = INK;
        x.lineWidth = 2;
        x.strokeRect(60, y, 680, 205);
        x.fillStyle = i ? INK : RED;
        x.fillRect(60, y, 12, 205);
        T(x, a, 100, y + 62, `700 44px ${G}`, INK);
        T(x, b, 100, y + 104, `500 22px ${G}`, '#555');
        x.fillStyle = '#d8d3c9';
        [560, 480, 360].forEach((w, j) => x.fillRect(100, y + 130 + j * 20, w, 8));
      });
    };

    const signed = (x: CanvasRenderingContext2D) => {
      base(x);
      T(x, 'Executive summary', 60, 150, `italic 400 68px ${S}`, INK);
      x.font = `500 25px ${G}`;
      x.fillStyle = '#222';
      const y = wr(
        x,
        "Acme's login form allows a full authentication bypass through SQL injection. One critical issue needs a fix before release; three more should follow in the next sprint.",
        60,
        230,
        680,
        38
      );
      [
        ['1', 'Critical', RED],
        ['2', 'High', INK],
        ['4', 'Medium', '#666'],
        ['2', 'Low', '#999'],
      ].forEach(([n, l, c], i) => {
        T(x, n, 60 + i * 175, y + 110, `italic 400 96px ${S}`, c);
        T(x, l, 62 + i * 175, y + 148, `500 20px ${M}`, '#555');
      });
      x.strokeStyle = INK;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(60, 930);
      x.lineTo(380, 930);
      x.stroke();
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(80, 905);
      x.bezierCurveTo(130, 820, 150, 960, 190, 880);
      x.bezierCurveTo(230, 830, 250, 940, 320, 885);
      x.stroke();
      T(x, 'Lead tester · reviewed and signed', 60, 968, `500 18px ${M}`, '#555');
      T(x, 'RedScribe report v1.0 · page 28 of 28', 60, 1080, `500 16px ${M}`, '#888');
    };

    /* ---- Book Assembly ---- */
    const N = 4;
    const rc = mk();
    const rx = rc.getContext('2d')!;
    redact(rx, 0);
    const rt = tex(rc);
    const lm = (t: THREE.Texture, s: THREE.Side) =>
      new THREE.MeshStandardMaterial({
        map: t,
        side: s,
        roughness: 0.92,
        metalness: 0.0,
      });

    const root = new THREE.Group();
    const inner = new THREE.Group();
    root.add(inner);
    scene.add(root);

    const cc = mk();
    const cx = cc.getContext('2d')!;
    cover(cx);
    const ct = tex(cc);

    const img = new Image();
    img.src = '/logo_light_trim.png';
    img.onload = () => {
      coverLogo = img;
      cover(cx);
      ct.needsUpdate = true;
    };

    const defs: [((x: CanvasRenderingContext2D) => void) | null, ((x: CanvasRenderingContext2D) => void) | null][] = [
      [null, raw],
      [finding, evid],
      [null, fmts],
      [signed, null],
    ];

    const SEGS_X = 32;
    const SEGS_Y = 8;

    const leaves = defs.map((d, i) => {
      const g = new THREE.Group();
      const geo = new THREE.PlaneGeometry(W, H, SEGS_X, SEGS_Y);
      geo.translate(W / 2, 0, 0);
      const basePos = new Float32Array(geo.attributes.position.array);
      const frontMat = lm(
        i === 0 ? ct : i === 2 ? rt : pg(d[0]!),
        THREE.FrontSide
      );
      g.add(new THREE.Mesh(geo, frontMat));
      g.add(
        new THREE.Mesh(
          geo,
          d[1]
            ? lm(pg(d[1], 1), THREE.BackSide)
            : new THREE.MeshStandardMaterial({
                color: 0xf4f0e8,
                roughness: 0.94,
                metalness: 0.0,
                side: THREE.BackSide,
              })
        )
      );
      g.position.z = (N - i) * 0.008;
      inner.add(g);
      return { g, geo, basePos, t: -1 };
    });

    // Thin matte paper stack backing (replaces thick cardboard boxes)
    const paperEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xebe6dc,
      roughness: 0.95,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    const rb = new THREE.Mesh(
      new THREE.PlaneGeometry(W, H).translate(W / 2, 0, 0),
      paperEdgeMat
    );
    const lb = new THREE.Mesh(
      new THREE.PlaneGeometry(W, H).translate(-W / 2, 0, 0),
      paperEdgeMat
    );
    rb.position.z = lb.position.z = -0.012;
    inner.add(rb, lb);

    const sc = document.createElement('canvas');
    sc.width = sc.height = 256;
    const sx = sc.getContext('2d')!;
    const gr = sx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(0,0,0,.35)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    sx.fillStyle = gr;
    sx.fillRect(0, 0, 256, 256);
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(sc),
        transparent: true,
        depthWrite: false,
      })
    );
    scene.add(sh);

    const stc = document.createElement('canvas');
    stc.width = 640;
    stc.height = 380;
    const st = stc.getContext('2d')!;
    st.strokeStyle = st.fillStyle = RED;
    st.lineWidth = 12;
    st.strokeRect(14, 14, 612, 352);
    st.lineWidth = 3;
    st.strokeRect(34, 34, 572, 312);
    st.textAlign = 'center';
    st.font = `800 84px ${G}`;
    st.fillText('CONFIDENTIAL', 320, 175);
    st.font = `800 52px ${G}`;
    st.fillText('REPORT', 320, 245);
    st.font = `500 26px ${M}`;
    st.fillText('10 DEC 2026 · SIGNED', 320, 305);
    st.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 260; i++) {
      st.fillRect(rs() * 640, rs() * 380, 3 + rs() * 5, 2 + rs() * 3);
    }
    const stampMat = new THREE.MeshBasicMaterial({
      map: tex(stc),
      transparent: true,
      depthWrite: false,
      opacity: 0,
    });
    const stamp = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.89), stampMat);
    stamp.position.set(W * 0.62, -H * 0.28, 0.012);
    stamp.rotation.z = -0.2;
    stamp.visible = false;
    leaves[3].g.add(stamp);

    function setLeaf(L: (typeof leaves)[number], i: number, f: number) {
      const t = sm(clamp(f - i, 0, 1));
      if (Math.abs(t - L.t) < 1e-4) return;
      L.t = t;
      const P = L.geo.attributes.position;
      const basePos = L.basePos;
      // Dynamic turn curl + subtle natural paper arch even at rest
      const turnCurl = 0.85 * Math.sin(t * Math.PI);
      const restArch = 0.065;
      const dx = W / SEGS_X;

      L.g.rotation.y = -Math.PI * t;
      L.g.position.z = (N - i) * 0.008 * (1 - t) + (i + 1) * 0.008 * t;

      for (let r = 0; r <= SEGS_Y; r++) {
        const vNorm = r / SEGS_Y; // 0 (top) to 1 (bottom)
        const cornerLift = (1 - vNorm) * 0.14 * Math.sin(t * Math.PI);
        let px = 0;
        let pz = 0;

        for (let k = 0; k <= SEGS_X; k++) {
          const uNorm = k / SEGS_X;
          if (k > 0) {
            const a = (turnCurl + cornerLift) * uNorm;
            px += Math.cos(a) * dx;
            pz -= Math.sin(a) * dx;
          }
          // Gentle spine gutter bow so resting pages feel like real paper
          const spineBow = Math.sin(uNorm * Math.PI) * restArch * (1 - Math.abs(t - 0.5) * 0.5);
          const idx = r * (SEGS_X + 1) + k;
          const origY = basePos[idx * 3 + 1];
          P.setXYZ(idx, px, origY, pz + spineBow);
        }
      }
      P.needsUpdate = true;
      L.geo.computeVertexNormals();
    }

    /* ---- 6-Section Scrollytelling Choreography ---- */
    // 0: Hero (center, big cover)
    // 1: Signal (right, open to raw/finding)
    // 2: Enrichment (left, finding + evidence)
    // 3: Redaction (right, declassifying)
    // 4: Formats (left, formats page)
    // 5: Signed (center-top, signed + CONFIDENTIAL stamp)
    const K = [
      { rx: 0.06, ry: -0.4, rz: 0.04, f: 0 },
      { rx: 0.12, ry: -0.16, rz: -0.02, f: 1.0 },
      { rx: 0.12, ry: 0.14, rz: 0.02, f: 1.5 },
      { rx: 0.12, ry: -0.16, rz: -0.02, f: 2.2 },
      { rx: 0.12, ry: 0.14, rz: 0.02, f: 2.85 },
      { rx: 0.1, ry: 0.16, rz: 0.02, f: 3.15 },
    ];

    let XS: number[] = [0, 0, 0, 0, 0, 0];
    let YS: number[] = [0, 0, 0, 0, 0, 0];
    let SS: number[] = [1, 1, 1, 1, 1, 1];
    let p = 0;
    let mx = 0;
    let my = 0;
    let smx = 0;
    let smy = 0;
    let stamped = false;
    let sT = 1;
    let shake = 0;
    let rv = 0;
    let lastR = 0;
    let last = performance.now();
    let rafId = 0;

    const lay = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      R.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();

      const vh = 2 * 8.6 * Math.tan(0.30543);
      const vw = vh * cam.aspect;
      const pt = cam.aspect < 0.95;

      // Bigger Hero book on desktop; clean upper-stage book on mobile portrait (never clipped behind navbar)
      const sH = pt ? Math.min(0.64, (vw * 0.5) / W) : Math.min(1.28, (vh * 0.66) / H);
      const sS = pt ? Math.min(0.46, (vw * 0.82) / (2 * W)) : Math.min(0.95, (vw * 0.24) / W);
      const sd = pt ? 0 : vw / 2 - W * sS - 0.35;

      XS = [0, sd, -sd, sd, -sd, -sd];
      SS = [sH, sS, sS, sS, sS, sS * 0.86];
      YS = pt ? [1.05, 1.12, 1.12, 1.12, 1.12, 1.12] : [0.05, 0, 0, 0, 0, 0.68];
    };

    const target = () => {
      const sg = p * 5;
      const i = Math.min(4, Math.floor(sg));
      const e = sm(clamp((sg - i - 0.14) / 0.72, 0, 1));
      const a = K[i];
      const b = K[i + 1];
      const m = (A: number, B: number) => A + (B - A) * e;
      return {
        x: m(XS[i], XS[i + 1]),
        y: m(YS[i], YS[i + 1]),
        s: m(SS[i], SS[i + 1]),
        rx: m(a.rx, b.rx),
        ry: m(a.ry, b.ry),
        rz: m(a.rz, b.rz),
        f: m(a.f, b.f),
      };
    };

    const onScroll = () => {
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      p = clamp(window.scrollY / maxS, 0, 1);
    };

    lay();
    onScroll();
    const cur = target();

    window.addEventListener('resize', lay);
    window.addEventListener('scroll', onScroll, { passive: true });
    const onMove = (e: PointerEvent) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const k = rm ? 1 : 1 - Math.exp(-dt * 4.8);
      const Tg = target();
      (Object.keys(Tg) as (keyof typeof Tg)[]).forEach((q) => {
        cur[q] += (Tg[q] - cur[q]) * k;
      });
      smx += (mx - smx) * k * 0.6;
      smy += (my - smy) * k * 0.6;

      leaves.forEach((L, i) => setLeaf(L, i, cur.f));
      const o = sm(clamp(cur.f, 0, 1));
      inner.position.x = (-W / 2) * (1 - o);
      lb.scale.x = Math.max(0.001, o);
      lb.visible = o > 0.02;

      const rT = cur.f > 2.0 ? 1 : 0;
      rv += (rT - rv) * (rm ? 1 : 1 - Math.exp(-dt * 1.6));
      if (Math.abs(rv - rT) < 0.004) rv = rT;
      if (Math.abs(rv - lastR) > 0.004 || (rv === rT && lastR !== rv)) {
        redact(rx, rv);
        rt.needsUpdate = true;
        lastR = rv;
      }

      if (cur.f > 2.95 && !stamped) {
        stamped = true;
        sT = 0;
        stamp.visible = true;
      } else if (cur.f < 2.5 && stamped) {
        stamped = false;
        stamp.visible = false;
        stampMat.opacity = 0;
      }

      if (stamped && sT < 1) {
        sT += dt / 0.4;
        const a = Math.min(sT, 1);
        const b = 1 - a;
        stamp.scale.setScalar(1 + b * b * 2.4);
        stampMat.opacity = a;
        if (a >= 1) shake = 1;
      }
      shake *= Math.exp(-dt * 9);

      const fl = rm ? 0 : Math.sin(now / 1100) * 0.045;
      root.position.set(cur.x, cur.y + fl + shake * Math.sin(now / 22) * 0.05, 0);
      root.scale.setScalar(cur.s);
      root.rotation.set(cur.rx + smy * 0.08, cur.ry + smx * 0.15, cur.rz);
      sh.position.set(cur.x, cur.y - H * cur.s * 0.6 - 0.14, -0.6);
      sh.scale.set(4.4 * cur.s * (0.6 + 0.4 * o), 0.8 * cur.s, 1);

      R.render(scene, cam);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', lay);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      leaves.forEach((L) => L.geo.dispose());
      R.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 h-full w-full"
    />
  );
}
