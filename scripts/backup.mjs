import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const source=join(process.cwd(),'pb_data');
if(!existsSync(source))throw new Error('No pb_data directory. Start PocketBase first.');
const target=join(process.cwd(),'backups',new Date().toISOString().replaceAll(':','-'));
mkdirSync(target,{recursive:true});cpSync(source,target,{recursive:true});
console.log(`Copied PocketBase data to ${target}. Stop PocketBase first for a consistent backup.`);
