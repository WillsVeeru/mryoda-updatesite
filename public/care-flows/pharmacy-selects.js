/* Preserve native select values and change handlers while presenting consistent menus. */
(() => {
  let active=null, sequence=0;
  const controls=new Map();
  const close=()=>{if(!active)return;active.menu.hidden=true;active.button.setAttribute('aria-expanded','false');active=null};
  const position=()=>{
    if(!active)return;
    const r=active.button.getBoundingClientRect(),menu=active.menu;
    const below=innerHeight-r.bottom-12,above=r.top-12,up=below<180&&above>below;
    menu.style.width=Math.min(Math.max(r.width,220),innerWidth-24)+'px';
    menu.style.maxHeight=Math.max(48,Math.min(300,up?above:below))+'px';
    menu.style.left=Math.max(12,Math.min(r.left,innerWidth-menu.offsetWidth-12))+'px';
    menu.style.top=(up?Math.max(12,r.top-menu.offsetHeight-6):r.bottom+6)+'px';
  };
  const enhance=select=>{
    if(controls.has(select)||select.multiple||select.size>1)return;
    const wrapper=document.createElement('span'),button=document.createElement('button'),menu=document.createElement('div');
    wrapper.className='pharmacy-select';button.type='button';button.className='pharmacy-select-button';
    menu.className='pharmacy-select-menu';menu.id='pharmacy-select-menu-'+(++sequence);menu.hidden=true;menu.setAttribute('role','listbox');
    button.setAttribute('aria-haspopup','listbox');button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls',menu.id);
    select.before(wrapper);wrapper.append(select,button);document.body.append(menu);
    select.tabIndex=-1;select.setAttribute('aria-hidden','true');
    const sync=()=>{
      button.textContent=select.selectedOptions[0]?.textContent||'Select an option';button.disabled=select.disabled;
      const label=select.getAttribute('aria-label')||select.labels?.[0]?.textContent||'Select';
      button.setAttribute('aria-label',label+': '+button.textContent);menu.setAttribute('aria-label',label);
      menu.replaceChildren(...Array.from(select.options,(option,index)=>{
        const item=document.createElement('div');item.className='pharmacy-select-option';item.textContent=option.textContent;item.tabIndex=-1;
        item.setAttribute('role','option');item.setAttribute('aria-selected',String(option.selected));item.setAttribute('aria-disabled',String(option.disabled));
        item.onclick=()=>{if(option.disabled)return;select.selectedIndex=index;close();select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));sync();button.focus()};
        return item;
      }));
    };
    const open=()=>{close();sync();active={button,menu};menu.hidden=false;button.setAttribute('aria-expanded','true');position();(menu.querySelector('[aria-selected=true]')||menu.firstElementChild)?.focus({preventScroll:true})};
    button.onclick=()=>active?.button===button?close():open();
    button.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();open()}};
    menu.onkeydown=e=>{
      const items=Array.from(menu.children).filter(i=>i.getAttribute('aria-disabled')!=='true'),index=items.indexOf(document.activeElement);
      if(e.key==='Escape'||e.key==='Tab'){close();if(e.key==='Escape'){e.preventDefault();button.focus()}return}
      if(e.key==='Enter'||e.key===' '){e.preventDefault();document.activeElement.click();return}
      if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();items[e.key==='Home'?0:e.key==='End'?items.length-1:(index+(e.key==='ArrowDown'?1:-1)+items.length)%items.length]?.focus()}
    };
    select.addEventListener('change',sync);select.addEventListener('input',sync);controls.set(select,{sync,wrapper,menu});sync();
  };
  const refresh=()=>{
    for(const [select,state] of controls){if(!select.isConnected){if(active?.menu===state.menu)close();state.menu.remove();controls.delete(select)}else if(state.wrapper.offsetParent!==null&&state.menu.hidden)state.sync()}
    document.querySelectorAll('select').forEach(enhance);
  };
  let pending=false;
  new MutationObserver(records=>{
    if(!records.some(r=>!r.target.closest?.('.pharmacy-select-menu,.pharmacy-select-button')))return;
    if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;refresh()});
  }).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('pointerdown',e=>{if(active&&!active.menu.contains(e.target)&&!active.button.contains(e.target))close()});
  document.addEventListener('scroll',e=>{if(active&&!active.menu.contains(e.target))close()},true);
  window.addEventListener('resize',close);window.addEventListener('hashchange',close);
  document.addEventListener('reset',()=>setTimeout(refresh));refresh();
})();
