require('ts-node').register({ project: './tsconfig.test.json' });

module.exports = {
  extension: ['ts'],
  spec: ['test/unit/**/*.test.ts', 'test/package/**/*.test.ts'],
  color: true,
  exit: true
};
