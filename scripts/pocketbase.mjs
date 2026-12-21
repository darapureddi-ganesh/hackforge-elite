import { spawn } from 'node:child_process';
import { createWriteStream, existsSync, mkdirSync } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { join } from 'node:path';
import { platform, arch } from 'node:process';

const version='0.43.3';
const os=platform==='win32'?'windows':platform==='darwin'?'darwin':platform==='linux'?'linux':null;
const cpu=arch==='x64'?'amd64':arch==='arm64'?'arm64':null;
if(!os||!cpu) throw new Error(`Unsupported platform: ${platform}/${arch}`);
const root=process.cwd(), local=join(root,'.local'), binary=join(local,platform==='win32'?'pocketbase.exe':'pocketbase');
mkdirSync(local,{recursive:true});
if(!existsSync(binary)){
  const url=`https://ganigeorgiev.com/meta/pocketbase/pocketbase/download/v${version}/pocketbase_${version}_${os}_${cpu}.zip`;
  const zip=join(local,'pocketbase.zip');
  console.log(`Downloading PocketBase ${version} from ${url}`);
  const response=await fetch(url); if(!response.ok||!response.body)throw new Error(`Download failed: HTTP ${response.status}`);
  await pipeline(response.body,createWriteStream(zip));
  const child=platform==='win32' ? spawn('tar',['-xf',zip,'-C',local],{stdio:'inherit'}) : spawn('unzip',['-o',zip,'-d',local],{stdio:'inherit'});
  await new Promise((resolve,reject)=>{child.on('error',reject);child.on('exit',code=>code===0?resolve():reject(new Error(`Extraction failed: ${code}`)))});
}
const child=spawn(binary,['serve','--http=127.0.0.1:8090','--dir=pb_data','--migrationsDir=pb_migrations'],{stdio:'inherit',cwd:root});
child.on('exit',code=>process.exit(code||0));
