// Геометрическое ядро. Все размеры в миллиметрах.
// Оси: X — вдоль вагона, Y — вверх от уровня головок рельсов (УГР), Z — поперёк пути.

THREE.ColorManagement.legacyMode = false; // цвета задаём в sRGB
const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.7)*.3+n3(p*7.1)*.15;}`;

// Материалы считаются в шейдере по координатам детали: рисунок не повторяется и не мылится вблизи.
// kind: paint — краска по стали, cast — литьё, metal — прокат и механообработка, wood, rubber, stone.
const KIND = {
  paint: `float px=length(fwidth(q));float dent=fb(q*2.1)*.0022*uAge;float peel=n3(q*240.)*.00009*(1.-smoothstep(.001,.004,px));hgt=dent+peel;`,
  cast: `float px=length(fwidth(q));float k1=1.-smoothstep(.002,.010,px),k2=1.-smoothstep(.0008,.004,px);hgt=fb(q*38.)*.0021*k1+n3(q*170.)*.0007*k2;`,
  metal: `float px=length(fwidth(q));float k1=1.-smoothstep(.0015,.007,px);hgt=(n3(q*vec3(60.,60.,60.))*.0005+n3(q*230.)*.00016)*k1;`,
  wood: `float px=length(fwidth(q));float k1=1.-smoothstep(.002,.011,px);
    vec3 board=uAge>1.5?q.zyx:q;
    board.x+=.019*(n3(board*vec3(8.,5.,1.8))-.5);
    float gr=mix(.5,n3(board*vec3(165.,125.,4.)),k1)*.4+n3(board*vec3(56.,48.,1.9))*.6;
    hgt=gr*.00125*k1;`,
  rubber: `hgt=n3(q*150.)*.0003*(1.-smoothstep(.001,.005,length(fwidth(q))));`,
  stone: `float px=length(fwidth(q));hgt=(fb(q*30.)*.003+n3(q*120.)*.001)*(1.-smoothstep(.003,.014,px));`
};
const LOOK = {
  // выцветание, подтёки, сколы до грунта и ржавчины, пыль на полках, бурый налёт от колодок внизу
  paint: `float fade=fb(q*.55+3.);c=mix(c,vec3(dot(c,vec3(.3,.55,.15)))*1.12,.035+.19*fade*uAge);c*=.73+.51*fb(q*1.3);
    float vert=1.-abs(vN.y);float s1=n3(vec3(q.x*11.,q.y*.55,q.z*11.)),s2=n3(vec3(q.x*37.+5.,q.y*1.4,q.z*37.));
    float streak=smoothstep(.52,.92,s1*.65+s2*.35)*vert;c=mix(c,c*vec3(.46,.40,.35),streak*uDirt*.85);
    float cm=fb(q*8.5+11.)*.62+fb(q*31.)*.38;float th=.752-.13*uRust+.10*(1.-smoothstep(.38,.62,fb(q*.9+30.)));float chip=smoothstep(th,th+.022+px*2.,cm)*step(.001,uRust)*(1.-.75*smoothstep(.008,.03,px));float halo=smoothstep(th-.055,th,cm)*smoothstep(0.,.25,uRust)*(1.-smoothstep(.009,.04,px));
    vec3 rc=mix(vec3(.050,.022,.013),vec3(.150,.058,.024),fb(q*24.));c=mix(c,c*.62+vec3(.035,.012,.004),halo*.7);c=mix(c,rc,chip);
    // Потёки краски, мелкая шагрень и углубления сколов.
    float wash=n3(q*vec3(5.,.78,5.)+fade*1.4)-.5;
    c*=1.+wash*vert*.34*uAge+(peel/.00009-.5*(1.-smoothstep(.001,.004,px)))*.12;
    hgt-=chip*.00052;rgh+=wash*.12;
    float rs=smoothstep(.66,.95,n3(vec3(q.x*19.+2.,q.y*.8,q.z*19.)))*vert*uRust;c=mix(c,vec3(.105,.042,.020),rs*.6);
    float up=smoothstep(.45,.95,vN.y);c=mix(c,vec3(.125,.105,.082),up*uDirt*(.45+.5*fb(q*6.)));
    float low=(1.-smoothstep(.35,1.75,vWY))*uDirt;c=mix(c,vec3(.070,.050,.036),low*(.55+.55*fb(q*3.1)));
    rgh=mix(rgh,.93,max(chip,max(up*.8,low*.7)*uDirt*1.6));rgh+=(fade-.5)*.22;met=mix(met,.0,chip);`,
  cast: `float v=fb(q*4.2);c*=.68+.58*v;float ru=smoothstep(.40,.72,fb(q*5.3+4.))*uRust;vec3 rc=mix(vec3(.085,.040,.024),vec3(.130,.060,.030),fb(q*19.));c=mix(c,rc,ru*.59);
    float grs=smoothstep(.60,.80,fb(q*3.3+20.))*uDirt;c=mix(c,vec3(.022,.018,.015),grs*.8);float up=smoothstep(.4,.95,vN.y);c=mix(c,vec3(.095,.073,.054),up*uDirt*.75*(.5+.6*fb(q*9.)));
    c*=1.+.28*(n3(q*120.)-.5)*k1;rgh=mix(rgh,.95,ru);rgh=mix(rgh,.42,grs*.7);rgh=mix(rgh,.98,up*.6);met*=1.-.9*max(ru,up*.8);`,
  metal: `float v=fb(q*6.);c*=.74+.46*v;float ru=smoothstep(.50,.72,fb(q*9.+2.))*uRust;c=mix(c,mix(vec3(.10,.045,.025),vec3(.14,.06,.03),fb(q*30.)),ru);
    float gr=smoothstep(.55,.85,fb(q*4.+9.))*uDirt;c=mix(c,vec3(.035,.029,.024),gr*.75);float brush=n3(q*vec3(7.,260.,140.))-.5;
    c*=1.+(.16*(n3(q*160.)-.5)+.18*brush)*k1;rgh+=brush*.13*k1;rgh+=(v-.5)*.35;rgh=mix(rgh,.92,ru);met*=1.-.85*max(ru,gr*.6);`,
  wood: `float g2=mix(.5,gr,1.-smoothstep(.009,.035,px));c=mix(c*.42,c*1.08,smoothstep(.2,.8,g2));c=mix(c,vec3(.23,.215,.195),.42*fb(q*2.));c*=.72+.5*n3(vec3(floor(board.x*6.57),floor(q.y*6.),3.));c=mix(c,vec3(.05,.04,.032),smoothstep(.6,.85,fb(q*3.))*uDirt);`,
  rubber: `c=mix(c,vec3(.13,.115,.095),fb(q*9.)*uDirt*.8);rgh+=(fb(q*14.)-.5)*.25;`,
  stone: `c*=.66+.6*fb(q*7.);c=mix(c,vec3(.16,.10,.065),smoothstep(.45,.8,fb(q*2.2))*uDirt);c*=.85+.3*n3(q*90.);`
};
const WXU = { value: new THREE.Vector4() }; // погода: вода, снег, иней, грязь — от 0 до 1
const WXC = `{float up=vN.y,nz=fb(q*2.3+7.);
  float mud=(1.-smoothstep(.35,2.3,vWY))*(.35+.9*smoothstep(.3,.75,fb(q*3.7+2.)))*uWx.w;mud=max(mud,uWx.w*.45*smoothstep(.55,.8,nz));c=mix(c,mix(vec3(.045,.033,.023),vec3(.085,.066,.046),fb(q*13.)),clamp(mud,0.,.94));rgh=mix(rgh,.95,mud);met*=1.-mud;
  float wt=uWx.x*(.45+.55*smoothstep(-.2,.7,up));c*=1.-.34*wt;rgh=mix(rgh,.16+.2*nz,wt*.8);
  float fr=uWx.z*(.26+.22*smoothstep(.2,.8,fb(q*21.))+.12*smoothstep(.3,.7,nz)+.25*smoothstep(0.,.8,up));c=mix(c,vec3(.50,.56,.62),fr*.72);rgh=mix(rgh,.75,fr);met*=1.-fr*.8;
  float sn=smoothstep(.50,.78,up+.35*(nz-.5))*uWx.y;sn=max(sn,uWx.y*.22*smoothstep(.5,.85,fb(q*14.))*smoothstep(-.4,.2,up));c=mix(c,vec3(.74,.79,.86)*(.88+.16*nz),sn);rgh=mix(rgh,.96,sn);met*=1.-sn;}`;
const ENVK = { value: 1 }; // яркость окружения: ночью почти гаснет
// Подробные материалы готовятся в фоне: пока вид не готов, работает один простой. ready[вид] включает app.js
const DETAIL = { ready: {}, kinds: ['paint', 'cast', 'metal', 'wood', 'rubber', 'stone', 'ground', 'mark'], on: k => !!DETAIL.ready[k] };
function mk(color, rough, metal, dirt = .35, rust = .2, extra = {}) {
  const { kind = 'metal', alongX = false, ...ex } = extra, m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...ex }), age = alongX ? 2 : dirt < .1 ? .25 : 1;
  m.userData.kind = kind;
  const look = new THREE.Vector3(dirt, rust, age); m.userData.look = [dirt, rust, age];
  m.onBeforeCompile = s => {
    if (!DETAIL.on(kind)) return; s.uniforms.uLook = { value: look };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;varying vec3 vN;varying float vWY;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=position*.001;vN=normal;vWY=(modelMatrix*vec4(position,1.)).y;');
    s.uniforms.uEK = ENVK; s.uniforms.uWx = WXU;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLp;varying vec3 vN;varying float vWY;uniform float uEK;uniform vec4 uWx;uniform vec3 uLook;\n#define uDirt uLook.x\n#define uRust uLook.y\n#define uAge uLook.z\nfloat hgt,rgh,met;${NOISE}
      vec3 bumpN(vec3 vp,vec3 n,float h,float fd){vec3 sx=dFdx(vp),sy=dFdy(vp);vec3 r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1)*fd;if(!(abs(d)>1e-15))return n;vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);float fv=smoothstep(.04,.3,abs(dot(n,normalize(vp))));vec3 nn=abs(d)*n-clamp(g,-.7*abs(d),.7*abs(d))*fv;float ll=dot(nn,nn);return ll>1e-32?nn/sqrt(ll):n;}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{vec3 q=vLp,c=diffuseColor.rgb;rgh=roughness;met=metalness;${KIND[kind]}${LOOK[kind]}${WXC}diffuseColor.rgb=max(c,vec3(0.));}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(rgh,.12,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=clamp(met,0.,1.);')
      .replace('#include <normal_fragment_maps>', 'normal=bumpN(-vViewPosition,normal,hgt,faceDirection);')
      .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n#ifdef USE_ENVMAP\niblIrradiance*=uEK;radiance*=uEK;\n#endif');
  };
  m.customProgramCacheKey = () => DETAIL.on(kind) ? 'g_' + kind : 'flat';
  return m;
}

const CK = { kind: 'cast' }, WK = { kind: 'wood' }, RK = { kind: 'rubber' }, PK = { kind: 'paint' };
const MAT = {
  cast: mk(0x525559, .78, .31, .48, .58, CK),
  cast2: mk(0x646361, .74, .34, .46, .48, CK),
  steel: mk(0x86837e, .52, .75, .45, .4),
  bright: mk(0xc4c7c9, .27, .96, .16, .05),
  wheel: mk(0x494b4c, .75, .34, .52, .62, CK),
  frame: mk(0x4b4c4f, .74, .02, .5, .55, PK),
  brake: mk(0x505357, .7, .02, .48, .42, PK),
  spring: mk(0x54575a, .62, .45, .5, .5, CK),
  pad: mk(0x37332f, .96, .02, .35, .05, CK),
  rubber: mk(0x1d1d1e, .82, 0, .4, 0, RK),
  wood: mk(0x99734e, .9, 0, .43, 0, WK),
  woodX: mk(0x99734e, .9, 0, .43, 0, { kind: "wood", alongX: true }),
  brass: mk(0xa5823a, .42, .85, .4, 0),
  red: mk(0x9c2720, .6, 0, .35, .25, PK),
  white: mk(0xd9d7cf, .66, 0, .42, .3, PK),
  yellow: mk(0xc8961c, .62, 0, .35, .3, PK),
  galv: mk(0x9aa0a3, .5, .65, .4, .12),
  dark: mk(0x19191a, .9, .05, .3, .1),
};
const paint = (c, r = .66) => mk(c, r, 0, .42, .30, PK);

// ---- сечения профилей (координаты u — ширина, v — высота, центр по высоте)
const SEC = {
  C: (h, b, tw, tf) => [[0, -h / 2], [b, -h / 2], [b, -h / 2 + tf], [tw, -h / 2 + tf], [tw, h / 2 - tf], [b, h / 2 - tf], [b, h / 2], [0, h / 2]],
  I: (h, b, tw, tf) => [[-b / 2, -h / 2], [b / 2, -h / 2], [b / 2, -h / 2 + tf], [tw / 2, -h / 2 + tf], [tw / 2, h / 2 - tf], [b / 2, h / 2 - tf], [b / 2, h / 2], [-b / 2, h / 2], [-b / 2, h / 2 - tf], [-tw / 2, h / 2 - tf], [-tw / 2, -h / 2 + tf], [-b / 2, -h / 2 + tf]],
  Z: (h, b, tw, tf) => [[0, -h / 2], [b, -h / 2], [b, -h / 2 + tf], [tw, -h / 2 + tf], [tw, h / 2], [tw - b, h / 2], [tw - b, h / 2 - tf], [0, h / 2 - tf]],
  L: (h, b, t) => [[0, 0], [b, 0], [b, t], [t, t], [t, h], [0, h]],
  O: (h, b, t) => [[-b / 2 - 30, 0], [-b / 2, 0], [-b / 2 + 18, h], [b / 2 - 18, h], [b / 2, 0], [b / 2 + 30, 0], [b / 2 + 30, t], [b / 2 + 4, t], [b / 2 - 14, h + t], [-b / 2 + 14, h + t], [-b / 2 - 4, t], [-b / 2 - 30, t]],
};
const mir = p => p.map(([x, y]) => [-x, y]).reverse();
const sym = half => half.concat(half.slice().reverse().filter(p => p[0] !== 0).map(([x, y]) => [-x, y]));

// Сдвиг контура внутрь на d (для отбортовок литых деталей)
function inset(poly, d) {
  let A = 0; const n = poly.length;
  for (let i = 0; i < n; i++) { const [a, b] = poly[i], [c, e] = poly[(i + 1) % n]; A += a * e - c * b; }
  const s = A > 0 ? 1 : -1;
  return poly.map((p, i) => {
    const q = poly[(i + n - 1) % n], r = poly[(i + 1) % n];
    const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l * s, dx / l * s]; };
    const n1 = nrm(q, p), n2 = nrm(p, r), k = Math.max(.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) / k * d, p[1] + (n1[1] + n2[1]) / k * d];
  });
}
// Скругление углов контура
function rnd(poly, r, seg = 4) {
  const n = poly.length, out = [];
  for (let i = 0; i < n; i++) {
    const p = poly[i], a = poly[(i + n - 1) % n], b = poly[(i + 1) % n];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const k = Math.min(r, la * .45, lb * .45);
    const s = [p[0] + (a[0] - p[0]) / la * k, p[1] + (a[1] - p[1]) / la * k], e = [p[0] + (b[0] - p[0]) / lb * k, p[1] + (b[1] - p[1]) / lb * k];
    for (let j = 0; j <= seg; j++) { const t = j / seg, u = 1 - t; out.push([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]]); }
  }
  return out;
}
// Волнистый (гофрированный) лист: контур вдоль u, выпуклость по v
function wave(u0, u1, pitch, amp, t = 6, flat = .5) {
  const top = [], n = Math.max(1, Math.round((u1 - u0) / pitch)), p = (u1 - u0) / n;
  for (let i = 0; i < n; i++) { const a = u0 + i * p, w = p * (1 - flat), m = a + p / 2; top.push([a, 0], [m - w / 2, 0], [m - w / 4, amp], [m + w / 4, amp], [m + w / 2, 0]); }
  top.push([u1, 0]);
  return top.concat(top.slice().reverse().map(([a, b]) => [a, b - t]));
}

class Coil extends THREE.Curve {
  constructor(r, h, n) { super(); this.r = r; this.h = h; this.n = n; }
  getPoint(t, o = new THREE.Vector3()) { // опорные витки поджаты
    const a = t * this.n * 2 * Math.PI, e = .09, y = t < e ? t * .35 : t > 1 - e ? 1 - (1 - t) * .35 : e * .35 + (t - e) * (1 - .7 * e) / (1 - 2 * e);
    return o.set(this.r * Math.cos(a), y * this.h, this.r * Math.sin(a));
  }
}

const AXR = { x: [0, 0, -Math.PI / 2], y: [0, 0, 0], z: [Math.PI / 2, 0, 0] };
const PLANE = {
  xy: new THREE.Matrix4(),
  zy: new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)),
  xz: new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0)),
};
const TRS = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

// Сборщик: собирает примитивы в именованные детали и сливает геометрию по материалам
class Asm {
  constructor() { this.parts = []; this.stack = [new THREE.Matrix4()]; this.nodes = { root: { p: [0, 0, 0] } }; this.pre = ''; }
  get m() { return this.stack[this.stack.length - 1]; }
  at(t, fn) { this.stack.push(this.m.clone().multiply(t instanceof THREE.Matrix4 ? t : TRS(...t))); fn(); this.stack.pop(); return this; }
  both(fn) { for (const s of [1, -1]) this.at([0, 0, 0, 0, 0, 0, 1, 1, s], () => fn(s)); return this; }     // зеркально слева/справа
  ends(fn) { for (const s of [1, -1]) this.at([0, 0, 0, 0, s > 0 ? 0 : Math.PI, 0], () => fn(s)); return this; } // с обоих концов (поворот)
  node(name, p, parent = 'root') { const v = new THREE.Vector3(...p).applyMatrix4(this.m); this.nodes[name] = { p: [v.x, v.y, v.z], parent }; return name; }
  part(key, label = '', node = 'root') { this.cur = { key, label: this.pre + label, node, m: this.m.clone(), geos: new Map() }; this.parts.push(this.cur); return this; }
  axis(p, q) { this.cur.x = [p, q].map(v => new THREE.Vector3(...v).applyMatrix4(this.m)); return this; } // ось вращения детали: ручка крана, корпус регулятора, штурвал
  add(mat, geo, local) {
    const g = geo.index ? geo.toNonIndexed() : geo, M = this.m.clone(); if (local) M.multiply(local);
    const P = g.attributes.position, N = g.attributes.normal, n = P.count, e = M.elements, flip = M.determinant() < 0;
    const nm = new THREE.Matrix3().getNormalMatrix(M).elements, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    const o = this.nodes[this.cur.node].p;
    for (let i = 0; i < n; i++) {
      const r = i % 3, j = flip ? (r === 1 ? i + 1 : r === 2 ? i - 1 : i) : i, x = P.getX(j), y = P.getY(j), z = P.getZ(j), a = N.getX(j), b = N.getY(j), c = N.getZ(j);
      pos[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12] - o[0]; pos[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13] - o[1]; pos[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14] - o[2];
      const X = nm[0] * a + nm[3] * b + nm[6] * c, Y = nm[1] * a + nm[4] * b + nm[7] * c, Z = nm[2] * a + nm[5] * b + nm[8] * c, l = Math.hypot(X, Y, Z) || 1;
      nor[i * 3] = X / l; nor[i * 3 + 1] = Y / l; nor[i * 3 + 2] = Z / l;
    }
    if (!this.cur.geos.has(mat)) this.cur.geos.set(mat, []);
    this.cur.geos.get(mat).push([pos, nor]); return this;
  }
  box(m, w, h, d, x = 0, y = 0, z = 0, r) { return this.add(m === MAT.wood && w > d ? MAT.woodX : m, new THREE.BoxGeometry(w, h, d), TRS(x, y, z, ...(r || []))); }
  cyl(m, r, len, ax, x = 0, y = 0, z = 0, o = {}) { return this.add(m, new THREE.CylinderGeometry(o.r2 ?? r, r, len, o.seg || (r > 200 ? 64 : r > 60 ? 32 : r > 15 ? 18 : 10), 1, !!o.open), TRS(x, y, z, ...AXR[ax])); }
  tor(m, R, r, ax, x = 0, y = 0, z = 0, arc = Math.PI * 2, rot = 0) { const g = new THREE.TorusGeometry(R, r, 12, 48, arc); g.rotateZ(rot); return this.add(m, g, TRS(x, y, z, ...(ax === 'z' ? [0, 0, 0] : ax === 'x' ? [0, Math.PI / 2, 0] : [Math.PI / 2, 0, 0]))); }
  sph(m, r, x, y, z, s = [1, 1, 1]) { return this.add(m, new THREE.SphereGeometry(r, 24, 16), TRS(x, y, z, 0, 0, 0, ...s)); }
  ext(m, pts, depth, plane = 'xy', off = 0, o = {}) {
    const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
    for (const h of o.holes || []) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1]))));
    const b = o.bevel || 0, g = new THREE.ExtrudeGeometry(s, { depth: Math.max(1, depth - 2 * b), bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 12 });
    g.translate(0, 0, -depth / 2 + b + off); return this.add(m, g, PLANE[plane]);
  }
  // призма заданного сечения вдоль оси с центром в точке; su,sv = -1 зеркалят сечение
  bar(m, sec, len, ax, x, y, z, su = 1, sv = 1) {
    const p = sec.map(([u, v]) => [u * su, v * sv]);
    return this.at([x, y, z], () => this.ext(m, p, len, ax === 'x' ? 'zy' : ax === 'z' ? 'xy' : 'xz'));
  }
  lat(m, pts, ax, x = 0, y = 0, z = 0, seg = 72, dir = 1) { // pts: [радиус, осевая координата]
    // нормали считаем по граням профиля, чтобы кромки были чёткими
    const pos = [], nor = [], n = pts.length;
    for (let i = 0; i < n - 1; i++) {
      const [r1, t1] = pts[i], [r2, t2] = pts[i + 1], dl = Math.hypot(r2 - r1, t2 - t1) || 1, nr = (t2 - t1) / dl, nt = -(r2 - r1) / dl;
      for (let j = 0; j < seg; j++) {
        const a = j / seg * 2 * Math.PI, b = (j + 1) / seg * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
        const V = [[r1 * ca, t1, r1 * sa, ca, sa], [r2 * ca, t2, r2 * sa, ca, sa], [r2 * cb, t2, r2 * sb, cb, sb], [r1 * cb, t1, r1 * sb, cb, sb]];
        for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(V[k][0], V[k][1], V[k][2]); nor.push(nr * V[k][3], nt, nr * V[k][4]); }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    return this.add(m, g, TRS(x, y, z, ...(ax === 'z' ? [dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0, 0] : ax === 'x' ? [0, 0, dir > 0 ? -Math.PI / 2 : Math.PI / 2] : [dir > 0 ? 0 : Math.PI, 0, 0])));
  }
  rod(m, a, b, r, seg = 12) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return this.add(m, new THREE.CylinderGeometry(r, r, l, seg), new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), q, new THREE.Vector3(1, 1, 1)));
  }
  flat(m, a, b, w, t, rot = 0) { // полоса сечением w×t между двумя точками
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot));
    return this.add(m, new THREE.BoxGeometry(w, l, t), new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), q, new THREE.Vector3(1, 1, 1)));
  }
  pipe(m, pts, r, o = {}) { // труба с короткими гибами
    const P = pts.map(p => new THREE.Vector3(...p)), path = new THREE.CurvePath(), R = o.R || r * 4; let s = P[0];
    for (let i = 1; i < P.length - 1; i++) {
      const p = P[i], u = P[i - 1].clone().sub(p), v = P[i + 1].clone().sub(p), k = Math.min(R, u.length() * .48, v.length() * .48);
      const a = p.clone().add(u.normalize().multiplyScalar(k)), b = p.clone().add(v.normalize().multiplyScalar(k));
      path.add(new THREE.LineCurve3(s, a)); path.add(new THREE.QuadraticBezierCurve3(a, p, b)); s = b;
    }
    path.add(new THREE.LineCurve3(s, P[P.length - 1]));
    for (const c of path.curves) this.add(m, new THREE.TubeGeometry(c, c.isLineCurve3 ? 1 : 8, r, o.seg || 12, false));
    return this;
  }
  coil(m, R, r, h, n, x, y, z) { return this.add(m, new THREE.TubeGeometry(new Coil(R, h - 2 * r, n), Math.round(n * 20), r, 9, false), TRS(x, y + r, z)); }
  bolt(m, s, ax, x, y, z, len = 0) { this.cyl(m, s * .9, s * .8, ax, x, y, z, { seg: 6 }); if (len) this.cyl(m, s * .45, len, ax, x, y, z, { seg: 8 }); return this; }
  // Плоский лист по точкам в пространстве, толщина t
  face(m, pts, t = 6) {
    const P = pts.map(p => new THREE.Vector3(...p)), nn = new THREE.Vector3();
    for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; nn.x += (p.y - q.y) * (p.z + q.z); nn.y += (p.z - q.z) * (p.x + q.x); nn.z += (p.x - q.x) * (p.y + q.y); }
    nn.normalize(); const u = P[1].clone().sub(P[0]).normalize(), v = nn.clone().cross(u);
    const s = P.map(p => { const d = p.clone().sub(P[0]); return [d.dot(u), d.dot(v)]; });
    return this.at(new THREE.Matrix4().makeBasis(u, v, nn).setPosition(P[0]), () => this.ext(m, s, t));
  }
  done() {
    return {
      nodes: this.nodes, parts: this.parts.map(p => ({
        key: p.key, label: p.label, node: p.node, m: p.m, x: p.x, meshes: [...p.geos].map(([mat, L]) => {
          const n = L.reduce((s, a) => s + a[0].length, 0), pos = new Float32Array(n), nor = new Float32Array(n); let o = 0;
          for (const [a, b] of L) { pos.set(a, o); nor.set(b, o); o += a.length; }
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.computeBoundingBox(); g.computeBoundingSphere();
          return { geo: g, mat };
        })
      })).filter(p => p.meshes.length)
    };
  }
}
