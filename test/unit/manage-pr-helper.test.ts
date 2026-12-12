import { assert } from 'chai';
import { it as test } from 'mocha';

const mongodbManifest = {
  repository: { url: 'https://github.com/migration-script-runner/msr-mongodb.git' }
};

test('derives and accepts the GitHub repository from the MongoDB package manifest', async () => {
  const helper = await import('../../.agents/skills/msr-github-pr/scripts/manage-pr.mjs');
  assert.equal(helper.repositoryFromManifest(mongodbManifest), 'migration-script-runner/msr-mongodb');
  assert.equal(helper.assertMongoRepositoryManifest(mongodbManifest), 'migration-script-runner/msr-mongodb');
});

test('rejects a package manifest for another repository before GitHub access', async () => {
  const helper = await import('../../.agents/skills/msr-github-pr/scripts/manage-pr.mjs');
  const foreignManifest = {
    repository: { url: 'https://github.com/migration-script-runner/msr-firebase.git' }
  };

  assert.throws(
    () => helper.assertMongoRepositoryManifest(foreignManifest),
    Error,
    'Expected migration-script-runner/msr-mongodb, received migration-script-runner/msr-firebase'
  );
});

test('requires the current checkout root before invoking the GitHub CLI', async () => {
  const helper = await import('../../.agents/skills/msr-github-pr/scripts/manage-pr.mjs');
  assert.doesNotThrow(() => helper.assertProjectRoot('/workspace/msr-mongodb', '/workspace/msr-mongodb'));
  assert.throws(
    () => helper.assertProjectRoot('/workspace/msr-mongodb/.agents', '/workspace/msr-mongodb'),
    Error,
    /Run this helper from the root of the current repository/
  );
});

test('rejects repository URLs outside GitHub owner/repository form', async () => {
  const helper = await import('../../.agents/skills/msr-github-pr/scripts/manage-pr.mjs');
  assert.throws(
    () => helper.repositoryFromManifest({repository: {url: 'https://example.com/msr/mongodb.git'}}),
    TypeError,
    /must identify a GitHub owner and repository/
  );
});
