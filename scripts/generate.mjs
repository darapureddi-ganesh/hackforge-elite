import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
const args=process.argv.slice(2);
function flag(name){const i=args.indexOf(`--${name}`);return i<0?'':args[i+1]||''}
const name=flag('name'),description=flag('description'),slug=flag('slug')||name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const theme=flag('theme')||'forest';
if(!name||!description||!/^[a-z][a-z0-9-]{1,48}$/.test(slug))throw new Error('Usage: npm run generate -- --name "Project Name" --description "Problem" [--slug project-name] [--theme forest|ocean|ember]');
if(!['forest','ocean','ember'].includes(theme))throw new Error('Theme must be forest, ocean or ember.');
const root=process.cwd(),base=resolve(root,'generated'),target=resolve(base,slug);
if(!target.startsWith(base+sep)||existsSync(target))throw new Error('Unsafe or existing project path.');
mkdirSync(target,{recursive:true});
for(const item of ['src','pb_migrations','tests','scripts','package.json','package-lock.json','tsconfig.json','next.config.ts','postcss.config.mjs','playwright.config.ts','vitest.config.ts','.env.example','.gitignore']){
  if(item==='scripts'){mkdirSync(join(target,'scripts'));for(const file of ['pocketbase.mjs','backup.mjs'])cpSync(join(root,'scripts',file),join(target,'scripts',file));}
  else cpSync(join(root,item),join(target,item),{recursive:true});
}
const pkgPath=join(target,'package.json'),pkg=JSON.parse(readFileSync(pkgPath,'utf8'));pkg.name=slug;delete pkg.scripts.generate;writeFileSync(pkgPath,JSON.stringify(pkg,null,2)+'\n');
const lockPath=join(target,'package-lock.json'),lock=JSON.parse(readFileSync(lockPath,'utf8'));lock.name=slug;lock.packages[''].name=slug;writeFileSync(lockPath,JSON.stringify(lock,null,2)+'\n');
const layoutPath=join(target,'src/app/layout.tsx');writeFileSync(layoutPath,readFileSync(layoutPath,'utf8').replaceAll('HackForge Elite',name));
const pagePath=join(target,'src/app/page.tsx');writeFileSync(pagePath,readFileSync(pagePath,'utf8').replaceAll('HackForge Elite',name));
const cssPath=join(target,'src/app/globals.css');let css=readFileSync(cssPath,'utf8');if(theme==='ocean')css=css.replace('#176e4d','#185f85').replace('#112b22','#102d40');if(theme==='ember')css=css.replace('#176e4d','#9b4c2f').replace('#112b22','#38251d');writeFileSync(cssPath,css);
writeFileSync(join(target,'competition.json'),JSON.stringify({name,description,theme,requirements:[],judgingCriteria:[],deadline:null},null,2)+'\n');
writeFileSync(join(target,'README.md'),`# ${name}\n\n${description}\n\n## Run locally\n\n1. Install Node.js 20+ and run \`npm ci\`.\n2. In one terminal run \`npm run pb\`.\n3. In another run \`npm run dev\`.\n4. Open http://localhost:3000 and register an account.\n\nThe PocketBase database is local in \`pb_data/\` and excluded from Git. Edit \`competition.json\` and \`AGENTS.md\` for this competition.\n`);
writeFileSync(join(target,'AGENTS.md'),`# Codex instructions for ${name}\n\nProblem: ${description}\n\nRead competition.json before changing code. Respect mandatory technologies and submission rules. Inspect the existing codebase. Build real functionality, preserve working features, validate inputs, enforce PocketBase collection rules, keep secrets out of Git, avoid unnecessary dependencies, run npm test and npm run build, and document incomplete work. Do not claim a requirement is verified without evidence.\n`);
console.log(`Generated independent project at ${target}`);
