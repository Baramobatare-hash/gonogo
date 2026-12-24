// Сцена, камера, выбор деталей и три режима: устройство, осмотр, экзамен.
{
const $ = s => document.querySelector(s), S = .001, esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nf = n => String(n).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, m => m), mm = n => Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, ' ');
const cv = $('#cv'), reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .84; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .05, 300), ctl = new THREE.OrbitControls(cam, cv);
ctl.enableDamping = !reduce; ctl.dampingFactor = .12; ctl.minDistance = .1; ctl.maxDistance = 60; ctl.screenSpacePanning = true; ctl.zoomSpeed = 1.1;
let dirty = 3; const draw = () => { dirty = Math.max(dirty, 3); }; ctl.addEventListener('change', draw);

// ---- небо и окружение: облачный купол даёт металлу неровные, живые отражения
const skyU = { hz: { value: new THREE.Color(0xcdd5d3) }, ze: { value: new THREE.Color(0x7f9bb0) }, env: { value: 0 } };
const skyMat = () => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { hz: skyU.hz, ze: skyU.ze, env: { value: 0 } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 hz,ze;uniform float env;${NOISE}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hz,ze,pow(y,.55));vec2 p=v.xz/(y+.18);float n=n3(vec3(p*1.3,1.))*.5+n3(vec3(p*2.9,4.))*.28+n3(vec3(p*6.3,8.))*.15+n3(vec3(p*13.,2.))*.07;float cl=smoothstep(.42,.72,n)*smoothstep(.0,.22,v.y);c=mix(c,mix(hz*1.08,vec3(dot(hz,vec3(.33)))*1.16,.5),cl*.85);
  if(env>.5){float sn=pow(max(dot(v,normalize(vec3(5.,13.,9.))),0.),60.);c*=.95;c+=vec3(1.,.93,.8)*sn*7.;float tr=.035+.05*n3(vec3(atan(v.z,v.x)*9.,1.,1.));if(v.y<tr)c=vec3(.05,.052,.045);if(v.y<-.02)c=mix(vec3(.10,.09,.078),vec3(.16,.145,.125),n3(v*7.));}
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  }` });
const dome = new THREE.Mesh(new THREE.SphereGeometry(140, 48, 24), skyMat()); dome.raycast = () => { }; dome.renderOrder = -10; scene.add(dome);
function envMap() { const e = new THREE.Scene(), m = skyMat(); m.uniforms.env.value = 1; m.uniforms.hz = { value: new THREE.Color(0xb9c0bf) }; m.uniforms.ze = { value: new THREE.Color(0x6f8597) }; e.add(new THREE.Mesh(new THREE.SphereGeometry(20, 48, 24), m)); const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(e, 0).texture; }
envMap();
const sun = new THREE.DirectionalLight(0xfff0dc, 2.5); sun.castShadow = true; sun.shadow.mapSize.set(4096, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; scene.add(sun, sun.target);
const under = new THREE.HemisphereLight(0xffffff, 0xd8cbbb, .35); scene.add(under);
const lamp = new THREE.SpotLight(0xfff6e6, 0, 14, .5, .6, 1.4); cam.add(lamp, lamp.target); lamp.target.position.set(0, 0, -1); scene.add(cam);

// ---- путь: рельсы Р65, шпалы, балласт
const bed = new THREE.Group(), rails = new THREE.Group(); scene.add(bed, rails);
{
  const a = new Asm(); a.part('t'); const rl = [[-75, -180], [75, -180], [75, -170], [12, -150], [9, -140], [9, -52], [36, -38], [37, -12], [26, -1], [0, 0], [-26, -1], [-37, -12], [-36, -38], [-9, -52], [-9, -140], [-12, -150], [-75, -170]];
  const m = mk(0x5b4a40, .85, .2, .4, .8, { kind: 'cast' }); for (const z of [-797, 797]) { a.ext(m, rl, 60000, 'zy', 0); }
  a.done(); const d = a.done(); d.parts[0].meshes.forEach(q => { q.geo.dispose(); });
  const mk2 = z => { const b = new Asm(); b.part('t'); b.at([0, 0, z], () => { b.ext(m, rl, 60000, 'zy', 0); b.box(MAT.bright, 60000, 1.5, 46, 0, .4, 0); }); return b.done().parts[0].meshes; };
  for (const z of [-797, 797]) for (const q of mk2(z)) { const M = new THREE.Mesh(q.geo, q.mat); M.scale.setScalar(S); M.receiveShadow = true; rails.add(M); }
  const sleeper = mk(0x6e6a63, .93, 0, .6, 0, { kind: 'stone' }); { const f = sleeper.onBeforeCompile; sleeper.onBeforeCompile = s => { f(s); s.vertexShader = s.vertexShader.replace('vLp=position*.001;', 'vLp=(instanceMatrix*vec4(position,1.)).xyz;'); }; sleeper.customProgramCacheKey = () => 'sleeper'; }
  const sl = new THREE.InstancedMesh(new THREE.BoxGeometry(.25, .18, 2.75), sleeper, 110), t = new THREE.Matrix4(); for (let i = 0; i < 110; i++) sl.setMatrixAt(i, t.makeTranslation(-29.7 + i * .545, -.275, 0)); sl.receiveShadow = true; bed.add(sl);
  const gm = new THREE.MeshStandardMaterial({ color: 0x8b8378, roughness: 1, metalness: 0 }), gr = new THREE.PlaneGeometry(160, 90, 1, 1).rotateX(-Math.PI / 2);
  gm.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLp;vec3 gNrm;${NOISE}
      vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
      vec4 stones(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id,dv;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h2(i+g)*.8+.1,r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;id=i+g;dv=r;}else if(d<b)b=d;}return vec4(sqrt(b)-sqrt(a),h2(id).x,dv);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 gp=vLp.xz;float px=length(fwidth(gp)),tr=smoothstep(2.75,2.15,abs(vLp.z)+.35*n3(vec3(gp*1.7,1.))),near=1.-smoothstep(.012,.05,px);
      vec2 wg=gp+vec2(n3(vec3(gp*26.,1.)),n3(vec3(gp*26.,9.)))*.034;vec4 s1=stones(wg*vec2(15.,19.)),s2=stones(wg.yx*vec2(27.,22.)+7.);float top=step(.42,fract(s1.y*7.3));vec4 sx=top>.5?s1:s2;float e=smoothstep(.03,.42,sx.x);vec3 st=mix(vec3(.060,.056,.054),vec3(.205,.192,.178),sx.y);st=mix(st,vec3(.135,.085,.060),step(.78,fract(sx.y*13.))*.7);st*=mix(.10,1.15,e)*(.72+.5*n3(vec3(gp*110.,1.)));
      vec3 bal=mix(vec3(.088,.081,.074)*(.8+.4*fb(vec3(gp*2.,1.))),st,near);bal=mix(bal,vec3(.070,.038,.024),.55*smoothstep(.55,.0,abs(abs(vLp.z)-.8))*(.4+.6*fb(vec3(gp*3.,2.))));bal=mix(bal,vec3(.018,.015,.013),.6*smoothstep(.45,.75,fb(vec3(gp*.8,5.)))*smoothstep(.6,.1,abs(vLp.z)));
      float g3=fb(vec3(gp*.35,3.)),bl=n3(vec3(gp*vec2(60.,60.),1.));vec3 soil=mix(vec3(.098,.082,.060),vec3(.068,.076,.040),smoothstep(.30,.70,g3*.7+.3*fb(vec3(gp*2.6,6.))));soil*=mix(1.,.6+.75*bl,near*.9+.1);soil=mix(soil,st*.8,step(.86,s2.y)*near*.8);
      diffuseColor.rgb=mix(soil,bal,tr);gNrm=vec3((-sx.zw*1.7+(vec2(fract(sx.y*31.),fract(sx.y*57.))-.5)*1.1)*near*tr,0.);`)
      .replace('#include <normal_fragment_maps>', 'normal=normalize(normal+(viewMatrix*vec4(gNrm.x,0.,gNrm.y,0.)).xyz);');
  }; gm.customProgramCacheKey = () => 'ground2';
  const G = new THREE.Mesh(gr, gm); G.position.y = -.215; G.receiveShadow = true; bed.add(G);
}
let night = false; const nightV = () => night, envK = ENVK;
const theme = () => { const c = new THREE.Color(getComputedStyle(cv).backgroundColor); const k = c.r + c.g + c.b; skyU.hz.value.copy(c); skyU.ze.value.copy(c).multiply(k < .4 ? new THREE.Color().setRGB(.42, .5, .66) : new THREE.Color().setRGB(.24, .42, .66)); scene.background = c; scene.fog = new THREE.Fog(c, 26, 78); sun.intensity = k < .4 ? 1.7 : 2.7; if (nightV()) { skyU.hz.value.setRGB(.012, .016, .026); skyU.ze.value.setRGB(.003, .005, .012); scene.fog.color.setRGB(.012, .016, .026); scene.background = scene.fog.color; sun.intensity = .16; } const ev = nightV() ? .10 : 1; envK.value = ev; draw(); };
theme(); new MutationObserver(theme).observe(document.documentElement, { attributes: true }); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme);

// ---- состояние
let hand = 'look', lampOn = false, W, root, parts = [], N = {}, sel = null, mode = 'learn', xray = false, solo = null, off = new Set(), exp = 0, acts = [], tool = '', insp = null, exam = null, route = -1;
const variants = new Map();
function vari(m, k) { const id = k + m.uuid; if (!variants.has(id)) { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; if (!c.emissive) { } else if (k === 'hl') { c.emissive = new THREE.Color(0xff6a3d); c.emissiveIntensity = .42; } else if (k === 'ok') { c.emissive = new THREE.Color(0x1f9d55); c.emissiveIntensity = .5; } variants.set(id, c); } return variants.get(id); }
const ghost = new THREE.MeshStandardMaterial({ color: 0x9fb0b4, transparent: true, opacity: .1, depthWrite: false, roughness: .6 });
const over = new THREE.MeshBasicMaterial({ color: 0xff5a2c, transparent: true, opacity: .16, depthTest: false, depthWrite: false });

const info = k => ({ ...(PARTS[k] || { g: 'body', n: k, d: '', size: [], look: [] }), ...((OVERRIDE[W.id] || {})[k] || {}) });

function decal(lines, h, col) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), px = 110; g.font = `600 ${px}px "Oswald","Arial Narrow",sans-serif`; const w = Math.max(...lines.map(l => g.measureText(l).width)) + 24, H = lines.length * px * 1.05 + 16; c.width = w; c.height = H;
  g.font = `600 ${px}px "Oswald","Arial Narrow",sans-serif`; g.fillStyle = col; g.textBaseline = 'top'; lines.forEach((l, i) => g.fillText(l, 12, 12 + i * px * 1.05));
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; const k = h / (px * .72); return { t, w: w * k, h: H * k };
}
function addMarks() {
  const m = W.marks, light = ['tank', 'reefer', 'thermos', 'hopper'].includes(W.id), col = light ? '#20221f' : '#f1efe8', s = W.spec, f = v => String(v).replace('.', ',');
  const num = decal([W.num.replace(/(\d)(\d)(\d{3})(\d{3})/, '$1$2$3$4')], m.num[2], col), dat = decal([`Мод. ${W.model}`, s.tare ? `Тара ${f(s.tare)} т` : '', s.q ? `Груз. ${f(s.q)} т` : '', s.V ? `Объём ${f(s.V)} м³` : ''].filter(Boolean), m.data[2], col);
  let i = 0; for (const q of [1, -1]) for (const [d, p] of [[num, m.num], [dat, m.data]]) {
    const g = new THREE.PlaneGeometry(d.w, d.h, 1, m.curve ? 14 : 1), P = g.attributes.position; if (m.curve) for (let j = 0; j < P.count; j++) P.setZ(j, Math.sqrt(m.curve[1] ** 2 - (p[1] + P.getY(j) - m.curve[0]) ** 2) - m.z); if (m.tilt) g.rotateX(m.tilt);
    if (q < 0) g.rotateY(Math.PI); g.translate(p[0], p[1], q * m.z); const nd = m.node ? m.node[i++] : 'root'; if (nd !== 'root') { const o = N[nd].userData.p; g.translate(-o[0], -o[1], -o[2]); } g.computeBoundingBox(); g.computeBoundingSphere();
    addPart({ key: 'marks', label: (q > 0 ? 'правая' : 'левая') + (d === num ? ', номер' : ', трафарет'), node: nd, m: new THREE.Matrix4(), meshes: [{ geo: g, mat: markMat(d.t) }] });
  }
}
function markMat(map) { const m = new THREE.MeshStandardMaterial({ map, transparent: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=position*.001;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;' + NOISE).replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a*=.93*(1.-.85*smoothstep(.60,.70,fb(vLp*21.)*.6+fb(vLp*60.)*.4));diffuseColor.rgb*=.78+.3*fb(vLp*4.);'); }; m.customProgramCacheKey = () => 'mark'; return m; }
function addPart(p) { const g = new THREE.Group(), o = { ...p, label: p.label.replace(/ · $/, ''), g, i: parts.length }; o.ms = p.meshes.map(q => { const M = new THREE.Mesh(q.geo, q.mat); M.userData.p = o; M.userData.mat = q.mat; M.castShadow = p.key !== 'marks'; M.receiveShadow = true; g.add(M); return M; }); N[p.node].add(g); parts.push(o); return o; }

function load(id) {
  W = WAGONS.find(w => w.id === id) || WAGONS[0]; if (root) { scene.remove(root); root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  const a = new Asm(); W.build(a); running(a, W); const d = a.done();
  root = new THREE.Group(); root.scale.setScalar(S); scene.add(root); parts = []; N = { root }; root.userData.p = [0, 0, 0];
  for (const [k, n] of Object.entries(d.nodes)) if (k !== 'root') { const g = new THREE.Group(), q = d.nodes[n.parent].p; g.position.set(n.p[0] - q[0], n.p[1] - q[1], n.p[2] - q[2]); g.userData = { b: g.position.toArray(), p: n.p }; N[k] = g; N[n.parent].add(g); }
  d.parts.forEach(addPart); addMarks(); root.updateMatrixWorld(true);
  sel = null; solo = null; off.clear(); exp = 0; acts = (W.acts || []).map(() => 0); route = -1; clearRule();
  const h = W.spec.L * S / 2 + 1; Object.assign(sun.shadow.camera, { left: -h, right: h, top: 6, bottom: -4, near: 1, far: 40 }); sun.position.set(5, 13, 9); sun.shadow.camera.updateProjectionMatrix();
  buildDims(); paintMats(); home(false); R.shadowMap.needsUpdate = true; draw();
}
const box = p => { const b = new THREE.Box3(); p.g.updateWorldMatrix(true, true); p.ms.forEach(m => b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld))); return b; };

function paintMats() {
  for (const p of parts) {
    const g = info(p.key).g, vis = !p.gone && !(p.lost && p.rem) && !off.has(g) && !(solo && !solo.has(p)), gh = xray && ['body', 'safe', 'frame'].includes(g) && p !== sel;
    p.g.visible = vis; for (const m of p.ms) { m.material = p === sel ? vari(m.userData.mat, 'hl') : p.mark === 'ok' ? vari(m.userData.mat, 'ok') : gh ? ghost : m.userData.mat; m.castShadow = !gh && p.key !== 'marks'; }
  }
  if (overlay) { root.remove(overlay); overlay = null; } if (sel && !sel.gone) { overlay = new THREE.Group(); sel.ms.forEach(m => { const o = new THREE.Mesh(m.geometry, over); o.renderOrder = 9; o.matrixAutoUpdate = false; o.userData.src = m; o.raycast = () => { }; overlay.add(o); }); root.add(overlay); syncOver(); }
  R.shadowMap.needsUpdate = true; draw();
}
let overlay = null; const inv = new THREE.Matrix4();
function syncOver() { if (!overlay) return; root.updateMatrixWorld(true); inv.copy(root.matrixWorld).invert(); overlay.children.forEach(o => o.matrix.multiplyMatrices(inv, o.userData.src.matrixWorld)); }

// ---- разборка узлов: смещения в системе самой детали, мм
const EX = { cassette: [0, 0, 520], endcap: [0, 0, 700], endbolt: [0, 0, 860], adapter: [0, 260, 300], insert: [0, 380, 300], blocker: [0, -170, 520], wedgeB: [0, 760, 380], ccsb: [0, 1080, 0], ccsbbolt: [0, 1240, 0], ccsbspring: [0, 1200, 0], ccsbcap: [0, 1360, 0], axlebox: [0, 0, 300], bearingR: [0, 0, 540], bearingF: [0, 0, 680], endwasher: [0, 0, 800], boxcover: [0, 0, 900], inspcover: [0, 0, 1040], sideframe: [0, 0, 1500], clift2: [900, 960, 0], cfuse: [980, 800, 0], fricplate: [0, 180, 1050], springs: [0, 520, 380], wedge: [0, 760, 380], bolster: [0, 900, 0], bowl: [0, 1120, 0], kingpin: [0, 1500, 0], sidebearing: [0, 1080, 0], sbcap: [0, 1260, 0], kframe: [0, 1300, 0], kboxspring: [0, 520, 0], kelliptic: [0, 0, 900], klink: [0, 0, 1300], bolsterK: [0, 1500, 0], hanger: [0, 160, 0], strut: [0, -120, 0], deadlink: [0, 700, 0],
  chead: [900, 0, 0], clock: [980, 420, 0], clockholder: [900, 620, 0], clifter: [900, 0, 420], cwedge: [420, -520, 0], cbeam: [420, -260, 0], chang: [420, 260, 0], rosette: [330, 0, 0], yoke: [0, -760, 0], draft: [0, -760, 0], stopplate: [260, -760, 0], supportplate: [0, -1180, 0], unrod: [420, 260, 0], unchain: [660, 260, 0], hose: [700, 0, 0], endcock: [420, 0, 0] };
function explode(t) {
  exp = t; const v = new THREE.Vector3(), L = new THREE.Matrix3();
  for (const p of parts) { const g = info(p.key).g, e = EX[p.key], run = ['wheels', 'bogie', 'brakeb'].includes(g); v.set(0, 0, 0); if (e) v.set(...e).applyMatrix3(L.setFromMatrix4(p.m)); if (!run) v.y += 2300; if (p.key === 'connbeam') v.y += 1500; p.g.position.copy(p.off || ZERO).addScaledVector(v, t); }
  syncOver(); R.shadowMap.needsUpdate = true; draw();
}
const ZERO = new THREE.Vector3();

