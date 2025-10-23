/**
 * Language Validation
 * Ensures AI responses are in the correct language
 */

/**
 * Detect if text is primarily in Spanish or English
 */
export function detectLanguage(text: string): 'spanish' | 'english' | 'unknown' {
  if (!text || text.trim().length === 0) return 'unknown';

  // Common Spanish words that rarely appear in English
  const spanishIndicators = [
    'el', 'la', 'los', 'las', 'un', 'una', 'de', 'del', 'es', 'está', 'son',
    'que', 'por', 'para', 'con', 'en', 'al', 'pero', 'como', 'más', 'año',
    'años', 'muy', 'también', 'puede', 'hace', 'después', 'día', 'días',
    'español', 'española', 'españoles', 'españolas'
  ];

  // Common English words that rarely appear in Spanish
  const englishIndicators = [
    'the', 'and', 'is', 'are', 'was', 'were', 'have', 'has', 'had', 'will',
    'would', 'should', 'could', 'this', 'that', 'these', 'those', 'with',
    'from', 'which', 'when', 'where', 'their', 'there', 'they', 'been'
  ];

  const words = text.toLowerCase().split(/\s+/);

  let spanishScore = 0;
  let englishScore = 0;

  words.forEach(word => {
    if (spanishIndicators.includes(word)) spanishScore++;
    if (englishIndicators.includes(word)) englishScore++;
  });

  // Check for Spanish-specific characters
  if (/[áéíóúñ¿¡]/i.test(text)) {
    spanishScore += 5;
  }

  if (spanishScore > englishScore * 1.5) return 'spanish';
  if (englishScore > spanishScore * 1.5) return 'english';
  return 'unknown';
}

/**
 * Validate that lesson content is in Spanish
 * If it's in English, swap content with translation
 */
export function validateLessonLanguage(data: {
  content: string;
  translation?: string;
}): { content: string; translation?: string; wasSwapped: boolean } {
  const contentLang = detectLanguage(data.content);

  // If content is in English and we have a translation, swap them
  if (contentLang === 'english' && data.translation) {
    const translationLang = detectLanguage(data.translation);

    if (translationLang === 'spanish' || translationLang === 'unknown') {
      console.warn('⚠️ Content was in English, swapping with translation');
      return {
        content: data.translation,
        translation: data.content,
        wasSwapped: true,
      };
    }
  }

  return { ...data, wasSwapped: false };
}

/**
 * Validate that article content is in Spanish
 */
export function validateArticleLanguage(data: {
  title: string;
  titleTranslation?: string;
  content: string;
  contentTranslation?: string;
}): {
  title: string;
  titleTranslation?: string;
  content: string;
  contentTranslation?: string;
  wasSwapped: boolean;
} {
  const titleLang = detectLanguage(data.title);
  const contentLang = detectLanguage(data.content);

  let wasSwapped = false;

  let result = { ...data };

  // Swap title if needed
  if (titleLang === 'english' && data.titleTranslation) {
    const translationLang = detectLanguage(data.titleTranslation);
    if (translationLang === 'spanish' || translationLang === 'unknown') {
      console.warn('⚠️ Title was in English, swapping with translation');
      result.title = data.titleTranslation;
      result.titleTranslation = data.title;
      wasSwapped = true;
    }
  }

  // Swap content if needed
  if (contentLang === 'english' && data.contentTranslation) {
    const translationLang = detectLanguage(data.contentTranslation);
    if (translationLang === 'spanish' || translationLang === 'unknown') {
      console.warn('⚠️ Content was in English, swapping with translation');
      result.content = data.contentTranslation;
      result.contentTranslation = data.content;
      wasSwapped = true;
    }
  }

  return { ...result, wasSwapped };
}

/**
 * Validate vocab word is in Spanish
 */
export function validateVocabWord(word: {
  spanish: string;
  english: string;
  example?: string;
  exampleTranslation?: string;
}): {
  spanish: string;
  english: string;
  example?: string;
  exampleTranslation?: string;
  wasSwapped: boolean;
} {
  const spanishLang = detectLanguage(word.spanish);
  const englishLang = detectLanguage(word.english);

  // If spanish field is in English and english field is in Spanish, swap
  if (spanishLang === 'english' && englishLang === 'spanish') {
    console.warn(`⚠️ Vocab word fields were swapped: "${word.spanish}" <-> "${word.english}"`);

    let result: any = {
      spanish: word.english,
      english: word.spanish,
      wasSwapped: true,
    };

    // Also swap examples if present
    if (word.example && word.exampleTranslation) {
      const exampleLang = detectLanguage(word.example);
      const exampleTransLang = detectLanguage(word.exampleTranslation);

      if (exampleLang === 'english' && exampleTransLang === 'spanish') {
        result.example = word.exampleTranslation;
        result.exampleTranslation = word.example;
      } else {
        result.example = word.example;
        result.exampleTranslation = word.exampleTranslation;
      }
    }

    return result;
  }

  return { ...word, wasSwapped: false };
}
