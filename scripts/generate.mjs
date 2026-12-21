import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { gapsFor, loadRegistry, planMarkdown, rankTemplates, readBrief, safeTemplateFile, templateSource } from './contest.mjs';

const args=process.argv.slice(2);
function flag(name){const i=args.indexOf(`--${name}`);return i<0?'':args[i+1]||''}
const root=process.cwd(),briefPath=flag('brief');
const brief=briefPath?readBrief(resolve(root,briefPath)):{name:flag('name'),problem:flag('description'),sponsor:'',deadline:'',targetPlatforms:['web'],mandatoryTechnologies:[],deploymentTarget:'',rules:[],submission:[],judgingCriteria:[]};
const name=flag('name')||brief.name,description=flag('description')||brief.problem;
const slug=flag('slug')||name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const theme=flag('theme')||'forest';
if(!name||!description||!/^[a-z][a-z0-9-]{1,48}$/.test(slug))throw new Error('Usage: npm run generate -- --brief competition.json [--template id] [--slug project-name] [--theme forest|ocean|ember]');
if(!['forest','ocean','ember'].includes(theme))throw new Error('Theme must be forest, ocean or ember.');
const templates=loadRegistry(root),chosen=flag('template')?templates.find(x=>x.id===flag('template')):rankTemplates(brief,templates)[0].template;
if(!chosen)throw new Error(`Unknown template: ${flag('template')}. Registered: ${templates.map(x=>x.id).join(', ')}`);
const gaps=gapsFor(brief,chosen),base=resolve(root,'generated'),target=resolve(base,slug);
if(gaps.length&&!flag('template'))throw new Error(`No compatible starter is registered. Run npm run plan -- --brief ${briefPath||'competition.json'}, then add a complete template or explicitly choose --template ${chosen.id} as an adaptation base. Gaps: ${gaps.join('; ')}`);
if(!target.startsWith(base+sep)||existsSync(target))throw new Error('Unsafe or existing project path.');
const source=templateSource(root,chosen);
for(const item of chosen.files)safeTemplateFile(source,item);
mkdirSync(target,{recursive:true});
for(const item of chosen.files){const destination=join(target,item);mkdirSync(dirname(destination),{recursive:true});cpSync(join(source,item),destination,{recursive:true})}
const pkgPath=join(target,'package.json');
if(existsSync(pkgPath)){const pkg=JSON.parse(readFileSync(pkgPath,'utf8'));pkg.name=slug;if(pkg.scripts){delete pkg.scripts.generate;delete pkg.scripts.plan}writeFileSync(pkgPath,JSON.stringify(pkg,null,2)+'\n')}
const lockPath=join(target,'package-lock.json');
if(existsSync(lockPath)){const lock=JSON.parse(readFileSync(lockPath,'utf8'));lock.name=slug;if(lock.packages?.[''])lock.packages[''].name=slug;writeFileSync(lockPath,JSON.stringify(lock,null,2)+'\n')}
for(const file of ['src/app/layout.tsx','src/app/page.tsx']){const path=join(target,file);if(existsSync(path))writeFileSync(path,readFileSync(path,'utf8').replaceAll('HackForge Elite',name))}
const cssPath=join(target,'src/app/globals.css');
if(existsSync(cssPath)){let css=readFileSync(cssPath,'utf8');if(theme==='ocean')css=css.replaceAll('#176e4d','#185f85').replaceAll('#112b22','#102d40');if(theme==='ember')css=css.replaceAll('#176e4d','#9b4c2f').replaceAll('#112b22','#38251d');writeFileSync(cssPath,css)}
const selectedBrief={...brief,name,problem:description,theme,templateId:chosen.id,adaptationGaps:gaps,architectureStatus:gaps.length?'adaptation-required':'starter-compatible'};
writeFileSync(join(target,'competition.json'),JSON.stringify(selectedBrief,null,2)+'\n');
writeFileSync(join(target,'ARCHITECTURE_PLAN.md'),planMarkdown(selectedBrief,[{template:chosen,gaps}]));
writeFileSync(join(target,'README.md'),`# ${name}\n\n${description}\n\nSelected starter: ${chosen.label}. Architecture status: **${selectedBrief.architectureStatus}**.\n\n## Starter setup\n\n${chosen.setup.map(x=>`- \`${x}\``).join('\n')}\n\nThese commands are starter instructions, not proof of contest compliance. Review \`ARCHITECTURE_PLAN.md\`, \`competition.json\` and the official rules. Adapt the app for the contest's platform, services and deployment target.\n`);
writeFileSync(join(target,'AGENTS.md'),`# Codex instructions for ${name}\n\nProblem: ${description}\n\nTarget platforms: ${brief.targetPlatforms.join(', ')||'unspecified'}\nMandatory technologies: ${brief.mandatoryTechnologies.join(', ')||'unspecified'}\nDeployment target: ${brief.deploymentTarget||'unspecified'}\n\nAdaptation gaps:\n${gaps.map(x=>`- ${x}`).join('\n')||'- None identified by label matching; inspect official rules.'}\n\nRead competition.json and ARCHITECTURE_PLAN.md before editing. Follow official contest rules, inspect the codebase, implement real functionality, preserve working features, validate inputs, enforce server-side authorization, keep secrets out of Git, run the appropriate tests and build, and document incomplete work. Do not claim a requirement is satisfied without evidence.\n`);
console.log(`Generated ${chosen.id} project at ${target}`);
if(gaps.length)console.warn(`Adaptation required: ${gaps.join('; ')}`);