// ---- камера
let maxPR = matchMedia('(pointer:coarse)').matches ? 1.5 : 2, slow = 0, fly = null; const vv = new THREE.Vector3();
// ---- затенение щелей и стыков (SSAO) и лёгкая потёртость кромок по карте глубины
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad); let rt = null, ra = null, lastT = 0, avg = 16;
const QV = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', DEP = `uniform sampler2D tD;uniform vec2 px;uniform vec4 pj;uniform vec2 po;varying vec2 u;float lz(vec2 p){float z=texture2D(tD,p).x*2.-1.;return pj.w/(z+pj.z);}vec3 vp(vec2 p){float z=lz(p);return vec3((p*2.-1.+po)*z/pj.xy,-z);}`;
const aoM = new THREE.ShaderMaterial({ vertexShader: QV, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { tD: { value: null }, px: { value: new THREE.Vector2() }, pj: { value: new THREE.Vector4() }, po: { value: new THREE.Vector2() } }, fragmentShader: DEP + `
  float occ(vec3 P,vec3 N,float r,float rot,float mx){float s=0.;for(int i=0;i<12;i++){float k=(float(i)+.5)/12.,a=float(i)*2.39996+rot;vec2 o=vec2(cos(a),sin(a))*sqrt(k)*min(r*pj.xy*.5/-P.z,vec2(mx));vec3 d=vp(u+o)-P;float l=length(d);s+=max(0.,dot(d,N)/(l+1e-5)-.12)*smoothstep(r*1.7,r*.4,l);}return s/12.;}
  void main(){vec3 P=vp(u);if(-P.z>70.){gl_FragColor=vec4(1.,0.,1.,1.);return;}vec3 l=P-vp(u-vec2(px.x,0.)),rr=vp(u+vec2(px.x,0.))-P,b=P-vp(u-vec2(0.,px.y)),t=vp(u+vec2(0.,px.y))-P;if(min(abs(l.z),abs(rr.z))>-P.z*.02||min(abs(b.z),abs(t.z))>-P.z*.02){gl_FragColor=vec4(1.,0.,1.,1.);return;}vec3 N=normalize(cross(abs(l.z)<abs(rr.z)?l:rr,abs(b.z)<abs(t.z)?b:t));
  float rot=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;float a=occ(P,N,.09,rot,.07)*.95+occ(P,N,.42,rot+1.,.13)*1.15;
  float w=2.2;vec3 e1=vp(u+vec2(px.x*w,0.))-P,e2=vp(u-vec2(px.x*w,0.))-P,e3=vp(u+vec2(0.,px.y*w))-P,e4=vp(u-vec2(0.,px.y*w))-P;float lim=-P.z*.02+.004,cv=0.;for(int i=0;i<1;i++){vec4 q=vec4(dot(e1,N),dot(e2,N),dot(e3,N),dot(e4,N));vec4 ok=step(abs(q),vec4(lim));cv=-dot(q*ok,vec4(1.));}
  cv=clamp(cv/(-P.z*length(px)*w*1.6),0.,1.);gl_FragColor=vec4(clamp(1.-a*1.55,0.,1.),cv,1.,1.);}` });
const outM = new THREE.ShaderMaterial({ vertexShader: QV, depthTest: false, depthWrite: false, uniforms: { tC: { value: null }, tA: { value: null }, on: { value: 1 }, tD: aoM.uniforms.tD, px: aoM.uniforms.px, pj: aoM.uniforms.pj, po: aoM.uniforms.po }, fragmentShader: DEP + `uniform sampler2D tC,tA;uniform float on;
  void main(){vec3 c=clamp(texture2D(tC,u).rgb,vec3(0.),vec3(40.));if(on>.5){float z=lz(u),s=texture2D(tA,u).r*.05,w=.05;for(int y=-2;y<=1;y++)for(int x=-2;x<=1;x++){vec2 o=u+(vec2(x,y)+.5)*px*1.15;float k=exp(-abs(lz(o)-z)/(z*.012+.004));s+=texture2D(tA,o).r*k;w+=k;}float ao=s/max(w,1e-4);c*=mix(vec3(.10,.085,.075),vec3(1.),pow(ao,1.25));c*=1.+texture2D(tA,u).g*.42;}gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  }` });
function shoot(ao) {
  const w = cv.width, h = cv.height; if (!rt || rt.width !== w || rt.height !== h) { rt?.depthTexture.dispose(); rt?.dispose(); ra?.dispose(); rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }); rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); ra = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }); }
  R.setRenderTarget(rt); R.render(scene, cam); const e = cam.projectionMatrix.elements; aoM.uniforms.tD.value = rt.depthTexture; aoM.uniforms.px.value.set(1 / w, 1 / h); aoM.uniforms.po.value.set(e[8], e[9]); aoM.uniforms.pj.value.set(e[0], e[5], e[10], -e[14]); aoM.uniforms.pj.value.z = e[10]; aoM.uniforms.pj.value.w = e[14];
  if (ao) { quad.material = aoM; R.setRenderTarget(ra); R.render(qs, qc); } outM.uniforms.on.value = ao ? 1 : 0; outM.uniforms.tC.value = rt.texture; outM.uniforms.tA.value = ra.texture; quad.material = outM; R.setRenderTarget(null); R.render(qs, qc);
  R.autoClear = false; R.render(hud, cam); R.autoClear = true;
}
function goTo(t, pos, ms = 700) { if (reduce || !ms) { ctl.target.copy(t); cam.position.copy(pos); ctl.update(); fly = null; draw(); return; } fly = { t0: performance.now(), ms, a: ctl.target.clone(), b: t, c: cam.position.clone(), d: pos }; draw(); }
// свободная от панелей часть экрана: в ней держим вагон
const pad = () => { const w = cv.clientWidth, h = cv.clientHeight, P = document.body.dataset.view !== '3d' ? 0 : 1, b = innerWidth < 1000; const r = $('#right'), ro = P && r.offsetParent !== null; if (b) return { l: 0, r: 0, t: 0, b: P ? (ro ? Math.min(h * .55, r.offsetHeight + 84) : 84) : 0, w, h }; const f = Store.s.fold || {}, vis = (id, k) => !f[k] && $(id).offsetParent !== null, L = vis('#statP', 'stat') || vis('#rteP', 'rte') || vis('#left', 'left') || vis('#miniP', 'mini'); return { l: P && L ? 300 : 0, r: ro && !f.right ? 372 : 0, t: 0, b: P ? 88 : 0, w, h }; };
const freeA = () => { const p = pad(); return Math.max(.4, (p.w - p.l - p.r) / Math.max(120, p.h - p.t - p.b)); }, freeF = () => { const p = pad(); return cam.fov * Math.max(.3, (p.h - p.t - p.b) / p.h); };
function offset() { const p = pad(); if (!p.w || !p.h) return; document.body.style.setProperty('--mid', (p.l + (p.w - p.l - p.r) / 2) + 'px'); document.body.style.setProperty('--fw', (p.w - (p.l || 200) - (p.r || 200) - 8) + 'px'); const x = (p.r - p.l) / 2, y = (p.b - p.t) / 2; cam.aspect = p.w / p.h; if (Math.abs(x) + Math.abs(y) < 1) cam.clearViewOffset(); else cam.setViewOffset(p.w, p.h, x, y, p.w, p.h); cam.updateProjectionMatrix(); draw(); }
const fitD = r => r / Math.sin(Math.min(freeF(), 2 * Math.atan(Math.tan(freeF() * Math.PI / 360) * freeA()) * 180 / Math.PI) * Math.PI / 360);
function home(anim = true, dir = [.42, .2, 1]) { const L = W.spec.L * S, H = (W.spec.H || 2700) * S, t = new THREE.Vector3(0, H * .46, 0), d = new THREE.Vector3(...dir).normalize(), hw = Math.tan(freeF() * Math.PI / 360) * freeA(); goTo(t, t.clone().addScaledVector(d, Math.max(L * .5 / hw * (dims.visible ? 1.42 : Math.abs(dir[0]) > .3 ? 1.16 : 1.04) * (Math.abs(dir[0]) > .9 ? .5 : 1), H * 1.9)), anim ? 700 : 0); }
function focus(p, k = 1) {
  const b = box(p), c = b.getCenter(new THREE.Vector3()), r = Math.max(.16, b.getSize(new THREE.Vector3()).length() / 2), g = info(p.key).g, sx = Math.sign(c.x) || 1, sz = Math.abs(c.z) < .05 ? 1 : Math.sign(c.z);
  let d; const mid = Math.abs(c.z) < .75;
  if (['roof', 'catwalk', 'loadhatch', 'lid', 'manhole', 'safetyvalve', 'coaming', 'floor', 'platform', 'upperdeck', 'floorgrid', 'deck'].includes(p.key)) d = [.35, .9, .8];
  else if (g === 'coupler') d = ['supportplate', 'yoke', 'draft', 'stopplate', 'stops', 'cwedge'].includes(p.key) ? [-sx * .12, -1, .12] : [sx, .32, ['hose', 'endcock'].includes(p.key) ? sz * .5 : .55 * sz];
  else if (['endcock', 'hose', 'endbeam', 'step', 'endwall', 'bridge', 'endpost'].includes(p.key)) d = [sx, .25, sz * .7];
  else if (['draincap', 'drain', 'unloadhatch'].includes(p.key) || (mid && ['brake', 'frame', 'gear'].includes(g) && c.y < 1.3)) d = [.3, -.62, .62 * sz];
  else if (['pad', 'shoe', 'cotter', 'hanger', 'triangle', 'vlever', 'strut'].includes(p.key)) d = [.3, -.35, mid ? .6 : -sz * .9];
  else d = [.32 * sx, .16, sz];
  goTo(c, c.clone().addScaledVector(new THREE.Vector3(...d).normalize(), Math.min(26, fitD(r) * 1.25 * k)));
}

// ---- размеры и рулетка
const dims = new THREE.Group(); dims.visible = false; const hud = new THREE.Scene(); hud.add(dims); const lineM = new THREE.LineBasicMaterial({ color: 0xc2321d, depthTest: false, toneMapped: false }), rule = new THREE.Group(); hud.add(rule);
function tag(text, size = 1) { const c = document.createElement('canvas'), g = c.getContext('2d'); g.font = '600 44px "Onest",Arial,sans-serif'; c.width = g.measureText(text).width + 36; c.height = 66; g.fillStyle = '#fff'; g.beginPath(); g.rect(0, 0, c.width, 66); g.fill(); g.strokeStyle = '#c2321d'; g.lineWidth = 5; g.strokeRect(2, 2, c.width - 4, 62); g.fillStyle = '#1d1a18'; g.font = '600 44px "Onest",Arial,sans-serif'; g.textBaseline = 'middle'; g.fillText(text, 18, 35); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, sizeAttenuation: false, toneMapped: false })); s.scale.set(c.width / 66 * .026 * size, .026 * size, 1); s.renderOrder = 20; s.raycast = () => { }; return s; }
function dim(g, a, b, o, text, at = .5) { // a,b — точки, o — вынос
  const A = new THREE.Vector3(...a).multiplyScalar(S), B = new THREE.Vector3(...b).multiplyScalar(S), O = new THREE.Vector3(...o).multiplyScalar(S), A1 = A.clone().add(O), B1 = B.clone().add(O), d = B1.clone().sub(A1).normalize(), n = O.length() ? O.clone().normalize() : new THREE.Vector3(0, 1, 0), P = [A, A1.clone().addScaledVector(n, .06), B, B1.clone().addScaledVector(n, .06), A1, B1];
  for (const [p, s] of [[A1, 1], [B1, -1]]) for (const q of [1, -1]) P.push(p, p.clone().addScaledVector(d, .11 * s).addScaledVector(n, .035 * q));
  const l = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(P), lineM); l.renderOrder = 19; l.raycast = () => { }; g.add(l); const t = tag(text); t.position.copy(A1).lerp(B1, at); g.add(t);
}
function buildDims() {
  dims.clear(); const s = W.spec, h = s.L / 2, z = (s.W || 2900) / 2, f = s.Lf / 2, H = s.H, b = s.base / 2, bt = W.bogie === bogieKVZ ? 1200 : 925;
  dim(dims, [-h, 1060, 0], [h, 1060, 0], [0, -1060, 2700], `По осям сцепления ${mm(s.L)}`); dim(dims, [-f, 900, z], [f, 900, z], [0, -900, 1750], `Рама ${mm(s.Lf)}`, .17); dim(dims, [-b, 800, z], [b, 800, z], [0, -800, 950], `База ${mm(s.base)}`, .86);
  if (H) dim(dims, [f, 0, z], [f, H, z], [900, 0, 0], `Высота ${mm(H)}`, .72); if (s.W) dim(dims, [f, H || 1600, -z], [f, H || 1600, z], [0, 320, 0], `Ширина ${mm(s.W)}`); if (s.floor) dim(dims, [-f, 0, z], [-f, s.floor, z], [-700, 0, 0], `${W.id === 'autorack' ? 'Нижний ярус' : 'Пол'} ${mm(s.floor)}`);
  if (W.id === 'transporter') { dim(dims, [-5000, 670, z], [5000, 670, z], [0, 900, 0], 'Площадка 10 000'); dim(dims, [0, 0, z], [0, 670, z], [0, 0, 300], '670'); } if (W.id === 'autorack') dim(dims, [-2000, 0, z], [-2000, 2890, z], [0, 0, 350], 'Верхний ярус 2890'); if (W.id === 'tank') dim(dims, [-5385, 2771, 0], [5385, 2771, 0], [0, 2300, 0], 'Котёл 10 770');
  dim(dims, [h, 0, 0], [h, Y_CPL, 0], [500, 0, 0], `Ось автосцепки ${mm(Y_CPL)}`, .3); dim(dims, [-b - bt + (W.id === 'transporter' ? -1600 : 0), 475, 1300], [-b + bt + (W.id === 'transporter' ? -1600 : 0), 475, 1300], [0, -330, 120], `База тележки ${mm(2 * bt)}`);
}
let r0 = null; function clearRule() { rule.clear(); r0 = null; draw(); }
function ruleAt(p) { const dot = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: 0xc2321d, depthTest: false })); dot.position.copy(p); dot.scale.setScalar(cam.position.distanceTo(p) * .004); dot.renderOrder = 21; if (r0) { const d = p.distanceTo(r0) / S, l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([r0, p]), lineM); l.renderOrder = 19; const t = tag(d < 100 ? nf(d.toFixed(1)) + ' мм' : mm(d) + ' мм', 1.1); t.position.copy(r0).add(p).multiplyScalar(.5); rule.add(dot, l, t); r0 = null; } else { rule.clear(); rule.add(dot); r0 = p.clone(); } draw(); }

// ---- выбор мышью и касанием
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
function hit(e) { if (mode === 'roll') return; const b = cv.getBoundingClientRect(); ptr.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(ptr, cam); const L = []; for (const p of parts) if (p.g.visible) for (const m of p.ms) if (m.material !== ghost || p === sel) m.raycast(ray, L); L.sort((a, b) => a.distance - b.distance); return L[0]; }
let dn = null; cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; fly = null; });
cv.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6 || e.button) return; const h = hit(e); if (tool === 'rule') { if (h) ruleAt(h.point); return; } pick(h ? h.object.userData.p : null); });
cv.addEventListener('dblclick', e => { const h = hit(e); if (h && tool !== 'rule') { const d = cam.position.distanceTo(h.point) * .45; goTo(h.point.clone(), h.point.clone().addScaledVector(cam.position.clone().sub(h.point).normalize(), Math.max(.2, d))); } });
let wt = 0; cv.addEventListener('wheel', e => { fly = null; if (e.deltaY < 0 && performance.now() - wt > 60) { wt = performance.now(); const h = hit(e); if (h) { const k = Math.min(1, .22), sh = h.point.clone().sub(ctl.target).multiplyScalar(k), dir = cam.getWorldDirection(new THREE.Vector3()); ctl.target.add(sh); ctl.target.addScaledVector(dir, 0); } } }, { capture: true, passive: true });
let hv = null, ht = 0; cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || performance.now() - ht < 70) return; ht = performance.now(); const h = hit(e), p = h && h.object.userData.p; cv.style.cursor = tool === 'rule' ? 'crosshair' : p ? 'pointer' : 'grab'; const t = $('#tip'); if (p && mode !== 'exam' && mode !== 'lesson') { t.textContent = info(p.key).n; t.style.transform = `translate(${Math.min(e.offsetX + 14, cv.clientWidth - 220)}px,${e.offsetY + 14}px)`; t.hidden = false; } else t.hidden = true; }); cv.addEventListener('pointerleave', () => $('#tip').hidden = true);

function pick(p, go) { sel = p; paintMats(); if (go && p) focus(p); if (mode === 'learn') { if (p && hand !== 'look' && hand !== 'rule') useHand(p); else card(); } else if (mode === 'insp') { if (p && hand !== 'look') useHand(p); else inspCard(); } else if (mode === 'fix') rep.card(); else if (mode === 'lesson') Lesson.pick(p); else if (mode === 'exam') examPick(); }
function siblings(p) { return parts.filter(q => q.key === p.key && !q.gone); }

