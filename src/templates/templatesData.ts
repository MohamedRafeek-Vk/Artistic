import { TemplateMeta } from '../types/portfolio';
import { REGISTERED_TEMPLATES } from './registry';

export { TEMPLATE_REGISTRY, REGISTERED_TEMPLATES, normalizeTemplateId, isValidTemplateId, getTemplateById } from './registry';
export type { RegisteredTemplate } from './registry';

export const TEMPLATES_LIST: TemplateMeta[] = REGISTERED_TEMPLATES.map(t => ({
  id: t.id,
  name: t.name,
  badge: t.badge,
  description: t.description,
  accentColor: t.accent,
  idealFor: t.idealFor
}));
