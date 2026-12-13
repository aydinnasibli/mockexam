'use client';

import { useSyncExternalStore } from 'react';

const noop = () => () => {};

/**
 * Emits an inline boot script into the server HTML only, so it runs before
 * first paint. Hydration reads the server snapshot (true), so the tag matches
 * and stays put; a fresh client mount reads the client snapshot (false) and
 * renders nothing. React never executes a client-created <script> anyway, and
 * warns if one is rendered.
 */
export default function BootScript({ script }: { script: string }) {
  const fromServer = useSyncExternalStore(noop, () => false, () => true);
  if (!fromServer) return null;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
