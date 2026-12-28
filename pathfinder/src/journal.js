'use strict';
// The characters of a Client.txt chosen by the player, read in the browser and
// never sent. Same rules as desktop/src/log.rs. A name only groups its logins
// and stays here.
const Journal=(()=>{
  const head=/^[^\[\]]*\[(?:INFO|DEBUG) Client \d+\] /;
  const place=/^Generating level \d+ area "(\w{1,64})"/;
  const book=/^: (?:Has recibido [1-9] puntos de habilidad pasiva de set de armas|You have received [1-9] Weapon Set Passive Skill Points)\.$/;
  // The game writes it with that misspelling.
  const feat=/^Achie?vement stored: (\w{1,64})$/;
  const up=/^: (\S+) \(([^()]{1,40})\) (?:es ahora nivel|is now level) (\d+)\.?$/;
  // FNV-1a, to know a character again without keeping the name. The digest
  // shared by the pages of AEON already brings the number.
  function id(name){
    if(/^[0-9a-f]{16}$/.test(name))return name;
    let hash=0xcbf29ce484222325n;
    for(const byte of new TextEncoder().encode(name))hash=BigInt.asUintN(64,(hash^BigInt(byte))*0x100000001b3n);
    return hash.toString(16).padStart(16,'0');
  }
  function open(){
    const fresh=()=>({name:null,class:'',level:0,areas:[],points:[],feats:[],last:'',now:false});
    const add=(list,item)=>{if(!list.includes(item))list.push(item);};
    const known=new Map();
    // Where the logins given to nobody ended.
    const adrift=[];
    // Everybody who levels up in the login, with their class and level. In a party the game names the others too.
    const ups=new Map();
    let login=fresh(),area='',rest='',whole=true;
    // The game only names who levels up. Otherwise the login belongs to the one
    // character that was last seen where it begins, except on the first shore,
    // where all of them start. That only holds while the log has seen everybody
    // start there and come back to where they were. Anything else means that it
    // is missing a character or a visit, and then nobody is taken for another.
    function whose({name,areas:[first]}){
      const shore=first==='G1_1',stray=adrift.indexOf(first);
      const here=[...known].filter(([,run])=>run.last===first).map(([who])=>who);
      const expected=name?known.has(name)?here.includes(name):shore:shore||here.length>0;
      if(!expected&&stray<0)whole=false;
      if(name){
        if(!expected&&stray>=0)adrift.splice(stray,1);
        return name;
      }
      if(whole&&!shore&&here.length===1&&stray<0)return here[0];
      adrift.push(area);
      return null;
    }
    function close(){
      // The login is of the first of them that this log already knows. With none known, of the first.
      const names=[...ups.keys()];
      login.name=names.find(name=>known.has(name))??names[0]??null;
      if(login.name)[login.class,login.level]=ups.get(login.name);
      ups.clear();
      const played=login.name||login.areas.length,name=played?whose(login):null;
      if(played)for(const run of known.values())run.now=false;
      if(name){
        const run=known.get(name)||fresh();
        // The last one played goes to the end.
        known.delete(name);
        known.set(name,run);
        run.class=login.class||run.class;
        run.now=true;
        run.level=Math.max(run.level,login.level);
        for(const code of login.areas)add(run.areas,code);
        for(const code of login.feats)add(run.feats,code);
        run.points.push(...login.points);
        run.last=area||run.last;
      }
      login=fresh();
      area='';
    }
    function line(text){
      const start=head.exec(text);
      if(!start)return;
      const body=text.slice(start[0].length).trimEnd();
      let found;
      if(found=place.exec(body)){
        area=found[1];
        add(login.areas,area);
      }else if(book.test(body)){
        if(area)login.points.push(area);
      }else if(found=feat.exec(body))add(login.feats,found[1]+'@'+area);
      else if(found=up.exec(body))ups.set(found[1],[found[2],Number(found[3])]);
      else if(body.startsWith('Connected to ')&&body.includes('.login.'))close();
    }
    return {
      read(chunk){
        const lines=(rest+chunk).split('\n');
        rest=lines.pop();
        lines.forEach(line);
      },
      // Most recently played character last.
      runs(){
        if(rest)line(rest);
        rest='';
        close();
        return [...known].map(([name,run])=>({class:run.class,level:run.level,areas:run.areas,points:run.points,feats:run.feats,last:run.last,now:run.now,id:id(name)}));
      }
    };
  }
  return {open,id};
})();
if(typeof module!=='undefined')module.exports=Journal;
