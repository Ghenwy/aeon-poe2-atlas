const test=require('node:test');
const assert=require('node:assert/strict');
const Journal=require('../src/journal');

const line=text=>'2026/12/14 01:00:00 1 a [INFO Client 7] '+text+'\r\n';
const login=line('Connected to x.login.pathofexile2.com in 9ms.');
const area=code=>'2026/12/14 01:00:01 1 a [DEBUG Client 7] Generating level 9 area "'+code+'" with seed 3\r\n';
const book=line(': Has recibido 2 puntos de habilidad pasiva de set de armas.');
const level=(name,kind,n)=>line(': '+name+' ('+kind+') es ahora nivel '+n);
const read=(...chunks)=>{
  const journal=Journal.open();
  chunks.forEach(journal.read);
  return journal.runs();
};

test('Characters are told apart by login, the last one played at the end',()=>{
  const log=[login,area('G1_1'),area('G1_11'),book,level('Uno','Duelista',12),
    login,area('G1_1'),level('Dos','Bruja',2),
    login,area('G1_town'),book,level('Dos','Infernalista',24),line('Achivement stored: FRAct1Complete'),line('Achivement stored: FRAct1Complete'),
    // A login without a level-up cannot be attributed.
    login,area('G2_8'),book].join('');
  const runs=read(log);
  assert.deepEqual(runs.map(({id,...run})=>run),[
    {class:'Duelista',level:12,areas:['G1_1','G1_11'],points:['G1_11'],feats:[],last:'G1_11',now:false},
    {class:'Infernalista',level:24,areas:['G1_1','G1_town'],points:['G1_town'],feats:['FRAct1Complete@G1_town'],last:'G1_town',now:false}
  ]);
  assert.ok(!JSON.stringify(runs).includes('Dos'));
  // Split anywhere, even inside a line, it reads the same.
  for(const at of [1,57,200,log.length-3])assert.deepEqual(read(log.slice(0,at),log.slice(at)),runs);
});

test('A login without a level-up belongs to whoever was last seen where it begins',()=>{
  const log=[login,area('G1_1'),area('G1_11'),level('Uno','Duelista',12),login,area('G1_1'),area('G1_town'),level('Dos','Bruja',9)].join('');
  assert.deepEqual(read(log).map(run=>run.now),[false,true]);
  const [other,mine]=read(log,login,area('G1_11'),area('G1_12'),line('Achivement stored: FRGemSkull1'));
  assert.deepEqual([other.class,other.now,mine.class,mine.level,mine.now,mine.last],['Bruja',false,'Duelista',12,true,'G1_12']);
  assert.deepEqual(mine.feats,['FRGemSkull1@G1_12']);
  // Two of them in the same place, or a new character on the shore.
  for(const start of ['G1_town','G1_1']){
    const runs=read(log,login,area('G1_town'),level('Uno','Duelista',13),login,area(start));
    assert.ok(runs.every(run=>!run.now),start);
  }
  // Leaving at the choice of character changes nothing.
  assert.deepEqual(read(log,login).map(run=>run.now),[false,true]);
});

test('A login is given to nobody in a log that has missed something',()=>{
  const one=[login,area('G1_1'),area('G1_11'),level('Uno','Duelista',12)].join(''),enters=(...codes)=>login+codes.map(area).join('')+book;
  const nobody=(why,...chunks)=>{
    const [run]=read(...chunks);
    assert.deepEqual([run.now,run.points,run.areas.includes('G1_12')],[false,[],false],why);
  };
  nobody('it starts with someone halfway',login,area('G1_11'),level('Uno','Duelista',12),enters('G1_11','G1_12'));
  nobody('someone never named has played',one,login,area('G2_town'),enters('G1_11','G1_12'));
  nobody('a visit of the one it knows is missing',one,login,area('G2_1'),level('Uno','Duelista',13),enters('G2_1','G1_12'));
});

test('A login that could be of two characters is settled when one of them goes on',()=>{
  const both=[login,area('G1_1'),area('G1_town'),level('Uno','Duelista',12),login,area('G1_1'),area('G1_town'),level('Dos','Bruja',9),
    login,area('G1_town'),area('G1_9')].join('');
  const uno=read(both,login,area('G1_9'),area('G1_11'),level('Uno','Duelista',13),login,area('G1_11'),area('G1_12')).at(-1);
  assert.deepEqual([uno.class,uno.now,uno.last],['Duelista',true,'G1_12']);
  // Until then, whoever was already there may not be the one who enters.
  const three=read(both,login,area('G1_1'),area('G1_9'),level('Tres','Monje',8),login,area('G1_9'),area('G1_12'));
  assert.ok(three.every(run=>!run.now&&!run.areas.includes('G1_12')));
});

