import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { auditBrief, gapsFor, loadRegistry, planMarkdown, rankTemplates, readBrief, safeTemplateFile } from '../scripts/contest.mjs';

const root=resolve('.'),web={id:'web',label:'Web',platforms:['web'],technologies:['Next.js'],deploymentTargets:['vm'],notes:''};
describe('contest architecture selection',()=>{
  it('matches a compatible brief without claiming completed compliance',()=>{
    const brief=readBrief(resolve(root,'competition.example.json'));
    const ranked=rankTemplates(brief,loadRegistry(root));
    expect(ranked[0].gaps).toEqual([]);
    expect(planMarkdown(brief,ranked)).toContain('Verify actual compliance');
  });
  it('records unsupported platforms, technologies and deployment',()=>{
    const brief={targetPlatforms:['mobile'],mandatoryTechnologies:['Python'],deploymentTarget:'app store'};
    expect(gapsFor(brief,web)).toEqual(['Platform: mobile','Technology: Python','Deployment: app store']);
  });
  it('rejects template path traversal',()=>{
    expect(()=>safeTemplateFile(root,'../secret')).toThrow('Unsafe template file');
  });
  it('requires an official source and evidence before a rule passes',()=>{
    const brief={officialSources:[{url:'https://example.test/rules'}],requirements:[{id:'r1',text:'Use sponsor API',mandatory:true,sourceUrl:'https://example.test/rules',status:'verified',evidence:''}]};
    expect(auditBrief(brief).intakeReady).toBe(true);
    expect(auditBrief(brief).submissionReady).toBe(false);
    brief.requirements[0].evidence='tests/api.test.ts';
    expect(auditBrief(brief).submissionReady).toBe(true);
    brief.requirements[0].sourceUrl='https://unlisted.test/rules';
    expect(auditBrief(brief).submissionReady).toBe(false);
  });
});
