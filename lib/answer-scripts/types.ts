export type AnswerScriptCategory = 'faq' | 'greeting' | 'objection';

export type AnswerScriptBlockType = 'text' | 'media';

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
  metadata: Record<string, unknown>;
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
