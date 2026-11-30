#!/usr/bin/env node
// Copyright 2024 Google LLC
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     https://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

/**
 * This module is not supposed to be imported. It only hosts the binary
 * version of the safety-web runner.
 */
import {writeFileSync} from 'fs';
import yargs from 'yargs';
import {SAFETY_WEB_TSCONFIG_FILENAME} from './runner.js';
import {Logger} from './logging.js';
import {filterSummary, run} from './index.js';

async function parseCli() {
  return yargs(process.argv.slice(2))
    .scriptName('runner')
    .option('rootDir', {
      demandOption: false,
      default: './',
      describe: 'Root directory to check',
      type: 'string',
    })
    .option('useDefaultTSConfig', {
      demandOption: false,
      default: false,
      describe: `Try to use an existing tsconfig.json in the project instead of creating/using the custom ${SAFETY_WEB_TSCONFIG_FILENAME} one`,
      type: 'boolean',
    })
    .option('packageName', {
      demandOption: false,
      describe: 'Only output a safety-web summary this package name',
      type: 'string',
    })
    .option('ignorePrivatePackages', {
      demandOption: false,
      default: false,
      describe: 'Do not process packages that are marked as private',
      type: 'boolean',
    })
    .option('outputFile', {
      demandOption: false,
      describe: 'File to write the summary to',
      type: 'string',
    })
    .command('run', 'run safety-web and report the violations')
    .demandCommand()
    .parse();
}

async function main() {
  const args = await parseCli();
  Logger.info(`Processing repository at ${args.rootDir}`);
  const safetyWebSummary = await run(
    args.rootDir,
    /* processPrivatePackages */ !args.ignorePrivatePackages,
    args.useDefaultTSConfig,
  );
  let output: string;
  if (args.packageName !== undefined) {
    const filteredSafetyWebSummary = filterSummary(
      safetyWebSummary,
      args.packageName,
    );
    output = JSON.stringify(filteredSafetyWebSummary, null, 2);
    Logger.info(`Done processing. Summary for ${args.packageName}: ${output}`);
  } else {
    output = JSON.stringify(safetyWebSummary, null, 2);
    Logger.info(`Done processing. Filtered summary: ${output}}`);
  }
  if (args.outputFile) {
    writeContentToFile(output, args.outputFile);
  }
}

/**
 * Writes the given content to a file.
 * @param content The content to write to the file.
 * @param filePath The path to the file.
 */
function writeContentToFile(content: string, filePath: string) {
  writeFileSync(filePath, content);
}

main().catch((error) => {
  process.exitCode = 1;
  console.error(error);
});
