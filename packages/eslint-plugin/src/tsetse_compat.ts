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

import {Rule as banBaseHrefAssignments} from './vendors/tsec/common/rules/dom_security/ban_base_href_assignments';
import {Rule as banDocumentExeccommand} from './vendors/tsec/common/rules/dom_security/ban_document_execcommand';
import {Rule as banDocumentWriteCalls} from './vendors/tsec/common/rules/dom_security/ban_document_write_calls';
import {Rule as banDocumentWritelnCalls} from './vendors/tsec/common/rules/dom_security/ban_document_writeln_calls';
import {Rule as banDomparserParsefromstring} from './vendors/tsec/common/rules/dom_security/ban_domparser_parsefromstring';
import {Rule as banElementInnerhtmlAssignments} from './vendors/tsec/common/rules/dom_security/ban_element_innerhtml_assignments';
import {Rule as banElementInsertadjacenthtml} from './vendors/tsec/common/rules/dom_security/ban_element_insertadjacenthtml';
import {Rule as banElementOuterhtmlAssignments} from './vendors/tsec/common/rules/dom_security/ban_element_outerhtml_assignments';
import {Rule as banElementSetattribute} from './vendors/tsec/common/rules/dom_security/ban_element_setattribute';
import {Rule as banEvalCalls} from './vendors/tsec/common/rules/dom_security/ban_eval_calls';
import {Rule as banFunctionCalls} from './vendors/tsec/common/rules/dom_security/ban_function_calls';
import {Rule as banIframeSrcdocAssignments} from './vendors/tsec/common/rules/dom_security/ban_iframe_srcdoc_assignments';
import {Rule as banObjectDataAssignments} from './vendors/tsec/common/rules/dom_security/ban_object_data_assignments';
import {Rule as banRangeCreatecontextualfragment} from './vendors/tsec/common/rules/dom_security/ban_range_createcontextualfragment';
import {Rule as banScriptAppendchildCalls} from './vendors/tsec/common/rules/dom_security/ban_script_appendchild_calls';
import {Rule as banScriptContentAssignments} from './vendors/tsec/common/rules/dom_security/ban_script_content_assignments';
import {Rule as banScriptSrcAssignments} from './vendors/tsec/common/rules/dom_security/ban_script_src_assignments';
import {Rule as banServiceworkercontainerRegister} from './vendors/tsec/common/rules/dom_security/ban_serviceworkercontainer_register';
import {Rule as banSharedWorkerCalls} from './vendors/tsec/common/rules/dom_security/ban_shared_worker_calls';
import {Rule as banTrustedtypesCreatepolicy} from './vendors/tsec/common/rules/dom_security/ban_trustedtypes_createpolicy';
import {Rule as banWindowStringfunctiondef} from './vendors/tsec/common/rules/dom_security/ban_window_stringfunctiondef';
import {Rule as banWorkerCalls} from './vendors/tsec/common/rules/dom_security/ban_worker_calls';
import {Rule as banWorkerImportscripts} from './vendors/tsec/common/rules/dom_security/ban_worker_importscripts';
import {Rule as banLegacyConversions} from './vendors/tsec/common/rules/unsafe/ban_legacy_conversions';
import {Rule as banReviewedConversions} from './vendors/tsec/common/rules/unsafe/ban_reviewed_conversions';

import {Confidence} from './vendors/tsec/common/third_party/tsetse/util/confidence';
import {ConfidenceLevel} from '@safety-web/types/confidence';

// Keep in sync with packages/runner/src/violation.ts
const DEFAULT_MESSAGE_FORMAT =
  '{{ tsetseMessage }} - confidence: {{ confidence }}';