test('A name becomes the same number as in the application',()=>{
  // Published FNV-1a vectors. desktop/src/log.rs checks them too.
  assert.equal(Journal.id('a'),'af63dc4c8601ec8c');
  assert.equal(Journal.id('foobar'),'85944171f73967e8');
  assert.equal(Journal.id('Ñu').length,16);
});

test('The digest shared by the pages gives the same characters as the file',()=>{
  const source=require('node:fs').readFileSync(require('node:path').join(__dirname,'../../portal/js/resumen.js'),'utf8');
  const digest=new Function(source+';return Resumen;')()();
  const log=[login,area('G1_1'),area('G1_11'),book,level('Uno','Duelista',12),login,area('G1_1'),area('G1_12'),
    line('Achivement stored: FRGemSkull1'),line('#Otro: hola'),level('Dos','Bruja',14)].join('');
  digest.anota(log);
  assert.deepEqual(read(digest.texto()),read(log));
  // It leaves out the zones already seen, but not the one where a login begins.
  const later=[login,area('G1_12'),area('G1_town'),level('Dos','Bruja',15),login,area('G1_town'),area('G1_13_1')].join('');
  digest.anota(later);
  assert.deepEqual(read(digest.texto()),read(log+later));
  assert.equal(read(log+later).at(-1).now,true);
  // In a party, whoever goes with the character can level up first. The digest keeps the levels of the character.
  const party=[login,area('G1_13_1'),area('G1_14'),level('Amigo','Monje',40),level('Dos','Bruja',16),level('Amigo','Monje',41),level('Dos','Bruja',17)].join('');
  digest.anota(party);
  assert.deepEqual(read(digest.texto()),read(log+later+party));
  assert.deepEqual(read(log+later+party).map(run=>run.level),[12,17]);
  assert.ok(!/Uno|Dos|Amigo|hola/.test(digest.texto()));
});

test('Two books in the same place are two, in either language',()=>{
  const en=line(': You have received 2 Weapon Set Passive Skill Points.');
  assert.deepEqual(read(login,area('G1_town'),en,en,line(': Dos (Witch) is now level 9'))[0].points,['G1_town','G1_town']);
});

test('Chat and party members never count',()=>{
  const said=text=>['#Otro: '+text,'$Otro: '+text,'@From Otro: '+text,'Otro: '+text,'%Otro: '+text].map(line).join('');
  const [run,...more]=read(login,area('G1_2'),level('Dos','Bruja',3),level('Amigo','Monje',40),
    said('Generating level 9 area "G5_1" with seed 3'),said(': Has recibido 2 puntos de habilidad pasiva de set de armas.'),
    said('Achivement stored: FRGemSkull1'),said(': Dos (Bruja) es ahora nivel 90'),
    'Generating level 9 area "G4_1_1" with seed 3\n',line('Achivement stored: dos palabras'));
  assert.deepEqual([run.class,run.level,run.areas,run.points,run.feats,more],['Bruja',3,['G1_2'],[],[],[]]);
});

test('In a party the login is of the character already known, whoever levels up first',()=>{
  const mine=[login,area('G1_1'),area('G1_11'),level('Uno','Duelista',12)].join('');
  const runs=read(mine,login,area('G1_11'),area('G1_12'),book,level('Amigo','Monje',40),level('Uno','Duelista',13),level('Amigo','Monje',41));
  assert.deepEqual(runs.map(run=>[run.class,run.level,run.areas,run.points,run.last,run.now]),[['Duelista',13,['G1_1','G1_11','G1_12'],['G1_12'],'G1_12',true]]);
  // The same when the known one is not where it was left: it is still the only name that is ours.
  const away=read(mine,login,area('G2_1'),level('Amigo','Monje',40),level('Uno','Duelista',13));
  assert.deepEqual(away.map(run=>[run.class,run.level,run.last]),[['Duelista',13,'G2_1']]);
});

test('Nothing usable is nothing',()=>{
  assert.deepEqual(read(''),[]);
  assert.deepEqual(read('hola\nmundo'),[]);
  assert.deepEqual(read(login,area('G1_1')),[]);
});
