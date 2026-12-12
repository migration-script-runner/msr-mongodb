import { assert } from 'chai';
import { it as test } from 'mocha';

test('requires explicit SonarCloud project and organization settings', async () => {
  const helper = await import('../../.agents/skills/msr-sonar-report/scripts/get-sonar-report.mjs');
  assert.throws(
    () => helper.parseArguments(['--pr', '12'], {}),
    TypeError,
    /Provide a configured SonarCloud project key/
  );
  assert.throws(
    () => helper.parseArguments(['--pr', '12', '--project', 'adapter_project'], {}),
    TypeError,
    /Provide the SonarCloud organization key/
  );
});

test('accepts explicitly configured project and organization values', async () => {
  const helper = await import('../../.agents/skills/msr-sonar-report/scripts/get-sonar-report.mjs');
  const options = helper.parseArguments(
    ['--pr', '12'],
    { SONAR_PROJECT_KEY: 'migration-script-runner_msr-mongodb', SONAR_ORGANIZATION: 'vlavrynovych' }
  );
  assert.equal(options.projectKey, 'migration-script-runner_msr-mongodb');
  assert.equal(options.organization, 'vlavrynovych');
});

test('builds report URLs from the selected project configuration', async () => {
  const helper = await import('../../.agents/skills/msr-sonar-report/scripts/get-sonar-report.mjs');
  const url = helper.buildSonarIssueSearchUrl('migration-script-runner_msr-mongodb', 'vlavrynovych', 12, 1, 50);
  assert.equal(url.searchParams.get('componentKeys'), 'migration-script-runner_msr-mongodb');
  assert.equal(url.searchParams.get('organization'), 'vlavrynovych');
});