const rows = L => L.map(([a, b]) => `<div class="row"><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('');
const li = L => `<ul>${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
const sbTxt = () => `${W.sb[0]}–${W.sb[1]} мм для этого типа вагона`;
const normsOf = k => (MEAS[k] || []).filter(m => !m.only || m.only.includes(W.id)).map(m => [m.n, (m.sb ? sbTxt() : m.txt) + ' (' + m.r + ')']);
const defsOf = k => (DEF[k] || []).filter(d => !d.only || d.only.includes(W.id));

// ---- левая карточка: что идёт и сколько осталось
let task = null, dl = 0;
const seg = (n, k, w) => `<div class="seg">${Array.from({ length: n }, (_, i) => `<i${i < k ? ' class="on"' : ''}></i>`).join('')}</div>`, kv = (a, b, id = '') => `<div class="kv"><span>${a}</span><b${id ? ` id="${id}"` : ''}>${b}</b></div>`;
function stat() {
  const c = $('#stat'); let h = `<b class="wn">${esc(W.name)} <span>${esc(W.model)}</span></b>`;
  if (task) h += `<p>Задание: ${esc(task.title)}</p>`;
  if (mode === 'insp' && insp) { const f = insp.D.filter(d => d.found).length, n = insp.D.length; if (train) h += `<p>Вагон ${train.i + 1} из ${train.ids.length} в составе</p>`; h += `<div class="big"><b>${f} из ${n}</b><span>найдено</span></div>${seg(n, f)}${dl ? kv(insp.done ? 'Время' : 'Осталось', '', 'clk') : ''}${kv('Ложных браковок', insp.wrong)}${kv('Ошибок в замерах', insp.bad)}`; }
  else if (mode === 'exam' && exam) { const n = exam.Q.length, i = Math.min(exam.i + 1, n); h += `<div class="big"><b>${i} из ${n}</b><span>вопрос</span></div>${seg(n, exam.i)}${kv('Верных ответов', exam.ok)}`; }
  else if (mode === 'fix') { const D = rep.S.D, f = D.filter(d => d.fixed).length; if (D.length) h += `<div class="big"><b>${f} из ${D.length}</b><span>устранено</span></div>${seg(D.length, f)}`; }
  else if (mode === 'brake' && br) { h = `<b class="wn">Проба тормозов</b><p>Поезд № ${br.train}, осей: ${br.ax}</p>${task ? `<p>Задание: ${esc(task.title)}</p>` : ''}<div class="big"><b>${br.st} из ${BS.length}</b><span>этап</span></div>${seg(BS.length, br.st)}${kv('Верно', br.ok + ' из ' + br.total)}`; }
  else if (mode === 'roll' && roll) { h = `<b class="wn">Встреча с ходу</b>${task ? `<p>Задание: ${esc(task.title)}</p>` : '<p>Семь вагонов</p>'}${kv('Отмечено вагонов', roll.marks.size)}${roll.viol.length ? kv('Нарушений', roll.viol.length) : ''}`; }
  else if (mode === 'lesson' && Lesson.cur) h = `<b class="wn">${esc(Lesson.cur.t)}</b><p>${esc(W.name)} ${esc(W.model)}</p><div class="big"><b>${Lesson.i + 1} из ${Lesson.S.length}</b><span>шаг</span></div>${seg(Lesson.S.length, Lesson.i + 1)}`;
  const lock = ['lesson', 'roll', 'brake'].includes(mode) || train || (task && task.type !== 'exam');
  c.innerHTML = h + (lock ? (mode === 'lesson' ? '<button id="lx">Выйти из урока</button>' : task ? '<button id="tq">Выйти из задания</button>' : '') : '<button id="wb">Другой вагон</button>'); const on = (id, f) => { const b = $('#' + id); if (b) b.onclick = f; }; on('wb', () => picker(true)); on('lx', () => { setMode('learn'); PAGE.open('lessons'); }); on('tq', () => { task = null; setMode('insp'); PAGE.open(PAGE.home()); }); tick();
}
function tick() { const e = $('#clk'); if (!dl || !insp) return; const s = Math.max(0, Math.round((insp.done ? insp.t1 - insp.t0 : dl - Date.now()) / 1000)); if (e) { e.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; e.classList.toggle('low', s < 60 && !insp.done); } if (!s && !insp.done && mode === 'insp') { if (train) train.over = true; if ($('#gauge').open) $('#gauge').close(); finInsp(); } }
setInterval(tick, 500);
const record = r => { const x = Store.add({ ...r, ...(task ? { task: task.id } : {}) }); if (task) task.rec = x; return x; };

function card() {
  const c = $('#card');
  if (!sel) {
    const s = W.spec, t = (n, v, u = '') => v ? [[n, mm(v) + u]] : [], f = v => String(v).replace('.', ',');
    c.innerHTML = `<h2>${esc(W.name)} ${esc(W.model)}</h2><p class="sub">${esc(W.maker)}</p><p>${esc(W.use)}</p>${rows([...t('Длина по осям сцепления', s.L, ' мм'), ...t('База вагона', s.base, ' мм'), ...(W.id === 'transporter' ? [] : t('Длина по концевым балкам', s.Lf, ' мм')), ...(s.W && W.id !== 'tank' ? t('Наибольшая ширина', s.W, ' мм') : []), ...(s.H && W.id !== 'thermos' ? t('Наибольшая высота от УГР', s.H, ' мм') : []), ...(s.floor ? t('Высота пола от УГР', s.floor, ' мм') : []), ...(s.q ? [['Грузоподъёмность', f(s.q) + ' т']] : []), ...(s.tare ? [['Масса тары', f(s.tare) + ' т']] : []), ...(s.V ? [['Объём кузова', f(s.V) + ' м³']] : []), ['Число осей', s.axles], ...(s.axle ? [['Нагрузка от оси на рельсы', f(s.axle) + ' тс']] : []), ...(s.gab ? [['Габарит', s.gab]] : []), ...W.extra])}<p class="src">Источник: ${esc(W.src ? 'альбом-справочник 002И-2006 ПКБ ЦВ, ' + W.src : W.srcT)}. Номер вагона на кузове учебный, восьмая цифра посчитана по правилу контрольной суммы.</p>`; return;
  }
  const i = info(sel.key), L = siblings(sel), n = L.indexOf(sel), no = normsOf(sel.key), df = defsOf(sel.key), MT = measL(sel.key);
  c.innerHTML = `<h2>${esc(i.n)}</h2>${sel.label ? `<p class="sub">${esc(sel.label)}</p>` : ''}<p>${esc(i.d)}</p>
   <div class="btns"><button id="bF">Приблизить</button><button id="bS">${solo ? 'Показать всё' : 'Только эту деталь'}</button>${L.length > 1 ? `<button id="bN">Следующая, ${n + 1} из ${L.length}</button>` : ''}</div>
   ${i.size.length ? `<h3>Размеры</h3>${rows(i.size)}` : ''}${no.length ? `<h3>Нормы в эксплуатации</h3>${rows(no)}` : ''}${MT.length ? `<h3>Потренировать замер</h3><div class="opts">${MT.map((m, k) => `<button data-g="${k}">${esc(m.n)}<b>${esc(TOOLS[HOW[m.n].tool])}</b></button>`).join('')}</div>` : ''}${TAP.includes(sel.key) ? '<h3>Послушать</h3><div class="btns"><button id="t1">Целая деталь</button><button id="t2">С трещиной</button></div>' : ''}${i.look.length ? `<h3>Что проверяет осмотрщик</h3>${li(i.look)}` : ''}${(Store.pack.notes || {})[i.g] ? `<h3>Указание преподавателя</h3><p class="note">${esc(Store.pack.notes[i.g])}</p>` : ''}${df.length ? `<h3>С чем нельзя отправлять</h3>${df.map(d => `<p class="def"><b>${esc(d.t)}.</b> ${esc(d.x)} <span>${esc(d.r)}</span></p>${photo(d.t)}`).join('')}` : ''}`;
  c.querySelectorAll('[data-g]').forEach(b => b.onclick = () => trainDrill(sel, MT[b.dataset.g])); if ($('#t1')) { const bg = ['wheel', 'strap'].includes(sel.key); $('#t1').onclick = () => Sound.tap(false, bg); $('#t2').onclick = () => Sound.tap(true, bg); }
  $('#bF').onclick = () => focus(sel); $('#bS').onclick = () => { solo = solo ? null : new Set([sel]); paintMats(); if (solo) focus(sel); card(); }; if ($('#bN')) $('#bN').onclick = () => { const q = L[(n + 1) % L.length]; if (solo) solo = new Set([q]); pick(q, true); };
}

function tree() {
  const q = $('#q').value.trim().toLowerCase(), by = {}; for (const p of parts) { const i = info(p.key); (by[i.g] ||= new Map()).set(p.key, (by[i.g].get(p.key) || 0) + 1); }
  $('#tree').innerHTML = Object.entries(GROUPS).filter(([g]) => by[g]).map(([g, n]) => { const L = [...by[g]].map(([k, c]) => [k, info(k).n, c]).filter(x => !q || x[1].toLowerCase().includes(q)); return L.length ? `<details ${q || g === openG ? 'open' : ''} data-g="${g}"><summary>${n}<button class="eye" data-eye="${g}" aria-pressed="${!off.has(g)}" aria-label="Показать или скрыть: ${n}">${off.has(g) ? 'показать' : 'скрыть'}</button></summary>${L.map(([k, t, c]) => `<button class="it" data-k="${k}">${esc(t)}${c > 1 ? `<i>${c}</i>` : ''}</button>`).join('')}</details>` : ''; }).join('') || '<p class="pad">Такой детали на этом вагоне нет.</p>';
}
let openG = 'wheels';
$('#tree').addEventListener('click', e => { const y = e.target.closest('[data-eye]'), k = e.target.closest('[data-k]'); if (y) { e.preventDefault(); const g = y.dataset.eye; off.has(g) ? off.delete(g) : off.add(g); paintMats(); tree(); } else if (k) { solo = null; const p = parts.find(p => p.key === k.dataset.k && !p.gone); openG = info(p.key).g; pick(p, true); document.body.classList.remove('list'); } });
$('#q').addEventListener('input', tree);
const routeL = () => ROUTE.filter(([k]) => parts.some(p => p.key === k));
function step(d) { const L = routeL(); route = route < 0 && d < 0 ? L.length - 1 : (route + d + L.length) % L.length; const [k, t] = L[route]; solo = null; sel = parts.find(p => p.key === k && !p.gone); paintMats(); focus(sel); card(); document.body.classList.add('info'); $('#rt').textContent = `${route + 1} из ${L.length}. ${t}`; }
$('#rN').onclick = () => step(1); $('#rP').onclick = () => step(-1);

// ================= Неисправности на модели
const v3 = (a, m) => new THREE.Vector3(...a).applyMatrix4(m), crackM = new THREE.MeshBasicMaterial({ color: 0x080605 }), rustM = new THREE.MeshStandardMaterial({ color: 0x8a3f17, roughness: 1 }), chipM = new THREE.MeshStandardMaterial({ color: 0x19130f, roughness: 1 }), bumpMt = new THREE.MeshStandardMaterial({ color: 0xb9a48e, roughness: .35, metalness: .9 }), flatM = new THREE.MeshStandardMaterial({ color: 0xf4f7f8, roughness: .08, metalness: 1 }), greaseM = new THREE.MeshStandardMaterial({ color: 0x120d08, roughness: .18, metalness: .1 }), leakM = new THREE.MeshStandardMaterial({ color: 0x2a211a, roughness: .15, transparent: true, opacity: .8 });
const same = (a, b) => a.elements.every((v, i) => Math.abs(v - b.elements[i]) < 1e-6);
const nodeOf = p => N[p.node], ndP = p => N[p.node].userData.p || [0, 0, 0];
const stick = (p, geo, mat) => { const M = new THREE.Mesh(geo, mat); M.userData.p = p; M.userData.mat = mat; p.g.add(M); p.ms.push(M); geo.computeBoundingBox(); geo.computeBoundingSphere(); return M; };
const cast = (p, from, dir) => { ray.set(from, dir); const L = []; p.g.updateWorldMatrix(true, true); p.ms.forEach(m => m.raycast(ray, L)); L.sort((a, b) => a.distance - b.distance); return L[0]; };
const C = {
  hide: p => { p.gone = true; }, near: (p, k) => parts.find(q => q.key === k && same(q.m, p.m)),
  move(p, x, y, z) { p.off = new THREE.Vector3(x, y, z); p.g.position.copy(p.off); }, moveL(p, x, y, z) { p.off = new THREE.Vector3(x, y, z).applyMatrix3(new THREE.Matrix3().setFromMatrix4(p.m)); p.g.position.copy(p.off); },
  lb(p) { const b = new THREE.Box3(); p.ms.forEach(m => b.union(m.geometry.boundingBox)); return b; },
  scaleY(p, k) { const b = this.lb(p); p.g.scale.y = k; p.off = new THREE.Vector3(0, b.max.y * (1 - k), 0); p.g.position.copy(p.off); },
  tilt(p, a) { const b = this.lb(p), c = Math.cos(a), s = Math.sin(a), y = b.max.y, z = b.max.z; p.g.rotation.x = a; p.off = new THREE.Vector3(0, y - (y * c - z * s), z - (y * s + z * c)); p.g.position.copy(p.off); const d = this.lb(p); if (d.min.z * s > 0) return; },
  nodeRot(p, ax, v) { const z = ndP(p)[2], q = ['hatch', 'board', 'unloadhatch'].includes(p.key) ? Math.sign(z) : p.key === 'sidehatch' ? -Math.sign(z) : 1; nodeOf(p).rotation[ax] = q * v; },
  nodeRotOut(p, v) { nodeOf(p).rotation.z = -Math.sign(ndP(p)[0]) * v; },
  broken(p) { const a = new Asm(); a.at(p.m, () => (W.modern ? spring25 : spring)(a, '', +p.label.slice(-1) - 1, true)); const d = a.done().parts[0]; p.ms.forEach(m => p.g.remove(m)); p.ms = d.meshes.map(q => { const M = new THREE.Mesh(q.geo, q.mat); M.userData.p = p; M.userData.mat = q.mat; M.castShadow = true; p.g.add(M); return M; }); },
  tread(p, kind) {
    const a0 = [25, 50, 130, 155][Math.random() * 4 | 0] * D2R, t0 = kind === 'flat' ? 74 : 82, n = 40, pos = [], c = (da, t, e) => { const r = 478.5 - (t - 70) * .1 + e, a = a0 + da / 478; return v3([r * Math.cos(a), r * Math.sin(a), 720 + t], p.m); }, e = kind === 'flat' ? 1.4 : kind === 'bump' ? .6 : 1.2, m = c(0, t0, kind === 'bump' ? 7 : e);
    const pt = i => { const a = i / n * 6.283, k = kind === 'flat' ? 1 : .72 + .28 * Math.sin(a * 3 + 1) * Math.cos(a * 5); return c(Math.cos(a) * (kind === 'flat' ? 46 : 38) * k, t0 + Math.sin(a) * (kind === 'flat' ? 24 : 21) * k, e); };
    for (let i = 0; i < n; i++) for (const q of [m, pt(i), pt(i + 1), m, pt(i + 1), pt(i)]) pos.push(q.x, q.y, q.z); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); stick(p, g, kind === 'flat' ? flatM : kind === 'bump' ? bumpMt : chipM);
  },
  lip(p) { // накат: острый наплыв металла у вершины гребня
    const pos = [], n = 96, pr = [[497, 28.6], [500.5, 33.5], [504, 26]]; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const q = (k, l) => { const a = k / n * 6.28319, [r, t] = pr[l], w = 1 + .004 * Math.sin(a * 17); return v3([r * Math.cos(a) * 1, r * Math.sin(a), 720 + t * w], p.m); }; const A = q(i, j), B = q(i + 1, j), Q = q(i + 1, j + 1), D = q(i, j + 1); for (const z of [A, B, Q, A, Q, D, A, Q, B, A, D, Q]) pos.push(z.x, z.y, z.z); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); stick(p, g, flatM);
  },
  grease(p) { const g = new THREE.RingGeometry(407, 460, 40, 1, -2.4, 1.9).translate(0, 0, 851.5).applyMatrix4(p.m); const h = g.clone(); if (g.index) { const a = h.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } } stick(p, g, greaseM); stick(p, h, greaseM); for (let i = 0; i < 16; i++) { const s = new THREE.SphereGeometry(1, 10, 8).scale(10 + 22 * Math.random(), 8 + 34 * Math.random(), 6).translate(-130 + 17 * i, -140 - 26 * Math.random(), 1018 + 122 + 10 * Math.random()).applyMatrix4(p.m); stick(p, s, greaseM); } },
  line(p, at, nrm, tan, len, leak) { // трещина по поверхности: луч за лучом
    const L = [], sd = tan.clone().cross(nrm).normalize(); let j = 0; for (let i = 0; i <= 16; i++) { j += (Math.random() - .5) * len * .09; j *= .85; const o = at.clone().addScaledVector(tan, (i / 16 - .5) * len * S).addScaledVector(sd, j * S).addScaledVector(nrm, .5), h = cast(p, o, nrm.clone().negate()); if (h && h.distance < 1.1) L.push(p.g.worldToLocal(h.point.clone().addScaledVector(nrm, .0006))); }
    if (L.length < 4) return false; const cu = new THREE.CatmullRomCurve3(L), r = Math.max(1.6, len * .012); stick(p, new THREE.TubeGeometry(cu, 60, r, 6), crackM); const n2 = nrm.clone().transformDirection(p.g.matrixWorld.clone().invert()); stick(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(q => q.clone().addScaledVector(n2, -r * 3.2))), 60, r * 4.2, 8), rustM);
    if (leak) { const b = L[8], P2 = []; for (let i = 0; i < 26; i++) { const y = -i * 44; const o = p.g.localToWorld(new THREE.Vector3(b.x + 14 * Math.sin(i * .7), b.y + y, b.z)).addScaledVector(nrm, .4), h = cast(p, o, nrm.clone().negate()); if (h) P2.push(p.g.worldToLocal(h.point.clone())); } if (P2.length > 4) stick(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P2), 60, 16, 8), leakM); } return true;
  },
  crack(p, at, dir, len, ang, along) { p.g.updateWorldMatrix(true, true); const M = N.root.matrixWorld.clone().multiply(p.m), nr = new THREE.Vector3(...dir).transformDirection(M), o = v3(at, M), u = along === 'x' ? new THREE.Vector3(1, 0, 0) : Math.abs(dir[1]) ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0), t = u.transformDirection(M).applyAxisAngle(nr, ang || 0); return this.line(p, o, nr, t, len); },
  crackX(p, u, len, leak) { const b = box(p), sx = b.max.x - b.min.x, sz = b.max.z - b.min.z, c = b.getCenter(new THREE.Vector3()); for (const f of [.5, .35, .65, .2, .8]) { const y = b.min.y + (b.max.y - b.min.y) * f; let o, n; if (sx >= sz) { const q = Math.abs(c.z) < .1 ? 1 : Math.sign(c.z); n = new THREE.Vector3(0, 0, q); o = new THREE.Vector3(b.min.x + sx * u, y, q > 0 ? b.max.z : b.min.z); } else { const q = Math.sign(c.x); n = new THREE.Vector3(q, 0, 0); o = new THREE.Vector3(q > 0 ? b.max.x : b.min.x, y, b.min.z + sz * u); } const h = cast(p, o.clone().addScaledVector(n, .3), n.clone().negate()); if (h && h.distance < 1.6 && this.line(p, h.point, n, new THREE.Vector3(0, 1, 0), len, leak)) return true; } return false; },
  crackAuto(p, len, dir) { p.g.updateWorldMatrix(true, true); const m = p.ms[0], P = m.geometry.attributes.position, Q = m.geometry.attributes.normal, c = m.geometry.boundingBox.getCenter(new THREE.Vector3()), D = new THREE.Vector3(...dir).applyMatrix3(new THREE.Matrix3().setFromMatrix4(p.m)).normalize(); let best = 1e9, bi = 0; for (let i = 0; i < P.count; i += 3) { if (Q.getX(i) * D.x + Q.getY(i) * D.y + Q.getZ(i) * D.z < .75) continue; const d = Math.hypot(P.getX(i) - c.x, P.getY(i) - c.y, P.getZ(i) - c.z); if (d < best) { best = d; bi = i; } } const n = new THREE.Vector3(Q.getX(bi), Q.getY(bi), Q.getZ(bi)), o = m.localToWorld(new THREE.Vector3(P.getX(bi), P.getY(bi), P.getZ(bi))), t = new THREE.Vector3(0, 0, 1).cross(n).normalize(); return this.line(p, o, n, t, len); }
};


