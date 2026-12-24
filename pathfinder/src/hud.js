'use strict';
const channel=new BroadcastChannel('aeon-'+window.__AEON_HUD);
const present=Instrument.mount(document.getElementById('hudInstrument'),true);
const plan=document.getElementById('hudPlan');
const density=window.__AEON_DENSITY||'micro';
document.body.dataset.density=density;
channel.onmessage=({data})=>{
  if(data?.type!=='bearing')return;
  present(data);
  if(density!=='micro')Instrument.scheme(plan,data.mission);
};
channel.postMessage('ready');
