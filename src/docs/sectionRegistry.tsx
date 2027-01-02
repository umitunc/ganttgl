import { apiReferenceSection } from './sections/ApiReferenceSection';
import { calendarLayoutSection } from './sections/CalendarLayoutSection';
import { dataModelSection } from './sections/DataModelSection';
import { dataSourcesSection } from './sections/DataSourcesSection';
import { eventsSlotsSection } from './sections/EventsSlotsSection';
import { interactionsSection } from './sections/InteractionsSection';
import { quickStartSection } from './sections/QuickStartSection';
import { templatesCustomizationSection } from './sections/TemplatesCustomizationSection';
import { themingI18nSection } from './sections/ThemingI18nSection';
import { webglRendererSection } from './sections/WebGLRendererSection';
import type { DocSectionDef } from './types';

export const DOC_SECTIONS: DocSectionDef[] = [
  quickStartSection,
  dataModelSection,
  dataSourcesSection,
  calendarLayoutSection,
  interactionsSection,
  eventsSlotsSection,
  templatesCustomizationSection,
  themingI18nSection,
  webglRendererSection,
  apiReferenceSection,
];