// ================= Режим «Осмотр»
const rnd2 = (a, b, st) => Math.round((a + Math.random() * (b - a)) / st) * st, shuf = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const measL = k => (MEAS[k] || []).filter(m => !m.only || m.only.includes(W.id)).map(m => m.sb ? { ...m, lo: W.sb[0], hi: W.sb[1], txt: sbTxt(), bad: [W.sb[1] + 3, W.sb[1] + 9], ok: [W.sb[0] + 1, Math.min(11, W.sb[1] - 1)] } : m);
function applyDef(d) { if (d.v != null) { d.part.meas ||= {}; d.part.meas[d.def.n] = d.v; if (d.def.fx) d.def.fx(C, d.part, d.v); } else d.def.fx(C, d.part); d.part.g.updateWorldMatrix(true, true); }
const badV = m => +rnd2(m.bad[0], m.bad[1], m.st).toFixed(1);
// все неисправности, возможные на вагоне: их выбирает преподаватель
function poolOf(id) { const w = W; W = WAGONS.find(x => x.id === id); const a = new Asm(); a.add = a.box = a.cyl = a.ext = a.bar = a.lat = a.tor = a.sph = a.rod = a.flat = a.coil = a.bolt = a.pipe = function () { return this; }; W.build(a); running(a, W); const ks = [...new Set(a.parts.map(p => p.key))], L = []; for (const k of ks) { defsOf(k).forEach(d => L.push({ k, t: d.t, g: info(k).g, r: d.r })); measL(k).forEach(d => L.push({ k, t: d.t, g: info(k).g, r: d.r, m: 1 })); } W = w; return L; }
function newInsp(n = 7, want = null, min = 0, grd = false) {
  exam = null; load(W.id); const pool = []; for (const k of new Set(parts.map(p => p.key))) { defsOf(k).forEach(def => pool.push({ k, def })); measL(k).forEach(def => pool.push({ k, def, m: 1 })); }
  const used = new Set(), D = []; let order = [];
  if (want && want.length) { order = want.map(q => pool.find(x => x.k === q.k && x.def.t === q.t)).filter(Boolean); n = order.length; }
  else { const P = shuf(pool), vis = P.filter(x => !x.m), ms = P.filter(x => x.m); while (vis.length || ms.length) { if (vis.length) order.push(vis.pop()); if (vis.length) order.push(vis.pop()); if (ms.length) order.push(ms.pop()); } }
  const taken = new Set();
  for (const x of order) { if (D.length >= n) break; if (!want?.length && used.has(x.k)) continue; const A = parts.filter(p => p.key === x.k && !p.gone && (!x.def.only1 || x.def.only1(p))), B = A.filter(p => !taken.has(p)), L = B.length ? B : want?.length ? A : [], part = L[Math.random() * L.length | 0]; if (!part) continue; used.add(x.k); taken.add(part); (x.def.accept || []).forEach(a => used.add(a)); const d = { part, def: x.def, c: box(part).getCenter(new THREE.Vector3()) }; if (x.m) d.v = badV(x.def); applyDef(d); D.push(d); }
  insp = { guard: grd ? { st: 0 } : null, viol: [], notes: [], taps: new Set(), D, wrong: 0, bad: 0, meas: 0, seen: new Set(), t0: Date.now(), done: false }; if (!train) dl = min ? Date.now() + min * 60e3 : 0; const lk = D.find(d => d.def.hiss); insp.leak = lk ? lk.c : null; paintMats(); setHand('look'); inspCard(); draw();
}
const val = (p, m) => { p.meas ||= {}; return p.meas[m.n] ??= +rnd2(m.ok[0], m.ok[1], m.st).toFixed(1); };
const match = p => { const o = insp.D.filter(d => d.part === p); return o.find(d => !d.found) || o[0] || insp.D.find(d => !d.found && (d.def.accept || []).includes(p.key) && box(p).getCenter(new THREE.Vector3()).distanceTo(d.c) < 1.3) || insp.D.find(d => (d.def.accept || []).includes(p.key) && box(p).getCenter(new THREE.Vector3()).distanceTo(d.c) < 1.3); };
const ttl = p => info(p.key).n + (p.label ? ', ' + p.label : '');
function doTap(p) { if (insp) insp.taps.add(p); const big = p.key === 'wheel' || p.key === 'strap'; Sound.tap(mode === 'insp' && insp && insp.D.some(d => d.part === p && d.def.dull && !d.found), big); }
function doGauge(p, m, ready) {
  if (mode !== 'insp') return trainDrill(p, m, ready); const was = p.got && p.got[m.n] != null;
  openGauge({ m, v: val(p, m), title: ttl(p), esc, ready, done: (ok, got) => { if (!was) insp.meas++; if (!ok) insp.bad++; (p.got ||= {})[m.n] = got; inspCard(); } });
}
// инструмент в руке: нажатие на деталь сразу применяет его
function useHand(p) {
  const show = m => mode === 'insp' ? inspCard(m) : card(); if (mode === 'insp' && insp.guard && !insp.guard.done) return guardCard();
  if (hand === 'tap') { if (TAP.includes(p.key)) { show(); doTap(p); } else show(['no', 'Эту деталь не остукивают.']); return; }
  const M = measL(p.key).filter(m => HOW[m.n].tool === hand); if (mode === 'insp' && insp.done) return show();
  if (!M.length) return show(['no', `${TOOLS[hand]}: на этой детали им ничего не измеряют.`]); show(); if (M.length === 1) doGauge(p, M[0], true);
}
function inspCard(msg) {
  if (insp.guard && !insp.guard.done) return guardCard(); const c = $('#card'), I = insp, f = I.D.filter(d => d.found).length; stat();
  if (I.done) { c.innerHTML = `<h2>${train ? 'Вагон осмотрен' : task ? 'Задание выполнено' : 'Осмотр закончен'}</h2><p>${f === I.D.length && !I.wrong ? 'Всё найдено, лишнего не забраковано.' : 'Нажмите на строку, чтобы увидеть место неисправности.'}</p>${I.viol.length ? `<p class="msg no">Нарушение безопасности: ${esc(I.viol.join('. '))}. Зачёта нет.</p>` : ''}${I.notes.length ? `<p class="msg">${esc(I.notes.join('. '))}.</p>` : ''}` + I.D.map((d, i) => `<button class="res ${d.found ? 'ok' : 'no'}" data-d="${i}"><b>${esc(d.def.t)}</b><span>${d.found ? 'Найдено' : 'Пропущено'}. ${esc(ttl(d.part))}</span>${d.found ? '' : `<span class="why">${esc(d.why || '')}</span>`}<span>${esc(d.def.x || 'Замер ' + valTxt(d.def, d.v) + ', норма: ' + d.def.txt)} ${esc(d.def.r)}</span>${photo(d.def.t)}</button>`).join('') + (I.cov ? `<h3>Обход</h3><p>Осмотрено узлов по маршруту: ${I.cov.n} из ${I.cov.all}.${I.cov.miss.length ? ' Не подошли: ' + esc(I.cov.miss.join(', ').toLowerCase()) + '.' : ''}</p>` : '') + (() => { const L = [...new Set(I.D.filter(d => !d.found).map(d => lessonFor(d.def.t)).filter(Boolean))].slice(0, 2); return L.length && !task && !train ? `<h3>Повторить</h3><div class="btns">${L.map(l => `<button data-ls="${l.id}">Урок: ${esc(l.t)}</button>`).join('')}</div>` : ''; })() + (train ? trainEnd() : `<div class="btns">${f ? `<button class="${task && task.doc ? 'pri' : ''}" id="doc">Оформить ВУ-23М</button>` : ''}${task ? `<button class="${task.doc && f ? '' : 'pri'}" id="tz">К заданиям</button>` : `<button class="pri" id="again">Новый осмотр</button>${Store.weak(Store.s.recs).length ? '<button id="wk">По моим ошибкам</button>' : ''}<button id="tr0">Состав на время</button>`}</div>`); bindT(); c.querySelectorAll('[data-ls]').forEach(b => b.onclick = () => startTask({ type: 'lesson', lesson: b.dataset.ls, free: 1 })); c.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const d = I.D[b.dataset.d]; sel = d.part; paintMats(); focus(d.part, 1.1); }); const on = (id, f) => { const b = $('#' + id); if (b) b.onclick = f; }; on('again', () => newInsp()); on('tz', () => { task = null; PAGE.open(PAGE.home()); }); on('doc', () => PAGE.doc({ wagon: W.id, defs: I.D.filter(d => d.found).map(d => d.def.t), task: task && task.id })); return; }
  if (!sel) { c.innerHTML = `<h2>Найдите неисправности</h2><p>На вагоне их ${I.D.length}. Обойдите его, загляните под раму, нажимайте на детали. Инструмент берите на нижней панели: часть дефектов выдаёт только замер или звук.</p><p>Если чего-то нет на месте, нажмите на соседнюю деталь: колодку, если нет чеки, рычаг, если оборвана цепь.</p><div class="btns">${task ? '' : '<button id="hint">Подсказка</button>'}<button class="pri" id="fin">Закончить осмотр</button></div><p id="hm" class="def"></p>${train || task ? '' : `<h3>Другие задания</h3><div class="btns">${Store.weak(Store.s.recs).length ? '<button id="wk">По моим ошибкам</button>' : ''}<button id="gd">С ограждением</button><button id="tr0">Состав на время</button><button id="tr1">Ночной состав</button></div>`}`; bindI(); bindT(); return; }
  const i = info(sel.key), M = measL(sel.key), d = match(sel), own = [...defsOf(sel.key), ...M].map(x => x.t); if (d && !own.includes(d.def.t)) own.push(d.def.t); const same = parts.filter(p => info(p.key).g === i.g).map(p => p.key); let ex = shuf([...new Set(same.flatMap(k => defsOf(k).map(x => x.t)))].filter(t => !own.includes(t))); if (own.length + ex.length < 4) ex = ex.concat(shuf([...new Set(parts.flatMap(p => defsOf(p.key).map(x => x.t)))].filter(t => !own.includes(t) && !ex.includes(t)))); sel.opt ||= shuf([...own, ...ex.slice(0, Math.max(0, 4 - own.length))]); I.seen.add(sel); let ch = null;
  c.innerHTML = `<h2>${esc(i.n)}</h2><p class="sub">${esc(sel.label)}</p>${TAP.includes(sel.key) ? '<div class="btns two"><button id="tap">Остучать</button><button id="bF">Приблизить</button></div>' : '<div class="btns"><button id="bF">Приблизить</button></div>'}${M.length ? `<h3>Замеры</h3><div class="opts">${M.map((m, k) => `<button data-g="${k}">${esc(m.n)}<b>${sel.got && sel.got[m.n] != null ? esc(valTxt(m, sel.got[m.n])) : 'измерить'}</b></button>`).join('')}</div>` : ''}${msg ? `<p class="msg ${msg[0]}">${esc(msg[1])}</p>` : ''}${d && d.found ? '' : `<h3>Какую неисправность записать?</h3><div class="opts">${sel.opt.map((t, k) => `<button data-o="${k}" aria-pressed="false">${esc(t)}</button>`).join('')}</div><button class="wide" id="wr" disabled>Записать в ведомость</button>`}${i.look.length ? `<h3>На что смотреть</h3>${li(i.look)}` : ''}<div class="btns">${task ? '' : '<button id="hint">Подсказка</button>'}<button id="fin">Закончить осмотр</button></div><p id="hm" class="def"></p>`;
  $('#bF').onclick = () => focus(sel); bindI(); if ($('#tap')) $('#tap').onclick = () => doTap(sel); c.querySelectorAll('[data-g]').forEach(b => b.onclick = () => doGauge(sel, M[b.dataset.g]));
  c.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { ch = sel.opt[b.dataset.o]; c.querySelectorAll('[data-o]').forEach(z => z.setAttribute('aria-pressed', z === b)); $('#wr').disabled = false; });
  if ($('#wr')) $('#wr').onclick = () => { const all = insp.D.filter(q => !q.found && q.def.t === ch && (q.part === sel || ((q.def.accept || []).includes(sel.key) && box(sel).getCenter(new THREE.Vector3()).distanceTo(q.c) < 1.3))), q = all[0]; if (q) { if (q.def.hiss) { insp.leak = null; Sound.leak(0); } q.found = true; sel.mark = 'ok'; paintMats(); inspCard(['ok', `Верно. ${q.def.x || 'Норма: ' + q.def.txt + '.'} ${q.def.r}`]); if (I.D.every(z => z.found)) finInsp(); } else { I.wrong++; inspCard(['no', 'Такой неисправности здесь нет. Это ложная браковка: вагон отцепили бы зря.']); } };
}
function bindI() { $('#fin').onclick = () => { const left = insp.D.filter(d => !d.found).length; if (left && !$('#fin').dataset.y) { $('#fin').dataset.y = 1; $('#fin').textContent = 'Точно закончить'; $('#hm').textContent = `Не найдено неисправностей: ${left}. Нажмите ещё раз, чтобы закончить.`; return; } insp.guard && !insp.guard.off && !insp.viol.length ? unguard() : finInsp(); }; if ($('#hint')) $('#hint').onclick = () => { const L = insp.D.filter(d => !d.found), d = L[Math.random() * L.length | 0]; if (d) $('#hm').textContent = `Проверьте узел «${GROUPS[info(d.part.key).g]}», ${d.c.x > 1 ? 'ближе к концу 1' : d.c.x < -1 ? 'ближе к концу 2' : 'в средней части'}, ${d.c.z > .3 ? 'правая сторона' : d.c.z < -.3 ? 'левая сторона' : 'у продольной оси вагона'}.`; }; }
function finInsp() { const I = insp; if (I.done) return; I.done = true; I.t1 = Date.now(); I.cov = coverage(); I.D.forEach(d => { if (!d.found) d.why = why(d); }); Sound.leak(0); sel = null; paintMats(); const rec = record({ mode: train ? (train.night ? 'Ночной состав' : 'Состав на время') : 'Осмотр', wagon: W.name + ' ' + W.model, ok: I.D.filter(d => d.found).length, total: I.D.length, wrong: I.wrong, meas: I.meas, badMeas: I.bad, sec: Math.round((I.t1 - I.t0) / 1000), miss: I.D.filter(d => !d.found).map(d => d.def.t), hit: I.D.filter(d => d.found).map(d => d.def.t), viol: I.viol.length }); if (train) train.res.push(rec); inspCard(); }
// ---- состав на время
let train = null;
function setNight(v) { night = v; theme(); lampOn = v; dock(); draw(); }
function startTrain(n2) { const ids = shuf(WAGONS.map(w => w.id)).slice(0, 3); train = { ids, i: 0, res: [], night: n2 }; dl = Date.now() + 10 * 60e3; setNight(n2); trainNext(); }
function trainNext() { load(train.ids[train.i]); tree(); newInsp(4, null, 0, !train.i); }
function trainEnd() { if (train.i < train.ids.length - 1 && !train.over) return '<div class="btns"><button class="pri" id="tn">Следующий вагон</button></div>'; train.over = true; const S = (k) => train.res.reduce((s, x) => s + x[k], 0), all = train.ids.length * 4; return `<h3>Итог по составу</h3>${rows([['Осмотрено вагонов', `${train.res.length} из ${train.ids.length}`], ['Найдено неисправностей', `${S('ok')} из ${all}`], ['Ложных браковок', S('wrong')], ['Ошибок в замерах', S('badMeas')]])}<div class="btns"><button class="pri" id="tr0">Ещё состав</button><button id="tr1">Ночной состав</button><button id="tx">Обычный осмотр</button></div>`; }
function bindT() { const on = (id, f) => { const b = $('#' + id); if (b) b.onclick = f; }; on('tr0', () => startTrain(false)); on('tr1', () => startTrain(true)); on('tn', () => { train.i++; trainNext(); }); on('wk', startWeak); on('gd', () => newInsp(7, null, 0, true)); on('tx', () => { train = null; setNight(false); newInsp(); }); }

