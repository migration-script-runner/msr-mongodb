#!/usr/bin/env node
import { createCLI } from '@migration-script-runner/core';
import type { Command } from 'commander';
import process from 'node:process';
import type { MongoConfig } from './model/MongoConfig';
import { MongoConfig as MongoConfigClass, MongoConfigLoader } from './model/MongoConfig';
import { MongoRunner } from './MongoRunner';
import type { IMongoDB } from './interface/IMongoDB';
import { getPackageVersion } from './util/packageVersion';

/** Build the supported MongoDB migration CLI without parsing process arguments. */
export function createMongoCLI(): Command {
  const program = createCLI<IMongoDB, MongoRunner, MongoConfig>({
    name: 'msr-mongodb',
    description: 'MongoDB migration runner for MSR Core',
    version: getPackageVersion(),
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

  removeUnsupportedCoreSurface(program);
  return program;
}

/** Report an unexpected CLI parse/run failure and set a failing process status.
 * @param error The error received from Commander or the Core CLI.
 */
export function reportCliError(error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`MongoDB CLI error: ${message}`);
  process.exitCode = 1;
}

function removeUnsupportedCoreSurface(command: Command): void {
  const unsupportedCommands = new Set(['backup', 'lock:status', 'lock:release']);
  const supportedCommands = command.commands.filter((child) => !unsupportedCommands.has(child.name()));
  Object.defineProperty(command, 'commands', { value: supportedCommands });

  const supportedOptions = command.options.filter((option) => option.long !== '--backup-mode' && option.long !== '--no-lock');
  Object.defineProperty(command, 'options', { value: supportedOptions });
}

if (require.main === module) {
  void createMongoCLI().parseAsync(process.argv).catch(reportCliError);
}
