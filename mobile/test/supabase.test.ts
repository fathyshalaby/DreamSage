import { describe as group, expect, it } from 'vitest';
import { supabaseConfigured } from '../src/lib/supabase';
import { syncAvailable } from '../src/lib/sync';

group('supabase', () => {
  it('stays off when no keys are set, so local mode needs no backend', () => {
    expect(supabaseConfigured()).toBe(false);
    expect(syncAvailable()).toBe(false);
  });
});
