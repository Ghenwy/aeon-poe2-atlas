// Opt-in replay from tab_map.py. Stress the same observation, never train on it.
// The interior probe explicitly asks for a return to the original entrance.
async (input, index)=>{
  const bitmap=await createImageBitmap(input.files[0],{colorSpaceConversion:'none'});
  input.value='';
  const {width,height}=bitmap;
  const canvas=new OffscreenCanvas(width,height);
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(bitmap,0,0);
  bitmap.close();
  const {data}=ctx.getImageData(0,0,width,height);
  canvas.width=0;
  const zone=index===4?'tomb':'cemetery';
  const targets=index===4?['cemetery']:['tomb','mausoleum'];
  const buffer=new Uint8ClampedArray(data.length);
  const times=[];
  function check(pixels){
    const t=performance.now();
    const {state,routes}=TabRoute.analyze({width,height,data:pixels},zone,targets);
    times.push(Math.round(performance.now()-t));
    return JSON.stringify([state,routes]);
  }
  let shifts=0,levels=0;
  try{
    const reference=check(data);
    if(index>=5?reference!==JSON.stringify(['unsupported',[]]):!JSON.parse(reference)[1].length){
      throw Error('Pilot observation missing or negative control accepted');
    }
    if(index<5){
      for(const [x,y] of [[0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[0,1],[0,2],[0,3],
        [0,4],[0,5],[5,3],[11,7],[20,10],[14,-12],[-6,0],[-13,-11]]){
        buffer.fill(0);
        buffer.set(data.subarray(0,width*4*120));
        for(let j=120;j<height-100;j++){
          const a=4*(j*width+Math.floor(width*.17)),b=4*(j*width+Math.floor(width*.83));
          buffer.set(data.subarray(a,b),a+4*(x+y*width));
        }
        if(check(buffer)!==reference)throw Error('Result changed on shift '+x+','+y);
        shifts++;
      }
    }
    for(const delta of [-12,-10,-6,-4,-3,-2,-1,0,1,2,3,4,6,10,12]){
      for(let i=0;i<buffer.length;i+=4){
        buffer[i]=data[i]+delta;
        buffer[i+1]=data[i+1]+delta;
        buffer[i+2]=data[i+2]+delta;
        buffer[i+3]=data[i+3];
      }
      if(check(buffer)!==reference)throw Error('Result changed at brightness offset '+delta);
      levels++;
    }
    return {shifts,levels,times};
  }finally{
    data.fill(0);
    buffer.fill(0);
  }
}
