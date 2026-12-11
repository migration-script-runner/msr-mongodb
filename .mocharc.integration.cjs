require('ts-node').register({ project: './tsconfig.test.json' });

module.exports = {
  extension: ['ts'],
  spec: ['test/integration/**/*.test.ts'],
  color: true,
  exit: true,
  timeout: 60000
};
