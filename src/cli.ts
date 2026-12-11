#!/usr/bin/env node
import { createCLI } from '@migration-script-runner/core';
import type { MongoConfig } from './model/MongoConfig';
import { MongoConfig as MongoConfigClass, MongoConfigLoader } from './model/MongoConfig';
import { MongoRunner } from './MongoRunner';
import type { IMongoDB } from './interface/IMongoDB';

const program = createCLI<IMongoDB, MongoRunner, MongoConfig>({
  name: 'msr-mongodb',
  description: 'MongoDB migration runner for MSR Core',
  version: '1.0.0',
  configLoader: new MongoConfigLoader(),
  config: {
    folder: './migrations',
    tableName: 'schema_version'
  },
  addCustomOptions: (command) => {
    command
      .option('--uri <uri>', 'MongoDB connection URI')
      .option('--database-name <name>', 'MongoDB database name');
  },
  extendFlags: (config, flags) => {
    if (typeof flags.uri === 'string') {
      config.uri = flags.uri;
    }
    if (typeof flags.databaseName === 'string') {
      config.databaseName = flags.databaseName;
    }
  },
  createRunner: async (config, cliOptions) => {
    const runnerConfig = Object.assign(new MongoConfigClass(), config);
    return MongoRunner.getInstance({ config: runnerConfig, ...cliOptions });
  }
});

void program.parseAsync(process.argv).catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`MongoDB CLI error: ${message}`);
  process.exitCode = 1;
});
