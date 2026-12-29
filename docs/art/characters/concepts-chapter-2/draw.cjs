const fs=require('fs');
const out=__dirname;
const INK='#0E0D10', PAPER='#ECEAE4';
const BLUE='#3a6a74', MINT='#a8e6d4', PALE='#ddebdd', DEEP='#1e3b49';
const f=n=>Math.round(n*10)/10;
// tapered limb along points, widths interpolate w0 -> w1
function limb(pts,w0,w1,fill=INK){
  const L=[],R=[];const n=pts.length;
  pts.forEach(([x,y],i)=>{const [ax,ay]=pts[Math.max(0,i-1)],[bx,by]=pts[Math.min(n-1,i+1)];
    let dx=bx-ax,dy=by-ay;const d=Math.hypot(dx,dy)||1;const w=(w0+(w1-w0)*i/(n-1))/2;
    L.push([x-dy/d*w,y+dx/d*w]);R.push([x+dy/d*w,y-dx/d*w]);});
  const all=L.concat(R.reverse());
  return `<path d="M${all.map(p=>p.map(f).join(' ')).join('L')}Z" fill="${fill}"/><circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="${w0/2}" fill="${fill}"/><circle cx="${pts[n-1][0]}" cy="${pts[n-1][1]}" r="${w1/2}" fill="${fill}"/>`;
}
const P=(d,fill=INK)=>`<path d="${d}" fill="${fill}"/>`;
const C=(x,y,r,fill=INK)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const eye=(x,y,r,px=0,py=0)=>C(x,y,r,PAPER)+C(x+px,y+py,r*.46);
const cut=(d,w=3.5,c=PAPER)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const wire=(d,w=4,c=INK)=>cut(d,w,c);

const art={};
// ---------- TAM ----------
art['tam-a']= // the yoke
  wire('M-262-236Q-120-282 0-274Q130-266 262-300',13)
 +[[-250,-232,-120],[-188,-252,-150],[182,-280,-160],[248,-296,-196]].map(([x,y,b],i)=>wire(`M${x} ${y}L${x+(i%2?5:-4)} ${b}`,3.5)
   +P(`M${x-26} ${b}L${x+24} ${b-4}L${x+31} ${b+52}L${x-20} ${b+60}Z`)+cut(`M${x-24} ${b+24}L${x+28} ${b+18}`,6,BLUE)).join('')
 +P('M-86-270C-60-300 70-296 88-262C100-200 62-140 0-136C-66-140-104-196-86-270Z')
 +P('M-40-262C-42-312 40-316 42-266C30-236-26-234-40-262Z')
 +eye(-16,-268,13,3,2)+eye(18,-270,10,3,2)
 +cut('M-58-214Q0-192 62-216')+cut('M-44-190Q2-174 48-192')
 +limb([[-46,-150],[-92,-92],[-70,-6]],30,12)+limb([[46,-150],[96,-96],[76,-6]],30,12)
 +limb([[-72,-4],[-108,0]],10,5)+limb([[78,-4],[114,0]],10,5);
art['tam-b']= // the stack
  P('M-96-190L84-204L96-92L-88-80Z')+P('M-112-300L70-290L62-196L-104-200Z')+P('M-78-388L96-398L88-296L-66-290Z')+P('M-48-458L52-450L46-392L-54-398Z')
 +cut('M-96-196L86-208',5,INK)+P('M-58-296L62-300L58-204L-54-200Z',PAPER)
 +P('M-44-290C-20-306 34-306 46-284L44-214C10-200-32-204-46-222Z')
 +eye(-14,-262,15,-3,0)+eye(24,-258,8,-3,0)
 +cut('M-72-398L-60-84',9,PALE)+cut('M62-402L70-88',9,PALE)
 +cut('M-60-346L70-356')+cut('M-70-140L68-150')+cut('M-28-428L28-424')
 +limb([[84,-250],[158,-300],[150,-420],[54,-468]],20,9)+limb([[54,-468],[26,-452]],9,4)+limb([[54,-468],[38,-484]],9,4)
 +limb([[-52,-88],[-64,-44],[-58,-4]],40,28)+limb([[48,-90],[62,-46],[58,-4]],40,28)
 +limb([[-58,-8],[-100,-2]],20,9)+limb([[58,-8],[100,-2]],20,9);
