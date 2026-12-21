import { readFileSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';

const norm=(value)=>String(value).trim().toLowerCase().replace(/\s+/g,' ');
const unique=(items)=>[...new Set(items.map(x=>String(x).trim()).filter(Boolean))];
function validUrl(value){try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)}catch{return false}}
export function readBrief(path){
  const raw=JSON.parse(readFileSync(path,'utf8'));
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new Error('Competition brief must be an object.');
  for(const key of ['name','problem'])if(typeof raw[key]!=='string'||!raw[key].trim())throw new Error(`Competition brief requires ${key}.`);
  for(const key of ['targetPlatforms','mandatoryTechnologies','rules','submission'])if(raw[key]!==undefined&&(!Array.isArray(raw[key])||raw[key].some(x=>typeof x!=='string')))throw new Error(`${key} must be an array of strings.`);
  if(raw.deploymentTarget!==undefined&&typeof raw.deploymentTarget!=='string')throw new Error('deploymentTarget must be a string.');
  if(raw.officialSources!==undefined&&!Array.isArray(raw.officialSources))throw new Error('officialSources must be an array.');
  const officialSources=(raw.officialSources||[]).map((s,i)=>{
    if(!s||typeof s!=='object'||typeof s.url!=='string'||!validUrl(s.url))throw new Error(`officialSources[${i}] requires an HTTP(S) URL.`);
    return {title:String(s.title||s.url).trim(),url:s.url.trim(),checkedAt:String(s.checkedAt||'').trim()};
  });
  if(raw.requirements!==undefined&&!Array.isArray(raw.requirements))throw new Error('requirements must be an array.');
  const explicit=(raw.requirements||[]).map((r,i)=>{
    if(!r||typeof r!=='object'||typeof r.text!=='string'||!r.text.trim())throw new Error(`requirements[${i}] needs text.`);
    const status=String(r.status||'unreviewed');
    if(!['unreviewed','planned','implemented','verified','blocked'].includes(status))throw new Error(`Invalid requirement status: ${status}`);
    return {id:String(r.id||`requirement-${i+1}`),text:r.text.trim(),category:String(r.category||'rule'),mandatory:r.mandatory!==false,sourceUrl:String(r.sourceUrl||'').trim(),status,evidence:String(r.evidence||'').trim()};
  });
  const legacy=[...(raw.rules||[]).map((text,i)=>({id:`rule-${i+1}`,text,category:'rule',mandatory:true,sourceUrl:'',status:'unreviewed',evidence:''})),...(raw.submission||[]).map((text,i)=>({id:`submission-${i+1}`,text,category:'submission',mandatory:true,sourceUrl:'',status:'unreviewed',evidence:''}))];
  const requirements=[...explicit];
  for(const item of legacy)if(!requirements.some(r=>norm(r.text)===norm(item.text)))requirements.push(item);
  return {
    name:raw.name.trim(),problem:raw.problem.trim(),sponsor:String(raw.sponsor||''),deadline:String(raw.deadline||''),
    targetPlatforms:unique(raw.targetPlatforms||[]),mandatoryTechnologies:unique(raw.mandatoryTechnologies||[]),
    deploymentTarget:String(raw.deploymentTarget||'').trim(),rules:unique(raw.rules||[]),submission:unique(raw.submission||[]),
    judgingCriteria:Array.isArray(raw.judgingCriteria)?raw.judgingCriteria:[],officialSources,requirements
  };
}
export function auditBrief(brief){
  const sources=new Set(brief.officialSources.map(s=>s.url));
  const rows=brief.requirements.map(r=>({
    ...r,sourceRecorded:!!r.sourceUrl&&sources.has(r.sourceUrl),
    verified:r.status==='verified'&&!!r.evidence&&!!r.sourceUrl&&sources.has(r.sourceUrl)
  }));
  const issues=[];
  if(!brief.officialSources.length)issues.push('No official competition source recorded.');
  if(!rows.length)issues.push('No competition requirements recorded.');
  for(const r of rows){
    if(!r.sourceRecorded)issues.push(`${r.id}: missing a matching official source.`);
    if(r.status==='verified'&&!r.evidence)issues.push(`${r.id}: marked verified without evidence.`);
  }
  const intakeReady=!!brief.officialSources.length&&!!rows.length&&rows.every(r=>r.sourceRecorded);
  const mandatoryRows=rows.filter(r=>r.mandatory);
  return {rows,issues,intakeReady,submissionReady:intakeReady&&!!mandatoryRows.length&&mandatoryRows.every(r=>r.verified)};
}
export function auditMarkdown(brief){
  const audit=auditBrief(brief);
  return `# Competition rules audit: ${brief.name}\n\nOfficial sources: ${brief.officialSources.length}. Intake ready: **${audit.intakeReady?'yes':'no'}**. Mandatory rules verified: **${audit.submissionReady?'yes':'no'}**.\n\n| Requirement | Source | Status | Evidence |\n|---|---|---|---|\n${audit.rows.map(r=>`| ${r.text.replaceAll('|','\\|')} | ${r.sourceRecorded?r.sourceUrl:'MISSING'} | ${r.status} | ${r.verified?r.evidence:'Unverified'} |`).join('\n')||'| No requirements recorded | — | — | — |'}\n\n## Issues\n\n${audit.issues.map(x=>`- ${x}`).join('\n')||'- No structural issues. Review the official rules and implementation evidence manually.'}\n\nA status field and a source reference are records, not independent proof that a rule is satisfied.\n`;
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
  return `# Architecture plan: ${brief.name}\n\n## Competition understanding\n\nProblem: ${brief.problem}\n\nSponsor: ${brief.sponsor||'Not recorded'}\n\nDeadline: ${brief.deadline||'Not recorded'}\n\nOfficial sources:\n${brief.officialSources.map(s=>`- ${s.title}: ${s.url}`).join('\n')||'- None recorded; verify the official contest page and rules.'}\n\nJudging criteria:\n${brief.judgingCriteria.map(c=>`- ${c.name}: ${c.weight}%`).join('\n')||'- Not recorded; check the official rubric.'}\n\n## Contest architecture requirements\n\n- Platforms: ${brief.targetPlatforms.join(', ')||'Not specified'}\n- Mandatory technologies: ${brief.mandatoryTechnologies.join(', ')||'Not specified'}\n- Deployment: ${brief.deploymentTarget||'Not specified'}\n\n## Template selection\n\n${top.gaps.length?`No compatible starter is registered. Closest available: **${top.template.label}** (${top.template.id}).`:`Recommended starter: **${top.template.label}** (${top.template.id}).`}\n\n${top.gaps.length?'Adaptation required before contest compliance:\n'+top.gaps.map(x=>`- ${x}`).join('\n'):'The declared platform, technology and deployment labels match this starter. Verify actual compliance against contest rules.'}\n\n${top.template.notes||''}\n\n${auditMarkdown(brief)}\n`;
}
