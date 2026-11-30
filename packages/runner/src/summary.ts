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

import {PackageSummary, SafetyWebSummary, Violation} from '@safety-web/types';
import {Repository} from './repository.js';
import * as path from 'node:path';
import {Logger} from './logging.js';

export function createSummaries(
  allViolations: Violation[],
  repository: Repository,
): PackageSummary[] {
  const summaries = new Array<PackageSummary>();
  for (const pack of repository.packages) {
    const summary: PackageSummary = {
      summaryVersion: '0.1.0',
      packageName: pack.name,
      packageVersion: pack.version,
      packagePath: pack.relativePath,
      violations: [],
    };
    addViolations(summary, allViolations);
    summaries.push(summary);
  }
  return summaries;
}

function addViolations(summary: PackageSummary, violations: Violation[]) {
  let packagePath = path.normalize(summary.packagePath);
  // Special case for the current directory so that the prefix matches
  if (packagePath === '.') {
    packagePath = '';
  }
  summary.violations = violations.filter((v) =>
    path.normalize(v.location!.filePath).startsWith(packagePath),
  );
}

export function filterSummary(
  safetyWebSummary: SafetyWebSummary,
  packageName: string,
): SafetyWebSummary | undefined {
  const summaries = safetyWebSummary.packageSummaries;
  const pack = [...summaries].filter((s) => s.packageName === packageName);
  if (pack.length === 0) {
    Logger.error(
      `Error while filtering summary for package ${packageName}. Package could not be found. Found packages: ${String([...summaries].map((s) => s.packageName))}`,
    );
    return undefined;
  }
  if (pack.length > 1) {
    Logger.error(
      `Error while filtering summary for package ${packageName}. Several packages with the same name found.`,
    );
    return undefined;
  }
  return {
    packageSummaries: [pack[0]],
    extraInformation: safetyWebSummary.extraInformation,
  };
}