export const messageIdMap = {
  ban_base_href_assignments: DEFAULT_MESSAGE_FORMAT,
  ban_document_execcommand: DEFAULT_MESSAGE_FORMAT,
  ban_document_write_calls: DEFAULT_MESSAGE_FORMAT,
  ban_document_writeln_calls: DEFAULT_MESSAGE_FORMAT,
  ban_domparser_parsefromstring: DEFAULT_MESSAGE_FORMAT,
  ban_element_innerhtml_assignments: DEFAULT_MESSAGE_FORMAT,
  ban_element_insertadjacenthtml: DEFAULT_MESSAGE_FORMAT,
  ban_element_outerhtml_assignments: DEFAULT_MESSAGE_FORMAT,
  ban_element_setattribute: DEFAULT_MESSAGE_FORMAT,
  ban_eval_calls: DEFAULT_MESSAGE_FORMAT,
  ban_function_calls: DEFAULT_MESSAGE_FORMAT,
  ban_iframe_srcdoc_assignments: DEFAULT_MESSAGE_FORMAT,
  ban_object_data_assignments: DEFAULT_MESSAGE_FORMAT,
  ban_range_createcontextualfragment: DEFAULT_MESSAGE_FORMAT,
  ban_script_appendchild_calls: DEFAULT_MESSAGE_FORMAT,
  ban_script_content_assignments: DEFAULT_MESSAGE_FORMAT,
  ban_script_src_assignments: DEFAULT_MESSAGE_FORMAT,
  ban_serviceworkercontainer_register: DEFAULT_MESSAGE_FORMAT,
  ban_shared_worker_calls: DEFAULT_MESSAGE_FORMAT,
  ban_trustedtypes_createpolicy: DEFAULT_MESSAGE_FORMAT,
  ban_window_stringfunctiondef: DEFAULT_MESSAGE_FORMAT,
  ban_worker_calls: DEFAULT_MESSAGE_FORMAT,
  ban_worker_importscripts: DEFAULT_MESSAGE_FORMAT,
  ban_legacy_conversions: DEFAULT_MESSAGE_FORMAT,
  ban_reviewed_conversions: DEFAULT_MESSAGE_FORMAT,
};

export type TrustedTypeCheckMessageId = keyof typeof messageIdMap;

const ruleNameToMessageIdMap: Map<string, TrustedTypeCheckMessageId> = new Map([
  [banBaseHrefAssignments.RULE_NAME, 'ban_base_href_assignments'],
  [banDocumentExeccommand.RULE_NAME, 'ban_document_execcommand'],
  [banDocumentWriteCalls.RULE_NAME, 'ban_document_write_calls'],
  [banDocumentWritelnCalls.RULE_NAME, 'ban_document_writeln_calls'],
  [banDomparserParsefromstring.RULE_NAME, 'ban_domparser_parsefromstring'],
  [
    banElementInnerhtmlAssignments.RULE_NAME,
    'ban_element_innerhtml_assignments',
  ],
  [banElementInsertadjacenthtml.RULE_NAME, 'ban_element_insertadjacenthtml'],
  [
    banElementOuterhtmlAssignments.RULE_NAME,
    'ban_element_outerhtml_assignments',
  ],
  [banElementSetattribute.RULE_NAME, 'ban_element_setattribute'],
  [banEvalCalls.RULE_NAME, 'ban_eval_calls'],
  [banFunctionCalls.RULE_NAME, 'ban_function_calls'],
  [banIframeSrcdocAssignments.RULE_NAME, 'ban_iframe_srcdoc_assignments'],
  [banObjectDataAssignments.RULE_NAME, 'ban_object_data_assignments'],
  [
    banRangeCreatecontextualfragment.RULE_NAME,
    'ban_range_createcontextualfragment',
  ],
  [banScriptAppendchildCalls.RULE_NAME, 'ban_script_appendchild_calls'],
  [banScriptContentAssignments.RULE_NAME, 'ban_script_content_assignments'],
  [banScriptSrcAssignments.RULE_NAME, 'ban_script_src_assignments'],
  [
    banServiceworkercontainerRegister.RULE_NAME,
    'ban_serviceworkercontainer_register',
  ],
  [banSharedWorkerCalls.RULE_NAME, 'ban_shared_worker_calls'],
  [banTrustedtypesCreatepolicy.RULE_NAME, 'ban_trustedtypes_createpolicy'],
  [banWindowStringfunctiondef.RULE_NAME, 'ban_window_stringfunctiondef'],
  [banWorkerCalls.RULE_NAME, 'ban_worker_calls'],
  [banWorkerImportscripts.RULE_NAME, 'ban_worker_importscripts'],
  [banLegacyConversions.RULE_NAME, 'ban_legacy_conversions'],
  [banReviewedConversions.RULE_NAME, 'ban_reviewed_conversions'],
]);

export function tsetseMessageToMessageId(
  tsetseMessage: string,
): TrustedTypeCheckMessageId | undefined {
  const match = tsetseMessage.match(/^\[([a-z-]+)\]/);
  if (match !== null) {
    return ruleNameToMessageIdMap.get(match[1]);
  }
  return undefined;
}

export function tsetseToSafetyWebConfidence(
  tsetseConfidence: Confidence,
): ConfidenceLevel {
  switch (tsetseConfidence) {
    case Confidence.HIGH_CONFIDENCE_EXACT:
    case Confidence.HIGH_CONFIDENCE_EXTENDS:
      return 'VIOLATION';
    case Confidence.MEDIUM_CONFIDENCE:
      return 'MEDIUM_POTENTIAL_VIOLATION';
    case Confidence.LOW_CONFIDENCE:
      return 'LOW_POTENTIAL_VIOLATION';
    case Confidence.NA_CONFIDENCE:
      return 'UNKNOWN';
  }
}
