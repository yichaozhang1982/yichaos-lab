'use strict';
const $ = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
const sceneNames = {easy:'Easy', hard:'Hard', large:'Large', cross5:'Cross-5'};
const methodNames = {sacc:'SACC (Full)',qmix:'QMIX',vdn:'VDN',mappo:'MAPPO',ippo:'IPPO',happo:'HAPPO',mahrm:'MAHRM · DRAMA',all_off:'All-off',team_rm:'Team-RM'};
const methodOrder = Object.keys(methodNames);
const colors=['#ffb459','#62b9ff','#b89aff','#ff8d78','#7ce0c9'];
const operations=['Distribute','Vibrate','Level','Cover'], operationsZh=['布料','振捣','整平','覆膜'];
const sourceRoot='https://github.com/Parad1se-one/sacc-drama/blob/af5bc3ccb8f2a01e8fdf6d26bb54705112c4779c/reproducibility/';
let lang=query.get('lang')==='zh'?'zh':'en';
const t=(en,zh)=>lang==='zh'?zh:en;
let key=Object.hasOwn(SCENES,query.get('scene'))?query.get('scene'):'easy';
let region='*', focusRobot=-1;
let mode='walk', tick=0, selected=0, method='sacc', seed='42', episode=0, speed=1, playing=false;
let tourTime=null, lastTime=0, nextTick=0, lastTourShot=-1, hitCells=[];
const speedList=[1,2,4,.5];
const percent=v=>(100*v).toFixed(1)+'%';
const trace = globalThis.CROSS5_POLICY;
const policyScene = trace ? {...SCENES.cross5, frames:trace.frames, trace} : null;
if (trace && (JSON.stringify(trace.nodes)!==JSON.stringify(policyScene.nodes) ||
    JSON.stringify(trace.cells)!==JSON.stringify(policyScene.cells))) {
  throw new Error('Trace and Cross-5 layout disagree');
}
let replay = query.get('replay')==='script' ? 'script' : 'model';
const scenario=()=> key==='cross5' && replay==='model' && policyScene ? policyScene : SCENES[key];
const total=s=>s.cells.length*s.nodes.length;
const namesFor=s=>s.nodes.map((n,i)=>key==='cross5'?n.replace(/^n/,''):t(operations[i],operationsZh[i]));
const roleName=r=>key==='cross5'?t('Role ','工种 ')+(r+1):t(operations[r],operationsZh[r]);
const currentRecord=()=>scenario().runs[method][seed];
const means=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
const sd=xs=>{const m=means(xs);return Math.sqrt(xs.reduce((a,b)=>a+(b-m)**2,0)/(xs.length-1))};
const choose=(arr,value)=>arr.map(([v,name])=>'<option value="'+v+'"'+(String(v)===String(value)?' selected':'')+'>'+name+'</option>').join('');
const optionList=(arr,selected)=>choose(arr.map(v=>[v,v]),selected);
const counts=new Map();
for (const s of [...Object.values(SCENES), ...(policyScene ? [policyScene] : [])]){
  let masks=Array(s.cells.length).fill(0);
  counts.set(s,s.frames.map(f=>{masks=[...masks];f.e.forEach(([,c,n])=>masks[c]|=1<<n);return masks}));
}
function states(){return counts.get(scenario())[tick]}
function bitCount(v){let n=0;for(;v;v&=v-1)n++;return n}
function bitState(n,mask,s){
  if(mask&(1<<n))return 'done';
  return s.edges.every(([a,b])=>b!==n||(mask&(1<<a)))?'ready':'locked';
}
function staticText(){
  document.documentElement.lang=lang==='zh'?'zh-CN':'en';
  document.querySelectorAll('[data-en]').forEach(el=>el.textContent=el.dataset[lang]);
  $('lang').textContent=t('中文','English');$('tour').textContent=t('▶  Guided tour','▶  自动导览');
  $('time').setAttribute('aria-label',t('Simulation step','模拟步数'));
  $('prev').setAttribute('aria-label',t('Previous step','上一步'));$('next').setAttribute('aria-label',t('Next step','下一步'));
  $('speed').setAttribute('aria-label',t('Change playback speed','更换播放速度'));
}
function changeScenario(k){
  key=k;tick=0;selected=0;region='*';focusRobot=-1;episode=0;method='sacc';seed=Object.keys(scenario().runs.sacc)[0];stopPlay();
}
function setMode(v){mode=v;stopPlay()}
function stopPlay(){playing=false;nextTick=0}
function stopTour(){tourTime=null;lastTourShot=-1;$('caption').hidden=true}
function controls(){
  const s=scenario(), walk=mode==='walk';
  $('scenarios').innerHTML=Object.entries(sceneNames).map(([k,n])=>'<button data-key="'+k+'" class="'+(k===key?'active':'')+'" aria-pressed="'+(k===key)+'">'+n+'</button>').join('');
  $('sceneMeta').textContent=s.n+' × '+s.n+'   ·   '+s.roles.length+t(' robots',' 台机器人')+'   ·   '+s.cells.length+t(' work cells',' 个施工格');
  $('planTitle').textContent=sceneNames[key]+(walk?t(' worksite',' 施工场地'):t(' test start',' 测试起点'));
  $('replaySource').hidden=!(policyScene && walk && key==='cross5');
  $('sourceChoice').value=s.trace?'model':'script';
  $('traceDetail').textContent=s.trace
    ? t('Full · training seed 42 · test start 1 · T = 0.35', 'Full · 训练种子 42 · 测试起点 1 · T = 0.35') +
      ' · '+s.trace.episode.steps+t(' steps',' 步')+' · '+(s.trace.episode.success?t('Site complete','全场完工'):t('Step cap reached','达到步数上限'))
    : t('Fixed starting positions', '固定起点');
  $('planMode').textContent=walk && s.trace ? t('Learned-policy replay','SACC 模型实跑') : walk?t('Scripted DRAMA replay','DRAMA 脚本回放'):t('Recorded starting positions','实测回合起点');
  $('workflow').hidden=!walk;$('results').hidden=walk;
  $('controls').hidden=!walk;$('readControls').hidden=walk;
  for(const [id,m] of [['walkTab','walk'],['evalTab','eval']]){
    $(id).classList.toggle('active',m===mode);$(id).setAttribute('aria-pressed',String(m===mode));
  }
  $('mapKey').innerHTML=[['#dab97c',t('Work cell','施工格')],['#fff9db',t('Selected','白框选中格')+'<b data-selected-cell></b>'],['#76878e',t('Obstacle','障碍物')],['#6cbe96',t('Complete','已完工')]].filter((_,i)=>!(i===2&&!s.blocks.length)&&!([1,3].includes(i)&&!walk)).map(([c,n])=>'<span><i style="--c:'+c+'"></i>'+n+'</span>').join('');
  if(walk && s.trace){
    const trail=document.createElement('span');trail.id='trailKey';$('mapKey').append(trail);
  }
  if(!walk){
    $('method').innerHTML=choose(methodOrder.filter(k=>s.runs[k]).map(k=>[k,methodNames[k]]),method);
    $('seed').innerHTML=optionList(Object.keys(s.runs[method]),seed);
    $('episode').innerHTML=choose(s.starts.map((_,i)=>[i,i+1]),episode);
  }
}
function updateStep(){
  const s=scenario();
  $('play').textContent=playing?t('Pause','暂停'):tick===s.frames.length-1?t('Replay','重播'):t('Play','播放');
  $('speed').textContent=speed+'×';$('prev').disabled=tick===0;$('next').disabled=tick===s.frames.length-1;
  $('time').max=s.frames.length-1;$('time').value=tick;$('frame').textContent=tick+' / '+(s.frames.length-1);
  if(mode==='walk'){
    renderSchedule();
  } else {
    const run=currentRecord(),[c,ok,steps]=run.outcomes[episode];
    $('inspector').innerHTML='<h3>'+t('Recorded test episode','真实测试回合')+'</h3><p class="panel-tip">'+methodNames[method]+' · '+t('Training seed ','训练种子 ')+seed+' · '+t('Start ','起点 ')+(episode+1)+'/100</p><div class="facts"><div><strong>'+percent(c)+'</strong><small>Completion</small></div><div><strong>'+ (ok?t('Yes','是'):t('No','否'))+'</strong><small>Success</small></div><div><strong>'+steps+'</strong><small>'+t('Steps','步数')+'</small></div></div><p>'+t('The map shows the shared initial configuration for this episode. The metrics are its recorded final outcomes.','地图显示该回合各方法共用的初始位置。指标来自该策略在此次测试结束时的原始记录。')+'</p><p class="panel-tip">'+t('Episode cap: ','步数上限：')+s.cap+'</p><a target="_blank" rel="noopener" href="'+sourceRoot+run.source+'">'+t('Open raw run record','查看原始回合记录')+'</a>';
    if(policyScene && key==='cross5' && method==='sacc' && seed==='42' && episode===0){
      const link=document.createElement('button');link.className='subtle';
      link.textContent=t('Watch policy replay','查看本局模型回放');
      link.onclick=()=>{cancelInteraction();replay='model';tick=0;setMode('walk');refresh()};
      $('inspector').append(document.createElement('br'),link);
    }
  }
  drawMap();
}
function resultTable(){
  const s=scenario(),num=Object.keys(s.runs.sacc).length;
  $('resultLead').textContent=t('Mean ± sample SD across '+num+' independent training seeds. Each policy was evaluated on the same 100 starts within this scenario.','按 '+num+' 个独立训练种子报告均值与样本标准差。各策略在该场景使用同一组 100 个测试起点。');
  const policyRule=(key==='easy'||key==='hard')?t('Actors use T = 0.35. QMIX, VDN and the fixed-role MAHRM adaptation act greedily.','Actor 采用 T = 0.35；QMIX、VDN 和固定工种适配的 MAHRM 采用贪心动作。'):t('Actors use T = 0.35. All-off removes actor and critic progress inputs and structured rewards.','Actor 采用 T = 0.35。All-off 关闭 actor 和 critic 的进度输入及结构化奖励。');
  $('resultNote').textContent=policyRule+' '+t('Completion counts finished stage instances. Success requires the entire worksite to finish within the cap.','Completion 为完成工序占比；Success 要求在步数上限内完成全部工序。');
  $('tableBody').innerHTML=methodOrder.filter(k=>s.runs[k]).map(k=>{
    const rows=Object.values(s.runs[k]).map(run=>[0,1].map(col=>means(run.outcomes.map(v=>v[col]))));
    const vals=[0,1].map(col=>{const points=rows.map(v=>v[col]);return '<td>'+percent(means(points))+' <span class="sd">± '+percent(sd(points))+'</span></td>'});
    return '<tr class="'+(k==='sacc'?'full':'')+'"><td>'+methodNames[k]+'</td>'+vals.join('')+'</tr>';
  }).join('');
}
function refresh(){staticText();controls();resultTable();updateStep()}
const canvas=$('map'), ctx=canvas.getContext('2d');
function polygon(points,fill,stroke,width=1){
  ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
}
function drawMap(blend=0){
  const s=scenario(),dpr=Math.min(window.devicePixelRatio||1,2);
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const n=s.n,half=Math.min((w-45)/(2*n+1),(h-35)/(n*.91+1)), rise=half*.455, depth=Math.max(3,half*.14);
  const bottom=(h+n*2*rise)/2+4;
  const xy=(x,y)=>[w/2+(x-y)*half, bottom-(x+y)*rise];
  const coord=(x,y)=>x+','+y;
  const cells=new Map(s.cells.map((p,i)=>[p.toString(),i])), obstacles=new Set(s.blocks.map(p=>p.toString()));
  const masks=states(), f=s.frames[tick],fNext=s.frames[Math.min(tick+1,s.frames.length-1)];
  const ps=mode==='eval'?s.starts[episode]:f.p.map(([x,y],i)=>[x+(fNext.p[i][0]-x)*blend,y+(fNext.p[i][1]-y)*blend]);
  const tile=(x,y,z=0)=>[[x,y],[x+1,y],[x+1,y+1],[x,y+1]].map(p=>{const [px,py]=xy(...p);return [px,py-z]});
  function block(shape,d,face,side1,side2,edge){
    const [p,q,,u]=shape;
    const lower=([x,y])=>[x,y+d];
    polygon([p,q,lower(q),lower(p)],side1);polygon([p,u,lower(u),lower(p)],side2);
    polygon(shape,face,edge,.95);
  }
  const board=[[0,0],[n,0],[n,n],[0,n]].map(p=>xy(...p));
  ctx.save();ctx.shadowColor='#051518';ctx.shadowBlur=15;ctx.shadowOffsetY=9;polygon(board,'#183f42');ctx.restore();
  block(board,depth+3,'#315858','#223f41','#192f31','#507270');
  hitCells=[];
  function workCell(x,y){
    const idx=cells.get(coord(x,y)),isCell=idx!==undefined,ob=obstacles.has(coord(x,y));
    const bits=isCell&&mode==='walk'?bitCount(masks[idx]):0;
    const color=isCell?(bits===s.nodes.length?'#81cda8':bits?'#a5c7a0':'#e6c990'):(x+y)%2?'#5c7975':'#607e78';
    const shape=tile(x,y);
    polygon(shape,color,'#395c58');
    if(isCell){
      const [mx,my]=xy(x+.5,y+.5);
      ctx.save();ctx.translate(mx,my);ctx.scale(1,.47);ctx.rotate(-Math.PI/4);ctx.strokeStyle='#997b4f';ctx.lineWidth=.9;
      for(let z=-1;z<=1;z++) {ctx.beginPath();ctx.moveTo(z*half*.20-half*.17,-half*.26);ctx.lineTo(z*half*.20+half*.17,half*.26);ctx.stroke()} ctx.restore();
      if(mode==='walk'&&region!=='*'&&!s.regions[region].some(p=>p[0]===x&&p[1]===y)) polygon(shape,'rgba(28,54,50,.48)');
      if(mode==='walk'&&focusRobot>=0&&s.nodes.some((_,node)=>s.nodeRoles[node]===s.roles[focusRobot]&&bitState(node,masks[idx],s)==='ready')) polygon(shape,'rgba(255,255,255,.13)',colors[s.roles[focusRobot]],3);
      if(mode==='walk'&&idx===selected){polygon(tile(x,y),'rgba(255,245,220,.12)','#fbfcdf',2.5)}
      hitCells.push({idx,mx,my,half,rise});
    }
  }
  for(let layer=2*n-2;layer>=0;layer--)for(let x=0;x<n;x++){const y=layer-x;if(y>=0&&y<n)workCell(x,y)}
  if(mode==='walk' && s.trace && focusRobot>=0 && tick>0){
    ctx.save();ctx.strokeStyle=colors[s.roles[focusRobot]];ctx.lineWidth=2.8;ctx.lineJoin='round';ctx.beginPath();
    const first=Math.max(0,tick-15);
    for(let at=first;at<=tick;at++){
      const [x,y]=s.frames[at].p[focusRobot], [px,py]=xy(x+.5,y+.5);
      if(at===first)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.stroke();ctx.restore();
  }
  const objects=[...s.blocks.map(p=>({p,ob:true})),...ps.map((p,i)=>({p,i}))].sort((a,b)=>(b.p[0]+b.p[1])-(a.p[0]+a.p[1]));
  for(const o of objects){
    const [x,y]=o.p;
    if(o.ob){block(tile(x,y,depth*1.9),depth*1.9,'#899593','#627271','#485b5c','#a1aeaa');continue}
    const [px,py]=xy(x+.5,y+.5),r=s.roles[o.i],sz=Math.min(23,half*.61);
    ctx.save();ctx.translate(px,py);ctx.scale(sz/20,sz/20);
    if(mode==='walk'&&(o.i===focusRobot||f.e.some(([i,c])=>i===o.i&&c===selected))){
      ctx.beginPath();ctx.ellipse(0,2,21,11,0,0,Math.PI*2);ctx.strokeStyle='#fff4bc';ctx.lineWidth=2.4;ctx.stroke();
    }
    ctx.fillStyle='#0c292f67';ctx.beginPath();ctx.ellipse(1,3,18,7,0,0,Math.PI*2);ctx.fill();
    // Tracked chassis and a role-coloured upper deck stay legible at grid scale.
    for(const offset of [-7,6]){
      ctx.beginPath();ctx.roundRect(-13,offset-4,26,7,3);ctx.fillStyle='#243b42';ctx.fill();ctx.strokeStyle='#162e32';ctx.lineWidth=1;ctx.stroke();
      ctx.strokeStyle='#90a39c';for(let z=-9;z<=9;z+=6){ctx.beginPath();ctx.moveTo(z,offset-2);ctx.lineTo(z+2,offset+1);ctx.stroke()}
    }
    block([[0,4],[13,-2],[1,-9],[-13,-3]],4,colors[r],'#4b5650','#354d4c','#263e3c');
    ctx.beginPath();ctx.roundRect(-9,-17,18,15,4);ctx.fillStyle=colors[r];ctx.fill();ctx.strokeStyle='#293c3c';ctx.lineWidth=1.4;ctx.stroke();
    ctx.fillStyle='#142a32';ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.fillText('R'+(o.i+1),0,-6);ctx.restore();
  }
  ctx.font='11px ui-monospace, monospace';ctx.fillStyle='#c3d6ca';ctx.textAlign='center';
  for(const [x,y,label] of [[n+.02,0,'x'],[0,n+.02,'y'],[0,0,'0,0']]){
    const [px,py]=xy(x,y);ctx.fillText(label,px,py+depth+12)
  }
}
const shots=[
 {key:'easy',len:12,start:0,end:7,en:'Follow the selected cell. Its four stages run from distribution to covering. When robot one distributes material, vibration becomes available on that cell.',zh:'先看白框中的施工格。它依次经过布料、振捣、整平和覆膜。R1 完成布料后，该格的振捣工序就可开工。'},
 {key:'easy',len:11,start:7,end:17,en:'The map and schedule share one clock. Blue marks motion, orange marks work, and gray marks waiting. At step seventeen, robot two finishes vibrating this cell.',zh:'地图和调度时间轴共用同一时钟。蓝色表示移动，橙色表示作业，灰色表示等待。第 17 步，R2 完成该格的振捣。'},
 {key:'hard',len:10,start:6,end:9,en:'Different cells can progress together. At step nine on Hard, one robot distributes material while another vibrates a different cell.',zh:'不同施工格可以并行推进。Hard 的第 9 步，一台机器人布料，另一台同时在不同的格子振捣。'},
 {key:'large',len:10,start:0,end:4,en:'Large has two robots for each role. At step four, the two distribution robots finish their work on separate cells.',zh:'Large 每个工种都有两台机器人。第 4 步，两台布料机器人在两个不同的施工格同时完成布料。'},
 {key:'cross5',len:10,start:3,end:12,en:'Cross has a fork. Stage one A releases two branches. When stage two A finishes, the join still has to wait for stage three.',zh:'Cross 的 1a 完成后，分出 2a 和 3 两支。第 12 步，2a 已经完成，1b 仍须等另一支。'},
 {key:'cross5',len:10,start:12,end:17,en:'At step seventeen, robot three completes the second branch on the selected cell. Both prerequisites now hold, so role one can return.',zh:'第 17 步，R3 完成选中格的另一支。两个前置工序都已完成，工种 1 可以回来执行 1b。'},
 {key:'hard',mode:'eval',len:10,en:'The walkthrough uses scripted actions in DRAMA. Test results come from the trained policies. Here you can inspect the starting positions and final outcome of each recorded episode.',zh:'工序回放采用 DRAMA 中的脚本动作。实测结果来自训练策略，可以逐局查看测试起点以及最终完成情况。'},
 {key:'cross5',mode:'eval',len:11,en:'On Cross, whole-task success averaged fifty-nine point three percent for Full and twenty-four point seven percent for all-off at the same temperature, across three training seeds.',zh:'Cross 的三个训练种子在相同温度下，Full 的整场成功率均值为 59.3%，all-off 为 24.7%。'}
];
function renderTour(seconds){
  let time=seconds,idx=0;
  while(idx<shots.length&&time>=shots[idx].len){time-=shots[idx++].len}
  if(idx===shots.length){stopTour();stopPlay();updateStep();return false}
  const shot=shots[idx],s=SCENES[shot.key],changed=lastTourShot!==idx;
  if(changed){replay='script';changeScenario(shot.key);mode=shot.mode||'walk';lastTourShot=idx;controls();resultTable()}
  $('caption').hidden=false;$('caption').querySelector('span').textContent=shot[lang];
  if(mode==='walk'){
    const fraction=Math.max(0,Math.min(1,(time-1)/(shot.len-4)));
    const continuous=shot.start+fraction*(shot.end-shot.start);
    const next=Math.floor(continuous);
    if(next!==tick||changed){tick=next;updateStep()}
    drawMap(continuous-tick);
  }else if(changed){updateStep();if(idx===shots.length-1){
    const box=document.createElement('div');box.className='tour-results';box.innerHTML='<div class="subhead">'+t('Success across three training seeds','三个训练种子的平均 Success')+'</div>'+Object.entries(s.runs).map(([k,r])=>{const v=means(Object.values(r).map(run=>means(run.outcomes.map(ep=>ep[1]))));return '<div class="node-row"><span>'+methodNames[k]+'</span><strong>'+percent(v)+'</strong></div>'}).join('');$('inspector').append(box);
  }}
  return true;
}
function cancelInteraction(){stopTour();stopPlay()}
$('scenarios').onclick=e=>{const k=e.target.closest('[data-key]')?.dataset.key;if(k){cancelInteraction();replay='model';changeScenario(k);refresh()}};
$('sourceChoice').onchange=e=>{cancelInteraction();replay=e.target.value;tick=0;refresh()};
$('walkTab').onclick=()=>{cancelInteraction();setMode('walk');refresh()};
$('evalTab').onclick=()=>{cancelInteraction();setMode('eval');refresh()};
$('lang').onclick=()=>{lang=lang==='en'?'zh':'en';refresh();if(lastTourShot>=0)$('caption').querySelector('span').textContent=shots[lastTourShot][lang]};
$('tour').onclick=()=>{stopPlay();lastTourShot=-1;tourTime=performance.now();renderTour(0);$('caption').scrollIntoView({block:'nearest'})};
$('endTour').onclick=()=>{cancelInteraction();updateStep()};
$('play').onclick=()=>{stopTour();if(tick===scenario().frames.length-1)tick=0;playing=!playing;nextTick=0;updateStep()};
$('prev').onclick=()=>{cancelInteraction();tick=Math.max(0,tick-1);updateStep()};
$('next').onclick=()=>{cancelInteraction();tick=Math.min(scenario().frames.length-1,tick+1);updateStep()};
$('speed').onclick=()=>{stopTour();speed=speedList[(speedList.indexOf(speed)+1)%speedList.length];nextTick=0;updateStep()};
$('time').oninput=e=>{cancelInteraction();tick=+e.target.value;updateStep()};
$('inspector').onclick=e=>{const btn=e.target.closest('[data-robot]');if(btn){cancelInteraction();const id=+btn.dataset.robot;focusRobot=focusRobot===id?-1:id;updateStep();$('inspector').querySelector('[data-robot="'+id+'"]').focus()}};
$('workflow').onchange=e=>{if(e.target.id==='region'){cancelInteraction();region=e.target.value;if(region!=='*'){const target=scenario().regions[region][0];selected=scenario().cells.findIndex(p=>p.toString()===target.toString())}updateStep();$('region').focus()}if(e.target.id==='cell'){cancelInteraction();selected=+e.target.value;updateStep();$('cell')?.focus()}};
$('prevEvent').onclick=()=>seekSchedule(nextCellEvent(-1));
$('nextEvent').onclick=()=>seekSchedule(nextCellEvent(1));
$('processGraph').onclick=e=>{
  const btn=e.target.closest('[data-node]');
  if(btn) seekSchedule(cellEvents(scenario(),selected).find(ev=>ev.node===+btn.dataset.node)?.step);
};
$('inspector').addEventListener('click',e=>{
  const lane=e.target.closest('[data-lane]');if(!lane)return;
  const box=lane.getBoundingClientRect(),n=scenario().frames.length-1;
  seekSchedule(Math.min(n,Math.max(1,1+Math.floor((e.clientX-box.left)/box.width*n))));
});
new ResizeObserver(()=>{if(mode==='walk')drawDependencies(scenario(),states()[selected],cellEvents(scenario(),selected))}).observe($('processGraph'));
$('method').onchange=e=>{cancelInteraction();method=e.target.value;if(!scenario().runs[method][seed])seed=Object.keys(scenario().runs[method])[0];refresh()};
$('seed').onchange=e=>{cancelInteraction();seed=e.target.value;refresh()};
$('episode').onchange=e=>{cancelInteraction();episode=+e.target.value;updateStep()};
canvas.onclick=e=>{
  if(mode!=='walk')return;
  const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  const hit=hitCells.find(h=>Math.abs(x-h.mx)/h.half+Math.abs(y-h.my)/h.rise<=1);
  if(hit){cancelInteraction();if(region!=='*'&&!scenario().regions[region].some(p=>p.toString()===scenario().cells[hit.idx].toString()))region='*';selected=hit.idx;updateStep()}
};
function animate(now){
  if(tourTime!==null){renderTour((now-tourTime)/1000)}
  else if(playing){
    const ms=440/speed;
    if(!nextTick)nextTick=now+ms;
    if(now>=nextTick){tick=Math.min(tick+1,scenario().frames.length-1);if(tick===scenario().frames.length-1)stopPlay();else nextTick=now+ms;updateStep()}
    if(playing)drawMap(Math.min(1,Math.max(0,1-(nextTick-now)/ms)));
  }
  requestAnimationFrame(animate);
}
new ResizeObserver(()=>drawMap()).observe(canvas);
// A review link may open a specific cell and simulator step directly.
function initialIndex(param, limit) {
  const value=query.get(param);
  if(!value || !/^\d+$/.test(value))return 0;
  return Math.min(Number(value),limit-1);
}
tick=initialIndex('step',scenario().frames.length);
selected=initialIndex('cell',scenario().cells.length);
refresh();requestAnimationFrame(animate);
