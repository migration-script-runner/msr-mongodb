/**
 * Create one deterministic-shape document for the isolated service smoke test.
 *
 * @param {string} runId Unique identifier for this test run.
 * @param {string} serverVersion Expected MongoDB Server major/minor version.
 * @returns {{_id: string, purpose: string, serverVersion: string}}
 */
export function createProbeDocument(runId, serverVersion) {
  return {
    _id: runId,
    purpose: 'integration-environment-smoke-test',
    serverVersion
  };
}
