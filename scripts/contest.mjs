import { readFileSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';

const norm=(value)=>String(value).trim().toLowerCase().replace(/\s+/g,' ');
const unique=(items)=>[...new Set(items.map(x=>String(x).trim()).filter(Boolean))];
export function readBrief(path){
  const raw=JSON.parse(readFileSync(path,'utf8'));
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new Error('Competition brief must be an object.');
  for(const key of ['name','problem'])if(typeof raw[key]!=='string'||!raw[key].trim())throw new Error(`Competition brief requires ${key}.`);
  for(const key of ['targetPlatforms','mandatoryTechnologies','rules','submission'])if(raw[key]!==undefined&&(!Array.isArray(raw[key])||raw[key].some(x=>typeof x!=='string')))throw new Error(`${key} must be an array of strings.`);
  if(raw.deploymentTarget!==undefined&&typeof raw.deploymentTarget!=='string')throw new Error('deploymentTarget must be a string.');
  return {
    name:raw.name.trim(),problem:raw.problem.trim(),sponsor:String(raw.sponsor||''),deadline:String(raw.deadline||''),
    targetPlatforms:unique(raw.targetPlatforms||[]),mandatoryTechnologies:unique(raw.mandatoryTechnologies||[]),
    deploymentTarget:String(raw.deploymentTarget||'').trim(),rules:unique(raw.rules||[]),submission:unique(raw.submission||[]),
    judgingCriteria:Array.isArray(raw.judgingCriteria)?raw.judgingCriteria:[]
  };
}
export function loadRegistry(root){
  const data=JSON.parse(readFileSync(join(root,'templates','registry.json'),'utf8'));
  if(!Array.isArray(data.templates)||!data.templates.length)throw new Error('Template registry is empty.');
  for(const t of data.templates){
    if(!/^[a-z][a-z0-9-]*$/.test(t.id)||!Array.isArray(t.files)||!t.files.length)throw new Error('Invalid template registry entry.');
    for(const key of ['platforms','technologies','deploymentTargets','setup'])if(!Array.isArray(t[key]))throw new Error(`Template ${t.id} needs ${key}.`);
    templateSource(root,t);
  }
  return data.templates;
}
export function templateSource(root,template){
  const source=resolve(root,template.source);
  const approvedRoot=resolve(root,'templates');
  if(template.source!=='.'&&!(source===approvedRoot||source.startsWith(approvedRoot+sep)))throw new Error(`Template ${template.id} source must be inside templates/.`);
  const real=realpathSync(source);
  if(template.source!=='.'&&!(real===approvedRoot||real.startsWith(approvedRoot+sep)))throw new Error(`Template ${template.id} source resolves outside templates/.`);
  return source;
}
export function safeTemplateFile(source,file){
  if(typeof file!=='string'||!file||isAbsolute(file)||file.split(/[\\/]/).includes('..'))throw new Error(`Unsafe template file: ${file}`);
  const target=resolve(source,file),rel=relative(source,target);
  if(rel.startsWith('..')||isAbsolute(rel))throw new Error(`Unsafe template file: ${file}`);
  const real=realpathSync(target);
  if(real!==source&&!real.startsWith(source+sep))throw new Error(`Template file resolves outside source: ${file}`);
  return target;
}
export function gapsFor(brief,template){
  const supportedPlatforms=new Set(template.platforms.map(norm));
  const supportedTechnologies=new Set(template.technologies.map(norm));
  const supportedDeployments=new Set(template.deploymentTargets.map(norm));
  return [
    ...brief.targetPlatforms.filter(x=>!supportedPlatforms.has(norm(x))).map(x=>`Platform: ${x}`),
    ...brief.mandatoryTechnologies.filter(x=>!supportedTechnologies.has(norm(x))).map(x=>`Technology: ${x}`),
    ...(brief.deploymentTarget&&!supportedDeployments.has(norm(brief.deploymentTarget))?[`Deployment: ${brief.deploymentTarget}`]:[])
  ];
}
export function rankTemplates(brief,templates){return templates.map(template=>({template,gaps:gapsFor(brief,template)})).sort((a,b)=>a.gaps.length-b.gaps.length||a.template.id.localeCompare(b.template.id));}
export function planMarkdown(brief,ranked){
  const top=ranked[0];
  return `# Architecture plan: ${brief.name}\n\n## Contest requirements\n\n- Platforms: ${brief.targetPlatforms.join(', ')||'Not specified'}\n- Mandatory technologies: ${brief.mandatoryTechnologies.join(', ')||'Not specified'}\n- Deployment: ${brief.deploymentTarget||'Not specified'}\n\n## Template selection\n\n${top.gaps.length?`No compatible starter is registered. Closest available: **${top.template.label}** (${top.template.id}).`:`Recommended starter: **${top.template.label}** (${top.template.id}).`}\n\n${top.gaps.length?'Adaptation required before contest compliance:\n'+top.gaps.map(x=>`- ${x}`).join('\n'):'The declared platform, technology and deployment labels match this starter. Verify actual compliance against contest rules.'}\n\n${top.template.notes||''}\n\n## Manual review\n\n${[...brief.rules,...brief.submission].map(x=>`- [ ] ${x}`).join('\n')||'- [ ] Read the official contest rules and submission requirements.'}\n\nA label match does not prove that an integration, deployment or submission is complete. Record test and review evidence before marking requirements verified.\n`;
}
