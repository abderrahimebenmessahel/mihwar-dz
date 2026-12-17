import {spawn} from 'node:child_process';
export async function preview(port=4328){
  const server=spawn(process.execPath,['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port',String(port)],{stdio:['ignore','pipe','pipe']});
  await new Promise((resolve,reject)=>{server.stdout.on('data',data=>{if(data.toString().includes(String(port)))resolve();});server.on('exit',code=>reject(Error(`Preview ${code}`)));});
  return {origin:`http://127.0.0.1:${port}`,close:()=>server.kill()};
}
