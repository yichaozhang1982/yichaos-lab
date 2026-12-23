(() => {
  const data=window.ENGINEERING_DATA;
  const $=id=>document.getElementById(id);
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  const size=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.ceil(n/1024)+' KB';
  const moduleLabels={sacc:'SACC 协作学习',rhappo:'R-HAPPO 策略优化',cash:'CASH 工程调度'};
  let currentCase='tianchan', currentVideo=null, currentImages=[], imagePosition=0;
  const player=$('field-video'), dialog=$('image-viewer');

  function showVideo(id){
    const item=data.videos.find(v=>v.id===id);if(!item)return;
    player.pause();currentVideo=item;
    player.poster=item.poster;player.src=item.src;player.setAttribute('aria-label',item.title);player.load();
    $('field-video-title').textContent=item.title;
    $('field-video-description').textContent=item.description;
    $('field-video-source').textContent='来源：'+item.source_label+' · '+clock(item.duration_seconds)+' · '+size(item.size_bytes);
    $('field-video-download').href=item.src;$('field-video-download').download=item.id+'.mp4';
    $('video-kind').textContent=data.cases.find(c=>c.id===item.case).category;
    $('video-cues').innerHTML=item.cues.map(c=>'<button data-cue="'+c.time+'"><span>'+clock(c.time)+'</span>'+escape(c.label)+'</button>').join('');
    document.querySelectorAll('[data-video]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.video===id)));
    $('video-status').textContent='';
  }

  function showCase(id){
    const item=data.cases.find(c=>c.id===id);if(!item)return;
    currentCase=id;
    document.querySelectorAll('[data-field-case]').forEach(b=>{
      if(b.parentElement===$('field-case-tabs'))b.setAttribute('aria-pressed',String(b.dataset.fieldCase===id));
    });
    $('case-category').textContent=item.category;$('case-title').textContent=item.title;$('case-description').textContent=item.description;
    $('case-modules').innerHTML=item.modules.map(key=>'<button data-page="'+key+'">'+moduleLabels[key]+'</button>').join('');
    const videos=data.videos.filter(v=>v.case===id);
    $('field-video-section').hidden=!videos.length;$('field-no-video').hidden=!!videos.length;
    $('video-count').textContent=videos.length+' 段';
    $('field-video-list').innerHTML=videos.map(v=>'<button data-video="'+v.id+'" aria-pressed="false"><img src="'+v.poster+'" alt="'+escape(v.title)+'视频封面"><span><strong>'+escape(v.title)+'</strong><small>'+clock(v.duration_seconds)+' · '+size(v.size_bytes)+'</small></span></button>').join('');
    if(videos.length)showVideo(videos[0].id);else{player.pause();player.removeAttribute('src');player.load();currentVideo=null;}
    currentImages=data.images.filter(v=>v.case===id);
    $('field-images').innerHTML=currentImages.map((v,i)=>'<button class="field-image" data-image="'+i+'"><img loading="lazy" src="'+v.src+'" alt="'+escape(v.title)+'"><strong>'+escape(v.title)+'</strong><small>'+escape(item.category)+' · 点击展开</small></button>').join('');
    $('image-count').textContent=currentImages.length+' 张';$('images-empty').hidden=!!currentImages.length;
  }

  function renderImage(){
    const item=currentImages[imagePosition];
    $('image-viewer-image').src=item.src;$('image-viewer-image').alt=item.title;
    $('image-viewer-title').textContent=item.title;$('image-viewer-description').textContent=item.description;
    $('image-viewer-source').textContent='来源：'+item.source_label;
    $('image-viewer-position').textContent=(imagePosition+1)+' / '+currentImages.length;
    $('image-viewer-download').href=item.src;$('image-viewer-download').download=item.id+'.jpg';
  }

  $('field-case-tabs').innerHTML=data.cases.map(c=>'<button data-field-case="'+c.id+'" aria-pressed="false">'+escape(c.title)+'</button>').join('');
  $('field-case-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-field-case]');if(b)showCase(b.dataset.fieldCase);});
  $('field-video-list').addEventListener('click',e=>{const b=e.target.closest('[data-video]');if(b)showVideo(b.dataset.video);});
  $('video-cues').addEventListener('click',e=>{
    const b=e.target.closest('[data-cue]');if(!b)return;
    const seek=()=>{player.currentTime=Number(b.dataset.cue);$('video-status').textContent='已定位 '+clock(player.currentTime)+'，点击播放观看。';};
    player.pause();if(player.readyState>=1)seek();else player.addEventListener('loadedmetadata',seek,{once:true});
  });
  player.addEventListener('error',()=>{if(currentVideo)$('video-status').textContent='当前播放器未能载入视频，可使用“下载视频”在本机打开。';});
  $('field-images').addEventListener('click',e=>{const b=e.target.closest('[data-image]');if(!b)return;imagePosition=Number(b.dataset.image);renderImage();dialog.showModal();});
  $('image-viewer-close').onclick=()=>dialog.close();
  $('image-viewer-prev').onclick=()=>{imagePosition=(imagePosition-1+currentImages.length)%currentImages.length;renderImage();};
  $('image-viewer-next').onclick=()=>{imagePosition=(imagePosition+1)%currentImages.length;renderImage();};
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')$('image-viewer-prev').click();if(e.key==='ArrowRight')$('image-viewer-next').click();});
  window.showFieldCase=id=>{if(!initialized||id!==currentCase)showCase(id);};
  window.pauseFieldMedia=()=>player.pause();
  let initialized=false;
  window.ensureFieldMedia=()=>{if(!initialized){showCase(currentCase);initialized=true;}};
  player.addEventListener('timeupdate',()=>{
    let found;
    for(const button of $('video-cues').children){
      if(Number(button.dataset.cue)<=player.currentTime+.15)found=button;
    }
    for(const button of $('video-cues').children) button.setAttribute('aria-pressed',String(found===button));
  });
})();