// ================= Режим «Экзамен»
function newExam() {
  insp = null; load(W.id); const ks = shuf([...new Set(parts.map(p => p.key))].filter(k => k !== 'marks' && !['branch', 'endplate', 'floorsteel', 'innerlining', 'ceiling'].includes(k))).slice(0, 6), mine = shuf((Store.pack.qs || []).filter(q => q.q && q.a?.length > 1).map(q => [q.q, q.a, q.x || ''])).slice(0, 3), qz = [...mine, ...shuf(QUIZ)].slice(0, 6), s = W.spec, own = [['База вагона ' + W.model + '?', s.base], ['Длина по осям сцепления автосцепок у ' + W.model + '?', s.L]].map(([q, v]) => [q, [v, v - 620, v + 580, v + 1240].map(x => mm(x) + ' мм'), `${W.name} ${W.model}: ${mm(v)} мм.`]);
  exam = { Q: [], i: 0, ok: 0, t0: Date.now() }; const all = [...qz.slice(0, 5), own[Math.random() * 2 | 0]]; for (let i = 0; i < 6; i++) { exam.Q.push({ find: ks[i] }); const [q, a, x] = all[i]; exam.Q.push({ q, a: shuf(a), r: a[0], x }); } { const th = shuf(THEORY).slice(0, 2).map(l => theoryQ({ ...l, items: l.items.slice() }, l.items[Math.random() * l.items.length | 0], shuf)); for (const z of th) { if (z.pics) continue; exam.Q.push({ q: z.big ? `${z.t} ${z.big}` : z.t, a: shuf(z.a), r: z.a[0], x: z.x, pic: z.pic, snd: z.snd }); } } ask();
}
function ask() {
  const E = exam, c = $('#card'), q = E.Q[E.i]; sel = null; parts.forEach(p => p.mark = ''); paintMats(); stat();
  if (!q) { const p = Math.round(E.ok / E.Q.length * 100); if (!E.saved) { E.saved = 1; record({ mode: 'Экзамен', wagon: W.name, ok: E.ok, total: E.Q.length, wrong: 0, badMeas: 0, sec: Math.round((Date.now() - E.t0) / 1000), miss: E.Q.filter(x => !x.good).map(x => x.find ? 'Показать: ' + info(x.find).n : x.q) }); } c.innerHTML = `<div class="score"><b>${E.ok} из ${E.Q.length}</b><span>${p >= 90 ? 'Отлично' : p >= 75 ? 'Хорошо' : p >= 60 ? 'Удовлетворительно' : 'Нужно повторить'}</span></div><h2>Экзамен закончен</h2>${E.Q.filter(x => !x.good).map(x => `<p class="def"><b>${esc(x.find ? 'Показать: ' + info(x.find).n : x.q)}</b> ${esc(x.find ? info(x.find).d : x.r + '. ' + x.x)}</p>`).join('')}<div class="btns"><button class="pri" id="again">Сдать ещё раз</button></div>`; $('#again').onclick = () => { task = null; newExam(); }; return; }
  if (q.find) { c.innerHTML = `<h2>Покажите на вагоне: ${esc(info(q.find).n)}</h2><p>Нажмите на деталь, потом на кнопку «Ответить». Вагон можно крутить, приближать и смотреть снизу.</p><div class="btns"><button class="pri" id="ans" disabled>Ответить</button><button id="skip">Не знаю</button></div>`; $('#ans').onclick = () => fin(sel.key === q.find); $('#skip').onclick = () => fin(false); }
  else { c.innerHTML = `<h2>${esc(q.q)}</h2>${q.pic ? `<div class="tpb">${q.pic}</div>` : ''}${q.snd ? '<div class="btns"><button id="hn">Послушать</button></div>' : ''}<div class="opts">${q.a.map((t, k) => `<button data-o="${k}">${esc(t)}</button>`).join('')}</div>`; c.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { b.classList.add(q.a[b.dataset.o] === q.r ? 'ok' : 'no'); c.querySelectorAll('[data-o]').forEach(z => { z.disabled = true; if (q.a[z.dataset.o] === q.r) z.classList.add('ok'); }); fin(q.a[b.dataset.o] === q.r); }); if ($('#hn')) $('#hn').onclick = () => Sound.horn(q.snd); }
  function fin(good) { q.good = good; if (good) E.ok++; let t = q.x || 'Правильный ответ: ' + q.r + '.'; if (q.find) { const was = sel ? info(sel.key).n : ''; const p = good ? sel : parts.find(p => p.key === q.find); t = good ? info(q.find).d : `${was ? 'Вы показали: ' + was + '. ' : ''}Нужная деталь подсвечена. ${info(q.find).d}`; if (!good) { sel = p; paintMats(); focus(p); } else { p.mark = 'ok'; sel = null; paintMats(); } } c.querySelector('.btns')?.remove(); c.insertAdjacentHTML('beforeend', `<p class="msg ${good ? 'ok' : 'no'}">${good ? 'Верно. ' : 'Неверно. '}${esc(t)}</p><div class="btns"><button class="pri" id="nx">Дальше</button></div>`); $('#nx').onclick = () => { E.i++; ask(); }; q.end = 1; }
}
function examPick() { const q = exam && exam.Q[exam.i]; if (q && q.find && !q.end && $('#ans')) $('#ans').disabled = !sel; }

// ================= Режим «Ремонт»
const freshM = new Map(), rep = Repair({ parts: () => parts, box, info, defsOf, measL, shuf, rnd2, applyDef, paint: paintMats, draw, sync: syncOver, shadow: () => { R.shadowMap.needsUpdate = true; draw(); }, root: () => root, node: nodeOf, W: () => W, sel: () => sel, pick, focus, esc, nf, $, reduce, restart: n => startFix(n), record: r => record({ mode: 'Ремонт', wagon: W.name, wrong: 0, badMeas: 0, miss: [], ...r }),
  fresh: m => { if (!m.color || m.map || m.userData.fresh) return m; if (!freshM.has(m)) { const c = mk(0xffffff, m.roughness * .85, m.metalness, .06, 0, { kind: m.userData.kind || 'metal' }); c.color.copy(m.color).lerp(new THREE.Color(0xffffff), .12); c.userData.fresh = 1; freshM.set(m, c); } return freshM.get(m); },
  view: p => { const s = Math.abs(p.c0.z) < .1 ? 1 : Math.sign(p.c0.z), t = new THREE.Vector3(p.c0.x, .7, s * 2.1); goTo(t, new THREE.Vector3(p.c0.x + (Math.sign(p.c0.x) || 1) * 2.4, 4.1, s * 10)); } });

function startFix(n) { insp = exam = null; load(W.id); rep.init(n); tree(); rep.card(); stat(); }
{ const f = rep.card; rep.card = () => { f(); stat(); }; }

// ================= Уроки: показ узла, норма, замер, вид неисправности, проверка
const Lesson = {
  cur: null, S: [], i: 0, ok: 0, n: 0,
  start(id) {
    const L = LESSONS.find(l => l.id === id); this.cur = L; this.ok = this.n = 0; this.i = 0; this.t0 = Date.now(); load(L.w); tree(); const S = [], keys = L.keys.filter(k => parts.some(p => p.key === k));
    for (const k of keys) { S.push({ k, s: 'look' }); const M = measL(k).slice(0, 2); M.forEach(m => S.push({ k, s: 'gauge', m })); const D = defsOf(k), snd = D.find(d => d.dull), d = D.find(x => !x.sound); if (snd) S.push({ k, s: 'tap', d: snd }); if (d) S.push({ k, s: 'def', d }); }
    const fk = shuf(keys).slice(0, 3), ms = shuf(keys.flatMap(k => measL(k).filter(m => !m.pass).map(m => ({ k, m })))).slice(0, 2), ds = shuf(keys.flatMap(k => defsOf(k).filter(d => !d.sound).map(d => ({ k, d })))).slice(0, 2);
    S.push(...fk.map(k => ({ k, s: 'find' })), ...ms.map(x => ({ ...x, s: 'norm' })), ...ds.map(x => ({ ...x, s: 'what' })), { s: 'end' }); this.S = S; this.show();
  },
  go(d) { this.i = Math.max(0, Math.min(this.S.length - 1, this.i + d)); this.show(); },
  part(k, only1) { return parts.find(p => p.key === k && !p.gone && p.c !== 0 && (!only1 || only1(p))); },
  fresh() { if (this.dirty) { load(this.cur.w); this.dirty = false; } },
  show() {
    const q = this.S[this.i], c = $('#card'), test = ['find', 'norm', 'what'].includes(q.s); this.fresh(); solo = null; stat(); const i = q.k && info(q.k); let p = q.k && this.part(q.k, q.d && q.d.only1);
    const nav = (n = 'Дальше', dis) => `<div class="btns">${this.i && !test && q.s !== 'end' ? '<button id="lb">Назад</button>' : ''}<button class="pri" id="ln" ${dis ? 'disabled' : ''}>${n}</button></div>`, bind = () => { const b = $('#lb'), n = $('#ln'); if (b) b.onclick = () => this.go(-1); if (n) n.onclick = () => this.go(1); };
    const see = () => { sel = p; paintMats(); focus(p); };
    if (q.s === 'look') { see(); c.innerHTML = `<p class="stp">Узел</p><h2>${esc(i.n)}</h2><p>${esc(i.d)}</p>${i.size.length ? rows(i.size) : ''}${i.look.length ? `<h3>Что проверяет осмотрщик</h3>${li(i.look)}` : ''}<div class="btns"><button id="so">Только эту деталь</button></div>${nav()}`; $('#so').onclick = () => { solo = solo ? null : new Set([p]); $('#so').textContent = solo ? 'Показать вагон' : 'Только эту деталь'; paintMats(); }; }
    else if (q.s === 'gauge') { see(); c.innerHTML = `<p class="stp">Норма и замер</p><h2>${esc(q.m.n)}</h2>${rows([['Норма', q.m.txt], ['Основание', q.m.r], ['Инструмент', TOOLS[HOW[q.m.n].tool]]])}<p>${esc(HOW[q.m.n].how)}</p><div class="btns"><button class="${q.done ? '' : 'pri'}" id="gg">${q.done ? 'Измерить ещё раз' : 'Измерить'}</button></div><p class="msg" id="gr" ${q.done ? '' : 'hidden'}>${q.done || ''}</p>${nav('Дальше', !q.done)}`; $('#gg').onclick = () => openGauge({ m: q.m, v: this.rv(q.m), title: i.n, esc, ready: true, done: ok => { q.done = ok ? 'Замер сделан верно.' : 'Замер с ошибкой. Можно повторить.'; this.show(); } }); }
    else if (q.s === 'tap') { see(); const big = ['wheel', 'strap'].includes(q.k); c.innerHTML = `<p class="stp">Звук</p><h2>${esc(q.d.t)}</h2><p>${esc(q.d.x)}</p><div class="btns two"><button id="s1">Исправная</button><button id="s2">С дефектом</button></div>${nav()}`; $('#s1').onclick = () => Sound.tap(false, big); $('#s2').onclick = () => Sound.tap(true, big); }
    else if (q.s === 'def') { applyDef({ part: p, def: q.d }); this.dirty = true; sel = null; paintMats(); focus(p.gone ? parts.find(z => (q.d.accept || []).includes(z.key) && !z.gone && box(z).getCenter(new THREE.Vector3()).distanceTo(this.ctr(p)) < 1.6) || p : p, 1.1); c.innerHTML = `<p class="stp">Неисправность</p><h2>${esc(q.d.t)}</h2><p>${esc(q.d.x)}</p>${rows([['Основание', q.d.r]])}${photo(q.d.t)}<p>Покрутите вагон и рассмотрите место. ${p.gone ? 'Детали здесь не хватает.' : ''}</p>${nav()}`; }
    else if (q.s === 'find') { sel = null; paintMats(); home(); q.end = 0; c.innerHTML = `<p class="stp">Проверка</p><h2>Покажите: ${esc(i.n)}</h2><p>Нажмите на деталь на вагоне, потом «Ответить».</p><div class="btns"><button class="pri" id="la" disabled>Ответить</button></div>`; $('#la').onclick = () => { const good = sel.key === q.k; this.res(good, good ? i.d : `Вы показали: ${info(sel.key).n}. Нужная деталь подсвечена.`); if (!good) { sel = p; paintMats(); focus(p); } }; }
    else if (q.s === 'norm') { sel = p; paintMats(); focus(p); const oth = shuf([...new Set(Object.values(MEAS).flat().filter(m => !m.pass && !m.sb && m.u === q.m.u && m.txt !== q.m.txt && m.n !== q.m.n).map(m => m.txt.split(',')[0].split(' для ')[0].split(' в сумме')[0]))].filter(t => t !== q.m.txt.split(',')[0].split(' для ')[0])).slice(0, 3), r = q.m.txt.split(',')[0].split(' для ')[0].split(' в сумме')[0], th = q.m.u === '°C' ? ['не более 40 °C', 'не более 90 °C', 'не более 100 °C'] : oth; this.opts(`Какая норма: ${q.m.n[0].toLowerCase() + q.m.n.slice(1)}?`, r, th, q.m.txt + '. ' + q.m.r); }
    else if (q.s === 'what') { applyDef({ part: p, def: q.d }); this.dirty = true; sel = null; paintMats(); focus(p.gone ? parts.find(z => (q.d.accept || []).includes(z.key) && !z.gone && box(z).getCenter(new THREE.Vector3()).distanceTo(this.ctr(p)) < 1.6) || p : p, 1); this.opts('Что здесь неисправно?', q.d.t, shuf(defsOf(q.k).concat(...this.cur.keys.map(k => defsOf(k)), ...parts.slice(0, 200).map(z => defsOf(z.key))).map(x => x.t).filter((t, n, A) => t !== q.d.t && A.indexOf(t) === n)).slice(0, 3), q.d.x); }
    else { const good = this.n ? this.ok / this.n >= .8 : true; sel = null; paintMats(); home(); if (!q.saved) { q.saved = 1; record({ mode: 'Урок', wagon: this.cur.t, ok: this.ok, total: this.n, wrong: 0, meas: 0, badMeas: 0, sec: Math.round((Date.now() - this.t0) / 1000), miss: [] }); if (good) Store.lesson(this.cur.id); } const nx = LESSONS[LESSONS.indexOf(this.cur) + 1]; c.innerHTML = `<h2>${good ? 'Урок пройден' : 'Стоит повторить'}</h2><p>Верных ответов: ${this.ok} из ${this.n}. ${good ? '' : 'Для зачёта нужно 80%.'}</p><div class="btns">${good && nx && !task ? `<button class="pri" id="l1">Дальше: ${esc(nx.t)}</button>` : ''}<button id="l2" class="${good && !task ? '' : 'pri'}">Пройти ещё раз</button><button id="l3">К урокам</button></div>`; if ($('#l1')) $('#l1').onclick = () => this.start(nx.id); $('#l2').onclick = () => this.start(this.cur.id); $('#l3').onclick = () => { const t = task; task = null; setMode('learn'); PAGE.open(t ? PAGE.home() : 'lessons'); }; }
    bind(); $('#right').scrollTop = 0;
  },
  ctr: p => { const g = p.g.visible; p.g.visible = true; const c = box(p).getCenter(new THREE.Vector3()); p.g.visible = g; return c; },
  rv: m => Math.random() < .6 ? +rnd2(m.ok[0], m.ok[1], m.st).toFixed(1) : badV(m),
  opts(t, r, w, x) { const A = shuf([r, ...w]), c = $('#card'); c.innerHTML = `<p class="stp">Проверка</p><h2>${esc(t)}</h2><div class="opts">${A.map((a, k) => `<button data-o="${k}">${esc(a)}</button>`).join('')}</div>`; c.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const good = A[b.dataset.o] === r; b.classList.add(good ? 'ok' : 'no'); c.querySelectorAll('[data-o]').forEach(z => { z.disabled = true; if (A[z.dataset.o] === r) z.classList.add('ok'); }); this.res(good, x); }); },
  res(good, x) { this.n++; if (good) this.ok++; const q = this.S[this.i]; q.end = 1; const c = $('#card'); c.querySelector('.btns')?.remove(); c.insertAdjacentHTML('beforeend', `<p class="msg ${good ? 'ok' : 'no'}">${good ? 'Верно. ' : 'Неверно. '}${esc(x)}</p><div class="btns"><button class="pri" id="ln">Дальше</button></div>`); $('#ln').onclick = () => this.go(1); },
  pick() { const q = this.S[this.i]; if (q && q.s === 'find' && !q.end) { if ($('#la')) $('#la').disabled = !sel; } }
};

// ================= Ограждение состава
function guardCard(msg) {
  const G = insp.guard, c = $('#card'); stat();
  c.innerHTML = `<h2>Состав прибыл</h2><p>Локомотив отцеплен. ${G.st ? 'Ответ оператора по громкой связи:' : 'Ограждение не включено.'}</p>${G.st === 1 ? '<p class="msg">Жду ответа оператора…</p>' : G.st === 2 ? '<p class="msg ok">«Состав на пятом пути ограждён с головы и хвоста. К осмотру приступить разрешаю».</p>' : ''}${msg ? `<p class="msg no">${esc(msg)}</p>` : ''}<div class="opts">${G.st ? '' : '<button data-g="ask">Запросить ограждение у оператора</button>'}${G.st === 2 ? '<button data-g="rep">Повторить сообщение и начать осмотр</button>' : ''}<button data-g="go">Сразу начать осмотр</button></div>`;
  c.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
    const k = b.dataset.g, I = insp; if (k === 'ask') { G.st = 1; guardCard(); setTimeout(() => { if (insp === I && G.st === 1) { G.st = 2; guardCard(); } }, 2200); return; }
    if (k === 'go') { if (G.st < 2) { I.viol.push('Начали осмотр до ограждения состава'); G.done = 1; return inspCard(['no', 'Нарушение. К вагонам подходят только после сообщения, что состав ограждён. Зачёта за этот осмотр не будет, но его можно закончить.']); } G.done = 1; I.notes.push('Не повторили сообщение об ограждении'); return inspCard(['no', 'Сообщение об ограждении нужно повторить: так оператор знает, что его услышали.']); }
    G.done = 1; inspCard(['ok', 'Верно. Состав ограждён, сообщение повторено.']);
  });
}
function unguard() {
  const c = $('#card'), A = shuf([['Работы закончены, все отошли от вагонов', 1], ['Сразу, чтобы не задерживать поезд', 0], ['Когда подойдёт локомотив', 0]]);
  sel = null; paintMats(); c.innerHTML = `<h2>Когда можно снять ограждение?</h2><div class="opts">${A.map((a, i) => `<button data-o="${i}">${a[0]}</button>`).join('')}</div>`;
  c.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { if (!A[b.dataset.o][1]) insp.viol.push('Сняли ограждение, пока люди у вагонов'); insp.guard.off = 1; finInsp(); });
}

