(() => {
  'use strict';
  const branches = window.qaSkillTree;
  const byId = id => document.getElementById(id);
  const viewport = byId('tree-viewport');
  const canvas = byId('tree-canvas');
  const modal = byId('tree-modal');
  const body = byId('modal-content');
  const actions = byId('modal-actions');
  const key = 'qatodev.skillTree.v1';
  const stepsFor = (branch, answers) => branch.steps.filter(step => !step.visible || step.visible(answers));
  const picks = (step, answers) => step.options.filter(o => answers[step.id]?.includes(o.id));
  const count = answers => Object.values(answers).flat().length;

  // Порядок этапов задаёт порядок зависимостей. Сохраняем совместимые части плана.
  function normalize(branch, input) {
    const result = {};
    for (const step of branch.steps) {
      if (step.visible && !step.visible(result)) continue;
      if (step.requires && !step.requires(result)) continue;
      if (!Array.isArray(input?.[step.id])) continue;
      let valid = picks(step, input).filter(o => !o.reason?.(result)).map(o => o.id);
      if (step.single) valid = valid.slice(0, 1);
      else {
        const exclusive = valid.find(id => step.options.find(o => o.id === id)?.exclusive);
        if (exclusive) valid = [exclusive];
      }
      if (valid.length) result[step.id] = valid;
    }
    return result;
  }
  function withMobileDefault(branch, stepId, plan) {
    if (branch.id === 'auto' && stepId === 'target' && plan.target?.includes('mobile') && !plan['mobile-approach']?.length) {
      return normalize(branch,{...plan,'mobile-approach':['cross']});
    }
    return plan;
  }

  let stored;
  let persistent = true;
  try { stored = JSON.parse(localStorage.getItem(key)); } catch { stored = null; }
  const plans = Object.fromEntries(branches.map(b => [b.id, normalize(b, stored?.plans?.[b.id])]));
  const enabled = new Set(Array.isArray(stored?.enabled)
    ? stored.enabled.filter(id => branches.some(b => b.id === id))
    : []);
  let active = branches.find(b => b.id === stored?.branch && enabled.has(b.id)) || null;
  function ensureDefaults(b) {
    if (!b.defaults || count(plans[b.id])) return;
    plans[b.id]=normalize(b,{...b.defaults});
  }
  for (const b of branches) if (enabled.has(b.id)) ensureDefaults(b);
  const storedView = stored?.view && Number.isFinite(stored.view.x)
    && Number.isFinite(stored.view.y) && Number.isFinite(stored.view.scale)
    ? stored.view : null;
  let motion;
  let saveViewTimer = 0;
  let baseHint = '';
  let hintSource = null;
  let hintTimer = 0;
  let hintFadeTimer = 0;
  const cancelHintTimers = () => {
    clearTimeout(hintTimer);
    clearTimeout(hintFadeTimer);
    hintTimer = 0;
    hintFadeTimer = 0;
  };
  const setBaseHint = text => {
    baseHint = text;
    if (hintSource) return;
    const hint = byId('hint');
    if (hint.textContent === text && !hint.classList.contains('is-fading')) return;
    cancelHintTimers();
    toggleClass(hint,'is-fading',false);
    hint.textContent = text;
  };
  const showHint = element => {
    cancelHintTimers();
    hintSource = element;
    const hint = byId('hint');
    hint.classList.remove('is-fading');
    hint.textContent = element.dataset.hint || baseHint;
  };
  const scheduleHintClear = () => {
    if (!hintSource) return;
    cancelHintTimers();
    hintTimer = setTimeout(() => {
      hintTimer = 0;
      const hint = byId('hint');
      hint.classList.add('is-fading');
      hintFadeTimer = setTimeout(() => {
        hintFadeTimer = 0;
        hintSource = null;
        hint.textContent = baseHint;
        hint.classList.remove('is-fading');
      }, 220);
    }, 3000);
  };
  const selectedBranches = () => branches.filter(b => count(plans[b.id]));
  const planBranches = () => selectedBranches().filter(b => enabled.has(b.id));
  function save() {
    try {
      const view = motion
        ? {...motion.snapshot(), w: viewport.clientWidth, h: viewport.clientHeight}
        : storedView;
      localStorage.setItem(key, JSON.stringify({ plans, branch: active?.id, enabled: [...enabled], view }));
      persistent = true;
    } catch { persistent = false; }
  }
  function scheduleViewSave() {
    if (saveViewTimer) return;
    saveViewTimer = setTimeout(() => {
      saveViewTimer = 0;
      save();
    }, 180);
  }

  function el(tag, cls, text) {
    const element = document.createElement(tag);
    if (cls) element.className = cls;
    if (text) element.textContent = text;
    return element;
  }
  function toggleClass(element,name,state) {
    if (element.classList.contains(name)!==state) element.classList.toggle(name,state);
  }
  function setAttr(element,name,value) {
    if (element.getAttribute(name)!==value) element.setAttribute(name,value);
  }
  function setText(element,value) {
    if (element.textContent!==value) element.textContent=value;
  }
  function svg(tag, attrs) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k,v] of Object.entries(attrs)) element.setAttribute(k, v);
    return element;
  }
  function icon(id) {
    const img = svg('svg', {'aria-hidden':true, class:'i-' + id});
    img.append(svg('use',{href:'img/roadmap-tree.svg?v=13#'+id}));
    return img;
  }
  function button(cls, text, click) {
    const item = el('button',cls,text);
    item.type = 'button';
    item.addEventListener('click',click);
    return item;
  }
  function reference(option) {
    const link = el('a','tree-project',option.project || option.name);
    if (option.project) link.prepend(icon('brand-github'));
    link.append(icon('arrow-up-right'));
    link.href = option.source || 'https://github.com/'+option.project;
    link.target='_blank';
    link.rel='noopener noreferrer';
    return link;
  }

  // Одна система координат. Высота каждого яруса отсчитывается от корня вверх.
  const layout = {
    manual: {
      platform:[-608,1], web:[-1790,2], mobile:[-1250,2], 'api-format':[-700,2],
      api:[-700,3], traffic:[-1500,3], logs:[-1200,4], database:[-1200,5],
      connection:[-1200,6], design:[-1200,7], requirements:[-1200,8], report:[-1200,9]
    },
    auto: {
      target:[-200,1],
      language:[-30,2], 'mobile-approach':[-30,2],
      web:[200,3], api:[475,3], 'cross-language':[200,3], 'native-language':[200,3],
      runner:[0,4], 'cross-tools':[-30,4], 'native-tools':[-30,4],
      ci:[0,5], report:[0,6]
    },
    load: {
      generator:[256,1], profile:[925,2], metrics:[925,3], monitor:[925,4], ci:[925,5]
    },
    security: {
      scope:[900,1], audit:[1540,2], boundary:[1540,3], method:[1540,4],
      standard:[1540,5], tools:[1540,6], evidence:[1540,7], report:[1540,8]
    }
  };
  const origin={x:2120,y:3080};
  const bounds={left:0,top:0,right:4140,bottom:origin.y+72};
  motion=window.createMapMotion({
    viewport,canvas,getContentBounds:()=>bounds,maxScale:1.75,zoomElasticity:.12,use2d:true,
    onChange:()=>{scheduleViewSave();scheduleLineMotion();},
    getOverview:()=>({scale:.35,freePan:true})
  });
  const symbol=id=>{
    const badge=el('span','symbol');
    badge.append(icon(id));
    return badge;
  };
  const brandIcons = new Set([
    'chrome', 'firefox', 'safari', 'figma', 'confluence', 'android-icon', 'xcode', 'swagger',
    'postman-icon', 'insomnia', 'jira', 'python', 'java', 'typescript-icon', 'kotlin-icon',
    'selenium', 'playwright', 'cypress-icon', 'axios', 'appium', 'jest', 'github-actions',
    'gitlab-icon', 'jenkins', 'grafana', 'prometheus', 'kibana', 'allure', 'dart', 'swift',
    'postgresql', 'mssql', 'oracle', 'mongodb', 'elasticsearch',
    'dbeaver', 'datagrip', 'native-clients', 'cli', 'ssh-vpn', 'read-only', 'testit',
    'rest', 'soap', 'graphql', 'grpc', 'websocket', 'apollo', 'soapui', 'grpcui', 'grpcurl',
    'wsdl', 'proto', 'asyncapi', 'rabbitmq', 'monolith', 'wscat'
  ]);
  function optionSymbol(id) {
    const badge=symbol(id);
    if (brandIcons.has(id)) {
      badge.firstChild.append(svg('use',{href:'img/roadmap-tree-brands.svg?v=11#'+id}));
    }
    return badge;
  }
  const tracks=new Map();
  let lines,compact;
  function node(id,cls,x,y,branch,click) {
    const item=click?button('team-flow-node '+cls,'',click):el('div','team-flow-node '+cls);
    item.dataset.node=id;
    if (branch) item.dataset.branch=branch.id;
    item.style.left=x+'px';
    item.style.top=y+'px';
    canvas.append(item);
    return item;
  }
  function edge(branch,x,y,tx,ty) {
    const mid=(y+ty)/2;
    const g=svg('g',{'data-branch':branch.id});
    const path=svg('path',{d:'M'+x+' '+y+' C'+x+' '+mid+' '+tx+' '+mid+' '+tx+' '+ty});
    g.append(path);
    lines.append(g);
    return g;
  }
  function buildTrack(b,index) {
    const side=index<2?-1:1;
    const inner=index===1||index===2;
    const x=origin.x+(compact?side*117:(index-1.5)*288);
    const y=origin.y-(compact?(inner?256:124):151);
    const lane=node(b.id,'lane',x,y,b,()=>toggleBranch(b));
    lane.setAttribute('role','switch');
    lane.setAttribute('aria-checked','false');
    const badge=el('span','badge');
    badge.setAttribute('aria-hidden','true');
    const toggle=el('span','branch-switch');
    toggle.setAttribute('aria-hidden','true');
    lane.append(symbol(b.icon),el('strong','',b.short),toggle,badge);
    const stem=compact&&inner
      ? edge(b,origin.x+side*7,origin.y-31,origin.x+side*7,y+35)
      : edge(b,origin.x+(index-1.5)*36,origin.y-31,x,y+37);
    const turn=compact&&inner?edge(b,origin.x+side*7,y+35,x-side*89,y):null;
    const stages={};
    for (const step of b.steps) {
      const [dx,level]=layout[b.id][step.id];
      const center=origin.x+dx;
      const sx=level===1 && !(compact && !inner) ? origin.x+(index-1.5)*(compact?244:300) : center;
      const rowGap=b.id==='security'?250:288;
      const sy=origin.y-(level===1?(compact?415:323):828+(level-2)*rowGap);
      const id=b.id+'-'+step.id;
      const header=node(id,'fork',sx,sy,b,()=>edit(b,step));
      header.append(el('strong','',step.title),icon('info-circle'));
      header.dataset.hint=step.hint||step.prompt;
      header.setAttribute('aria-label',step.title+'. '+(step.hint||step.prompt));
      const oy=level===1?origin.y-590:sy-116;
      const hub=Math.abs(center-sx)>220 ? edge(b,sx,sy-25,center,oy+140) : null;
      const options=step.options.map((o,i)=>{
        const ox=center+(i-(step.options.length-1)/2)*112;
        const item=node(id+'-'+o.id,'leaf',ox,oy,b,()=>toggleOption(b,step,o));
        item.append(optionSymbol(o.icon),el('span',o.compact?'is-compact':'',o.short||o.name));
        const stem=hub ? edge(b,center,oy+140,ox,oy+43)
          : edge(b,sx+(i-(step.options.length-1)/2)*16,sy-25,ox,oy+43);
        return {o,item,stem,x:ox,y:oy};
      });
      stages[step.id]={step,header,options,x:sx,y:sy,center,inputs:[],hub};
    }
    const first=stages[b.steps[0].id];
    first.inputs.push({path:edge(b,x,y-37,first.x,first.y+25)});
    // На развилке у каждой платформы свой набор инструментов. Остальные этапы соединяются в общий путь.
    function link(start,end,optionId) {
      const src=stages[start], dest=stages[end];
      let path;
      if (optionId) {
        const opt=src.options.find(entry=>entry.o.id===optionId);
        path=edge(b,opt.x,opt.y-44,dest.x,dest.y+25);
      } else {
        const top=src.options[0].y-98;
        if (!src.outputs) {
          src.outputs=src.options.map(opt=>edge(b,opt.x,opt.y-44,src.center,top));
          src.targets=[];
        }
        src.targets.push(dest);
        path=edge(b,src.center,top,dest.x,dest.y+25);
      }
      dest.inputs.push({src,path,optionId});
    }
    if (b.id==='manual') {
      for (const id of ['web','mobile']) {
        link('platform',id,id);
        link(id,'traffic');
      }
      link('platform','api-format','api');
      link('api-format','api');
      link('api','logs');
      link('traffic','logs');
      link('logs','database');
      link('database','connection');
      link('connection','design');
      link('design','requirements');
      link('requirements','report');
    } else if (b.id==='auto') {
      link('target','language');
      link('target','mobile-approach');
      link('mobile-approach','cross-language','cross');
      link('mobile-approach','native-language','native');
      link('language','web');
      link('language','api');
      link('cross-language','cross-tools');
      link('native-language','native-tools');
      link('web','runner');
      link('api','runner');
      link('cross-tools','ci');
      link('native-tools','ci');
      link('runner','ci');
      link('ci','report');
    } else {
      b.steps.slice(1).forEach((step,i)=>link(b.steps[i].id,step.id));
    }
    tracks.set(b,{lane,badge,stem,turn,stages});
  }
  function build() {
    tracks.clear();
    canvas.replaceChildren();
    canvas.classList.toggle('compact',compact);
    canvas.style.width=bounds.right+'px';
    canvas.style.height=bounds.bottom+'px';
    lines=svg('svg',{class:'team-flow-lines','aria-hidden':true,viewBox:'0 0 '+bounds.right+' '+bounds.bottom});
    canvas.append(lines);
    const root=node('start','origin',origin.x,origin.y);
    root.append(icon('plant-2'),el('strong','','Новичок'));
    branches.forEach(buildTrack);
    render(false);
  }

  const pending=(b,answers=plans[b.id])=>stepsFor(b,answers).find(step=>!answers[step.id]);
  function revealedSteps(b,answers=plans[b.id]) {
    const shown=new Set();
    if (!enabled.has(b.id)) return shown;
    const stages=tracks.get(b)?.stages;
    if (!stages) return shown;
    for (const [id,stage] of Object.entries(stages)) {
      if (stage.step.visible && !stage.step.visible(answers)) continue;
      const sources=stage.inputs.filter(input=>input.src);
      const active=sources.filter(({src})=>!src.step.visible || src.step.visible(answers));
      if (sources.length && !active.some(({src,optionId})=>{
        const selected=answers[src.step.id];
        return shown.has(src.step.id) && (optionId ? !!selected?.includes(optionId) : !!selected?.length);
      })) continue;
      shown.add(id);
    }
    return shown;
  }
  function frontierSteps(b,answers=plans[b.id]) {
    const shown=revealedSteps(b,answers);
    if (!shown.size) return [];
    return stepsFor(b,answers).filter(step=>shown.has(step.id) && !answers[step.id]);
  }
  const hideTimers=new WeakMap();
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  function setShown(element,shown,animate) {
    if (!element) return;
    const pendingHide=hideTimers.get(element);
    if (pendingHide) {
      clearTimeout(pendingHide);
      hideTimers.delete(element);
    }
    toggleClass(element,'is-leaving',false);
    if ('inert' in element && element.inert===shown) element.inert=!shown;
    const was=!element.classList.contains('is-collapsed');
    if (!shown) {
      toggleClass(element,'is-appearing',false);
      if (animate && was && !reducedMotion.matches) {
        toggleClass(element,'is-leaving',true);
        hideTimers.set(element,setTimeout(()=>{
          hiddenCollapse(element);
        },240));
      } else {
        hiddenCollapse(element);
      }
    } else {
      toggleClass(element,'is-collapsed',false);
      if (animate && !was) toggleClass(element,'is-appearing',true);
      else if (was) toggleClass(element,'is-appearing',false);
    }
  }
  function hiddenCollapse(element) {
    toggleClass(element,'is-collapsed',true);
    toggleClass(element,'is-leaving',false);
    hideTimers.delete(element);
  }
  function refreshTrack(b,animate) {
    const {lane,badge,stem,turn,stages}=tracks.get(b);
    const answers=plans[b.id];
    const visible=stepsFor(b,answers);
    const total=Object.keys(answers).length;
    const on=enabled.has(b.id);
    const shown=revealedSteps(b,answers);
    toggleClass(lane,'picked',on);
    setAttr(lane,'aria-checked',on?'true':'false');
    setAttr(lane,'aria-label',b.title+(total?', выбрано этапов '+total+' из '+visible.length:''));
    const laneHint=b.title+(b.hint?' — '+b.hint:'');
    if (lane.dataset.hint!==laneHint) lane.dataset.hint=laneHint;
    if (badge.hidden!==!total) badge.hidden=!total;
    setText(badge,total+' / '+visible.length);
    function trace(g,on,off) {
      if (!g) return;
      const traced=g.classList.contains('traced');
      const paused=g.classList.contains('paused');
      if (on) {
        if (!traced) g.classList.add('traced');
        if (paused) g.classList.remove('paused');
      } else {
        const frozen=traced||paused;
        if (traced) g.classList.remove('traced');
        if (frozen!==paused) g.classList.toggle('paused',frozen);
      }
      toggleClass(g,'muted',!!off);
    }
    trace(stem,on,false);
    trace(turn,on,false);
    const next=pending(b);
    for (const {step,header,options,inputs,outputs,targets,hub,center,x:stageX,y:stageY} of Object.values(stages)) {
      const isShown=shown.has(step.id);
      const allowed=!step.visible || step.visible(answers);
      const locked=!allowed || step.options.every(o=>o.reason?.(answers));
      const done=!!answers[step.id];
      const showOutputs=isShown && !!answers[step.id]?.length && !!targets?.some(target=>shown.has(target.step.id));
      const selectedIds=answers[step.id]||[];
      const filtered=step.mapOnlySelected||step.mapAvailableOnly;
      const visibleIds=filtered && isShown
        ? step.options.filter(o=>{
            if (step.mapAvailableOnly && o.reason?.(answers)) return false;
            if (step.mapOnlySelected && selectedIds.length && !selectedIds.includes(o.id)) return false;
            return true;
          }).map(o=>o.id)
        : null;
      const visibleIndex=visibleIds ? new Map(visibleIds.map((id,i)=>[id,i])) : null;
      setShown(header,isShown,animate);
      if (hub) {
        setShown(hub,isShown,animate);
        trace(hub,done,locked);
      }
      if (header.disabled!==locked) header.disabled=locked;
      toggleClass(header,'picked',done);
      toggleClass(header,'current',active===b && next===step);
      for (const {src,path,optionId} of inputs) {
        const prev=src && answers[src.step.id];
        const srcVisible=!src || !src.step.visible || src.step.visible(answers);
        const connected=!src || (srcVisible && shown.has(src.step.id)
          && (optionId ? !!prev?.includes(optionId) : !!prev?.length));
        setShown(path,isShown && connected,animate);
        const fromLocked=src?.step.visible&&!src.step.visible(answers);
        trace(path,src?(optionId?prev?.includes(optionId):prev):on,locked||fromLocked);
      }
      options.forEach(({o,item,stem},i)=>{
        const reason=o.reason?.(answers);
        const chosen=answers[step.id]?.includes(o.id)??false;
        let hiddenOnMap=false;
        if (filtered && isShown) {
          const vi=visibleIndex.get(o.id);
          hiddenOnMap=vi===undefined;
          if (!hiddenOnMap) {
            const ox=center+(vi-(visibleIds.length-1)/2)*112;
            const entry=options[i];
            if (entry.x!==ox) {
              entry.x=ox;
              item.style.left=ox+'px';
            }
            const stemStartX=stageX+(vi-(visibleIds.length-1)/2)*16;
            const stemStartY=stageY-25;
            const stemEndY=entry.y+43;
            const stemMid=(stemStartY+stemEndY)/2;
            const stemPath=stem.querySelector('path');
            const stemD='M'+stemStartX+' '+stemStartY+' C'+stemStartX+' '+stemMid+' '+ox+' '+stemMid+' '+ox+' '+stemEndY;
            if (stemPath.getAttribute('d')!==stemD) stemPath.setAttribute('d',stemD);
            if (outputs) {
              const outTop=options[0].y-98;
              const outY=entry.y-44;
              const outMid=(outY+outTop)/2;
              const outPath=outputs[i].querySelector('path');
              const outD='M'+ox+' '+outY+' C'+ox+' '+outMid+' '+center+' '+outMid+' '+center+' '+outTop;
              if (outPath.getAttribute('d')!==outD) outPath.setAttribute('d',outD);
            }
          }
        }
        setShown(item,isShown && !hiddenOnMap,animate);
        setShown(stem,isShown && !hiddenOnMap,animate);
        const unavailable=locked||!!reason;
        if (item.disabled) item.disabled=false;
        setAttr(item,'aria-disabled',unavailable?'true':'false');
        const itemHint=reason||o.hint||o.detail;
        if (item.dataset.hint!==itemHint) item.dataset.hint=itemHint;
        setAttr(item,'aria-pressed',chosen?'true':'false');
        toggleClass(item,'picked',chosen);
        trace(stem,chosen,unavailable);
        if (outputs) {
          setShown(outputs[i],showOutputs && !hiddenOnMap,animate);
          trace(outputs[i],chosen,unavailable);
        }
      });
    }
  }
  const LINE_MOTION_SCALE=.62;
  let lineMotionTimer=0;
  function updateLineMotion() {
    lineMotionTimer=0;
    if (!motion) return;
    const scale=motion.snapshot().scale;
    const box=viewport.getBoundingClientRect();
    const margin=80;
    canvas.querySelectorAll('.team-flow-lines g.traced').forEach(group=>{
      let still=scale<LINE_MOTION_SCALE;
      if (!still) {
        const rect=group.getBoundingClientRect();
        still=rect.right<box.left-margin||rect.left>box.right+margin
          ||rect.bottom<box.top-margin||rect.top>box.bottom+margin;
      }
      toggleClass(group,'is-still',still);
    });
  }
  function scheduleLineMotion(delay=90) {
    if (delay===0) {
      clearTimeout(lineMotionTimer);
      lineMotionTimer=setTimeout(updateLineMotion,0);
    } else if (!lineMotionTimer) {
      lineMotionTimer=setTimeout(updateLineMotion,delay);
    }
  }
  function render(animate=true) {
    const hasPlan=planBranches().length>0;
    const resetDisabled=active ? !count(plans[active.id]) : !hasPlan;
    if (byId('reset').disabled!==resetDisabled) byId('reset').disabled=resetDisabled;
    setText(byId('counter'),String(planBranches().reduce((n,b)=>n+count(plans[b.id]),0)));
    if (hintSource && (!hintSource.isConnected || hintSource.classList.contains('is-collapsed'))) {
      cancelHintTimers();
      hintSource=null;
      byId('hint').classList.remove('is-fading');
    }
    setBaseHint(!persistent?'План не сохранён. Проверьте настройки браузера.':
      active?'Выбирайте навыки на карте. Нажмите на этап для подробностей.':'Перетаскивайте карту и включайте направления свитчерами');
    branches.forEach(b=>refreshTrack(b,animate));
    scheduleLineMotion(0);
  }
  function home(smooth=true) {
    const scale=Math.min(1.05,viewport.clientWidth/(compact?476:1150),viewport.clientHeight/(compact?385:285));
    const zoom=Math.max(.53,scale);
    motion.focus(origin.x,origin.y+68-viewport.clientHeight/(2*zoom),smooth,zoom);
  }
  function focusStep(b,step,smooth=true) {
    const {x,y,options,center}=tracks.get(b).stages[step.id];
    const gap=y-options[0].y;
    const visible=Math.max(1,options.filter(({item})=>!item.classList.contains('is-collapsed')&&!item.classList.contains('is-leaving')).length);
    const zoom=Math.max(compact ? .9 : .7,Math.min(1.1,viewport.clientWidth/(visible*112+24),viewport.clientHeight/(gap+115)));
    const half=Math.max(0,viewport.clientWidth/(2*zoom)-122);
    const targetX=Math.max(x-half,Math.min(x+half,center));
    motion.focus(targetX,y-gap/2-12,smooth,zoom);
  }
  function focusNext(b,smooth=true) {
    const steps=frontierSteps(b);
    if (!steps.length) {
      focusStep(b,pending(b)||b.steps[0],smooth);
      return;
    }
    if (steps.length===1) {
      focusStep(b,steps[0],smooth);
      return;
    }
    const stages=steps.map(step=>tracks.get(b).stages[step.id]);
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for (const stage of stages) {
      left=Math.min(left,stage.x-115);
      right=Math.max(right,stage.x+115);
      top=Math.min(top,stage.y-25);
      bottom=Math.max(bottom,stage.y+25);
      for (const {x,y,item} of stage.options) {
        if (item?.classList.contains('is-collapsed')||item?.classList.contains('is-leaving')) continue;
        left=Math.min(left,x-55);
        right=Math.max(right,x+55);
        top=Math.min(top,y-46);
        bottom=Math.max(bottom,y+46);
      }
    }
    const padX=compact?28:48,padY=compact?24:36;
    const zoom=Math.max(.35,Math.min(1.1,
      viewport.clientWidth/(right-left+padX*2),
      viewport.clientHeight/(bottom-top+padY*2)));
    motion.focus((left+right)/2,(top+bottom)/2,smooth,zoom);
  }
  function fitBranch(b,smooth=true) {
    let left=origin.x-91,right=origin.x+91,top=origin.y-31,bottom=origin.y+31;
    for (const {lane} of tracks.values()) {
      left=Math.min(left,lane.offsetLeft-lane.offsetWidth/2);
      right=Math.max(right,lane.offsetLeft+lane.offsetWidth/2);
      top=Math.min(top,lane.offsetTop-lane.offsetHeight/2);
      bottom=Math.max(bottom,lane.offsetTop+lane.offsetHeight/2);
    }
    const stages=tracks.get(b)?.stages||{};
    for (const id of revealedSteps(b)) {
      const stage=stages[id];
      if (!stage) continue;
      left=Math.min(left,stage.x-115);
      right=Math.max(right,stage.x+115);
      top=Math.min(top,stage.y-25);
      bottom=Math.max(bottom,stage.y+25);
      for (const {x,y,item} of stage.options) {
        if (item?.classList.contains('is-collapsed')||item?.classList.contains('is-leaving')) continue;
        left=Math.min(left,x-55);
        right=Math.max(right,x+55);
        top=Math.min(top,y-46);
        bottom=Math.max(bottom,y+46);
      }
    }
    const padX=compact?20:40,padY=compact?18:32;
    const availW=Math.max(1,viewport.clientWidth-padX*2);
    const availH=Math.max(1,viewport.clientHeight-padY*2);
    const zoom=Math.max(.35,Math.min(1.05,availW/(right-left),availH/(bottom-top)));
    const fits=bottom-top<=availH/zoom;
    const targetY=fits?(top+bottom)/2:bottom-(viewport.clientHeight/2-padY)/zoom;
    motion.focus((left+right)/2,targetY,smooth,zoom);
  }
  function showOverview() {
    modal.close();
    active=null;
    save();
    render();
    home();
  }
  function toggleBranch(b) {
    modal.close();
    if (enabled.has(b.id)) {
      enabled.delete(b.id);
      if (active===b) active=null;
      save();
      render();
      return;
    }
    enabled.add(b.id);
    ensureDefaults(b);
    active=b;
    save();
    render();
  }
  function toggleSelection(selected,step,id) {
    if (selected.has(id)) {
      selected.delete(id);
      return;
    }
    const option=step.options.find(o=>o.id===id);
    if (step.single || option?.exclusive) selected.clear();
    else {
      for (const chosen of [...selected]) {
        if (step.options.find(o=>o.id===chosen)?.exclusive) selected.delete(chosen);
      }
    }
    selected.add(id);
  }
  function removedOptions(branch,step,answers,plan) {
    return branch.steps.filter(s=>s!==step).flatMap(s=>picks(s,answers).filter(item=>!plan[s.id]?.includes(item.id)));
  }
  function toggleOption(b,step,o) {
    if (o.reason?.(plans[b.id])) return;
    const answers=plans[b.id];
    const selected=new Set(answers[step.id]);
    toggleSelection(selected,step,o.id);
    let plan=normalize(b,{...answers,[step.id]:[...selected]});
    plan=withMobileDefault(b,step.id,plan);
    const removed=removedOptions(b,step,answers,plan);
    plans[b.id]=plan;
    enabled.add(b.id);
    active=b;
    save();
    render();
    if (removed.length) {
      const names=removed.map(item=>item.name);
      cancelHintTimers();
      hintSource=null;
      byId('hint').classList.remove('is-fading');
      setBaseHint(names.length>3 ? 'Убрано несовместимых вариантов — '+names.length
        : 'Убраны несовместимые варианты — '+names.join(', '));
    }
  }

  function open(label,title,kind) {
    delete modal.dataset.branch;
    byId('modal-label').textContent=label;
    byId('modal-title').textContent=title;
    modal.className=kind;
    body.replaceChildren();
    actions.replaceChildren();
    if (!modal.open) {
      modal.showModal();
      byId('qa-tree').classList.add('is-modal-open');
    } else byId('close').focus({preventScroll:true});
    body.scrollTop=0;
  }
  function edit(branch,step,fromPlan=false) {
    const answers=plans[branch.id];
    const selected=new Set(answers[step.id]);
    open('',step.title,'picker');
    modal.dataset.branch=branch.id;
    const section=el('div','options');
    const choices=el('div','choices');
    section.append(choices);
    const detail=el('div','detail');
    detail.setAttribute('aria-live','polite');
    body.append(section,detail);
    const info=el('span','info');
    info.setAttribute('role','status');
    const confirm=button('primary','',()=>apply());
    actions.append(info,confirm);
    const controls=[];
    function describe(o) {
      const blocked=o.reason?.(answers);
      detail.dataset.option=o.id;
      const title=el('h3');
      title.append(optionSymbol(o.icon),o.name);
      detail.classList.toggle('picked',selected.has(o.id));
      detail.replaceChildren(title,el('p','',o.detail));
      if (o.note) {
        const note=el('p','detail-note');
        note.append(el('span','detail-chip',o.note.chip),' '+o.note.text);
        detail.append(note);
      }
      if (o.engine) detail.append(el('span','engine-chip','Движок: '+o.engine));
      if (blocked) detail.append(el('p','why',blocked));
      if (o.project || o.source) detail.append(reference(o));
      detail.scrollTop=0;
    }
    function draft() {
      return normalize(branch,{...answers,[step.id]:[...selected]});
    }
    function update() {
      for (const [option,control] of controls) control.setAttribute('aria-pressed',selected.has(option.id));
      detail.classList.toggle('picked',selected.has(detail.dataset.option));
      const plan=draft();
      const removed=removedOptions(branch,step,answers,plan);
      info.textContent=removed.length?'Из плана уйдут '+removed.map(o=>o.name).join(', '):'';
      confirm.textContent='Сохранить';
      confirm.disabled=!selected.size&&!answers[step.id];
    }
    function apply() {
      const plan=withMobileDefault(branch,step.id,draft());
      plans[branch.id]=plan;
      enabled.add(branch.id);
      active=branch;
      save();
      render();
      if (!fromPlan) modal.close();
      else showPlan(branch);
    }
    for (const option of step.options) {
      const reason=option.reason?.(answers);
      const control=button('choice','',()=>{
        if (reason) { describe(option); return; }
        describe(option);
        toggleSelection(selected,step,option.id);
        update();
      });
      control.append(optionSymbol(option.icon),el('span','',option.name),icon(reason?'lock':'check'));
      if (reason) {
        control.setAttribute('aria-disabled','true');
        control.setAttribute('aria-label',option.name+'. '+reason);
      }
      controls.push([option,control]);
      choices.append(control);
    }
    describe(picks(step,answers)[0]||step.options.find(o=>!o.reason?.(answers))||step.options[0]);
    update();
  }

  function planRow(branch,step,selected) {
    const row=button('plan-row','',()=>edit(branch,step,true));
    const names=selected.map(o=>o.name).join(', ') || 'Выбрать';
    row.setAttribute('aria-label',step.title+'. '+names);
    row.append(el('span','step-name',step.title));
    if (!selected.length) row.append(el('span','plan-empty','Выбрать'));
    for (const option of selected.slice(0,3)) {
      const badge=symbol(option.icon);
      badge.setAttribute('aria-label',option.name);
      row.append(badge);
    }
    if (selected.length>3) row.append(el('span','extra-count','+'+(selected.length-3)));
    row.append(icon('chevron-right'));
    return row;
  }

  function showPlan(expanded) {
    open('','Мой план','summary');
    const saved=planBranches();
    if (!saved.length) {
      body.append(el('p','','Выберите направление, чтобы начать план.'));
      actions.append(button('primary','К началу дерева',()=>showOverview()));
      return;
    }
    const planText=[];
    for (const b of saved) {
      const answers=plans[b.id], steps=stepsFor(b,answers);
      const group=el('details','plan-group');
      group.setAttribute('name','plan-branches');
      group.dataset.branch=b.id;
      const title=el('summary','plan-title');
      const done=steps.filter(step=>answers[step.id]).length;
      const label=el('span','plan-label',b.title);
      const bar=el('span','plan-bar');
      bar.style.setProperty('--progress',100*done/steps.length+'%');
      label.append(bar);
      title.append(symbol(b.icon),label,el('span','plan-count',done+' из '+steps.length),icon('chevron-right'));
      title.setAttribute('aria-label',b.title+'. Выбрано этапов '+done+' из '+steps.length);
      group.append(title);
      planText.push(b.title);
      steps.forEach((step,i)=>{
        const selected=picks(step,answers);
        group.append(planRow(b,step,selected));
        const names=selected.map(o=>o.name).join(', ');
        planText.push((i+1)+'. '+step.title+' — '+(names||'ещё не выбрано'));
      });
      body.append(group);
      if (expanded===b) group.open=true;
      planText.push('');
    }
    function planDocument() {
      const now=new Date();
      const date=now.toLocaleDateString('ru-RU');
      const time=String(now.getHours()).padStart(2,'0')+'-'+String(now.getMinutes()).padStart(2,'0');
      const text=[
        'План обучения QA',
        'Дата скачивания: '+date,
        '',
        'Я следую такому плану обучения. Мой уровень тебе предстоит узнать.',
        'Далее идём по данному плану. Спроси меня, с какого направления я хочу начать, если их несколько.',
        'План меняется по мере выявления моих слабых и сильных сторон.',
        '',
        'План взят с сайта QAtoDev: https://qatodev.ru/roadmap-tree.html.',
        'На странице практики https://qatodev.ru/practice.html есть много бесплатных тренажёров: они могут подойти, например, для ручного тестирования или как начало автоматизации — можно автоматизировать страницу.',
        '',
        'Содержание плана:',
        '',
        ...planText
      ];
      return { date, time, text:text.join('\n') };
    }
    async function copyText(text) {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch {}
      const area=document.createElement('textarea');
      area.value=text;
      area.setAttribute('readonly','');
      area.style.position='fixed';
      area.style.opacity='0';
      document.body.append(area);
      area.select();
      let ok=false;
      try { ok=document.execCommand('copy'); } catch {}
      area.remove();
      return ok;
    }
    const download=button('primary','',()=>{
      const {date,time,text}=planDocument();
      const link=el('a');
      link.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
      link.download=`План обучения QA — ${date} ${time}.txt`;
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),1000);
    });
    download.append(icon('download'),el('span','download-full','Скачать план для ИИ'),el('span','download-short','Скачать план'));
    const copy=button('copy-plan','',async()=>{
      const ok=await copyText(planDocument().text);
      if (!ok) return;
      copy.classList.add('is-copied');
      copyIcon.querySelector('use').setAttribute('href','img/roadmap-tree.svg?v=13#check');
      copy.setAttribute('aria-label','План скопирован в буфер обмена');
      clearTimeout(copyTimer);
      copyTimer=setTimeout(()=>{
        copy.classList.remove('is-copied');
        copyIcon.querySelector('use').setAttribute('href','img/roadmap-tree.svg?v=13#copy');
        copy.setAttribute('aria-label','Скопировать план в буфер обмена');
      },1800);
    });
    copy.setAttribute('aria-label','Скопировать план в буфер обмена');
    copy.dataset.hint='Скопировать план в буфер обмена';
    const copyIcon=icon('copy');
    copy.append(copyIcon);
    let copyTimer=0;
    actions.append(download,copy);
  }
  function reset() {
    const targets=active?[active]:selectedBranches();
    open('Мой план',active?'Сбросить направление?':'Сбросить весь план?','reset');
    const message=el('p');
    if (active) {
      const chip=el('span','branch-chip',active.short);
      chip.dataset.branch=active.id;
      message.append('Выбор в ветке ',chip,' будет удалён. Остальные направления сохранятся.');
    } else {
      message.textContent='Выбранные этапы и инструменты будут удалены из этого браузера.';
    }
    body.append(message);
    actions.append(button('cancel','Отмена',()=>modal.close()), button('delete','Сбросить',()=>{
      for (const branch of targets) plans[branch.id]={};
      if (active) enabled.delete(active.id);
      else enabled.clear();
      active=null;
      save();
      modal.close();
      render();
      home();
    }));
  }
  byId('close').onclick=()=>modal.close();
  modal.addEventListener('close',()=>byId('qa-tree').classList.remove('is-modal-open'));
  modal.addEventListener('click',event=>{
    if(event.target!==modal)return;
    const r=modal.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)modal.close();
  });
  byId('reset').onclick=reset;
  byId('plan').onclick=showPlan;
  const fullscreenButton=byId('fullscreen');
  const treeFrame=byId('qa-tree');
  function setExpanded(expanded) {
    treeFrame.classList.toggle('is-expanded',expanded);
    fullscreenButton.setAttribute('aria-pressed',String(expanded));
    const label=expanded?'Выйти из полноэкранного режима':'На весь экран';
    fullscreenButton.setAttribute('aria-label',label);
    fullscreenButton.dataset.hint=expanded?'Свернуть карту в обычное окно':'Развернуть карту на весь экран';
    fullscreenButton.querySelector('use').setAttribute('href','img/roadmap-tree.svg?v=13#'+(expanded?'minimize':'maximize'));
  }
  document.addEventListener('fullscreenchange',()=>setExpanded(document.fullscreenElement===treeFrame));
  document.addEventListener('keydown',event=>{
    if (event.key==='Escape' && treeFrame.classList.contains('is-expanded') && document.fullscreenElement!==treeFrame) setExpanded(false);
  });
  fullscreenButton.addEventListener('click',async()=>{
    if (document.fullscreenElement===treeFrame) {
      await document.exitFullscreen();
    } else if (treeFrame.classList.contains('is-expanded')) {
      setExpanded(false);
    } else if (document.fullscreenEnabled && treeFrame.requestFullscreen) {
      try {
        await treeFrame.requestFullscreen();
        return;
      } catch {}
      setExpanded(true);
    } else {
      setExpanded(true);
    }
  });
  byId('fit').onclick=()=>active?fitBranch(active):home();
  byId('plus').onclick=()=>motion.zoomBy(1.2);
  byId('minus').onclick=()=>motion.zoomBy(1/1.2);
  canvas.addEventListener('focusin',e=>{
    if (!e.target.matches(':focus-visible'))return;
    const r=e.target.getBoundingClientRect(), box=viewport.getBoundingClientRect();
    if(r.left<box.left||r.right>box.right||r.top<box.top||r.bottom>box.bottom)
      motion.focus(e.target.offsetLeft,e.target.offsetTop);
  });
  const treeRoot=byId('qa-tree');
  treeRoot.addEventListener('pointerover',e=>{
    const target=e.target.closest?.('[data-hint]');
    if (!target) return;
    const from=e.relatedTarget?.closest?.('[data-hint]');
    if (from===target) return;
    showHint(target);
  });
  treeRoot.addEventListener('pointerout',e=>{
    const target=e.target.closest?.('[data-hint]');
    if (!target || target!==hintSource) return;
    const to=e.relatedTarget;
    if (to && target.contains(to)) return;
    scheduleHintClear();
  });
  treeRoot.addEventListener('focusin',e=>{
    const target=e.target.closest?.('[data-hint]');
    if (target && e.target.matches(':focus-visible')) showHint(target);
  });
  treeRoot.addEventListener('focusout',e=>{
    const target=e.target.closest?.('[data-hint]');
    if (target && target===hintSource) scheduleHintClear();
  });
  const toggle=byId('theme-toggle');
  const theme=()=>toggle.classList.toggle('active',document.documentElement.dataset.theme==='dark');
  theme();
  toggle.addEventListener('click',()=>{
    const value=document.documentElement.dataset.theme==='dark'?'light':'dark';
    document.documentElement.dataset.theme=value;
    try{localStorage.setItem('theme',value);} catch{}
    theme();
  });
  let width=0,height=0;
  function resize() {
    const w=viewport.clientWidth,h=viewport.clientHeight;
    if (!w || !h || (w===width && h===height)) return;
    const pos=motion.snapshot();
    const small=w<775;
    const initial=!width;
    if (initial || small!==compact) {
      compact=small;
      build();
    }
    if (initial) {
      if (storedView) {
        const dx=Number.isFinite(storedView.w)?(w-storedView.w)/2:0;
        const dy=Number.isFinite(storedView.h)?(h-storedView.h)/2:0;
        motion.restore({x:storedView.x+dx,y:storedView.y+dy,scale:storedView.scale});
      } else if (active) focusNext(active,false);
      else home(false);
    } else {
      motion.restore({...pos,x:pos.x+(w-width)/2,y:pos.y+(h-height)/2});
    }
    width=w;
    height=h;
  }
  window.addEventListener('pagehide',()=>{
    clearTimeout(saveViewTimer);
    saveViewTimer=0;
    save();
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.visibilityState!=='hidden') return;
    clearTimeout(saveViewTimer);
    saveViewTimer=0;
    save();
  });
  resize();
  new ResizeObserver(resize).observe(viewport);
})();
