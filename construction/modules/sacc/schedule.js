/* The dependency diagram and the fleet timeline share a simulator step. */
let scheduleLayoutKey = '';
let graphNarrow = false;
const cellEventCache = new WeakMap();

function cellEvents(s, cell) {
  if (!cellEventCache.has(s)) {
    const byCell = s.cells.map(() => []);
    s.frames.forEach((frame, step) => {
      for (const [robot, cellIndex, node] of frame.e) {
        byCell[cellIndex].push({step, robot, node});
      }
    });
    cellEventCache.set(s, byCell);
  }
  return cellEventCache.get(s)[cell];
}

function cellLabel(pair) { return '(' + pair.join(', ') + ')'; }
function stepLabel(step) { return t('Step ' + step, '第 ' + step + ' 步'); }
function nextCellEvent(direction) {
  const events = cellEvents(scenario(), selected);
  if (direction > 0) return events.find(e => e.step > tick)?.step;
  return events.filter(e => e.step < tick).at(-1)?.step ?? (tick > 0 ? 0 : undefined);
}
function seekSchedule(step) {
  if (step === undefined) return;
  cancelInteraction();
  tick = step;
  updateStep();
}

function drawDependencies(s, mask, events) {
  const graph = $('processGraph');
  const width = graph.clientWidth;
  if (!width) return;
  const branch = key === 'cross5';
  graphNarrow = graph.clientWidth < 640;
  const fold = branch && graphNarrow;
  const columns = fold ? 3 : branch ? 6 : 4;
  const height = fold ? 175 : branch ? 112 : 65;
  const cardWidth = Math.min(178, width / columns * (width < 480 ? .87 : .77));
  const cardHeight = 42;
  const pitch = width / columns;
  // Each tuple describes a node in spec order. Edges always come from the simulator.
  const positions = fold
    ? [[0,54],[1,27],[1,83],[2,54],[2,148],[1,148],[0,148]]
    : branch ? [[0,56],[1,29],[1,83],[2,56],[3,56],[4,56],[5,56]]
    : [[0,32],[1,32],[2,32],[3,32]];
  const centers = positions.map(([col,y]) => [(col + .5) * pitch, y]);
  const layout = [width,height,key,lang].join('/');
  if (graph.dataset.layout !== layout) {
    graph.dataset.layout = layout;
    graph.style.height = height + 'px';
    const links = s.edges.map(([source,dest]) => {
      const [sx,sy] = centers[source], [dx,dy] = centers[dest];
      let path;
      if (sx === dx) {
        path = 'M ' + sx + ' ' + (sy + cardHeight/2) + ' V ' + (dy - cardHeight/2 - 2);
      } else {
        const sign = Math.sign(dx-sx), x1 = sx+sign*cardWidth/2, x2 = dx-sign*(cardWidth/2+2);
        const mid = (x1+x2)/2;
        path = 'M '+x1+' '+sy+' C '+mid+' '+sy+' '+mid+' '+dy+' '+x2+' '+dy;
      }
      return '<path data-edge="'+source+'-'+dest+'" d="'+path+'"/>';
    }).join('');
    const markers=['idle','met'].map(state=>'<marker id="arrow-'+state+'" viewBox="0 0 6 6" markerWidth="5" markerHeight="5" refX="5.5" refY="3" orient="auto"><path fill="'+(state==='met'?'#147264':'#82918e')+'" d="M0 0 L6 3 L0 6 Z"/></marker>').join('');
    const buttons=centers.map(([x,y],node)=>'<button class="stage" data-node="'+node+'" style="left:'+x+'px;top:'+y+'px;width:'+cardWidth+'px"><b></b><small></small></button>').join('');
    graph.innerHTML='<svg aria-hidden="true" focusable="false" viewBox="0 0 '+width+' '+height+'"><defs>'+markers+'</defs><g>'+links+'</g></svg>'+buttons;
  }
  const names = namesFor(s);
  graph.querySelectorAll('[data-edge]').forEach(path => {
    const source = +path.dataset.edge.split('-')[0];
    const met = Boolean(mask & (1 << source));
    path.setAttribute('marker-end', 'url(#arrow-'+(met?'met':'idle')+')');
    path.setAttribute('stroke',met?'#147264':'#9aa8a4');
  });
  graph.querySelectorAll('.stage').forEach((button,node) => {
    const event = events.find(e => e.node === node);
    const state = bitState(node,mask,s);
    const now = event?.step === tick;
    button.disabled = !event;
    const status = now ? t('Just finished','刚完成') : state==='done' ? t('Done','已完成') : state==='ready' ? t('Ready','可开工') : t('Waiting','待上游');
    button.className = 'stage '+state+(now?' now':'');
    const title = branch ? names[node]+' · '+roleName(s.nodeRoles[node]) : names[node];
    button.querySelector('b').textContent = title;
    button.querySelector('small').textContent = s.trace && event ? status+' · '+stepLabel(event.step) : status;
    button.title = !event ? t('This stage was not completed in this episode','本局未完成此工序') : title+' · '+t('Go to completion at step ','跳到完工步 ')+event.step+' · R'+(event.robot+1);
    button.setAttribute('aria-label',title+', '+status+'. '+button.title);
  });
}