// ================= Разбор ошибок
function why(d) {
  const I = insp, acc = d.def.accept || [], near = parts.filter(p => p === d.part || (acc.includes(p.key) && box(p).getCenter(new THREE.Vector3()).distanceTo(d.c) < 1.3)), seen = near.some(p => I.seen.has(p)), other = !seen && parts.some(p => p.key === d.part.key && p !== d.part && I.seen.has(p));
  if (d.v != null) { const g = d.part.got && d.part.got[d.def.n]; if (g != null) return `Вы измерили ${valTxt(d.def, g)}, но брак не записали.`; if (seen) return `Вы открыли деталь, но не измерили. Инструмент: ${TOOLS[HOW[d.def.n].tool].toLowerCase()}.`; }
  if (d.def.dull) { if (near.some(p => I.taps.has(p))) return 'Вы остучали деталь, но глухой звук не записали.'; if (seen) return 'Вы открыли деталь, но не остучали её. Эту трещину выдаёт звук.'; }
  if (seen) return 'Вы открыли это место, но дефект не заметили.'; if (other) return 'Такую же деталь вы смотрели в другом месте, а эту пропустили.'; return d.def.hiss ? 'До этого места вы не дошли. Утечку слышно, если подойти ближе.' : 'До этого места вы не дошли.';
}
function coverage() { const s = new Set([...insp.seen].map(p => p.key)), L = routeL(); return { n: L.filter(([k]) => s.has(k)).length, all: L.length, miss: L.filter(([k]) => !s.has(k)).map(x => x[1].split(':')[0]) }; }
const photo = t => { const u = (Store.pack.photos || {})[t]; return u ? `<img class="pho" src="${esc(u)}" alt="Фото: ${esc(t)}">` : ''; };
const lessonFor = t => LESSONS.find(l => l.keys.some(k => (DEF[k] || []).some(d => d.t === t) || (MEAS[k] || []).some(d => d.t === t)));
function startWeak() {
  const wk = Store.weak(Store.s.recs).map(x => x[0]); if (!wk.length) return newInsp(); let best = W, bn = -1; for (const w of WAGONS) { const T = new Set(poolOf(w.id).map(x => x.t)), n = wk.slice(0, 7).filter(t => T.has(t)).length; if (n > bn || (n === bn && w === W)) { bn = n; best = w; } }
  const P = poolOf(best.id), want = wk.map(t => P.find(x => x.t === t)).filter(Boolean).slice(0, 5); for (const x of shuf(P)) { if (want.length >= 7) break; if (!want.some(y => y.k === x.k)) want.push(x); } W = best; newInsp(7, want); tree();
}

// ================= Полное опробование тормозов
const DENS = { 1000: [58, 40, 29, 25, 23, 20, 17], 1200: [69, 46, 34, 29, 25, 22, 20], 1800: [98, 69, 52, 46, 38, 33, 29], 2000: [104, 75, 58, 52, 40, 36, 32], 2500: [129, 93, 71, 64, 51, 45, 40], 3000: [207, 138, 102, 87, 75, 66, 60] }, DAX = ['до 100', '101–150', '151–200', '201–250', '251–300', '301–350', '351–400'];
const BS = [['charge', 'Зарядить тормозную сеть'], ['tail', 'Замерить давление в хвосте'], ['blow', 'Открыть концевой кран хвостового вагона'], ['vo', 'Замерить время отпуска двух хвостовых вагонов'], ['dens', 'Проверить плотность тормозной сети'], ['brake', 'Дать команду на торможение'], ['rel', 'Дать команду на отпуск']];
const BWHY = { charge: 'Сначала сеть заряжают: без воздуха проверять нечего.', tail: 'После полной зарядки замеряют давление на хвостовом вагоне.', blow: 'Дальше проверяют, проходит ли воздух: открывают последний концевой кран на 8–10 секунд.', vo: 'В поезде больше 100 осей. Перед плотностью замеряют время отпуска двух хвостовых вагонов.', dens: 'Перед торможением проверяют плотность тормозной сети.', brake: 'Теперь проверяют действие тормозов на торможение.', rel: 'Осталось проверить отпуск.' };
let br = null; const kgf = v => v.toFixed(1).replace('.', ',');
const Brake = {
  start() {
    insp = exam = null; load(W.id); tree(); if (!parts.some(p => p.key === 'cylpiston') || W.id === 'transporter') { W = WAGONS[1]; load(W.id); tree(); }
    const gr = 30 + (Math.random() * 14 | 0), por = 8 + (Math.random() * 8 | 0), n = gr + por, ax = n * 4, vol = +shuf(['1800', '2000', '2500', '3000'])[0], norm = DENS[vol][Math.ceil(ax / 50) - 2] ?? 60, kind = shuf(['nobrake', 'longrod', 'norel', 'tail', 'dens']), F = new Set(kind.slice(0, 1 + (Math.random() < .5)));
    const num = () => { const s = '56'.concat(String(1e5 + Math.random() * 9e5 | 0)).slice(0, 7); let t = 0; [...s].forEach((c, i) => { const v = +c * (i % 2 ? 1 : 2); t += v > 9 ? v - 9 : v; }); return s + (10 - t % 10) % 10; };
    const w = Array.from({ length: 5 }, (_, i) => ({ no: n - i, num: num(), brake: true, rel: true, rod: 48 + (Math.random() * 28 | 0) })), bad = shuf([0, 1, 2, 3, 4]); if (F.has('nobrake')) { const q = w[bad[0]]; q.brake = false; q.rod = 0; } if (F.has('longrod')) w[bad[1]].rod = 96 + (Math.random() * 30 | 0); if (F.has('norel')) w[bad[2]].rel = false;
    const head = 5.3 + (Math.random() * 3 | 0) / 10, hot = F.has('tail') ? .5 + (Math.random() * 3 | 0) / 10 : (Math.random() * 3 | 0) / 10;
    br = { gr, por, n, ax, vol, norm, F, w, i: 0, head, tail: +(head - hot).toFixed(1), dens: F.has('dens') ? Math.round(norm * (.55 + Math.random() * .3)) : Math.round(norm * (1.15 + Math.random() * .4)), vo: 32 + (Math.random() * 26 | 0), st: 0, clock: 0, run: 0, phase: '', err: 0, bads: [], ok: 0, total: 0, t0: Date.now(), dn: {}, hint: !task, dirtyStep: false, train: String(2001 + (Math.random() * 990 | 0)), weight: gr * 91 + por * 24, meet: num() }; br.dens4 = Math.round(br.dens * (.93 + Math.random() * .05));
    this.pose(); home(false); this.card(); draw();
  },
  // поза вагона: колодки и шток по состоянию выбранного вагона
  pose() {
    const b = br, w = b.w[b.i], on = b.phase === 'brake' || b.phase === 'held' ? w.brake : b.phase === 'rel' ? w.brake && !w.rel : false, rod = on ? w.rod || 0 : 0, wh = parts.filter(p => p.key === 'wheel').map(p => box(p).getCenter(new THREE.Vector3()));
    for (const p of parts) { if (p.key === 'pad' || p.key === 'shoe') { p.c1 ||= box(p).getCenter(new THREE.Vector3()); const q = wh.reduce((a, z) => z.distanceTo(p.c1) < a.distanceTo(p.c1) ? z : a, wh[0]); C.move(p, Math.sign(q.x - p.c1.x) * (on ? 5 : -9), 0, 0); } else if (p.key === 'cylpiston') C.moveL(p, rod, 0, 0); else if (p.key === 'hstrut') { } }
    root.updateMatrixWorld(true); syncOver(); R.shadowMap.needsUpdate = true; draw();
  },
  score(good, what) { br.total++; if (good) br.ok++; else br.bads.push(what); },
  wrong(t) { if (!br.dirtyStep) { br.dirtyStep = true; br.err++; } this.card(['no', t]); },
  act(k) {
    const b = br, need = BS[b.st] && BS[b.st][0]; if (k !== need) return this.wrong(`Рано. ${BWHY[need]}`);
    if (k === 'brake') return this.ask('На сколько машинист должен снизить давление?', ['на 0,06–0,07 МПа', 'на 0,02–0,03 МПа', 'на 0,15–0,17 МПа', 'на 0,30 МПа'], 'При полном опробовании давление снижают на 0,06–0,07 МПа.', () => { this.next(k); b.phase = 'brake'; b.clock = 0; b.run = 1; b.i = 0; b.chk = {}; this.pose(); this.card(); });
    if (k === 'rel') { this.next(k); b.phase = 'rel'; b.clock = 0; b.run = 1; b.i = 0; b.chk = {}; this.pose(); return this.card(); }
    if (k === 'charge') { this.next(k); b.clock = 0; b.run = 1; b.phase = 'charge'; return this.card(); }
    if (b.phase === 'charge' && b.p < 1) return this.wrong('Сеть ещё заряжается. Дождитесь зарядного давления.');
    b.phase = k; this.card();
  },
  next(k) { this.score(!br.dirtyStep, 'Порядок: ' + BS.find(x => x[0] === k)[1].toLowerCase()); br.dirtyStep = false; br.st++; },
  ask(t, A, x, f) { const c = $('#card'), S = shuf(A.slice()); c.innerHTML = `<h2>${esc(t)}</h2><div class="opts">${S.map((a, i) => `<button data-o="${i}">${esc(a)}</button>`).join('')}</div>`; c.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const good = S[b.dataset.o] === A[0]; this.score(good, t); c.querySelectorAll('[data-o]').forEach(z => { z.disabled = true; if (S[z.dataset.o] === A[0]) z.classList.add('ok'); }); if (!good) b.classList.add('no'); c.insertAdjacentHTML('beforeend', `<p class="msg ${good ? 'ok' : 'no'}">${good ? 'Верно. ' : 'Неверно. '}${esc(x)}</p><div class="btns"><button class="pri" id="bn">Дальше</button></div>`); $('#bn').onclick = f; stat(); }); },
  verdict(ok, good, x, what) { this.score(ok === good, what); this.card([ok === good ? 'ok' : 'no', (ok === good ? 'Верно. ' : 'Неверно. ') + x]); },
  card(msg) {
    const c = $('#card'), b = br, m = msg ? `<p class="msg ${msg[0]}">${esc(msg[1])}</p>` : ''; stat(); const vb = '<div class="btns two"><button id="v1">Норма</button><button id="v0">Не норма</button></div>', on = (id, f) => { const e = $('#' + id); if (e) e.onclick = f; };
    if (b.fin) return this.end();
    if (b.phase === 'tail' || b.phase === 'dens') {
      const T = b.phase === 'tail'; c.innerHTML = `<h2>${T ? 'Давление в хвосте' : 'Плотность тормозной сети'}</h2>${rows(T ? [['В голове поезда', kgf(b.head) + ' кгс/см²'], ['На хвостовом вагоне', kgf(b.tail) + ' кгс/см²'], ['Осей в поезде', b.ax]] : [['Объём главных резервуаров', b.vol + ' л'], ['Осей в поезде', b.ax], ['Падение на 0,5 кгс/см²', 'за ' + b.dens + ' с']])}${T ? '<p>Допустимая разница: до 300 осей 0,3 кгс/см², до 400 осей 0,5.</p>' : `<h3>Норма для ${b.vol} л</h3><table class="dt"><tr><th>Осей в поезде</th><th class="r">Не меньше</th></tr>${DAX.map((x, i) => `<tr><td>${x}</td><td class="r">${DENS[b.vol][i]} с</td></tr>`).join('')}</table><p>Поправку на зарядное давление в тренажёре не берём.</p>`}${m}${vb}`;
      const f = v => { const good = T ? !b.F.has('tail') : !b.F.has('dens'); this.next(b.phase); const was = b.phase; b.phase = 'idle'; this.verdict(v, good, T ? `Разница ${kgf(b.head - b.tail)} кгс/см²${good ? ' допустима.' : ' велика: проверьте концевые краны и рукава.'}` : `Норма не меньше ${b.norm} с, получено ${b.dens} с.${good ? '' : ' Ищите утечку.'}`, was === 'tail' ? 'Давление в хвосте' : 'Плотность сети'); }; on('v1', () => f(true)); on('v0', () => f(false)); return;
    }
    if (b.phase === 'blow') { c.innerHTML = `<h2>Продувка</h2><p>Откройте концевой кран хвостового вагона, засеките время и закройте. Нужно 8–10 секунд.</p><p class="lcd" id="bl">${b.blow ? '…' : '0,0 с'}</p>${m}<div class="btns"><button class="pri" id="bo">${b.blow ? 'Закрыть кран' : 'Открыть кран'}</button></div>`; on('bo', () => { if (!b.blow) { b.blow = performance.now(); Sound.leak(1); this.card(); return; } const s = (performance.now() - b.blow) / 1000; b.blow = 0; Sound.leak(0); const good = s >= 7.8 && s <= 10.4; this.next('blow'); b.phase = 'idle'; this.verdict(good, true, `Кран был открыт ${s.toFixed(1).replace('.', ',')} с, нужно 8–10.`, 'Продувка магистрали'); }); return; }
    if (b.phase === 'vo') { this.next('vo'); b.phase = 'idle'; return this.card(['ok', `Два хвостовых вагона отпустили за ${b.vo - 6} и ${b.vo} с. В справку идёт большее время: ${b.vo} с.`]); }
    if ((b.phase === 'brake' || b.phase === 'rel') && !b.chkDone) {
      const w = b.w[b.i], B = b.phase === 'brake', done = Object.keys(b.chk).length; c.innerHTML = `<h2>${B ? 'Торможение' : 'Отпуск'}: вагон ${w.no}</h2><p class="sub">№ ${w.num}, хвостовая группа, ${b.i + 1} из 5</p>${B ? `<p>С начала торможения прошло <b id="bc"></b></p>` : ''}<div class="btns"><button id="b1">Колодки</button><button id="b2">Шток цилиндра</button></div>${B ? `<div class="opts"><button id="bm">Выход штока<b>${w.got != null ? w.got + ' мм' : 'измерить'}</b></button></div><p>Норма при ступени торможения 40–80 мм, колодки композиционные.</p>` : '<p>При отпуске шток уходит в цилиндр, колодки отходят от колёс.</p>'}${m}<h3>Заключение</h3><div class="opts">${(B ? ['Тормоз сработал, шток в норме', 'Тормоз не сработал', 'Выход штока вне нормы'] : ['Тормоз отпустил', 'Тормоз не отпустил']).map((t, i) => `<button data-o="${i}" ${b.chk[b.i] ? 'disabled' : ''} class="${b.chk[b.i] === i + 1 ? 'ok' : ''}">${t}</button>`).join('')}</div>${b.chk[b.i] ? `<div class="btns"><button class="pri" id="bn">${done < 5 ? 'Следующий вагон' : 'Группа проверена'}</button></div>` : ''}`; this.clk();
      const see = k => { const p = parts.find(p => p.key === k && box(p).getCenter(new THREE.Vector3()).z > -.2) || parts.find(p => p.key === k); if (p) { sel = null; paintMats(); focus(p, k === 'pad' ? 1.9 : 1.5); } }; on('b1', () => see('pad')); on('b2', () => see('cylpiston'));
      const early = () => { if (B && b.clock < 120) { if (!b.early) { b.early = 1; this.score(false, 'Начали проверку раньше 120 секунд'); } this.card(['no', 'Рано. На равнинном режиме проверять начинают через 120 секунд после торможения.']); return true; } };
      on('bm', () => { if (early()) return; openGauge({ m: { ...MEAS.cylinder[0], n: 'Выход штока при полном торможении', lo: 40, hi: 80, txt: '40–80 мм при ступени торможения' }, v: w.brake ? w.rod : 0, title: 'Вагон ' + w.no, esc, ready: true, done: (ok, got) => { w.got = got; this.card(); } }); });
      c.querySelectorAll('[data-o]').forEach(e => e.onclick = () => { if (early()) return; const v = +e.dataset.o, r = B ? (!w.brake ? 1 : w.rod > 80 ? 2 : 0) : (w.brake && !w.rel ? 1 : 0); b.chk[b.i] = v + 1; this.score(v === r, `${B ? 'Торможение' : 'Отпуск'}, вагон ${w.no}: ${B ? ['тормоз исправен', 'не сработал тормоз', 'выход штока вне нормы'][r] : ['тормоз отпустил', 'тормоз не отпустил'][r]}`); this.card([v === r ? 'ok' : 'no', v === r ? 'Верно.' : 'Неверно. ' + (B ? ['Тормоз сработал, шток в норме.', 'Колодки не прижаты, шток не вышел.', `Шток вышел на ${w.rod} мм.`][r] : ['Колодки отошли, шток ушёл.', 'Колодки прижаты, шток не ушёл. Вручную не отпускают, пока не найдут причину.'][r])]); });
      on('bn', () => { if (Object.keys(b.chk).length < 5) { b.i = (b.i + 1) % 5; this.pose(); this.card(); } else { b.chkDone = true; b.run = 0; b.phase === 'rel' ? this.end() : (b.phase = 'held', b.chkDone = false, this.card()); } }); return;
    }
    c.innerHTML = `<h2>Полное опробование тормозов</h2>${b.phase === 'charge' ? `<p class="lcd" id="bp"></p>` : ''}${rows([['Поезд', `№ ${b.train}`], ['Вагонов / осей', `${b.n} / ${b.ax}`], ['Вес', b.weight + ' тс'], ['Режим', 'равнинный']])}${m}<h3>Что делаете дальше?</h3><div class="opts">${BS.map(([k, n], i) => `<button data-k="${k}" ${i < b.st ? 'disabled class="ok"' : ''}>${n}</button>`).join('')}</div>${b.hint && b.st < BS.length ? `<div class="btns"><button id="bh">Подсказка</button></div>` : ''}<p class="src">Вы проверяете пять хвостовых вагонов, голову поезда проверяет напарник.</p>`;
    c.querySelectorAll('[data-k]').forEach(e => e.onclick = () => this.act(e.dataset.k)); on('bh', () => this.card(['', BWHY[BS[b.st][0]]])); this.clk();
  },
  clk() { const b = br, e = $('#bc'), p = $('#bp'); if (e) { e.textContent = `${Math.floor(b.clock / 60)}:${String(Math.floor(b.clock) % 60).padStart(2, '0')}`; } if (p) p.textContent = `${kgf(Math.min(1, b.p) * b.head)} кгс/см²`; const l = $('#bl'); if (l && b.blow) l.textContent = ((performance.now() - b.blow) / 1000).toFixed(1).replace('.', ',') + ' с'; },
  tick(dt) { const b = br; if (!b || b.fin) return; if (b.run) { b.clock += dt * 15; if (b.phase === 'charge') { b.p = Math.min(1, b.clock / 60); if (b.p >= 1) b.run = 0; } } this.clk(); },
  end() {
    const b = br, c = $('#card'), FN = { nobrake: 'Тормоз не сработал', longrod: 'Выход штока вне нормы', norel: 'Тормоз не отпустил', tail: 'Мало давление в хвосте', dens: 'Плотность ниже нормы' }, L = [...b.F].map(k => FN[k]);
    if (!b.fin) { b.fin = 1; b.phase = 'off'; b.t1 = Date.now(); this.pose(); record({ mode: 'Проба тормозов', wagon: 'Поезд ' + b.train, ok: b.ok, total: b.total, wrong: 0, meas: 0, badMeas: 0, sec: Math.round((b.t1 - b.t0) / 1000), miss: b.bads.map(x => x.replace(/ вагон \d+:/, '')) }); stat(); }
    c.innerHTML = `<h2>Опробование закончено</h2><p>Верно: ${b.ok} из ${b.total}.</p>${b.bads.length ? `<h3>Где ошиблись</h3>${li(b.bads)}` : '<p class="msg ok">Без ошибок.</p>'}<h3>Что было в поезде</h3>${li(L)}<p>Неисправности устраняют и проверяют снова. Только потом выдают справку ВУ-45.</p><div class="btns"><button class="pri" id="b45">Заполнить ВУ-45</button>${task ? '<button id="tz">К заданиям</button>' : '<button id="ba">Другой поезд</button>'}</div>`;
    $('#b45').onclick = () => PAGE.doc45({ ...b, F: null, task: task && task.id }); if ($('#ba')) $('#ba').onclick = () => this.start(); if ($('#tz')) $('#tz').onclick = () => { task = null; PAGE.open(PAGE.home()); };
  }
};

