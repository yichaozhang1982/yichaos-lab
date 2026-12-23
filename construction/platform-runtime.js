(() => {
  const root=new URL('.',document.currentScript.src);
  const config=window.PLATFORM_CONFIG||{};
  const mode=config.apiMode||'auto';
  const base=new URL(config.apiBase||'./api/',root);
  if(!base.pathname.endsWith('/'))base.pathname+='/';
  const offline=location.protocol==='file:';
  let healthPromise;
  async function health(){
    if(offline||mode==='static')return null;
    if(!healthPromise)healthPromise=(async()=>{
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5000);
      try{
        const response=await fetch(new URL('health',base),{signal:controller.signal,cache:'no-store'});
        if(!response.ok)return null;
        const value=await response.json();
        return value.status==='ok'&&value.service==='thesis-platform'?value:null;
      }catch{return null;}finally{clearTimeout(timer);}
    })();
    return healthPromise;
  }
  window.PlatformRuntime={
    mode,root:root.href,apiUrl:name=>new URL(name,base).href,health,
    ensureApi:async()=>Boolean((await health())?.cash_runtime_available),
    unavailableMessage:offline?'当前可播放内置回放。自选区域或参数重算，请通过“启动平台.command”打开计算服务。':'当前为静态展示，可播放内置回放。自选区域或参数重算需要启用 CASH 计算服务。'
  };
})();
