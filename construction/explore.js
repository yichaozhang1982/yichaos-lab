// Engineering figure, site photography and full-screen presentation.
(() => {
  const $ = id => document.getElementById(id);
  const popup = $('object-detail');
  const parts = {
    track: ['共享轨道','tianchan-system','沿楼面布置的轨道连接不同区域。机器人换区时，调度器要同时检查轨道和承载设备是否空闲。','cash','查看轨道调度'],
    floor: ['施工作业区','tianchan-worksite','调度时把楼面分成多个作业区。一个区域完成振捣后才能整平，此时振捣机器人可以转到另一个区域。','sacc','查看工序交接'],
    robot: ['整平机器人','tianchan-leveling','整平装置悬挂在轨道下方，沿混凝土表面移动。现场视频可以看到作业端的覆盖过程和周围人员的配合。','field','观看整平作业'],
    photo: ['天蝉系统现场','tianchan-worksite','轨道与承载装置布置在楼面上方，下面是机器人和现场人员共同使用的作业空间。','field','观看现场演示']
  };
  const stages = [
    ['tianchan-system','振捣让新浇混凝土更密实。振捣机器人完成一个区域后，可以前往下一区域，给整平机器人腾出作业面。'],
    ['tianchan-leveling','整平装置沿作业面移动。若发现局部漏作，机器人先返回补作，系统根据实际完成时间重新安排后续任务。'],
    ['tianchan-worksite','整平完成后，覆膜机器人进场覆盖混凝土表面。即使作业区已经就绪，转场仍需等待可用轨道。']
  ];
  const media = name => window.ENGINEERING_DATA.images.find(img => img.id === name);
  for (const b of document.querySelectorAll('[data-view]')) {
    b.onclick = () => {
      document.querySelectorAll('[data-view]').forEach(item => {
        const selected = item === b;
        item.setAttribute('aria-pressed', selected);
        $(item.dataset.view).hidden = !selected;
      });
    };
  }
  document.querySelectorAll('[data-info]').forEach(b => {
    b.onclick = () => {
      const [title, name, text, page, label] = parts[b.dataset.info];
      $('part-title').textContent = title;
      $('part-image').src = media(name).src;
      $('part-image').alt = media(name).title;
      $('part-text').textContent = text;
      $('part-open').textContent = label;
      $('part-open').dataset.page = page;
      if (page === 'field') $('part-open').dataset.fieldCase = 'tianchan';
      else delete $('part-open').dataset.fieldCase;
      popup.showModal();
    };
  });
  $('part-open').onclick = popup.querySelector('.close').onclick = () => popup.close();
  popup.addEventListener('click', e => {if(e.target === popup) popup.close();});
  const stepButtons = document.querySelectorAll('[data-step]');
  stepButtons.forEach(b => {
    b.onclick = () => {
      const [name, text] = stages[Number(b.dataset.step)];
      const img = $('story-photo').querySelector('img');
      img.src = media(name).src;
      img.alt = media(name).title;
      $('step-copy').textContent = text;
      stepButtons.forEach(i => i.setAttribute('aria-pressed', i === b));
    };
  });
  stepButtons[0].click();
  for(const s of window.PLATFORM_CATALOG.sacc_scenes){
    const cell = document.createElement('span');
    const title = document.createElement('strong');
    title.textContent = {easy:'Easy',hard:'Hard',large:'Large',cross5:'Cross-5'}[s.id] || s.id;
    cell.append(title,s.runs+' 组 · '+s.episodes.toLocaleString('zh-CN')+' 回合');
    $('scene-register').append(cell);
  }
  const wide = $('wide');
  wide.hidden = !document.fullscreenEnabled;
  wide.onclick = async () => {
    try {
      if(document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {wide.hidden = true;}
  };
  document.addEventListener('fullscreenchange', () => {
    const on = !!document.fullscreenElement;
    wide.title = on ? '退出全屏' : '全屏展示';
    wide.setAttribute('aria-label',wide.title);
    wide.setAttribute('aria-pressed',on);
    wide.querySelector('use').setAttribute('href',on?'#ic-close':'#ic-expand');
  });
})();
