import { resolve } from 'node:path';
import { auditBrief, auditMarkdown, readBrief } from './contest.mjs';
const args=process.argv.slice(2),i=args.indexOf('--brief');
if(i<0||!args[i+1])throw new Error('Usage: npm run audit -- --brief competition.json [--gate intake|submission]');
const brief=readBrief(resolve(process.cwd(),args[i+1]));
const audit=auditBrief(brief);
console.log(auditMarkdown(brief));
const g=args.indexOf('--gate');
if(g>=0){const gate=args[g+1];if(!['intake','submission'].includes(gate))throw new Error('Gate must be intake or submission.');if(!(gate==='intake'?audit.intakeReady:audit.submissionReady))process.exitCode=1;}
