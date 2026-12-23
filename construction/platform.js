(() => {
const catalog=window.PLATFORM_CATALOG;
const runtime=window.PlatformRuntime;
const localFile=location.protocol==='file:', expectedOrigin=localFile?'null':location.origin;
const configs={
 sacc:{title:'SACC · 阶段协作学习',description:'脚本回放用于观察工序交接。独立测试结果记录每个回合的终点指标。',url:'modules/sacc/index.html?lang=zh&scene=cross5&replay=script&cell=0&step=12',guide:'工序交接',detail:'观察 Cross-5 施工格。第 12 步仍有分支在作业，到第 17 步，两条分支都完成，工序 1b 可以开始。',action:'定位第 17 步'},
 rhappo:{title:'R-HAPPO · 序贯策略优化',description:'左图考虑全部已更新的智能体，右图保留依赖树上与目标节点有关的祖先。',url:'modules/rhappo/index.html',guide:'依赖关系',detail:'平衡树中，节点 8 只需考虑 0、1、4 三个节点。切到链式结构，对照保留项的变化。',action:'对照链式结构'},
 cash:{title:'CASH · 动态施工调度',description:'调度器根据施工与转场反馈调整派工。图中区域内的蛇形轨迹用来说明覆盖过程。',url:'modules/cash/index.html',guide:'返工反馈',detail:'找到需要补作的位置，再看其他区域是否还在施工。累计补作时间和整批工期的增加量可以不同。',action:'定位下一次返工'}
};
let pendingJump='';
function guideFor(key, s){
 const c=configs[key];
 let title=c.guide, text=c.detail, label=c.action, action='example';
 if(key==='sacc'){
  if(s?.evidence_kind==='paper_evaluation'){
    title='独立测试';text='切换训练种子和测试起点，查看单次结果。下方表格给出同一场景中各方法的汇总。';label='回到交接示例';action='start';
  }else if(s?.scene==='cross5' && s.cell===0 && s.position>=17){
    title='分支汇合';text='第 17 步，两个前序分支都已完成，工序 1b 可以开始。切回第 12 步对照等待状态。';label='回到第 12 步';action='start';
  }
 }else if(key==='rhappo'){
  if(s?.tab==='tab-results'||s?.tab==='tab-mechanism'){
    title=s.tab==='tab-results'?'实验对照':'方差分析';
    text=s.tab==='tab-results'?'在同顺序消融实验中，两种方法使用相同的拓扑更新顺序。重点观察筛选前序项对胜率的影响。':'调整无关比率数量，观察完整乘积与保留祖先项时的波动差异。';
    label='回到平衡树';action='start';
  }else if(s?.structure==='chain'){
    text='链式结构中，目标节点的所有前序节点都是祖先，因此两侧保留的项数相同。';label='对照平衡树';action='start';
  }else if(s?.structure==='star'){
    text='星形结构中，其他节点都直接依赖根节点。选中叶节点，右侧只保留根节点。';
  }
 }
 for(const [id,str] of [['guide-title',title],['guide-text',text],['jump',label]])if($(id).textContent!==str)$(id).textContent=str;
 $('jump').dataset.action=action;
 const canPlay=s && !(key==='sacc' && s.view!=='walk' || key==='rhappo' && s.tab!=='tab-method');
 const control=$('pause');
 control.disabled=!canPlay;
 control.hidden=!!s && !canPlay;
 const caption=s?.playing?'暂停':'播放';
 if(control.querySelector('span').textContent!==caption){
   control.querySelector('span').textContent=caption;
   control.querySelector('use').setAttribute('href',s?.playing?'#ic-pause':'#ic-play');
 }
}
const taskLabels={sacc:'虚拟施工场景中的角色进度表征与自适应协作策略',rhappo:'面向多智能体协作的策略优化方法支撑',cash:'工序与共享资源约束下的动态任务分配与反馈调度'};
const relatedCases={sacc:'tianchan',rhappo:'tianchan',cash:'tianchan'};
let current='engineering',pendingCapture=false;
const frames={},states={};
const $=id=>document.getElementById(id);
function send(key,command,extra={}){frames[key]?.contentWindow.postMessage({protocol:'thesis-platform',version:1,module:key,command,...extra},localFile?'*':location.origin)}
function select(key,jump="",push=false){
 if(!Object.hasOwn(configs,key)&&!['engineering','overview','evidence','field'].includes(key))key='engineering';
 current=key;pendingCapture=false;pendingJump=jump;
 $('module-detail').hidden=true;$('brief').setAttribute('aria-expanded','false');
 document.title=(configs[key]?.title||{engineering:'工程概况',overview:'研究总览',evidence:'数据与记录',field:'现场演示'}[key])+' | 多机器人协作与调度原型系统';
$('capture-status').textContent='';
 if(key!=='field')window.pauseFieldMedia?.();
 for(const [k,f] of Object.entries(frames)){f.hidden=k!==key;send(k,'visibility',{active:k===key});}
 for(const id of ['engineering','overview','evidence','field'])$(id).hidden=key!==id;
 $('module-page').hidden=!configs[key];
 document.querySelectorAll('.nav [data-page]').forEach(b=>{if(b.dataset.page===key)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 const nav=document.querySelector('.nav'),tab=nav.querySelector('[aria-current=page]');
 if(nav.scrollWidth>nav.clientWidth)nav.scrollLeft=tab.offsetLeft-nav.offsetLeft-(nav.clientWidth-tab.offsetWidth)/2;
 if(configs[key]){
   $('module-page').dataset.module=key;
   window.PaperLinks.render($('module-publication'),key);
   $('jump').disabled=!states[key];$('capture').disabled=!states[key];
   guideFor(key,states[key]);
   const c=configs[key];$('module-title').textContent=c.title;$('module-description').textContent=c.description;
   $('module-task').textContent=taskLabels[key];$('related-field').dataset.fieldCase=relatedCases[key];
   $('standalone').href=c.url;
   $('state-summary').textContent='正在读取模块状态';
   if(!frames[key]){const f=document.createElement('iframe');f.title=c.title;f.src=c.url;f.dataset.module=key;f.addEventListener('load',()=>send(key,'visibility',{active:current===key}));frames[key]=f;$('frames').append(f);}
   frames[key].hidden=false;if(states[key])showState(states[key]);
 }
 if(key==='evidence')loadRuns();
 if(key==='field')window.ensureFieldMedia?.();
 if(pendingJump&&states[key])runJump();
 if(location.hash!=='#'+key)history[push?'pushState':'replaceState'](null,'','#'+key);
 window.scrollTo({top:0});
}
function runJump(){
 const action=pendingJump;pendingJump='';
 send(current,'guided-view',{action});
}
function showState(s){
 $('jump').disabled=false;$('capture').disabled=false;
 guideFor(s.module,s);
 let msg;
 if(s.module==='cash')msg='工程仿真回放 · '+s.applied_regions.length+' 个区域 · 已完成 '+s.completed+' 道工序'+
   (s.parameters?' · 返工触发 '+Math.round(s.parameters.rework_probability*100)+'% · 追加作业 '+Number(s.elapsed_rework_min).toFixed(2)+' min':'');
 else if(s.module==='sacc')msg=s.evidence_kind==='paper_evaluation'?'论文实测记录 · '+s.scene+' · '+s.method+' · 种子 '+s.training_seed+' · 起点 '+(s.episode+1):'DRAMA 工序回放 · '+s.scene+' · 第 '+s.position+' 个环境步';
 else msg=s.evidence_kind==='paper_aggregate'?'论文实验汇总 · '+({primary:'主任务',order:'同顺序消融',composition:'优化器组合',graph:'依赖结构',smac:'其他场景',mujoco:'连续控制'}[s.result]||s.result):'策略更新机制演示 · '+s.full+' 个前序校正项，保留 '+s.retained+' 个';
 $('state-summary').textContent=msg;
}
function download(name,value){const u=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
window.addEventListener('message',e=>{
 const m=e.data;if(e.origin!==expectedOrigin||!m||m.protocol!=='thesis-platform'||m.version!==1||!frames[m.module]||e.source!==frames[m.module].contentWindow)return;
 states[m.module]=m.payload;
 if(m.event==='ready')send(m.module,'visibility',{active:current===m.module});
 if(m.module===current){showState(m.payload);if(pendingJump)runJump();if(pendingCapture&&m.event==='snapshot'){pendingCapture=false;download('展示状态-'+current+'-'+new Date().toISOString().replaceAll(':','-')+'.json',{schema_version:1,source:catalog.sources[current],...m.payload});$('capture-status').textContent='展示状态已导出';}}
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(!b)return;select(b.dataset.page,b.dataset.jump||'',true);if(b.dataset.fieldCase)window.showFieldCase?.(b.dataset.fieldCase);});
window.addEventListener('hashchange',()=>{
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 select(location.hash.slice(1));
});
$('brief').onclick=()=>{$('module-detail').hidden=!$('module-detail').hidden;$('brief').setAttribute('aria-expanded',!$('module-detail').hidden);};
$('jump').onclick=()=>send(current,'guided-view',{action:$('jump').dataset.action});
$('pause').onclick=()=>send(current,'toggle-play');
$('capture').onclick=()=>{pendingCapture=true;send(current,'snapshot');$('capture-status').textContent='正在保存';setTimeout(()=>{if(pendingCapture){pendingCapture=false;$('capture-status').textContent='模块尚未准备好，请稍后重试';}},2500)};
$('download-catalog').onclick=()=>download('系统来源索引.json',catalog);
$('run-count').textContent=catalog.sacc_scenes.reduce((a,s)=>a+s.runs,0);
$('episode-count').textContent=catalog.sacc_scenes.reduce((a,s)=>a+s.episodes,0).toLocaleString('zh-CN');
 $('version').textContent='算法模块最近导入 '+new Date(catalog.imported_at).toLocaleString('zh-CN')+'。CASH：'+catalog.sources.cash.edition+'。工程影像更新于 '+window.ENGINEERING_DATA.date+'。各模块导入时间与来源哈希已写入索引。';
async function loadRuns(){
 $('runs').replaceChildren();
 if(!await runtime.health()){$('runs-status').textContent=runtime.unavailableMessage;return;}
 try{const r=await fetch(runtime.apiUrl('runs'));if(!r.ok)throw Error('service');const data=await r.json();$('runs-status').textContent=data.runs.length?'最近 '+data.runs.length+' 次模拟运行，完整数据保存在计算服务的运行目录中。':'尚未生成新的回放。在 CASH 页面选择区域并应用后，此处会出现运行记录。';
 for(const run of data.runs){
   const row=document.createElement('article');row.className='run-record';
   const title=document.createElement('strong');title.textContent=run.regions.join('、')+' · '+run.work_operations+' 道工序完成';
   const info=document.createElement('p');info.textContent=new Date(run.created_at).toLocaleString('zh-CN')+' · '+run.run_id;row.append(title,info);
   if(run.parameters){const p=run.parameters,details=document.createElement('p');details.textContent='种子 '+p.seed+' · 返工触发 '+Math.round(p.rework_probability*100)+'% · 整平倍率 '+p.leveling_factor;row.append(details);}
   if(run.comparison){const c=run.comparison,metrics=document.createElement('p');metrics.textContent='模拟完工 '+Number(run.work_end).toFixed(2)+' min · 无返工对照 '+Number(c.baseline_work_end).toFixed(2)+' min · 工期变化 '+(c.work_end_change>=0?'+':'')+Number(c.work_end_change).toFixed(2)+' min · 追加作业合计 '+Number(c.extra_work_min).toFixed(2)+' min';row.append(metrics);}
   $('runs').append(row);
 }
 }catch{$('runs-status').textContent='当前使用静态展示，运行记录可通过本机平台服务查看。';}
}
$('refresh-runs').onclick=loadRuns;
runtime.health().then(h=>{$('connection').textContent=h?.cash_runtime_available?'计算服务已就绪':'静态展示已就绪'});
select(location.hash.slice(1)||'engineering');
})();
