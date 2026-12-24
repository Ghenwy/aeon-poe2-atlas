'use strict';
// Same dial, expiry clock and schematic renderer in both WebViews. Their
// messages carry text and step states only. Only static markup uses a template.
const Instrument=(()=>{
  const directions='↑↗→↘↓↙←↖';
  function mount(node,hud=false){
    node.classList.add('instrument');
    node.setAttribute('role','status');
    const template=document.createElement('template');
    template.innerHTML=`
    <svg viewBox="0 0 100 100" role="img" aria-label="Sin rumbo" id="dial">
      <defs>
        <radialGradient id="glass"><stop stop-color="#234149"/><stop offset="1" stop-color="#0b1518"/></radialGradient>
      </defs>
      <circle cx="50" cy="50" r="46" fill="url(#glass)" stroke="currentColor" opacity=".92"/>
      <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="1 9.472" opacity=".6"/>
      <path d="M50 1L54 11H46Z M50 99L46 89H54Z M1 50L11 46V54Z M99 50L89 54V46Z" fill="currentColor"/>
      <g id="shaft" visibility="hidden">
        <path d="M50 15L74 57 57 50 57 79 43 79 43 50 26 57Z" fill="currentColor" stroke="#041316" stroke-width="2" stroke-linejoin="round"/>
        <path d="M50 20L50 74 46 74 46 45 33 51Z" fill="#fff" opacity=".36"/>
      </g>
      <g id="mark" visibility="hidden">
        <circle cx="50" cy="12" r="11" fill="#08171b" stroke="currentColor" stroke-width="2"/>
        <path d="M50 4L58 12 50 20 42 12Z" stroke="currentColor" fill="none" stroke-width="2.5"/>
        <circle cx="50" cy="12" r="2" fill="currentColor"/>
        <circle cx="50" cy="50" r="5" fill="#f3f5f4"/>
      </g>
      <g id="rest" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M50 33L67 50 50 67 33 50Z"/>
        <circle cx="50" cy="50" r="6"/>
      </g>
    </svg>
    <div class="copy">
      <div class="heading"><span id="state">AEON</span><b id="elapsed"></b></div>
      <div class="instruction">
        <strong id="target">Esperando rumbo</strong>
        <span id="turn" hidden></span>
        <span id="further" hidden></span>
      </div>
      <div class="forecast" id="forecast" hidden><span>Después</span><b id="bends"></b></div>
      <div class="heading"><small id="zone"></small><time id="age"></time></div>
    </div>`;
    const parts={};
    for(const child of template.content.querySelectorAll('[id]')){
      parts[child.id]=child;
      if(!hud)child.id='panel-'+child.id;
    }
    node.replaceChildren(template.content);
    const get=id=>parts[id];
    let timer;
    return function present({zone,title,state,tone,arrow,after,bends,mark,at,f9,presses}){
      clearInterval(timer);
      const index=arrow?.length===1?directions.indexOf(arrow):-1;
      const dot=mark?.length===1?directions.indexOf(mark):-1;
      get('zone').textContent=zone;
      node.toggleAttribute('data-mission',state==='Siguiente paso');
      function paint(){
        const elapsed=at?Math.floor((Date.now()-at)/1000):0;
        const stale=!!at&&(elapsed<0||elapsed>=30);
        const pointing=index>=0&&!stale;
        node.dataset.tone=stale?'expired':tone;
        get('state').textContent=stale?'Sin rumbo':state;
        const showTurn=pointing&&tone==='probe'&&after?.length===1&&directions.includes(after);
        get('target').textContent=stale?(f9?'Actualiza con TAB y F9':'Actualiza la referencia'):showTurn?'Después':title;
        get('turn').hidden=!showTurn;
        get('turn').textContent=showTurn?after:'';
        const seq=pointing&&typeof bends==='string'&&bends.length<=3&&
          [...bends].every(a=>directions.includes(a))?[...bends]:[];
        const extra=showTurn&&seq[0]===after?seq.slice(1):[];
        get('further').hidden=!extra.length;
        get('further').textContent=extra.length?'· '+extra.join(' · '):'';
        get('forecast').hidden=showTurn||!seq.length;
        get('bends').textContent=showTurn?'':seq.join(' · ');
        get('elapsed').textContent=f9?'F9 ×'+(presses||0):'';
        get('age').textContent=!at||stale?'':elapsed+' s';
        get('shaft').setAttribute('visibility',pointing?'visible':'hidden');
        get('shaft').setAttribute('transform','rotate('+(index*45)+' 50 50)');
        const marked=!stale&&!pointing&&tone==='marker'&&dot>=0;
        get('mark').setAttribute('visibility',marked?'visible':'hidden');
        get('mark').setAttribute('transform','rotate('+(dot*45)+' 50 50)');
        get('rest').setAttribute('visibility',pointing||marked?'hidden':'visible');
        get('dial').setAttribute('aria-label',pointing?arrow:marked?state:'Sin rumbo');
        if(stale)clearInterval(timer);
      }
      if(at)timer=setInterval(paint,1000);
      paint();
    };
  }
  function svg(name,attrs,text){
    const el=document.createElementNS('http://www.w3.org/2000/svg',name);
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
    if(text)el.textContent=text;
    return el;
  }
  // Three alternative starts on one illustrative outline. The camp is a
  // subsequent task outside this zone. Nothing here provides a compass angle.
  function diamond(diagram){
    const [[entry],[boss],[camp]]=diagram;
    const root=svg('svg',{viewBox:'0 0 360 112',role:'img',
      'aria-label':'Patrón orientativo. Entrada por un lado o por abajo, Rudja suele estar arriba. Después, caravana.'});
    const outline=svg('g',{'class':'links'});
    outline.append(svg('path',{d:'M23 52L117 15 211 52 117 88Z','class':boss.state}),
      svg('path',{d:'M131 15H251Q271 15 288 37','class':'trail'}));
    const starts=svg('g',{'class':entry.state});
    for(const [x,y] of [[23,52],[211,52],[117,88]]){
      starts.append(svg('path',{transform:'translate('+x+' '+y+')',d:'M0 -6L6 0 0 6 -6 0Z'}));
    }
    starts.append(svg('text',{x:117,y:108,'text-anchor':'middle'},entry.label));
    const goal=svg('g',{'class':boss.state,transform:'translate(117 15)'});
    if(boss.state==='next')goal.append(svg('circle',{r:13,'class':'halo'}));
    goal.append(svg('circle',{r:8}),svg('text',{y:28,'text-anchor':'middle'},boss.label));
    if(boss.state==='next')goal.append(svg('circle',{r:3,'class':'fill'}));
    if(boss.state==='done')goal.append(svg('path',{d:'M-4 0l3 3 5-6','class':'tick'}));
    const finish=svg('g',{'class':camp.state,transform:'translate(297 48)'});
    finish.append(svg('path',{d:'M-11 5L0 -9 11 5Z M0 -9V5'}),
      svg('text',{y:24,'text-anchor':'middle'},camp.label));
    root.append(outline,starts,goal,finish);
    return root;
  }
  function graph({diagram,kind,ritual}){
    if(kind==='rombo')return diamond(diagram);
    const rows=Math.max(...diagram.map(col=>col.length));
    const height=rows===3?126:rows===2?108:94;
    const width=360;
    const root=svg('svg',{viewBox:'0 0 '+width+' '+height,role:'img',
      'aria-label':'Esquema de objetivos. '+diagram.map(col=>col.map(n=>n.label).join(' y ')).join(', luego ')});
    const lines=svg('g',{'class':'links'});
    root.append(lines);
    const middle=height/2-9;
    const breadth=diagram.map(col=>Math.max(52,...col.map(n=>n.label.length*7.3+12)));
    const space=(width-breadth.reduce((a,b)=>a+b))/(breadth.length-1);
    let offset=0,previous=[];
    for(const [i,column] of diagram.entries()){
      const columnX=offset+breadth[i]/2;
      offset+=breadth[i]+space;
      const points=column.map((node,j)=>{
        const lift=rows===1&&i>0&&i<diagram.length-1?(i%2?-1:1)*15:0;
        const x=ritual&&i===1?[97,149,97][j]:columnX;
        const y=column.length===1?middle+lift:middle+(j-(column.length-1)/2)*(rows===3?39:56);
        for(const p of previous){
          const half=(p.x+x)*.5;
          const d='M'+p.x+' '+p.y+(kind==='puente'?' L'+x+' '+y:
            kind==='pisos'?' H'+half+' V'+y+' H'+x:' C'+half+' '+p.y+' '+half+' '+y+' '+x+' '+y);
          lines.append(svg('path',{d,'class':node.state}));
        }
        const g=svg('g',{transform:'translate('+x+' '+y+')','class':node.state});
        if(node.state==='next')g.append(svg('circle',{r:13,'class':'halo'}));
        if(node.state==='landmark'&&kind==='rueda'&&i===1){
          g.append(svg('circle',{r:14}),svg('circle',{r:4}),
            svg('path',{d:'M-14 0h10 M4 0h10 M0 -14v10 M0 4v10','class':'tick'}));
        }else if(node.state==='landmark'&&kind==='puente'&&i===1){
          g.append(svg('path',{d:'M-12 -6H12V6H-12Z M-7 -6V6 M0 -6V6 M7 -6V6'}));
        }else if(node.state==='landmark')g.append(svg('path',{d:'M0 -7L7 0 0 7 -7 0Z'}));
        else g.append(svg('circle',{r:8}));
        if(node.state==='done')g.append(svg('path',{d:'M-4 0l3 3 5-6','class':'tick'}));
        if(node.state==='next')g.append(svg('circle',{r:3,'class':'fill'}));
        if(node.state==='locked')g.append(svg('path',{d:'M-3 -1v-1a3 3 0 0 1 6 0v1M-4 -1h8v5h-8Z','class':'tick'}));
        g.append(svg('text',{y:rows===3?23:26,'text-anchor':'middle'},node.label));
        root.append(g);
        return {x,y};
      });
      if(kind==='circuito'&&!ritual&&i===diagram.length-1){
        // A loop between references, with no geographic north or entry bearing.
        lines.append(svg('path',{d:'M'+points[0].x+' '+middle+' Q'+(width-6)+' 4 '+width/2+' 4 T'+breadth[0]/2+' '+middle,'class':'trail'}));
      }
      previous=points;
    }
    return root;
  }
  function scheme(node,plan){
    node.hidden=!plan;
    node.replaceChildren();
    if(!plan)return;
    const line=document.createElement('div'),count=document.createElement('b');
    line.className='schemeCaption';
    line.textContent='Acto '+plan.act+' · '+(plan.kind==='rombo'?'rombo habitual':plan.kind+' · sin escala');
    line.title=plan.source;
    count.textContent=plan.count+' / '+plan.total;
    count.setAttribute('aria-label',plan.count+' de '+plan.total+' pasos confirmados');
    count.title='Pasos confirmados del esquema';
    line.append(count);
    const goal=document.createElement('div'),hint=document.createElement('div');
    goal.className='missionNext';
    goal.textContent=plan.action;
    hint.className='missionHint';
    hint.textContent=plan.hint;
    node.classList.add('scheme');
    node.append(line,graph(plan),goal,hint);
  }
  // Abstract comparison of two examples. No in-game pixels, scale,
  // alignment or navigable edges. These hypotheses never feed the dial.
  function variants(node){
    const root=svg('svg',{viewBox:'0 0 360 128',role:'img',
      'aria-label':'Dos ejemplos. La marca del jefe cambia de lado respecto al claro de cuatro lóbulos.'});
    for(const [x,side,points] of [[88,-1,[[6,-39],[56,4],[-12,39]]],
                                   [272,1,[[-53,-3],[31,-28],[43,32]]]]){
      const g=svg('g',{transform:'translate('+x+' 54)'});
      g.append(svg('path',{d:'M-16 -16 A16 16 0 0 1 16 -16 A16 16 0 0 1 16 16 A16 16 0 0 1 -16 16 A16 16 0 0 1 -16 -16Z',
        'class':'clearing'}));
      for(const [cx,cy] of points)g.append(svg('circle',{cx,cy,r:5,'class':'altar'}));
      g.append(svg('path',{transform:'translate('+(side*56)+' 0)',d:'M0 -9L9 0 0 9 -9 0Z','class':'boss'}));
      g.append(svg('text',{y:66,'text-anchor':'middle'},side<0?'Ejemplo A':'Ejemplo B'));
      root.append(g);
    }
    node.append(root);
  }
  return {mount,scheme,variants};
})();