// ================= Встреча поезда с ходу
const RK = { flat: ['Ползун: ритмичные удары колеса', 'Удары повторяются с каждым оборотом колеса.'], hot: ['Греется букса: дым', 'Из буксы идёт дым. Вагон сразу берут под контроль.'], skid: ['Колёсная пара идёт юзом', 'Колесо не вращается и скользит по рельсу.'], drag: ['Волочится деталь тормоза', 'Главная тяга оборвалась одним концом и задевает шпалы.'], open: ['Открыт люк, борт или дверь', 'Деталь выступает за габарит и может зацепить людей и устройства.'] };
let roll = null, smokeT = null;
const Roll = {
  build() {
    this.clear(); insp = exam = null; const ids = shuf(['boxcar', 'gondola', 'flatcar', 'hopper', 'tank', 'gondola', 'boxcar']), kinds = shuf(['flat', 'hot', 'skid', 'drag', 'open']).slice(0, 4), where = shuf([0, 1, 2, 3, 4, 5, 6].filter(i => ids[i] !== 'hopper' || !kinds.includes('drag'))).slice(0, 4), opn = ids.findIndex((id, i) => ['boxcar', 'gondola', 'flatcar'].includes(id) && where.includes(i)); let kq = kinds.slice();
    const D = {}; if (kq.includes('open')) { const i = opn < 0 ? ids.findIndex(x => x === 'gondola') : opn; D[i] = 'open'; kq = kq.filter(k => k !== 'open'); } for (const i of shuf([0, 1, 2, 3, 4, 5, 6])) if (!D[i] && kq.length) D[i] = kq.pop();
    if (root) { scene.remove(root); root.traverse(o => o.geometry && o.geometry.dispose()); root = null; } const L = []; let x = 0;
    ids.forEach((id, i) => {
      load(id); const h = W.spec.L * S / 2, q = { root, id, k: D[i] || '', x: 0, wh: [], w: W, parts }; x -= h; q.dx = x; x -= h; const side = p => box(p).getCenter(new THREE.Vector3()).z > .3;
      const wheels = parts.filter(p => ['wheel', 'axle'].includes(p.key)); wheels.forEach(p => { const b = C.lb(p), c = b.getCenter(new THREE.Vector3()); q.wh.push({ g: p.g, x: c.x, y: c.y, l: p.label.split(',')[0] }); });
      if (q.k === 'flat') { const p = parts.find(p => p.key === 'wheel' && side(p)); C.tread(p, 'flat'); q.at = box(p).getCenter(new THREE.Vector3()); }
      if (q.k === 'skid') { const l = q.wh[q.wh.length - 1].l; q.wh = q.wh.filter(z => z.l !== l); q.at = box(wheels.find(p => p.label.startsWith(l) && p.key === 'wheel' && side(p)) || wheels[0]).getCenter(new THREE.Vector3()); }
      if (q.k === 'hot') { const p = parts.find(p => p.key === 'axlebox' && side(p)); q.at = box(p).getCenter(new THREE.Vector3()); q.sm = this.smoke(q.at); root.add(q.sm); q.sm.scale.setScalar(1 / S); }
      if (q.k === 'drag') { const p = parts.find(p => p.key === 'rods' && /1$/.test(p.label)) || parts.find(p => p.key === 'rods'), b = C.lb(p), X = b.max.x + b.min.x > 0 ? b.max.x : b.min.x, x0 = X > 0 ? b.min.x : b.max.x, y0 = X > 0 ? b.max.y : b.max.y, a = Math.asin(Math.min(.6, (y0 - 70) / Math.abs(X - x0))) * (X > 0 ? -1 : 1), c0 = Math.cos(a), s0 = Math.sin(a); p.g.rotation.z = a; p.g.position.set(x0 - (x0 * c0 - y0 * s0), y0 - (x0 * s0 + y0 * c0), 0); q.at = box(p).getCenter(new THREE.Vector3()); }
      if (q.k === 'open') { const k = { boxcar: 'door', gondola: 'hatch', flatcar: 'board' }[id], d = defsOf(k).find(d => /открыт|сошла/i.test(d.t)) || defsOf(k)[0], p = parts.find(p => p.key === k && side(p)) || parts.find(p => p.key === k); applyDef({ part: p, def: d }); q.at = box(p).getCenter(new THREE.Vector3()); }
      sel = null; root = null; L.push(q);
    });
    root = L[0].root; parts = L[0].parts; W = L[0].w; roll = { L, st: 'where', marks: new Set(), v: 4.2, off: -8, len: -x, viol: [], ok: 0, total: 0, t0: Date.now(), bads: [], clack: new Map(), ph: 0 }; roll.off = -9; this.place(); this.camera(); this.card();
  },
  smoke(at) { if (!smokeT) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(38,36,35,.95)'); r.addColorStop(1, 'rgba(60,58,56,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); smokeT = new THREE.CanvasTexture(c); } const G = new THREE.Group(); for (let i = 0; i < 30; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, transparent: true, depthWrite: false })); s.raycast = () => { }; s.userData.f = i / 30; G.add(s); } G.userData.at = at.clone(); return G; },
  camera(x = 0) { cam.fov = 60; ctl.enablePan = ctl.enableZoom = false; ctl.minAzimuthAngle = -.55; ctl.maxAzimuthAngle = .55; ctl.minPolarAngle = 1.2; ctl.maxPolarAngle = 1.62; goTo(new THREE.Vector3(x, 1.15, 0), new THREE.Vector3(x, 1.6, 5.1), 0); offset(); },
  free() { cam.fov = 38; ctl.enablePan = ctl.enableZoom = true; ctl.minAzimuthAngle = -Infinity; ctl.maxAzimuthAngle = Infinity; ctl.minPolarAngle = 0; ctl.maxPolarAngle = Math.PI; },
  clear() { if (!roll) return; for (const q of roll.L) { scene.remove(q.root); q.root.traverse(o => o.geometry && o.geometry.dispose()); } roll = null; root = null; parts = []; this.free(); sun.castShadow = true; Sound.leak(0); },
  place() { for (const q of roll.L) { q.x = roll.off + q.dx; q.root.position.x = q.x; q.root.visible = Math.abs(q.x) < 34; } const a = -roll.off / .4785; for (const q of roll.L) if (q.root.visible) { for (const w of q.wh) { const c = Math.cos(a), s = Math.sin(a); w.g.rotation.z = a; w.g.position.set(w.x - (w.x * c - w.y * s), w.y - (w.x * s + w.y * c), 0); } if (q.sm) q.sm.children.forEach(m => { const f = (m.userData.f + roll.ph * .35) % 1; m.position.set(q.sm.userData.at.x - f * .9, q.sm.userData.at.y + .1 + f * 1.5, q.sm.userData.at.z + .3); m.scale.setScalar(.22 + f * 1.2); m.material.opacity = .95 * (1 - f); }); } sun.castShadow = false; draw(); },
  tick(dt) {
    const r = roll; if (!r) return; r.ph += dt; if (r.st === 'run') {
      r.off += r.v * dt; for (const q of r.L) { const d = Math.abs(q.x); if (d < 16) { const vol = Math.max(0, 1 - Math.abs(q.x + (q.at ? q.at.x : 0)) / 11); if (q.k === 'flat') { const n = Math.floor(r.off / 3.006); if (r.clack.get(q) !== n) { r.clack.set(q, n); if (vol > .04) Sound.thud(vol); } } if (q.k === 'drag' && vol > .1 && Math.random() < dt * 14) Sound.scrape(vol); if (q.k === 'skid' && vol > .1 && Math.random() < dt * 9) Sound.squeal(vol); } }
      const c = Math.floor(r.off / 1.85); if (c !== r.cl) { r.cl = c; Sound.rail(); } if (r.off > r.len + 12) { r.st = 'stop'; this.card(); } else if ($('#rn')) $('#rn').textContent = this.near() < 0 ? '' : `Перед вами вагон ${this.near() + 1}`; this.place();
    } else if (r.st !== 'where' && r.L.some(q => q.sm && q.root.visible)) this.place();
  },
  near() { let k = -1, d = 9; roll.L.forEach((q, i) => { if (Math.abs(q.x) < d) { d = Math.abs(q.x); k = i; } }); return k; },
  mark() { const k = this.near(); if (roll.st !== 'run' || k < 0) return; roll.marks.has(k) ? roll.marks.delete(k) : roll.marks.add(k); this.card(); },
  quiz(t, A, x, f, v) { const c = $('#card'), S0 = shuf(A.slice()); c.innerHTML = `<h2>${esc(t)}</h2><div class="opts">${S0.map((a, i) => `<button data-o="${i}">${esc(a)}</button>`).join('')}</div>`; c.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const g = S0[b.dataset.o] === A[0]; roll.total++; if (g) roll.ok++; else { roll.bads.push(v); roll.viol.push(v); } c.querySelectorAll('[data-o]').forEach(z => { z.disabled = true; if (S0[z.dataset.o] === A[0]) z.classList.add('ok'); }); if (!g) b.classList.add('no'); c.insertAdjacentHTML('beforeend', `<p class="msg ${g ? 'ok' : 'no'}">${g ? 'Верно. ' : 'Нарушение. '}${esc(x)}</p><div class="btns"><button class="pri" id="rn0">Дальше</button></div>`); $('#rn0').onclick = f; }); },
  card() {
    const r = roll, c = $('#card'); stat();
    if (r.st === 'where') return this.quiz('Поезд прибывает на пятый путь. Где вы встанете?', ['На островке безопасности, за ограничительной стойкой', 'У самого рельса, чтобы лучше слышать', 'На соседнем пути, напротив поезда', 'Пойду навстречу вдоль состава'], 'Поезд с ходу встречают на специально оборудованном месте и не выходят за его границы.', () => { r.st = 'ready'; this.card(); }, 'Встали не на островке безопасности');
    if (r.st === 'ready') { c.innerHTML = '<h2>Встреча поезда с ходу</h2><p>Семь вагонов пройдут мимо вас со скоростью 15 км/ч. Смотрите на колёса, буксы, тормоз и кузов, слушайте удары и скрежет.</p><p>Заметили что-то, жмите «Отметить вагон» или пробел. Что именно, запишете после остановки.</p><div class="btns"><button class="pri" id="rs">Поезд идёт</button></div>'; $('#rs').onclick = () => { r.st = 'run'; r.t0 = Date.now(); Sound.rail(); this.card(); }; return; }
    if (r.st === 'run') { c.innerHTML = `<h2>Поезд идёт</h2><p id="rn"></p><button class="wide" id="rm">Отметить вагон</button><p>${r.marks.size ? 'Отмечены вагоны: ' + [...r.marks].map(x => x + 1).sort().join(', ') + '. Повторное нажатие снимает отметку.' : 'Пока ничего не отмечено.'}</p>`; $('#rm').onclick = () => this.mark(); return; }
    if (r.st === 'stop') return this.quiz('Поезд остановился. Что сначала?', ['Дождаться сообщения об ограждении и повторить его', 'Сразу идти к отмеченным вагонам', 'Открыть буксу, пока она горячая', 'Отцепить вагон самому'], 'К вагонам подходят только после ограждения состава.', () => { r.st = 'say'; r.q = [...r.marks].sort(); r.say = {}; this.card(); }, 'Пошли к вагонам до ограждения');
    if (r.st === 'say') { const k = r.q[0]; if (k == null) return this.end(); const A = shuf([...Object.keys(RK), '']); c.innerHTML = `<h2>Вагон ${k + 1}: что вы заметили?</h2><div class="opts">${A.map(z => `<button data-o="${z}">${z ? RK[z][0] : 'Ничего, отметил по ошибке'}</button>`).join('')}</div>`; c.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { if (b.dataset.o) r.say[k] = b.dataset.o; r.q.shift(); this.card(); }); return; }
    this.end();
  },
  end() {
    const r = roll, c = $('#card'), B = r.L.map((q, i) => ({ q, i })).filter(z => z.q.k); if (r.st !== 'end') { r.st = 'end'; let wrong = 0; for (const z of B) { r.total++; if (r.say[z.i] === z.q.k) r.ok++; else r.bads.push(RK[z.q.k][0]); } for (const k in r.say) if (!r.L[k].k) wrong++; r.wrong = wrong; record({ mode: 'Встреча с ходу', wagon: '7 вагонов', ok: r.ok, total: r.total, wrong, meas: 0, badMeas: 0, sec: Math.round((Date.now() - r.t0) / 1000), miss: r.bads.slice(), viol: r.viol.length }); stat(); }
    c.innerHTML = `<h2>${r.viol.length ? 'Есть нарушение безопасности' : 'Поезд встречен'}</h2><p>Верно: ${r.ok} из ${r.total}.${r.wrong ? ` Зря отмечено вагонов: ${r.wrong}.` : ''} ${r.viol.length ? 'С нарушением зачёта нет.' : ''}</p>${B.map(z => { const g = r.say[z.i] === z.q.k; return `<button class="res ${g ? 'ok' : 'no'}" data-i="${z.i}"><b>Вагон ${z.i + 1}. ${RK[z.q.k][0]}</b><span>${g ? 'Замечено' : r.say[z.i] ? 'Записано другое: ' + RK[r.say[z.i]][0].toLowerCase() : 'Пропущено'}. ${RK[z.q.k][1]}</span></button>`; }).join('')}<p>Нажмите на строку, чтобы увидеть и услышать дефект.</p><div class="btns">${task ? '<button class="pri" id="tz">К заданиям</button>' : '<button class="pri" id="ra">Встретить ещё поезд</button>'}</div>`;
    c.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const q = r.L[b.dataset.i]; r.off = -q.dx - q.at.x; this.place(); this.free(); cam.fov = 60; goTo(new THREE.Vector3(0, .8, .3), new THREE.Vector3(.6, 1.2, 3.4)); offset(); if (q.k === 'flat') [0, 700, 1400].forEach(t => setTimeout(() => Sound.thud(1), t)); if (q.k === 'drag') [0, 200, 400].forEach(t => setTimeout(() => Sound.scrape(1), t)); if (q.k === 'skid') [0, 250, 500].forEach(t => setTimeout(() => Sound.squeal(1), t)); });
    if ($('#ra')) $('#ra').onclick = () => rollStart(); if ($('#tz')) $('#tz').onclick = () => { task = null; PAGE.open(PAGE.home()); };
  }
};
function rollStart() { $('#wait').hidden = false; $('#wait').textContent = 'Собираю состав…'; setTimeout(() => { if (mode === 'roll') Roll.build(); $('#wait').hidden = true; $('#wait').textContent = 'Собираю модель вагона…'; }, 30); }

// ================= Задание преподавателя
function startTask(t) {
  t = { ...t }; train = null; if (night) setNight(false); PAGE.close(); mode = t.type; document.body.dataset.mode = mode; insp = exam = null; Lesson.cur = null; tabs(); task = t; dl = 0; document.body.classList.add('info'); offset();
  Roll.clear(); Fold.need(); if (t.free) task = null; { const l = t.type === 'lesson' && LESSONS.find(l => l.id === t.lesson); if (l && l.th) { mode = ''; setMode('learn'); return PAGE.theory(l.id, t.id ? t : null); } } if (t.type === 'lesson') { Lesson.start(t.lesson); return dock(); } W = WAGONS.find(w => w.id === t.wagon) || WAGONS[0];
  if (t.type === 'roll') { load(W.id); rollStart(); return dock(); } if (t.type === 'brake') { Brake.start(); return dock(); } if (t.type === 'exam') newExam(); else if (t.type === 'fix') startFix(4); else { newInsp(t.count || 7, t.defs, t.min, t.guard); if (t.night) setNight(true); } tree(); dock(); stat();
}

// ================= Общий интерфейс
const SIL = { gondola25: 'M6 5H58V17H6zM14 5V17M22 5V17M30 5V17M38 5V17M46 5V17M6 8H58', gondolaU: 'M6 5H58V17H6zM14 5V17M22 5V17M30 5V17M38 5V17M46 5V17M6 8H58', boxcar: 'M4 3Q32 0 60 3V17H4zM26 5V17M32 5V17M38 5V17', gondola: 'M6 5H58V17H6zM14 5V17M22 5V17M30 5V17M38 5V17M46 5V17', flatcar: 'M5 11H59V17H5zM18 11V17M32 11V17M46 11V17', tank: 'M8 4H56Q60 10 56 16H8Q4 10 8 4zM29 1H35V4M4 18H60', hopper: 'M6 3H58L56 8L46 18H40L37 12L34 18H30L27 12L24 18H18L8 8z', reefer: 'M2 3Q32 0 62 3V17H2zM27 6H37V17H27zM5 6H9V10H5zM55 6H59V10H55z', thermos: 'M2 3Q32 0 62 3V17H2zM27 6H37V17H27z', dump: 'M8 6H56L54 14H10zM12 17H52M18 6V14M28 6V14M38 6V14M48 6V14', transporter: 'M1 9H16L21 17H43L48 9H63V12H50L45 20H19L14 12H1z', autorack: 'M2 6H62M2 16H62M4 6V16M16 6V16M28 6V16M40 6V16M52 6V16M60 6V16' };