function handoffText(s, events, mask) {
  const last = events.filter(e=>e.step<=tick).at(-1);
  const names = namesFor(s), ready = names.filter((_,i)=>bitState(i,mask,s)==='ready');
  const lead = last ? stepLabel(last.step)+' · R'+(last.robot+1)+' '+t('finished ',key==='cross5'?'完成工序 ':'完成')+names[last.node] : t('Start of the cell workflow','施工格开工');
  let detail;
  if (!ready.length) {
    detail = t('All stages on this cell are complete.','该格全部工序已完成。');
  } else if (key==='cross5' && (mask&1) && !(mask&(1<<3))) {
    const missing = [1,2].filter(i=>!(mask&(1<<i))).map(i=>names[i]);
    if (missing.length===2) detail=t('2a and 3 are available. Both must finish before 1b.','2a 和 3 都可开始；两支均完成后才解锁 1b。');
    else if (missing.length===1) detail=t('1b still needs '+missing[0]+'.','1b 仍须等 '+missing[0]+' 完成。');
    else detail=t('Both branches are complete. Role 1 can return for 1b.','两个分支均已完成，工种 1 可回来执行 1b。');
  } else {
    detail=t('Available now: '+ready.join(', ')+'.','当前可开工：'+ready.join('、')+'。');
  }
  if (s.trace && last) {
    const predecessors = s.edges.filter(([,to])=>to===last.node).map(([from])=>from);
    if (predecessors.length) {
      const released = Math.max(...events.filter(e=>predecessors.includes(e.node)).map(e=>e.step));
      detail = t('Prerequisites complete at step '+released+'; R'+(last.robot+1)+' performed this stage at step '+last.step+'. ',
                 '前置工序在第 '+released+' 步齐备，R'+(last.robot+1)+' 在第 '+last.step+' 步完成本工序。')+detail;
    }
  }
  $('handoffText').innerHTML='<strong>'+lead+'</strong><span>'+detail+'</span>';
}

