// Desktop rehearsal. Creates a new, isolated temporary file. Never opens a game path.
import {mkdtemp,writeFile,appendFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createInterface} from 'node:readline/promises';
const folder=await mkdtemp(join(tmpdir(),'aeon-prueba-'));
const file=join(folder,'Client.txt');
const ui=createInterface({input:process.stdin,output:process.stdout});
try {
  await writeFile(file,'[SCENE] Set Source [The Grelwood]\r\n',{flag:'wx'});
  console.log('Abre el panel de escritorio, elige un perfil de prueba y selecciona este registro sintético:');
  console.log(file);
  console.log('La escena escrita antes de conectar debe ignorarse.');
  const steps=[
    ['Terrenos de caza','[SCENE] Set Source [Hunting Grounds]'],
    ['sin cambio por un mensaje de chat','[INFO Client 1] #test: [SCENE] Set Source [Clearfell]'],
    ['Villafrey','[SCENE] Set Source [Villafrey]'],
    ['zona desconocida, retirar sugerencias','[SCENE] Set Source [Other]'],
    ['El enredo sombrío','[SCENE] Set Source [The Grim Tangle]']
  ];
  for (const [label,line] of steps){
    await ui.question('Pulsa Intro para comprobar: '+label+' ');
    await appendFile(file,line+'\r\n');
  }
  await ui.question('Desconecta el registro en la app y pulsa Intro para borrar la prueba. ');
}finally{
  ui.close();
  await rm(file,{force:true});
  const {rmdir}=await import('node:fs/promises');
  await rmdir(folder);
}
