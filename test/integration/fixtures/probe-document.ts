export interface ProbeDocument {
  _id: string;
  purpose: string;
  serverVersion: string;
}

/**
 * Create one deterministic-shape document for the isolated service smoke test.
 *
 */
export function createProbeDocument(runId: string, serverVersion: string): ProbeDocument {
  return {
    _id: runId,
    purpose: 'integration-environment-smoke-test',
    serverVersion
  };
}
