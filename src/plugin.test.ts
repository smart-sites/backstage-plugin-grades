import { gradesPlugin, EntityGradesCard, GradesCard } from './plugin';
import alphaPlugin, { gradesApi, gradesEntityCard } from './alpha';

describe('grades plugin', () => {
  it('exports the legacy plugin and its cards', () => {
    expect(gradesPlugin.getId()).toBe('grades');
    expect(EntityGradesCard).toBeDefined();
    expect(GradesCard).toBeDefined();
  });

  it('exports the new frontend system plugin with an API and an entity card', () => {
    expect(alphaPlugin.pluginId).toBe('grades');
    expect(String(gradesApi)).toContain('kind=api');
    expect(String(gradesEntityCard)).toContain('kind=entity-card,name=reviews');
  });
});
