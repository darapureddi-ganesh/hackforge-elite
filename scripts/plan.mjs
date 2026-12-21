import { resolve } from 'node:path';
import { loadRegistry, planMarkdown, rankTemplates, readBrief } from './contest.mjs';
const args=process.argv.slice(2),i=args.indexOf('--brief');
if(i<0||!args[i+1])throw new Error('Usage: npm run plan -- --brief competition.json');
const root=process.cwd(),brief=readBrief(resolve(root,args[i+1])),ranked=rankTemplates(brief,loadRegistry(root));
console.log(planMarkdown(brief,ranked));
