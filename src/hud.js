'use strict';
// This view receives a short public label and bearing only, never PNGs,
// game data, a profile, file paths or commands.
const channel=new BroadcastChannel('aeon-'+window.__AEON_HUD);
const get=id=>document.getElementById(id);
const directions='↑↗→↘↓↙←↖';
let timer;
function present({zone,title,state,tone,arrow,mark,at,f9,presses}){
  clearInterval(timer);
  const index=arrow?.length===1?directions.indexOf(arrow):-1;
  const dot=mark?.length===1?directions.indexOf(mark):-1;
  get('zone').textContent=zone;
  function paint(){
    const elapsed=at?Math.floor((Date.now()-at)/1000):0;
    const stale=!!at&&(elapsed<0||elapsed>=30);
    const pointing=index>=0&&!stale;
    get('card').dataset.tone=stale?'expired':tone;
    get('state').textContent=stale?'Sin rumbo':state;
    get('target').textContent=stale?(f9?'Actualiza con TAB y F9':'Actualiza la referencia'):title;
    const key=f9?(presses?'F9 ×'+presses:'F9'):'';
    get('elapsed').textContent=[key,!at||stale?'':elapsed+' s'].filter(Boolean).join(' · ');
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
}
channel.onmessage=({data})=>{if(data&&data.type==='bearing')present(data);};
channel.postMessage('ready');
