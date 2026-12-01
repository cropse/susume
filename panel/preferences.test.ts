import { expect, test } from 'bun:test';
import manifest from '../package.json';

test('keeps the Susume ID and leaves the flat Integrations card removed', () => {
  expect(manifest.name).toBe('susume');
  expect(manifest.openchamber.id).toBe('susume');
  expect(manifest.openchamber.name).toBe('Susume');
  expect(manifest.openchamber.contributes.statusSection.title).toBe('Susume');
  expect(manifest.openchamber.contributes).not.toHaveProperty('integration');
});

test('exposes settings in a standard extension panel, separate from Work Status and the composer', () => {
  const contributes: { panel?: { entry: string; mobile?: boolean }; statusSection?: { entry?: string }; attach?: string } = manifest.openchamber.contributes;
  expect(contributes.statusSection?.entry).toBe('panel/index.html');
  expect(contributes.panel).toEqual({entry:'panel/settings.html',mobile:true});
  expect(contributes.attach).toBeUndefined();
});

test('session events carry identifiers only and cannot answer user approvals', () => {
  expect(manifest.openchamber.contributes.sessionEvents).not.toHaveProperty('content');
  expect(manifest.openchamber.contributes.sessionControl).not.toHaveProperty('answers');
});
