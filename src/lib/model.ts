import { z } from 'zod';

export const criterionSchema = z.object({ name: z.string().min(1), weight: z.number().min(0).max(100), score: z.number().min(0).max(5).default(0), rationale: z.string().default('') });
export const requirementSchema = z.object({ id: z.string(), text: z.string().min(1), category: z.string().default('Rule'), status: z.enum(['pending','implemented','verified','blocked']).default('pending'), sourceUrl: z.string().default(''), evidence: z.string().default('') });
export const conceptSchema = z.object({ id: z.string(), name: z.string().min(1), users: z.string().default(''), solution: z.string().default(''), differentiator: z.string().default(''), scores: z.record(z.string(), z.number().min(0).max(5)).default({}), rationale: z.string().default('') });
export const evidenceSchema = z.object({ id: z.string(), claim: z.string().min(1), method: z.string().default(''), result: z.string().default(''), reference: z.string().default(''), verified: z.boolean().default(false) });
export const workspaceSchema = z.object({
  description: z.string().default(''), sponsor: z.string().default(''), deadline: z.string().default(''), officialUrl: z.string().default(''), rules: z.string().default(''), targetPlatforms: z.array(z.string()).default([]), mandatoryTechnologies: z.array(z.string()).default([]), deploymentTarget: z.string().default(''), requirements: z.array(requirementSchema).default([]),
  criteria: z.array(criterionSchema).default([]), concepts: z.array(conceptSchema).default([]), evidence: z.array(evidenceSchema).default([]),
  demo: z.object({ persona: z.string().default(''), scenario: z.string().default(''), steps: z.string().default(''), fallback: z.string().default('') }).default({ persona:'',scenario:'',steps:'',fallback:'' }),
  pitch: z.object({ tagline:z.string().default(''), gap:z.string().default(''), impact:z.string().default(''), limitations:z.string().default('') }).default({tagline:'',gap:'',impact:'',limitations:''})
});
export type WorkspaceData = z.infer<typeof workspaceSchema>;
export type Requirement = z.infer<typeof requirementSchema>;
export type Concept = z.infer<typeof conceptSchema>;
export type Evidence = z.infer<typeof evidenceSchema>;
export const emptyData: WorkspaceData = workspaceSchema.parse({});

export function scoreConcept(concept: Concept, criteria: WorkspaceData['criteria']) {
  const total = criteria.reduce((sum, c) => sum + c.weight, 0);
  if (!total) return 0;
  return Math.round(criteria.reduce((sum, c) => sum + (concept.scores[c.name] ?? 0) * c.weight, 0) / total * 20);
}
export function readiness(data: WorkspaceData) {
  const requirements = data.requirements.length;
  const verified = data.requirements.filter(r => r.status === 'verified' && r.sourceUrl.trim() && r.evidence.trim()).length;
  return { verified, requirements, percent: requirements ? Math.round(verified / requirements * 100) : 0 };
}
export function submissionMarkdown(name: string, problem: string, data: WorkspaceData) {
  const best = [...data.concepts].sort((a,b) => scoreConcept(b,data.criteria)-scoreConcept(a,data.criteria))[0];
  return `# ${name}\n\n> ${data.pitch.tagline || 'Add a project tagline.'}\n\n## Problem\n\n${problem}\n\n## Contest architecture requirements\n\n- Platforms: ${data.targetPlatforms.join(', ') || 'Not recorded'}\n- Mandatory technologies: ${data.mandatoryTechnologies.join(', ') || 'Not recorded'}\n- Deployment target: ${data.deploymentTarget || 'Not recorded'}\n\n## Existing gap\n\n${data.pitch.gap || 'Describe existing approaches and their limitations.'}\n\n## Solution\n\n${best?.solution || 'Describe the working solution.'}\n\n## Differentiation\n\n${best?.differentiator || 'Describe a verified differentiator.'}\n\n## Demo\n\nPersona: ${data.demo.persona}\n\nScenario: ${data.demo.scenario}\n\n${data.demo.steps}\n\n## Impact\n\n${data.pitch.impact || 'Add measured or observed impact.'}\n\n## Limitations\n\n${data.pitch.limitations || 'Document limitations.'}\n\n## Evidence\n\n${data.evidence.filter(e=>e.verified).map(e=>`- ${e.claim}: ${e.result} (${e.reference})`).join('\n') || 'No verified evidence recorded yet.'}\n`;
}