art['tam-c']= // the hauler
  P('M-190-96C-214-250-90-356 50-340C180-322 232-200 200-90C110-56-110-56-190-96Z')
 +cut('M-150-240Q0-306 168-232',2.5)+cut('M-176-168Q0-214 196-160')
 +cut('M-90-326Q-56-200-92-76',6)+cut('M76-334Q52-200 82-74',6)
 +C(-88,-200,9,PAPER)+C(78,-190,9,PAPER)
 +limb([[-168,-104],[-216,-92],[-232,-42]],44,26)
 +P('M-270-66C-266-108-206-110-192-70C-200-30-258-26-270-66Z')
 +limb([[-232,-88],[-220,-168],[-176,-214]],10,6)+limb([[-246,-84],[-272,-160],[-262,-222]],10,6)
 +eye(-174,-218,17,6,0)+eye(-262,-228,14,6,0)
 +[[-150,-206],[-84,-120],[6,0],[96,130],[168,206]].map(([a,b])=>limb([[a,-84],[(a+b)/2,-46],[b,-4]],18,6)).join('')
 +limb([[190,-150],[238,-168],[246,-132]],7,3)+C(246,-116,17,MINT)+C(246,-116,6);
// ---------- DESSA ----------
art['dessa-a']= // the awning
  P('M-150-374C-96-442 92-446 152-370L126-348L100-372L74-346L48-372L22-346L-6-374L-32-346L-58-372L-84-346L-112-370L-136-350Z')
 +cut('M-108-390Q-90-412-60-418',8,BLUE)+cut('M-26-424L26-424',8,BLUE)+cut('M60-418Q92-408 110-388',8,BLUE)
 +limb([[0,-430],[6,-470],[28,-478]],9,4)
 +P('M-40-372C-44-328 44-328 40-372Z')+P('M-34-352C-60-260-66-120-92-6L-30-14L-8-70L14-10L84-4C58-130 60-262 34-352Z')
 +eye(-14,-352,11,0,3)+eye(16,-352,11,0,3)
 +limb([[-34,-300],[-84,-238],[30,-222]],17,8)+limb([[34,-300],[86,-226],[-28,-206]],17,8)
 +cut('M-40-262L40-256')+cut('M-6-188Q4-120-4-84',3)
 +[[-138,-354,-258],[-104,-366,-292],[112,-366,-240],[140,-352,-286]].map(([x,a,b])=>wire(`M${x} ${a}L${x} ${b}`,3)+P(`M${x-13} ${b}L${x+13} ${b}L${x+8} ${b+26}L${x-8} ${b+26}Z`)).join('');
art['dessa-b']= // the balance
  limb([[-238,-318],[-120,-300],[0,-276],[120,-254],[236,-236]],14,14)
 +limb([[0,-330],[0,-90]],30,62)
 +P('M-52-366C-56-428 52-432 54-368C42-322-40-320-52-366Z')
 +eye(-18,-370,15,-4,2)+eye(20,-366,12,-4,2)
 +cut('M-24-336L22-334',4)
 +wire('M-238-318L-276-200M-238-318L-198-200',3.5)+P('M-288-202L-186-202C-200-160-272-158-288-202Z')
 +wire('M236-236L198-132M236-236L274-132',3.5)+P('M186-134L286-134C270-96 202-94 186-134Z')
 +P('M218-164L252-168L256-134L222-130Z',PALE)+C(236,-158,4.5)+cut('M229-144L247-146',3,INK)
 +[[-268,-214],[-244,-222],[-218,-212]].map(([x,y])=>C(x,y,16)).join('')
 +P('M-112-4C-108-70-70-116 0-120C72-116 108-72 114-4Z')+cut('M-70-52Q0-80 72-52')+cut('M-88-28Q0-52 90-28');
