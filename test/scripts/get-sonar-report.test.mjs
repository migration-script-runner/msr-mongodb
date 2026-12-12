import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSonarIssueSearchUrl, parseArguments } from '../../.agents/skills/msr-sonar-report/scripts/get-sonar-report.mjs';

test('requires explicit SonarCloud project and organization configuration', () => {
  assert.throws(
    () => parseArguments(['--pr', '12'], {}),
    /Provide a configured SonarCloud project key/
  );
  assert.throws(
    () => parseArguments(['--pr', '12', '--project', 'adapter_project'], {}),
    /Provide the SonarCloud organization key/
  );
});

test('accepts explicit MongoDB SonarCloud project and organization settings', () => {
  const options = parseArguments(
    ['--pr', '12'],
    {SONAR_PROJECT_KEY: 'migration-script-runner_msr-mongodb', SONAR_ORGANIZATION: 'vlavrynovych'}
  );
  assert.equal(options.projectKey, 'migration-script-runner_msr-mongodb');
  assert.equal(options.organization, 'vlavrynovych');
});

test('builds issue search URLs using the selected configured project', () => {
  const url = buildSonarIssueSearchUrl('migration-script-runner_msr-mongodb', 'vlavrynovych', 12, 1, 50);
  assert.equal(url.searchParams.get('componentKeys'), 'migration-script-runner_msr-mongodb');
  assert.equal(url.searchParams.get('organization'), 'vlavrynovych');
});