const silSvg = w => `<svg viewBox="0 0 64 24" aria-hidden="true"><path d="${SIL[w.id]}"/><g>${(w.id === 'transporter' ? [4, 8, 12, 16, 48, 52, 56, 60] : [10, 17, 47, 54]).map(x => `<circle cx="${x}" cy="21" r="2.3"/>`).join('')}</g></svg>`;
$('#wag').innerHTML = WAGONS.map(w => `<button data-w="${w.id}">${silSvg(w)}<b>${w.name}</b><span>${w.model}</span></button>`).join('');
function picker(v) { const D = $('#wd'); document.querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === W.id)); v ? D.showModal() : D.close(); }
$('#wdx').onclick = () => picker(false);
function show(id) { $('#wait').hidden = false; requestAnimationFrame(() => setTimeout(() => { load(id); route = -1; $('#rt').textContent = 'Осмотр по порядку'; const m = mode; mode = ''; setMode(m); tree(); $('#wait').hidden = true; }, 20)); }
$('#wag').onclick = e => { const b = e.target.closest('[data-w]'); if (b) { train = null; task = null; picker(false); show(b.dataset.w); } };
const tabs = () => document.querySelectorAll('[data-m]').forEach(b => { const v = document.body.dataset.view, on = v === '3d' ? b.dataset.m === (mode === 'lesson' ? 'lessons' : mode) : b.dataset.m === v; b.setAttribute('aria-pressed', on); if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
let dirtyW = false;
function setMode(m) {
  if (m === 'learn' && mode === 'roll') dirtyW = true; PAGE.close(); if (m === mode) { tabs(); return; } const was = mode; if (was === 'roll') { const id = W.id; Roll.clear(); load(id); } br = null; mode = m; Sound.leak(0); train = null; task = null; dl = 0; Lesson.cur = null; Lesson.dirty = false; if (night) setNight(false); clearRule(); tool = ''; hand = 'look'; $('#pop').hidden = true; $('#rh').hidden = true; document.body.dataset.mode = m; document.body.classList.toggle('info', m !== 'learn' || innerWidth > 1000); document.body.classList.remove('list');
  if (m === 'learn') { insp = exam = null; if (dirtyW) { load(W.id); tree(); } dirtyW = false; card(); stat(); } else { dirtyW = true; if (m === 'fix') startFix(4); else if (m === 'insp') newInsp(); else if (m === 'brake') Brake.start(); else if (m === 'roll') { card(); rollStart(); } else newExam(); Fold.need(); } tabs(); dock(); offset();
}
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => PAGE.has(b.dataset.m) ? PAGE.open(b.dataset.m) : setMode(b.dataset.m));

// ---- нижняя панель инструментов
const IC = { look: 'M12 5C6 5 3 12 3 12s3 7 9 7 9-7 9-7-3-7-9-7zM12 9a3 3 0 100 6 3 3 0 000-6z', tap: 'M4 8h11v4H4zM15 9h4M9 12v9', abs: 'M5 4v16h5M5 9h9v5M14 9V4', rim: 'M6 3v18M6 7h12v5M6 17h7', g873: 'M4 6h13l3 4-3 3H9l-2 5H4z', feel: 'M4 19L19 8M4 19L17 4M4 19L20 13', rule: 'M3 9h18v6H3zM7 9v3M11 9v4M15 9v3', staff: 'M8 3v18M8 5h9M8 12h5M5 21h12', thermo: 'M4 7h10v5H9l-1 6H5zM16 8l3-2M16 10h4M16 12l3 2', lamp: 'M4 9h8l4-3v12l-4-3H4zM19 9l2-1M19 12h2M19 15l2 1', xray: 'M4 6h16v9H4zM4 6l5 9M9 6l5 9M14 6l5 9M7 19h2M15 19h2', tape: 'M4 17h16M4 13v8M20 13v8M12 4v8M9 9l3 3 3-3', dims: 'M4 5v14M20 5v14M4 12h16M7 9l-3 3 3 3M17 9l3 3-3 3', view: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12L4 7.5M12 12v9', ex: 'M9 9h6v6H9zM12 2v4M12 18v4M2 12h4M18 12h4', acts: 'M5 4h9v17H5zM14 6l5 2v11l-5 2M11 12v2', list: 'M4 6h16M4 12h16M4 18h10', card: 'M4 5h16v14H4zM8 9h8M8 13h5' };
const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
function setHand(h) { hand = h; if (h !== 'look') { tool = ''; $('#rh').hidden = true; } dock(); }
function dock() {
  if (!W) return;
  const T = []; const b = (k, n, on, f) => T.push([k, n, on, f]);
  if (innerWidth < 1000) { if (mode === 'learn' || mode === 'fix') b('list', 'Детали', document.body.classList.contains('list'), () => { document.body.classList.toggle('list'); document.body.classList.remove('info'); dock(); }); b('card', 'Карточка', document.body.classList.contains('info'), () => { document.body.classList.toggle('info'); document.body.classList.remove('list'); dock(); offset(); }); }
  if (mode === 'insp' || mode === 'learn') { b('look', 'Осмотр', hand === 'look' && !tool, () => { tool = ''; $('#rh').hidden = true; clearRule(); setHand('look'); }); b('tap', 'Молоток', hand === 'tap', () => setHand(hand === 'tap' ? 'look' : 'tap')); const free = innerWidth < 1000 ? 1e4 : cv.clientWidth - (pad().l || 200) - (pad().r || 200); if (free > (mode === 'learn' ? 1120 : 900)) for (const [k, n] of GT) b(k, n, hand === k, () => setHand(hand === k ? 'look' : k)); else { const g = GT.find(x => x[0] === hand); b(g ? g[0] : 'abs', g ? g[1] : 'Измерить', !!g || pop === 'gauges', () => popup('gauges')); } T.push(0); }
  if (mode === 'roll') { b('lamp', 'Ночь', night, () => { setNight(!night); }); $('#dock').innerHTML = T.map((t, i) => `<button data-i="${i}" aria-pressed="${!!t[2]}">${ic(t[0])}<span>${t[1]}</span></button>`).join(''); $('#dock').querySelectorAll('[data-i]').forEach(e => e.onclick = () => T[e.dataset.i][3]()); Fold.dock(); return; }
  b('lamp', 'Фонарь', lampOn, () => { lampOn = !lampOn; draw(); dock(); }); b('xray', 'Рентген', xray, () => { xray = !xray; paintMats(); dock(); }); b('tape', 'Рулетка', tool === 'rule', () => { tool = tool === 'rule' ? '' : 'rule'; if (tool) hand = 'look'; else clearRule(); $('#rh').hidden = !tool; dock(); });
  if (mode === 'learn') { b('dims', 'Размеры', dims.visible, () => { dims.visible = !dims.visible; if (dims.visible) home(true, [.12, .36, 1]); draw(); dock(); }); b('ex', 'Разобрать', pop === 'ex', () => popup('ex')); if ((W.acts || []).length) b('acts', 'Открыть', pop === 'acts', () => popup('acts')); }
  b('view', 'Вид', pop === 'view', () => popup('view'));
  $('#dock').innerHTML = T.map((t, i) => t ? `<button data-i="${i}" aria-pressed="${!!t[2]}">${ic(t[0])}<span>${t[1]}</span></button>` : '<i></i>').join(''); $('#dock').querySelectorAll('[data-i]').forEach(e => e.onclick = () => T[e.dataset.i][3]()); Fold.dock();
}
let pop = ''; const GT = [['abs', 'Шаблон'], ['rim', 'Толщиномер'], ['g873', 'Шаблон 873'], ['feel', 'Щупы'], ['rule', 'Линейка'], ['staff', 'Рейка'], ['thermo', 'Термометр']];
function popup(k) {
  const P = $('#pop'); pop = pop === k ? '' : k; P.hidden = !pop; dock(); if (!pop) return;
  if (k === 'view') { P.innerHTML = ['Общий вид', 'Сбоку', 'С торца', 'Сверху', 'Из-под вагона'].map((n, i) => `<button data-v="${i}">${n}</button>`).join(''); P.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { [() => home(), () => home(true, [0, .02, 1]), () => home(true, [1, .12, .001]), () => home(true, [.02, 1, .05]), () => { const t = new THREE.Vector3(W.spec.base * S / 2 - 1.2, .9, 0); goTo(t, new THREE.Vector3(t.x - 3.4, -1.7, 1.5)); }][b.dataset.v](); popup('view'); }); }
  else if (k === 'gauges') { P.innerHTML = GT.map(([k, n]) => `<button class="tl" data-t="${k}" aria-pressed="${hand === k}">${ic(k)}${n}</button>`).join(''); P.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const h = b.dataset.t; popup('gauges'); setHand(hand === h ? 'look' : h); }); }
  else if (k === 'ex') { P.innerHTML = `<label>Разобрать узлы<input type="range" id="ex" min="0" max="1" step=".01" value="${exp}"></label>`; $('#ex').oninput = e => explode(+e.target.value); }
  else { P.innerHTML = W.acts.map((a, i) => `<label>${a.name}<input type="range" data-a="${i}" min="0" max="1" step=".01" value="${acts[i]}"></label>`).join(''); P.querySelectorAll('[data-a]').forEach(e => e.oninput = () => { const i = +e.dataset.a; acts[i] = +e.value; W.acts[i].fn(N, acts[i]); syncOver(); R.shadowMap.needsUpdate = true; draw(); }); }
}
cv.addEventListener('pointerdown', () => { if (pop) popup(pop); });

// ---- схема вагона: где сейчас камера, нажатие переносит к узлу
let zone = -1; const zx = () => { const h = W.spec.L * S / 2, b = W.spec.base * S / 2; return [-h, -b, 0, b, h]; };
// ---- окна сворачиваются по нажатию на заголовок, выбор запоминается. H — свернуть или вернуть все сразу
const Fold = {
  K: ['stat', 'rte', 'left', 'right', 'mini', 'dock'],
  set(k, v) { (Store.s.fold ||= {})[k] = v ? 1 : 0; Store.save(); this.draw(); },
  all() { const f = Store.s.fold ||= {}, on = this.K.some(k => !f[k]); this.K.forEach(k => { f[k] = on ? 1 : 0; }); Store.save(); this.draw(); },
  names() { const c = $('#card h2'), r = $('#right .fh span'), w = $('#statP .fh span'), f = Store.s.fold || {}; r.textContent = f.right && c ? c.textContent : 'Карточка'; w.textContent = f.stat ? `${W.name} ${W.model}` : 'Вагон'; },
  dock() { const d = $('#dock'), c = !!(Store.s.fold || {}).dock; d.insertAdjacentHTML('beforeend', `<button class="fd" aria-expanded="${!c}" aria-label="${c ? 'Развернуть' : 'Свернуть'} инструменты" title="${c ? 'Развернуть' : 'Свернуть'}"><span>Инструменты</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 10l5-5 5 5"/></svg></button>`); d.querySelector('.fd').onclick = () => { this.set('dock', !c); this.focus('.fd'); }; },
  need() { const f = Store.s.fold; if (f && f.right) this.set('right', 0); }, // в заданиях карточка нужна: в ней вопросы и кнопки
  focus(q) { const e = document.querySelector(q); if (e) e.focus({ preventScroll: true }); },
  draw() { const f = Store.s.fold || {}; document.querySelectorAll('.fh').forEach(b => { const c = !!f[b.dataset.f]; b.setAttribute('aria-expanded', !c); b.title = c ? 'Развернуть' : 'Свернуть'; }); document.body.classList.toggle('fdock', !!f.dock); document.body.classList.toggle('fmini', !!f.mini); if (f.dock) $('#pop').hidden = true; dock(); this.names(); offset(); }
};
document.querySelectorAll('.fh').forEach(b => b.onclick = () => Fold.set(b.dataset.f, b.getAttribute('aria-expanded') === 'true'));
new MutationObserver(() => Fold.names()).observe($('#card'), { childList: true, subtree: true });
$('#mini').innerHTML = '<svg viewBox="0 0 210 84"><rect x="28" y="12" width="154" height="34" rx="3"/><path d="M12 44h16M182 44h16"/><g data-z="0"><path d="M6 36h12v16H6z"/></g><g data-z="1"><circle cx="50" cy="60" r="8"/><circle cx="72" cy="60" r="8"/></g><g data-z="2"><path d="M88 48h34v14H88z"/></g><g data-z="3"><circle cx="138" cy="60" r="8"/><circle cx="160" cy="60" r="8"/></g><g data-z="4"><path d="M192 36h12v16h-12z"/></g></svg><span id="mz"></span>';
const ZN = ['Конец 2, автосцепка', 'Тележка 2', 'Середина вагона', 'Тележка 1', 'Конец 1, автосцепка'];
function mini() { const x = ctl.target.x, far = cam.position.distanceTo(ctl.target) > 11, Z = zx(); let k = 0; Z.forEach((z, i) => { if (Math.abs(z - x) < Math.abs(Z[k] - x)) k = i; }); if (far) k = -2; if (k === zone) return; zone = k; $('#mini').querySelectorAll('[data-z]').forEach(g => g.classList.toggle('on', +g.dataset.z === k)); $('#mz').textContent = k < 0 ? 'Весь вагон' : ZN[k]; }
$('#mini').onclick = e => { const g = e.target.closest('[data-z]'); if (!g) return; const k = +g.dataset.z, x = zx()[k], q = cam.position.z < 0 ? -1 : 1, t = new THREE.Vector3(x, k === 2 ? .9 : k % 4 ? .55 : 1, k % 4 ? q * .7 : 0); goTo(t, k % 4 ? new THREE.Vector3(x + (k === 2 ? .6 : .8 * Math.sign(x)), k === 2 ? .35 : .9, q * 5.4) : new THREE.Vector3(x + Math.sign(x) * 3.2, 1.7, q * 2.2)); };

$('#abx').onclick = () => $('#about').close();
addEventListener('keydown', e => { if (e.target.matches('input,select,textarea') || document.querySelector('dialog[open]') || document.body.dataset.view !== '3d') return; if (mode === 'roll' && e.code === 'Space') { e.preventDefault(); Roll.mark(); return; } if (e.key === 'Escape') { solo = null; pick(null); } if (e.code === 'KeyH' && !e.ctrlKey && !e.altKey && !e.metaKey && innerWidth >= 1000) Fold.all(); });
function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setPixelRatio(Math.min(devicePixelRatio, maxPR)); R.setSize(w, h, false); offset(); if (root) shoot(true); } const ro = new ResizeObserver(() => { size(); dock(); }); ro.observe(cv);
function frameStep(t) {
  if (document.body.dataset.view !== '3d') return;
  if (fly) { const k = Math.min(1, (t - fly.t0) / fly.ms), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; ctl.target.lerpVectors(fly.a, fly.b, e); cam.position.lerpVectors(fly.c, fly.d, e); if (k === 1) fly = null; dirty = 3; }
  if (mode === 'fix' && rep.tick(t)) dirty = 3; { const d = Math.min(.1, Math.max(0, (t - (frameStep.t || t)) / 1000)); frameStep.t = t; if (mode === 'brake') Brake.tick(d); else if (mode === 'roll') Roll.tick(d); }
  if (ctl.update()) dirty = 3; if (dirty > 0) { dirty--; const d = cam.position.distanceTo(ctl.target); mini(); cam.near = Math.max(.01, Math.min(.3, d * .03)); cam.updateProjectionMatrix(); bed.visible = cam.position.y > -.1; const up = Math.min(1, Math.max(0, cam.getWorldDirection(vv).y / .3)) * (cam.position.y < 1.4 ? 1 : 0), dk = bed.visible ? up : 1; under.intensity = night ? .05 : .72 + .75 * dk; lamp.intensity = lampOn ? (night ? 13 : 7) : 1.5 * dk; if (insp && insp.leak && mode === 'insp') Sound.leak(Math.max(0, 1 - cam.position.distanceTo(insp.leak) / 9) ** 2); const dt = t - lastT; lastT = t; if (dt > 4 && dt < 400) avg += (dt - avg) * .12; if (avg > 55 && dt < 400) { if (++slow === 45 && maxPR > 1) { maxPR = 1; size(); } } else slow = 0; shoot(avg < 42 || dirty === 0); }
}
const loop = t => { frameStep(t); requestAnimationFrame(loop); };
function trainDrill(p, m, ready) { openGauge({ m, v: Lesson.rv(m), title: info(p.key).n + ', тренировка', esc, ready, done: () => { } }); }
window.APP = { Fold, Brake, Roll, startWeak, get br() { return br; }, get roll() { return roll; }, startTrain, setNight, finInsp, startTask, poolOf, picker, silSvg, Lesson, newInsp, setHand, get task() { return task; }, get train() { return train; }, val, shoot, outM, aoM, get W() { return W; }, get parts() { return parts; }, get N() { return N; }, get insp() { return insp; }, get exam() { return exam; }, rep, get mode() { return mode; }, box, focus, load, C, pick, info, applyDef, defsOf, measL, explode, paintMats, cam, ctl, home, frameStep, goTo, R, scene, setMode, tabs, offset, draw, get fly() { return fly; } };
const boot = () => { size(); $('#wait').hidden = false; load(Store.get('wagon') || 'gondola'); mode = ''; setMode('learn'); tree(); Fold.draw(); home(false); $('#wait').hidden = true; window.osmReady = true; PAGE.boot(); requestAnimationFrame(loop); };
(document.fonts ? Promise.race([Promise.all([document.fonts.load('600 40px "Oswald"', 'Тара 0123'), document.fonts.load('600 40px "Onest"', 'База')]), new Promise(r => setTimeout(r, 1800))]) : Promise.resolve()).catch(() => { }).then(() => document.readyState === 'loading' ? new Promise(r => addEventListener('DOMContentLoaded', r, { once: true })) : 0).then(boot); // ждём, пока загрузятся все скрипты
}
