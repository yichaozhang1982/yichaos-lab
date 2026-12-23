/* The public catalog supplies the same bylines for the site, standalone demos and citation downloads. */
(() => {
  const entries = window.PLATFORM_CATALOG.publications;
  const base = new URL('./citations/', document.currentScript.src);
  // Local-file origins may ignore download attributes on sibling files.
  function bibLink(link,name,contents){
    link.download=name;
    link.href=new URL(name,base);
    if(location.protocol==='file:'){
      link.onclick=event=>{
        event.preventDefault();
        const a=document.createElement('a');
        a.href=URL.createObjectURL(new Blob([contents],{type:'application/x-bibtex;charset=utf-8'}));
        a.download=name;
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(()=>URL.revokeObjectURL(a.href),10000);
      };
    }
  }
  const make = (tag, cls, text) => {
    const item = document.createElement(tag);
    if (cls) item.className = cls;
    if (text) item.textContent = text;
    return item;
  };
  const external = (href,text,cls) => {
    const a=make('a',cls,text);
    a.href=href;
    a.target='_blank';
    a.rel='noopener noreferrer';
    return a;
  };
  const journal = p => p.venue + ' · ' + p.status;
  const pretty = p => p.authors.join(', ')+'. '+p.title+'. '+p.publication+', '+p.year+'. '+p.note+'. '+p.url;
  const dialog = make('dialog','citation-dialog');
  dialog.setAttribute('aria-labelledby','citation-title');
  dialog.innerHTML = `
    <div class="cite-head"><strong id="citation-title"></strong>
      <button type="button" class="cite-close" aria-label="关闭引用信息">×</button></div>
    <div class="cite-tabs" role="group" aria-label="引用格式">
      <button type="button" data-format="bib">BibTeX</button>
      <button type="button" data-format="text">文本引用</button>
    </div>
    <pre tabindex="0" aria-label="引用内容"></pre>
    <div class="cite-end">
      <span role="status"></span>
      <a class="cite-download" download>下载 .bib</a>
      <button type="button" class="cite-copy">复制引用</button>
    </div>`;
  document.body.append(dialog);
  const area=dialog.querySelector('pre');
  const notify=dialog.querySelector('[role=status]');
  const formats=dialog.querySelectorAll('[data-format]');
  const close=dialog.querySelector('.cite-close');
  let current;
  function changeFormat(key){
    formats.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.format===key)));
    area.textContent=key==='bib'?current.bibtex:pretty(current);
    area.scrollTop=0;
    notify.textContent='';
  }
  for(const button of formats) button.onclick=()=>changeFormat(button.dataset.format);
  function openCitation(p){
    current=p;
    dialog.querySelector('strong').textContent=p.name+' · '+journal(p);
    bibLink(dialog.querySelector('a'),p.name+'.bib',p.bibtex);
    changeFormat('bib');
    dialog.showModal();
    close.focus({preventScroll:true});
  }
  close.onclick=()=>dialog.close();
  dialog.onclick=e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  };
  dialog.querySelector('.cite-copy').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(area.textContent);
      notify.textContent='已复制';
    }catch{
      const range=document.createRange(), selection=window.getSelection();
      range.selectNodeContents(area);
      selection.removeAllRanges();
      selection.addRange(range);
      let copied=false;
      try{copied=document.execCommand('copy');}catch{}
      notify.textContent=copied?'已复制':'已选中，请手动复制';
    }
  };
  function addLinks(row,p){
    const paper=external(p.url,'OpenReview','source-link');
    paper.setAttribute('aria-label',p.name+' 论文 · OpenReview');
    const github=external(p.code,'GitHub','repo-link');
    github.setAttribute('aria-label',p.name+' 开源代码 · GitHub');
    github.title=p.code.split('github.com/')[1];
    const cite=make('button','citation-button','引用');
    cite.setAttribute('aria-haspopup','dialog');
    cite.setAttribute('aria-label','引用 '+p.name+' 论文');
    cite.onclick=()=>openCitation(p);
    row.append(paper,github,cite);
  }
  function render(row,key){
    row.replaceChildren();
    const p=entries[key];
    row.hidden=!p;
    if(!p)return;
    if(row.id!=='module-publication')row.append(make('span','paper-venue',journal(p)));
    addLinks(row,p);
  }
  window.PaperLinks={render};
  const papers=document.getElementById('papers-list');
  if(papers){
    bibLink(document.querySelector('.bib-all'),'SACC-R-HAPPO.bib',Object.values(entries).map(p=>p.bibtex).join('\n'));
    for(const [k,p] of Object.entries(entries)){
      const article=make('article','paper-entry '+k);
      const name=make('div','paper-name');
      name.append(make('strong','',p.name),make('span','',journal(p)));
      const meta=make('div','paper-meta');
      const title=make('h3','',p.title);
      const authors=make('p','',p.authors.join(', '));
      title.lang=authors.lang='en';
      meta.append(title,authors);
      const tools=make('div','paper-tools');
      addLinks(tools,p);
      article.append(name,meta,tools);
      papers.append(article);
    }
    document.querySelectorAll('[data-paper]').forEach(row=>render(row,row.dataset.paper));
  } else {
    const key=document.body.dataset.platformModule;
    if(entries[key]){
      const bar=make('div','paper-tools standalone-paper');
      render(bar,key);
      const main=document.querySelector('main');
      main.prepend(bar);
    }
  }
})();