art['dessa-c']= // the shutter
  P('M-150-84C-172-250-92-372 6-372C112-372 176-246 146-84C60-54-70-54-150-84Z')
 +[-318,-276,-150,-112].map((y,i)=>{const w=[86,122,142,138][i];return cut(`M${-w} ${y}Q0 ${y+16} ${w} ${y}`,7)}).join('')
 +P('M-132-236Q0-262 134-236L136-180Q0-160-134-180Z',PAPER)
 +P('M-124-230Q0-252 126-230L128-186Q0-170-126-186Z')
 +eye(-44,-208,19,6,0)+eye(22,-208,19,6,0)
 +limb([[-134,-190],[-196,-176],[-204,-118]],16,9)+limb([[-204,-118],[-222,-96]],7,3)+limb([[-204,-118],[-190,-92]],7,3)
 +wire('M-204-122Q-188-70-192-52',3)+P('M-210-52L-174-52L-176-22L-208-22Z',MINT)+C(-192,-42,4)
 +limb([[-70,-66],[-84,-4]],36,26)+limb([[66,-66],[84,-4]],36,26)
 +limb([[-4,-372],[-12,-414]],10,7)+C(-14,-424,15);
// ---------- ORU (all: eyes one above the other) ----------
art['oru-a']= // the gardener
  P('M-70-4C-76-130-120-236-70-330C-30-404 70-420 112-356C60-372 16-346 22-296C32-236 96-222 92-150C90-90 66-50 76-4L34-6L12-60L-20-6Z')
 +limb([[84,-368],[132,-388],[150,-340],[146,-296]],34,22)
 +P('M112-312C104-356 186-362 184-312C186-262 118-258 112-312Z')
 +eye(148,-330,13,0,4)+eye(150,-297,10,0,3)
 +limb([[-52,-290],[-96,-190],[-20,-160],[70,-176]],22,10)+limb([[-30,-300],[-40,-220],[20,-198],[86,-206]],14,7)
 +P('M58-204L112-204L102-166L68-166Z')
 +wire('M85-204Q80-240 92-268',4,DEEP)+P('M90-262C62-286 44-270 44-254C64-244 82-248 90-262Z',BLUE)+P('M91-268C108-298 132-292 134-278C122-262 104-258 91-268Z',BLUE)
 +cut('M-66-246Q-30-220-54-120',3.5)+cut('M-34-116Q-18-70-24-40',3);
art['oru-b']= // the two absences
  `<path fill-rule="evenodd" fill="${INK}" d="M-150-96C-188-300-96-452 4-452C112-452 188-292 148-96L96-108C80-90 40-90 20-108L-24-94C-60-112-110-84-150-96Z M-92-196C-108-286-66-346-30-344C8-340 30-280 14-190C-18-170-66-172-92-196Z M46-172C40-222 56-250 78-250C102-248 112-214 104-170C86-158 62-160 46-172Z"/>`
 +P('M-30-442C-40-506 42-512 40-446C26-420-16-420-30-442Z')
 +eye(4,-474,14,0,3)+eye(6,-441,11,0,3)
 +cut('M-112-132Q0-104 118-134',4)+cut('M-124-116Q0-84 128-118',3)
 +limb([[-134,-260],[-190,-180],[-168,-104]],14,6)+limb([[132,-262],[190,-190],[170,-112]],14,6)
 +limb([[-72,-98],[-80,-4]],16,9)+limb([[66,-100],[80,-4]],16,9)
 +limb([[-80,-4],[-112,0]],8,4)+limb([[80,-4],[112,0]],8,4);
