export type AnswerScriptCategory = 'faq' | 'greeting' | 'objection';

export type AnswerScriptBlockType = 'text' | 'media' | 'condition';

export type ConditionLogicOperator = 'AND' | 'OR';

export type ConditionRuleOperator =
  | 'equals'
  | 'not_equals'
  | 'contains'
  | 'not_contains'
  | 'is_empty'
  | 'is_not_empty'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte';

export interface ConditionRule {
  id: string;
  field: string;
  operator: ConditionRuleOperator;
  value: string;
}

export interface ConditionConfig {
  label?: string;
  logic: ConditionLogicOperator;
  rules: ConditionRule[];
}

export type BlockBranchType = 'next' | 'true' | 'false';

export interface AnswerScriptBlockMetadata {
  parent_uid?: string | null;
  branch?: BlockBranchType | null;
  condition?: ConditionConfig;
  [key: string]: unknown;
}

export interface AnswerScriptSubCategory {
  id: number;
  title: string;
}

export interface AnswerScriptMedia {
  id?: number;
  name?: string;
  filename: string;
  content_type: string;
  byte_size?: number;
  url: string;
}

export interface AnswerScriptBlock {
  _uid: string;
  id: number | null;
  block_type: AnswerScriptBlockType;
  position: number;
  content: string;
  metadata: AnswerScriptBlockMetadata;
  media_bank_item_id: number | null;
  media_missing: boolean;
  media_url: string;
  media_filename: string;
  media_content_type: string;
  media_preview_url: string;
  _destroy: boolean;
}

export interface AnswerScript {
  id: number | null;
  label: string;
  category: AnswerScriptCategory;
  answer_script_sub_category_id: number | '';
  package_id: string;
  answer_script_folder_id: number | null;
  hints: string[];
  trigger_instruction: string;
  trigger_samples: string;
  metadata: Record<string, unknown>;
  is_on: boolean;
  is_archived: boolean;
  delay_minutes: number;
  is_shared?: boolean;
  clone_count?: number;
  updated_at?: string;
  blocks: AnswerScriptBlock[];
}

export interface PackageVariableDefinition {
  key: string;
  label: string;
  group: 'contact' | 'package' | 'date';
  sample: string;
}

export interface ConditionFieldOption {
  key: string;
  label: string;
  group: 'contact' | 'package' | 'date' | 'message';
  valueType: 'string' | 'number';
  placeholder?: string;
}

export interface MediaBankItem {
  id: number;
  name: string;
  filename: string;
  content_type: string;
  byte_size: number;
  url: string;
}

export interface AiMatchingPreset {
  id: string;
  label: string;
  description: string;
  triggerInstruction: string;
  triggerSamples: string;
}

export interface TriggerTemplateItem {
  id: string;
  title: string;
  category: AnswerScriptCategory;
  samples: string;
}
