/* v1 presentation bridge. It observes the displayed state and pauses hidden modules. */
(() => {
  const module = document.body.dataset.platformModule;
  const localFile = location.protocol === 'file:';
  const expectedOrigin = localFile ? 'null' : location.origin;
  if (parent !== window) {
    document.body.classList.add('platform-embedded');
    const stylesheet=document.createElement('link');stylesheet.rel='stylesheet';
    stylesheet.href='../../embedded.css';document.head.append(stylesheet);
  }
  if (parent === window && ['sacc','rhappo'].includes(module)) {
    // The standalone demo shares the public catalog, without depending on a parent frame.
    const css=document.createElement('link');
    css.rel='stylesheet';css.href='../../publications.css';document.head.append(css);
    for(const file of ['catalog.js','publications.js']){
      const script=document.createElement('script');
      script.async=false;script.src='../../'+file;document.head.append(script);
    }
  }
  let active = false;
  function snapshot() {
    const base = {module, captured_at: new Date().toISOString(), snapshot_kind: 'presentation_state'};
    if (module === 'cash') {
      const c = window.cashDisplay;
      const run = c?.data;
      const parameters = run ? Object.fromEntries(['seed','rework_probability','leveling_factor'].map(k=>[k,run.display[k]])) : null;
      const pending = {seed:Number(document.getElementById('seed')?.value),
        rework_probability:Number(document.getElementById('reworkProbability')?.value),
        leveling_factor:Number(document.getElementById('levelingFactor')?.value)};
      const elapsedExtra = run ? run.operations.filter(o=>o.kind==='WORK' && o.not_before<=c.time)
        .reduce((sum,op)=>sum+c.operationState(op,c.time).extraElapsed,0) : 0;
      const regionsEqual = c && [...c.selected].sort().join(',') === [...c.applied].sort().join(',');
      return {...base, evidence_kind:'simulation_replay', clock_unit:'minute', position:c?.time ?? 0,
        selected_regions:c?.selected ?? [], applied_regions:c?.applied ?? [],
        parameters, pending_parameters:pending,
        has_unapplied_changes:!regionsEqual || !!parameters && Object.keys(pending).some(k=>pending[k]!==parameters[k]),
        focus_robot:document.getElementById('focusRobot')?.value,
        elapsed_rework_min:elapsedExtra, work_end:run?.work_end ?? null,
        comparison:run?.comparison ?? null,
        trajectory_kind:'illustrative_coverage_with_simulated_execution',
        completed:document.getElementById('doneCount')?.textContent, playing:c?.playing ?? false};
    }
    if (module === 'sacc') {
      const evaluation = mode !== 'walk' ? scenario().runs[method][seed] : null;
      const outcome = evaluation?.outcomes[episode];
      return {...base, evidence_kind:mode === 'walk' ? (scenario().trace ? 'trained_policy_replay':'scripted_simulator_replay') : 'paper_evaluation',
        scene:key, view:mode, clock_unit:'environment_step', position:mode === 'walk' ? tick : null,
        cell:selected, method, training_seed:seed, episode, playing,
        record_path:evaluation?.source ?? null,
        metrics:outcome ? {completion:outcome[0],success:outcome[1],steps:outcome[2]} : null,
        completed:document.getElementById('completedCount')?.textContent ?? null};
    }
    return {...base, evidence_kind:document.getElementById('tab-results').getAttribute('aria-selected')==='true' ? 'paper_aggregate' : 'mechanism_demo',
      clock_unit:'policy_update_index', position:state.step, structure:state.preset,
      retained:Number(document.getElementById('kept-count').textContent),
      full:Number(document.getElementById('full-count').textContent), playing:state.playing,
      result:state.result, nuisance_count:Number(document.getElementById('nuisance-count').value),
      policy_shift:Number(document.getElementById('policy-shift').value),
      tab:document.querySelector('[role=tab][aria-selected=true]')?.id};
  }
  function send(event, payload) {
    if (parent !== window) parent.postMessage({protocol:'thesis-platform',version:1,module,event,payload}, localFile ? '*' : location.origin);
  }
  function pauseModule() {
    if (module==='sacc') {stopPlay(); if (typeof cancelInteraction==='function') cancelInteraction();}
    else if (typeof pause==='function') pause();
  }
  // Each guide operates the module's own controls, including when opened from file://.
  function guidedView(action) {
    pauseModule();
    let target;
    if (module === 'sacc') {
      replay = 'script';
      changeScenario(action === 'experiment' ? 'easy' : 'cross5');
      setMode(action === 'experiment' ? 'eval' : 'walk');
      if (mode === 'walk') tick = action === 'example' ? 17 : 12;
      refresh();
      target = mode === 'eval' ? '#results' : '.workbench';
    } else if (module === 'rhappo') {
      const results = action === 'experiment';
      document.getElementById(results ? 'tab-results' : 'tab-method').click();
      document.querySelector(results ? '[data-result="order"]' :
        action === 'example' ? '[data-preset="chain"]' : '[data-preset="tree"]').click();
      target = results ? '.results-layout' : '.workspace';
    } else if (module === 'cash') {
      document.getElementById('reworkJump').click();
      target = document.getElementById('message').hidden ? '.detail-panel' : '#message';
    }
    requestAnimationFrame(()=>{
      const item=document.querySelector(target);
      const top=item?item.getBoundingClientRect().top+window.scrollY:0;
      window.scrollTo({top:Math.max(0,top-18),behavior:'instant'});
    });
    send('state',snapshot());
  }
  window.addEventListener('message', e => {
    if (e.source!==parent || e.origin!==expectedOrigin) return;
    const m=e.data;
    if (!m || m.protocol!=='thesis-platform' || m.version!==1 || m.module!==module) return;
    if (m.command==='visibility') {active=Boolean(m.active); if(!active) pauseModule();}
    if (m.command==='pause') pauseModule();
    if (m.command==='toggle-play' && active) {
      const control=document.getElementById('play');
      if(control?.getClientRects().length)control.click();
      send('state',snapshot());
    }
    if (m.command==='guided-view' && active) guidedView(m.action);
    if (m.command==='snapshot') send('snapshot',snapshot());
    if (m.command==='visibility' || m.command==='pause') send('state', snapshot());
  });
  const report = () => {if(active) send('state', snapshot());};
  ['click','input','change'].forEach(event=>document.addEventListener(event,()=>queueMicrotask(report)));
  const watched = module==='cash' ? ['regionCount','doneCount'] : module==='sacc' ? ['frame'] : ['kept-count','full-count'];
  const observer = new MutationObserver(report);
  watched.forEach(id=>{const node=document.getElementById(id);if(node) observer.observe(node,{childList:true,subtree:true,characterData:true});});
  setInterval(()=>{if(active) send('state',snapshot());},700);
  send('ready',snapshot());
})();
