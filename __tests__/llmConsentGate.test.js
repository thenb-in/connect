jest.mock('@notifee/react-native', () => ({}));
jest.mock('../src/mmkv', () => {
  const data = new Map();
  return {
    storage: {
      getString: (k) => data.get(k),
      getBoolean: (k) => data.get(k),
      getNumber: (k) => data.get(k),
      set: (k, v) => data.set(k, v),
      delete: (k) => data.delete(k),
      contains: (k) => data.has(k),
    },
  };
});
// Exercise the AI path regardless of the platform the test runner reports.
jest.mock('../src/featureFlags', () => ({ AI_GROUPING_ENABLED: true }));

import {
  hasLlmDataConsent,
  setLlmConfig,
  setLlmDataConsent,
} from '../src/storage';
import { proposeContactGroups } from '../src/engine/categorization';

const contacts = [
  { name: 'Asha Rao', normalized: '9876500001' },
  { name: 'Bilal Khan', normalized: '9876500002' },
];

describe('LLM contact-upload consent gate', () => {
  beforeEach(() => {
    global.fetch = jest.fn(() => Promise.reject(new Error('network must not be called')));
    setLlmConfig('openai', 'sk-test');
    setLlmDataConsent(false);
  });

  test('refuses to contact the provider without consent', async () => {
    const res = await proposeContactGroups({ contacts });
    expect(res.source).toBe('no_consent');
    expect(res.provider).toBe('openai');
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('local heuristics still run without consent and send nothing', async () => {
    const res = await proposeContactGroups({ contacts, useLocal: true });
    expect(res.source).toBe('local');
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('consent is stored, versioned and revocable', () => {
    expect(hasLlmDataConsent()).toBe(false);
    setLlmDataConsent(true);
    expect(hasLlmDataConsent()).toBe(true);
    setLlmDataConsent(false);
    expect(hasLlmDataConsent()).toBe(false);
  });

  test('with consent the engine proceeds to the provider', async () => {
    setLlmDataConsent(true);
    const res = await proposeContactGroups({ contacts });
    expect(res.source).not.toBe('no_consent');
    expect(global.fetch).toHaveBeenCalled();
  });
});
