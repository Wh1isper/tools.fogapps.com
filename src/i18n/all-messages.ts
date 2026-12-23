import type { LocaleId } from './locale';
import ar from './messages/ar';
import de from './messages/de';
import en, { type AppMessages } from './messages/en';
import es from './messages/es';
import fr from './messages/fr';
import hi from './messages/hi';
import id from './messages/id';
import it from './messages/it';
import ja from './messages/ja';
import ko from './messages/ko';
import ptBr from './messages/pt-br';
import ru from './messages/ru';
import tr from './messages/tr';
import vi from './messages/vi';
import zhCn from './messages/zh-cn';
import zhTw from './messages/zh-tw';

/**
 * Static dictionary map imported ONLY by build-time SEO generation and tests.
 * Never import this module from client runtime entry files (App.tsx, main.tsx, etc.)
 * so non-English dictionaries stay code-split into per-locale chunks.
 */
export const ALL_MESSAGES: Record<LocaleId, AppMessages> = {
  en,
  'zh-cn': zhCn,
  'zh-tw': zhTw,
  ja,
  ko,
  es,
  fr,
  de,
  'pt-br': ptBr,
  ru,
  it,
  hi,
  id,
  vi,
  tr,
  ar,
};