function actionKind(frame, robot) {
  const a = frame.a[robot];
  if (a===undefined) return 'start';
  if (frame.s?.[robot]==='blocked') return 'blocked';
  if (a===4) return frame.e.some(([r])=>r===robot) ? 'work' : 'noeffect';
  if (a===5) return 'wait';
  return 'move';
}
function robotStatus(s, robot) {
  const f=s.frames[tick],kind=actionKind(f,robot),where=cellLabel(f.p[robot]);
  if (kind==='start') return t('Starts at ','起点 ')+where;
  if (s.trace) {
    const from = s.frames[tick-1].p[robot];
    if (kind==='move') return cellLabel(from)+' → '+where;
    if (kind==='blocked') {
      const [dx,dy]=[[0,1],[0,-1],[-1,0],[1,0]][f.a[robot]];
      return t('Blocked ','受阻 ')+where+' → '+cellLabel([from[0]+dx,from[1]+dy]);
    }
    if (kind==='wait') return t('Stayed at ','停留 ')+where;
    if (kind==='noeffect') return t('Work had no effect at ','作业未生效 ')+where;
    const event=f.e.find(([r])=>r===robot);
    return t('Finished stage ','完成工序 ')+namesFor(s)[event[2]]+' · '+where;
  }
  const [reason,goal]=f.dispatch[robot];
  if (kind==='work') {
    const ev=f.e.find(([i])=>i===robot);
    return (key==='cross5'?t('Stage ','工序 '):'')+namesFor(s)[ev[2]]+' · '+where+' '+t('finished','完工');
  }
  if (kind==='move' && goal!==null) return t('Heading to ','前往 ')+cellLabel(s.cells[goal]);
  if (kind==='move' && reason==='yield') return t('Repositioning','调整站位');
  if (kind==='move') return t('Returning to standby','前往待命位');
  if (reason==='reserved') return t('Waiting · cells claimed','等待 · 施工格已分配');
  if (reason==='no_route') return t('Waiting · route occupied','等待 · 路径受阻');
  if (reason==='standby') return t('Waiting · no available task','待命 · 暂无可做工序');
  return t('Waiting','等待');
}
function laneGradient(s,robot) {
  const colors={move:'#a7c5d3',work:'#b65c22',wait:'#e3e8e5',blocked:'#a85a70',noeffect:'#a85a70'};
  const steps=s.frames.length-1,stops=[];
  let from=0;
  for(let end=1;end<=steps;end++){
    const kind=actionKind(s.frames[end],robot);
    if(end===steps || actionKind(s.frames[end+1],robot)!==kind){
      stops.push(colors[kind]+' '+(100*from/steps)+'% '+(100*end/steps)+'%');from=end;
    }
  }
  return 'linear-gradient(90deg,'+stops.join(',')+')';
}
function buildSchedule(s) {
  const robots=s.roles.map((role,i)=>'<div class="robot-row" data-row="'+i+'"><button class="robot-name" data-robot="'+i+'"><i class="dot" style="--c:'+colors[role]+'"></i>R'+(i+1)+' <span>'+roleName(role)+'</span></button><span class="action-label"></span><div class="lane" data-lane="'+i+'" style="background-image:'+laneGradient(s,i)+'"><i></i></div></div>').join('');
  $('inspector').innerHTML='<div class="fleet-title"><h3>'+t('Robot schedule','机器人调度')+'</h3><span id="clockBadge"></span></div><div class="lane-key">'+[['move',t('Move','移动')],['work',t('Work','作业')],['wait',t('Wait','等待')],...(s.trace?[['blocked',t('Blocked / ineffective','受阻或未生效')]]:[])].map(([c,v])=>'<span class="'+c+'">'+v+'</span>').join('')+'</div><div class="fleet">'+robots+'</div><div class="scale"><span>'+stepLabel(0)+'</span><span>'+stepLabel(s.frames.length-1)+'</span></div><div class="fleet-progress"><span>'+t('Completed site operations','全场已完成工序')+'</span><b id="completedCount"></b></div><div class="progress"><b id="completionBar"></b></div>';
}
function renderSchedule() {
  const s=scenario(), events=cellEvents(s,selected), masks=states(), mask=masks[selected];
  const layout=key+'/'+lang+'/'+(s.trace?'model':'script');
  if(scheduleLayoutKey!==layout || !$('clockBadge')){
    scheduleLayoutKey=layout;buildSchedule(s);
    $('region').innerHTML=choose([['*',t('Entire site','全场')],...Object.keys(s.regions).map(k=>[k,k])],region);
    $('cell').dataset.filter='';
  }
  $('region').value=region;
  const filter=layout+'/'+region;
  if($('cell').dataset.filter!==filter){
    const area=region==='*'?s.cells:s.regions[region];
    $('cell').innerHTML=choose(s.cells.flatMap((p,i)=>area.some(q=>p.toString()===q.toString())?[[i,cellLabel(p)]]:[]),selected);
    $('cell').dataset.filter=filter;
  }
  $('cell').value=String(selected);
  $('flowHint').textContent=key==='cross5'?t('1a releases two branches. Both feed 1b, where role 1 returns.','1a 完成后分出两支；两支汇合后，工种 1 再次进场。'):t('Each cell passes through all four stages in this order.','每个施工格都按此顺序交接，不同格可以同时施工。');
  drawDependencies(s,mask,events);handoffText(s,events,mask);
  $('prevEvent').disabled=nextCellEvent(-1)===undefined;
  $('nextEvent').disabled=nextCellEvent(1)===undefined;
  const trailKey=$('trailKey');
  if(trailKey){
    trailKey.textContent=focusRobot<0?t('Select a robot to trace its path','点选机器人查看走过的路径'):
      'R'+(focusRobot+1)+' · '+t('Last 15 steps','最近 15 步的路径');
  }
  const workers=s.frames[tick].e.length;
  $('clockBadge').textContent=stepLabel(tick)+(workers>1?t(' · '+workers+' working',' · '+workers+' 台同时作业'):'');
  const selectedKey=$('mapKey').querySelector('[data-selected-cell]');
  if(selectedKey)selectedKey.textContent=' '+cellLabel(s.cells[selected]);
  $('processGraph').setAttribute('aria-label',t('Task dependencies. Select a stage to jump to its completion.', '工序依赖图。点击工序可跳到该工序完工时。'));
  const done=masks.reduce((sum,m)=>sum+bitCount(m),0);
  $('completedCount').textContent=done+' / '+total(s);$('completionBar').style.width=percent(done/total(s));
  const playhead=100*Math.max(0,tick-.5)/(s.frames.length-1)+'%';
  $('inspector').querySelectorAll('.robot-row').forEach((row,i)=>{
    const active=i===focusRobot,event=s.frames[tick].e.find(([robot])=>robot===i);
    row.classList.toggle('focused',active);
    row.classList.toggle('working',Boolean(event));row.classList.toggle('at-cell',event?.[1]===selected);
    const btn=row.querySelector('button');
    btn.setAttribute('aria-pressed',String(active));btn.title=s.trace?t('Trace the last 15 steps','查看最近 15 步的路径'):t('Highlight robot and available cells','高亮该机器人和可作业格');
    row.querySelector('.action-label').textContent=robotStatus(s,i);
    row.querySelector('.lane i').style.left=playhead;
  });
}
