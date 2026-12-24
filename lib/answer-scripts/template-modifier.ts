export const SUPPORTED_MODIFIERS = [
  'uppercase',
  'lowercase',
  'titlecase',
  'capitalize',
] as const;

export type TemplateModifier = (typeof SUPPORTED_MODIFIERS)[number];

export function applyModifier(
  value: string,
  modifier?: string | null
): string {
  if (!modifier || !value) return value;

  switch (modifier) {
    case 'uppercase':
      return String(value).toUpperCase();
    case 'lowercase':
      return String(value).toLowerCase();
    case 'titlecase':
      return String(value).replace(
        /\w\S*/g,
        word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      );
    case 'capitalize':
      return (
        String(value).charAt(0).toUpperCase() +
        String(value).slice(1).toLowerCase()
      );
    default:
      return value;
  }
}

export const TEMPLATE_VARIABLE_REGEX =
  /\{\{\s*([a-zA-Z0-9_.]+)(?:\|([a-z]+))?\s*\}\}/g;

export const TEMPLATE_VARIABLE_REGEX_TEST =
  /\{\{\s*([a-zA-Z0-9_.]+)(?:\|([a-z]+))?\s*\}\}/;

export function renderTemplatePreview(
  content: string,
  samples: Record<string, string>
): string {
  if (!content) return '';
  return content.replace(
    TEMPLATE_VARIABLE_REGEX,
    (match, key: string, modifier?: string) => {
      const value = samples[key];
      if (!value) return match;
      return applyModifier(value, modifier);
    }
  );
}
