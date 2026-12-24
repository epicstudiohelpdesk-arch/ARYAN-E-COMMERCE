import type { LanguageCode } from './locale/countries'
import type { UIStrings } from './locale/translationsTypes'
import { WESTERN_TRANSLATIONS } from './locale/translationsWestern'
import { GLOBAL_TRANSLATIONS } from './locale/translationsGlobal'
import { BENGALI_TRANSLATION } from './locale/translationsBengali'

export * from './locale/countries'
export * from './locale/translationsTypes'
export { getLocalizedProductCopy } from './locale/productCopy'
export {
  loadCachedDynamicUI,
  loadCachedDynamicProducts,
  translateStorefrontToLanguage,
} from './locale/dynamicTranslate'

export const STATIC_TRANSLATIONS: Record<LanguageCode, UIStrings> = {
  ...WESTERN_TRANSLATIONS,
  ...GLOBAL_TRANSLATIONS,
  bn: BENGALI_TRANSLATION,
}

export const TRANSLATIONS = STATIC_TRANSLATIONS
