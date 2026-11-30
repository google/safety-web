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

import {ESLint} from 'eslint';
import * as nodePath from 'node:path';
import * as fs from 'fs/promises';
import {generateESLintOptions} from './eslint_config.js';
import {generateTSConfig} from './ts_config.js';
import {PackageSummary, ExtraInformation, SafetyWebSummary} from '@safety-web/types';
import {createSummaries} from './summary.js';
import {crawl} from './repository.js';
import {createViolations} from './violation.js';
import {Logger} from './logging.js';
import {statsCollector} from '@safety-web/eslint-plugin';
export const SAFETY_WEB_TSCONFIG_FILENAME = 'tsconfig.safety-web.json';

async function resolvePath(path: string): Promise<string | undefined> {
  const resolvedPath = nodePath.resolve(path);
  try {
    await fs.access(resolvedPath);
    return resolvedPath;
  } catch (_) {
    Logger.error(`Error: path '${path}' could not be resolved. Does it exist?`);
  }
  return;
}

async function writeConfig(tsconfig: object, path: string) {
  await fs.writeFile(path, JSON.stringify(tsconfig, null, 2));
}

/**
 * Scan a repository with the safety-web eslint plugin.
 * @param rootDir root of the repository
 * @param processPrivatePackages to include summaries for private packages
 * @param useDefaultTSConfig true to use the tsconfig from the package. False to create a synthetic tsconfig.
 * @returns
 */
export async function run(
  rootDir: string,
  processPrivatePackages: boolean,
  useDefaultTSConfig = false,
): Promise<SafetyWebSummary> {
  const resolvedRootDir = await resolvePath(rootDir);
  if (resolvedRootDir === undefined) {
    throw new Error('Could not resolve the root directory. Aborting...');
  }

  let tsConfigPath: string | undefined = undefined;
  if (!useDefaultTSConfig) {
    tsConfigPath = nodePath.resolve(
      resolvedRootDir,
      SAFETY_WEB_TSCONFIG_FILENAME,
    );
    const generatedTSConfig = generateTSConfig();
    Logger.debug(`Generated tsconfig: ${JSON.stringify(generatedTSConfig)}`);
    await writeConfig(generatedTSConfig, tsConfigPath);
  }

  const options: ESLint.Options = generateESLintOptions(
    resolvedRootDir,
    tsConfigPath,
  );

  const eslint = new ESLint(options);
  const packages = await crawl(resolvedRootDir, processPrivatePackages);

  const repository = {packages};
  const results = await eslint.lintFiles(['**/*.js', '**/*.ts']);
  const violations = createViolations(results, resolvedRootDir);
  const packageSummaries = createSummaries(violations, repository);
  return {packageSummaries, extraInformation: buildExtraInfo()};
}

function buildExtraInfo(): ExtraInformation {
  const counters = [];
  console.log(statsCollector.getAllCounters());
  for (const [key, value] of statsCollector.getAllCounters().entries()) {
    counters.push({
      name: key,
      value,
    });
  }
  const processedFiles = [];
  for (const file of statsCollector.getProcessedFiles()) {
    processedFiles.push({
      filePath: file,
    });
  }
  // const ignoredFiles = statsCollector.getIgnoredFiles();
  return {counters, processedFiles, ignoredFiles: []};
}
