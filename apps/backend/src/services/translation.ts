import { Translate } from '@google-cloud/translate/build/src/v2';
import { SupportedLanguage } from '@jomnikah/shared';
import { env } from '../config/env';

const translate = new Translate({ key: env.GOOGLE_TRANSLATE_API_KEY });

const LANG_CODES: Record<SupportedLanguage, string> = {
  ms: 'ms',
  th: 'th',
  en: 'en',
};

export async function translateToAll(
  text: string,
  sourceLang: SupportedLanguage
): Promise<Record<SupportedLanguage, string>> {
  const targets: SupportedLanguage[] = ['ms', 'th', 'en'];
  const results: Record<SupportedLanguage, string> = { ms: '', th: '', en: '' };

  results[sourceLang] = text;

  await Promise.all(
    targets
      .filter((t) => t !== sourceLang)
      .map(async (target) => {
        try {
          const [translation] = await translate.translate(text, {
            from: LANG_CODES[sourceLang],
            to: LANG_CODES[target],
          });
          results[target] = translation;
        } catch {
          results[target] = text;
        }
      })
  );

  return results;
}
