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

import {ExemptionType, Violation} from '@safety-web/types';
import {ESLint, Linter} from 'eslint';
import * as path from 'node:path';

const SAFETY_WEB_RULE_NAME = 'safety-web/trusted-types-checks';
const UNDEFINED_NUMBER = -1;
export function createViolations(
  results: ESLint.LintResult[],
  repoRootDir: string,
): Violation[] {
  const allViolations: Array<Violation> = [];
  for (const fileResult of results) {
    for (const lintMessage of [
      ...fileResult.messages,
      ...fileResult.suppressedMessages,
    ]) {
      const relativeFilePath = path.relative(repoRootDir, fileResult.filePath);
      const violation = createViolation(lintMessage, relativeFilePath);
      if (lintMessage.ruleId === SAFETY_WEB_RULE_NAME) {
        allViolations.push(violation);
      }
    }
  }
  return allViolations;
}

// Keep in sync with packages/eslint-plugin/src/tsetse_compat.ts
const SAFETY_WEB_MESSAGE_FORMAT =
  /\[(?<ruleName>[a-z-]*)\]\s(?<message>.*)\s-\sconfidence:\s(?<confidence>.*)/;

export function createViolation(
  lintMessage: Linter.LintMessage | Linter.SuppressedLintMessage,
  filePath: string,
): Violation {
  let ruleName: string = 'unknown-rule';
  // let message: string = 'could node parse tsetse message';
  let confidence = 'UNKNOWN';
  const match = lintMessage.message.match(SAFETY_WEB_MESSAGE_FORMAT);
  if (match) {
    ruleName = match.groups?.ruleName || ruleName;
    // message = match.groups?.tsetseMessage || 'could node parse tsetse message';
    confidence = match.groups?.confidence || confidence;
  }
  const violation: Violation = {
    ruleId: `${lintMessage.ruleId || 'UNKNOWN_RULE_ID'}/${ruleName}`,
    confidence,
    location: {
      filePath: filePath,
      line: lintMessage.line,
      column: lintMessage.column,
      endLine: lintMessage.endLine || UNDEFINED_NUMBER,
      endColumn: lintMessage.endColumn || UNDEFINED_NUMBER,
    },
  };
  if (isSuppressedLintMessage(lintMessage)) {
    violation.exemption = {
      type: ExemptionType.ESLINT_SILENCED,
      justification: isSuppressedLintMessage(lintMessage)
        ? lintMessage.suppressions.map((e) => e.justification).join(' | ')
        : 'NO JUSTIFICATION',
    };
  }
  return violation;
}

function isSuppressedLintMessage(
  message: Linter.LintMessage | Linter.SuppressedLintMessage,
): message is Linter.SuppressedLintMessage {
  return Array.isArray((message as Linter.SuppressedLintMessage).suppressions);
}