art['oru-c']= // the root coat
  P('M-30-368C-92-340-108-230-112-150L-86-166L-92-84L-58-112L-50-40L-20-98L4-30L22-104L58-46L60-116L98-80L88-170L112-152C108-260 80-350 26-370Z')
 +[[-96,-110,-150,-70,-168,-4],[-60,-90,-84,-44,-70,-2],[-8,-80,6,-40,-10,-4],[46,-84,58,-50,44,-2],[86,-100,128,-58,158,-6]].map(([a,b,c,d,e,g])=>limb([[a,b],[c,d],[e,g]],11,3)).join('')
 +P('M-44-396C-52-470 52-476 46-398C30-354-28-354-44-396Z')
 +eye(2,-424,16,-2,4)+eye(0,-386,12,-2,3)
 +limb([[-28,-444],[-70,-486],[-112,-482]],12,3)+limb([[28,-446],[62,-500],[60,-530]],12,3)
 +limb([[-66,-290],[-118,-226],[-36,-216]],18,9)+limb([[68,-290],[116,-232],[44,-220]],18,9)
 +P('M-44-262L48-270L54-196L-38-188Z',PAPER)
 +wire('M-18-208L-18-236M-18-236L-30-222M-18-236L-6-222',3.5)+C(-18,-244,7)+wire('M22-210L22-226M22-226L14-216M22-226L30-216',3)+C(22,-232,5)+cut('M-30-206L40-212',3,BLUE);

const filter=(id)=>`<filter id="${id}" filterUnits="userSpaceOnUse" x="-340" y="-650" width="680" height="750"><feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter>`;
for(const [k,v] of Object.entries(art))
  fs.writeFileSync(`${out}/${k}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-300 -570 600 590"><defs>${filter('brush')}</defs><g filter="url(#brush)">${v}</g></svg>\n`);

const meta={
 tam:['Tam, the porter',[['A','The Yoke',BLUE],['B','The Stack',PALE],['C','The Hauler',MINT]]],
 dessa:['Dessa, the trader',[['A','The Awning',BLUE],['B','The Balance',PALE],['C','The Shutter',MINT]]],
 oru:['Oru, who is waiting to be believed',[['A','The Grower',BLUE],['B','The Two Absences',null],['C','The Root Coat',BLUE]]],
};
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900},deviceScaleFactor:2});
 for(const [who,[title,opts]] of Object.entries(meta)){
  const cols=opts.map(([l,name,acc])=>{const inner=art[`${who}-${l.toLowerCase()}`];
   const svg=(w,h,extra='',g=inner)=>`<svg width="${w}" height="${h}" viewBox="-300 -570 600 590" ${extra}>${g}</svg>`;
   return `<div class="col"><h2>${l}. ${name}</h2><div class="main">${svg(470,462,'',`<g filter="url(#b)">${inner}</g>`)}</div>
   <div class="small"><div class="halo">${svg(170,167,'style="filter:drop-shadow(0 0 3px '+MINT+')"')}</div><div class="shadow">${svg(170,167,'style="filter:brightness(0)"')}</div></div>
   <div class="sw">${[INK,PAPER,acc].filter(Boolean).map(c=>`<i style="background:${c}"></i><span>${c.toUpperCase()}</span>`).join('')}</div></div>`}).join('');
  await p.setContent(`<style>body{margin:0;background:#e2e1dc;font:16px sans-serif;color:#111;padding:24px;width:1452px}h1{margin:0 0 8px;font-size:28px}h2{font-size:20px;margin:8px 0}.row{display:flex;gap:18px}.col{width:472px}.small{display:flex;gap:12px}.small div{width:230px;display:flex;justify-content:center;padding:8px 0}.halo{background:radial-gradient(closest-side,#3a6a74,#08111a)}.shadow{background:#ECEAE4}.sw{display:flex;align-items:center;gap:6px;margin-top:10px;font-size:13px}.sw i{width:26px;height:26px;border:1px solid #111}.sw span{margin-right:10px}p{margin:10px 0 0;font-size:14px}</style><svg width="0" height="0"><defs>${filter('b')}</defs></svg><h1>${title}: three concepts</h1><div class="row">${cols}</div><p>Under each: the figure on the game's dark ground at portrait size, then its flat silhouette, then its palette.</p>`);
  await p.screenshot({path:`${out}/sheet-${who}.png`,fullPage:true});
 }
 await b.close();})();
