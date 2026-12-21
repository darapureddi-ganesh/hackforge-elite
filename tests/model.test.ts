import { describe, expect, it } from 'vitest';
import { emptyData, readiness, scoreConcept, submissionMarkdown } from '../src/lib/model';
describe('evidence-driven evaluation', () => {
  it('scores using actual weights', () => {
    expect(scoreConcept({id:'1',name:'A',users:'',solution:'',differentiator:'',scores:{Impact:4},rationale:''},[{name:'Impact',weight:100,score:0,rationale:''}])).toBe(80);
  });
  it('requires evidence to count a requirement verified', () => {
    const data={...emptyData,requirements:[{id:'1',text:'Use API',category:'Rule',status:'verified' as const,sourceUrl:'https://example.test/rules',evidence:''}]};
    expect(readiness(data).verified).toBe(0);
  });
  it('requires an official source reference to count verification', () => {
    const data={...emptyData,requirements:[{id:'1',text:'Use API',category:'Rule',status:'verified' as const,sourceUrl:'',evidence:'tests/api.test.ts'}]};
    expect(readiness(data).verified).toBe(0);
  });
  it('does not invent impact in submissions', () => {
    expect(submissionMarkdown('Project','Problem',emptyData)).toContain('Add measured or observed impact.');
  });
});
