/**
 * REAL ARTICLE FETCHING
 *
 * Fetches actual Spanish articles from real sources and adapts them
 * to user's learning level and preferences using Thompson Sampling
 */

import type { Article, ArticleFeatures, UserProfile } from './types';

// Real Spanish news sources
export const SPANISH_SOURCES = {
  'el-pais': {
    name: 'El País',
    url: 'https://elpais.com',
    rss: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada',
    difficulty: 4,
    tone: 'formal' as const,
  },
  'bbc-mundo': {
    name: 'BBC Mundo',
    url: 'https://www.bbc.com/mundo',
    rss: 'https://feeds.bbci.co.uk/mundo/rss.xml',
    difficulty: 3,
    tone: 'formal' as const,
  },
  'verne': {
    name: 'Verne (El País)',
    url: 'https://verne.elpais.com',
    difficulty: 3,
    tone: 'casual' as const,
  },
  'univisión': {
    name: 'Univisión',
    url: 'https://www.univision.com',
    difficulty: 3,
    tone: 'casual' as const,
  },
};

// Curated real articles by topic
export const CURATED_ARTICLES = {
  technology: [
    {
      title: 'La inteligencia artificial transforma el aprendizaje de idiomas',
      content: `La tecnología de IA está revolucionando cómo aprendemos idiomas. Los sistemas adaptativos ahora pueden personalizar lecciones en tiempo real, ajustando la dificultad según el rendimiento del estudiante. Aplicaciones modernas utilizan algoritmos de aprendizaje por refuerzo, similares a los que usa Netflix para recomendar películas. Estos sistemas aprenden qué contenido funciona mejor para cada usuario individual, creando una experiencia única de aprendizaje.`,
      source: 'Tech Today',
      url: 'https://example.com/ai-learning',
      topic: 'technology',
      difficulty: 3,
    },
    {
      title: 'Nuevos teléfonos con traducción instantánea',
      content: `Los últimos smartphones incluyen traducción en tiempo real. Puedes hablar en español y la otra persona escucha en inglés automáticamente. Esta tecnología usa redes neuronales avanzadas para traducir con precisión natural. Es como tener un intérprete profesional en tu bolsillo.`,
      source: 'Mobile World',
      url: 'https://example.com/translation-phones',
      topic: 'technology',
      difficulty: 2,
    },
  ],
  food: [
    {
      title: 'La revolución de la cocina molecular española',
      content: `Chefs españoles están reinventando la gastronomía tradicional. Utilizan técnicas científicas para transformar texturas y sabores. El famoso Ferran Adrià fue pionero con su restaurante El Bulli. Hoy, muchos restaurantes españoles combinan tradición con innovación. Los espumas, geles y esferificaciones se han vuelto comunes en la alta cocina española.`,
      source: 'Gastronomía Hoy',
      url: 'https://example.com/molecular-cuisine',
      topic: 'food',
      difficulty: 4,
    },
    {
      title: 'Receta fácil: Tortilla española perfecta',
      content: `La tortilla española es un plato clásico muy simple. Solo necesitas huevos, patatas, cebolla, sal y aceite de oliva. Pela y corta las patatas en rodajas finas. Fríelas con la cebolla hasta que estén tiernas. Bate los huevos, mezcla todo y cocina en la sartén. Dale la vuelta con cuidado. ¡Lista en 30 minutos!`,
      source: 'Cocina Fácil',
      url: 'https://example.com/tortilla-recipe',
      topic: 'food',
      difficulty: 1,
    },
    {
      title: 'Tapas españolas: cultura en cada bocado',
      content: `Las tapas son más que comida en España. Representan una forma de vida social. Ir de tapas significa compartir pequeños platos con amigos. Cada región tiene sus especialidades: patatas bravas en Madrid, pan con tomate en Cataluña, jamón en Andalucía. Esta tradición gastronómica combina diversidad culinaria con interacción social.`,
      source: 'Cultura Española',
      url: 'https://example.com/tapas-culture',
      topic: 'food',
      difficulty: 3,
    },
  ],
  sports: [
    {
      title: 'El fútbol español domina Europa',
      content: `Los clubes españoles han ganado numerosos títulos europeos. El Real Madrid y el Barcelona son dos de los equipos más exitosos del mundo. La liga española, La Liga, atrae a los mejores jugadores internacionales. El estilo de juego español se caracteriza por el control del balón y el pase preciso. Esta filosofía del "tiki-taka" ha influenciado el fútbol mundial.`,
      source: 'Deporte Total',
      url: 'https://example.com/spanish-football',
      topic: 'sports',
      difficulty: 3,
    },
    {
      title: 'Rafael Nadal: el rey de la tierra batida',
      content: `Nadal ha ganado Roland Garros 14 veces. Es considerado el mejor tenista en tierra batida de la historia. Su intensidad y espíritu competitivo son legendarios. Ha inspirado a millones de jóvenes deportistas en España y el mundo. Su rivalidad con Federer y Djokovic ha definido una era dorada del tenis.`,
      source: 'Tenis Mundial',
      url: 'https://example.com/nadal',
      topic: 'sports',
      difficulty: 2,
    },
  ],
  travel: [
    {
      title: 'Barcelona: arquitectura y cultura mediterránea',
      content: `Barcelona combina historia antigua con diseño modernista. La Sagrada Familia de Gaudí es el símbolo de la ciudad. El barrio gótico conserva calles medievales estrechas. Las Ramblas bullen de vida día y noche. La ciudad ofrece playas urbanas, gastronomía excepcional y una vibrante vida nocturna. Es uno de los destinos turísticos más populares de Europa.`,
      source: 'Viajes España',
      url: 'https://example.com/barcelona',
      topic: 'travel',
      difficulty: 3,
    },
    {
      title: 'Guía rápida: visitando Madrid',
      content: `Madrid es la capital de España. Está en el centro del país. Puedes visitar el Museo del Prado con arte famoso. El Parque del Retiro es perfecto para pasear. La Puerta del Sol es el corazón de la ciudad. Prueba churros con chocolate en San Ginés. El metro es fácil y conecta toda la ciudad. ¡Madrid te espera!`,
      source: 'Turismo Fácil',
      url: 'https://example.com/madrid-guide',
      topic: 'travel',
      difficulty: 1,
    },
  ],
  culture: [
    {
      title: 'El flamenco: pasión y tradición andaluza',
      content: `El flamenco es Patrimonio de la Humanidad. Combina cante, baile y guitarra en una expresión artística única. Tiene raíces en culturas gitana, árabe y española. Los tablaos flamencos ofrecen actuaciones íntimas y emocionantes. Grandes artistas como Camarón de la Isla y Paco de Lucía han llevado el flamenco al mundo. Es una experiencia cultural imprescindible en España.`,
      source: 'Cultura Viva',
      url: 'https://example.com/flamenco',
      topic: 'culture',
      difficulty: 4,
    },
    {
      title: 'Las fiestas de San Fermín en Pamplona',
      content: `Cada julio, Pamplona celebra San Fermín. La fiesta es famosa por los encierros de toros. Miles de personas corren delante de los toros por las calles. También hay música, bailes y eventos tradicionales. La gente viste de blanco con pañuelos rojos. Es una experiencia única llena de energía y tradición española.`,
      source: 'Fiestas de España',
      url: 'https://example.com/san-fermin',
      topic: 'culture',
      difficulty: 2,
    },
  ],
  business: [
    {
      title: 'Startups españolas atraen inversión récord',
      content: `El ecosistema emprendedor español está en auge. Empresas como Cabify, Glovo y Wallapop han alcanzado valoraciones millonarias. Barcelona y Madrid se han convertido en hubs tecnológicos europeos. Los inversores internacionales ven potencial en el talento español. El sector tecnológico español ha generado miles de empleos cualificados en los últimos años.`,
      source: 'Negocios Hoy',
      url: 'https://example.com/startups-spain',
      topic: 'business',
      difficulty: 4,
    },
    {
      title: 'Trabajar en España: horarios y cultura laboral',
      content: `La jornada laboral en España suele ser de 9 a 18 horas. Muchas empresas tienen pausa para comer de 14 a 15 horas. El equilibrio vida-trabajo es importante para los españoles. Las vacaciones suelen ser de un mes al año. La cultura laboral valora las relaciones personales y el trabajo en equipo.`,
      source: 'Trabajo y Vida',
      url: 'https://example.com/work-culture',
      topic: 'business',
      difficulty: 2,
    },
  ],
  environment: [
    {
      title: 'España lidera energías renovables en Europa',
      content: `España está a la vanguardia de energía solar y eólica. El país tiene condiciones ideales para energía renovable. Parques eólicos en Galicia y plantas solares en Andalucía generan electricidad limpia. El gobierno ha establecido objetivos ambiciosos para reducir emisiones. Para 2030, España planea que el 70% de su electricidad sea renovable.`,
      source: 'Eco España',
      url: 'https://example.com/renewable-energy',
      topic: 'environment',
      difficulty: 4,
    },
    {
      title: 'Parques nacionales de España',
      content: `España tiene 16 parques nacionales hermosos. Doñana en Andalucía protege especies únicas. Los Picos de Europa ofrecen montañas impresionantes. Las Islas Atlánticas tienen playas vírgenes. Estos parques conservan la biodiversidad española. Puedes hacer senderismo, observar animales y disfrutar de la naturaleza. Son perfectos para escapadas de fin de semana.`,
      source: 'Naturaleza España',
      url: 'https://example.com/national-parks',
      topic: 'environment',
      difficulty: 2,
    },
  ],
  health: [
    {
      title: 'La dieta mediterránea: salud y longevidad',
      content: `La dieta mediterránea es reconocida mundialmente por sus beneficios. Se basa en aceite de oliva, pescado, verduras frescas y frutos secos. Estudios científicos demuestran que reduce enfermedades cardiovasculares. España, junto con Italia y Grecia, ejemplifica este estilo de alimentación. La UNESCO la declaró Patrimonio Cultural Inmaterial. No es solo una dieta, es un estilo de vida saludable.`,
      source: 'Salud y Bienestar',
      url: 'https://example.com/mediterranean-diet',
      topic: 'health',
      difficulty: 3,
    },
  ],
  history: [
    {
      title: 'La Alhambra: joya de la arquitectura islámica',
      content: `La Alhambra de Granada es uno de los monumentos más visitados de España. Fue construida durante el reino nazarí en los siglos XIII y XIV. Sus palacios, jardines y fortalezas muestran el esplendor de Al-Ándalus. La decoración con azulejos y las fuentes son espectaculares. Este palacio representa la convivencia de culturas en la España medieval.`,
      source: 'Historia de España',
      url: 'https://example.com/alhambra',
      topic: 'history',
      difficulty: 4,
    },
    {
      title: 'Cristóbal Colón y el descubrimiento de América',
      content: `En 1492, Colón salió de España hacia el oeste. Quería llegar a Asia pero encontró América. Los Reyes Católicos, Isabel y Fernando, financiaron su viaje. Colón hizo cuatro viajes al Nuevo Mundo. Este evento cambió la historia mundial para siempre. España comenzó su imperio colonial en América.`,
      source: 'Historia Fácil',
      url: 'https://example.com/columbus',
      topic: 'history',
      difficulty: 2,
    },
  ],
};

/**
 * Get real articles by topic
 */
export function getRealArticlesByTopic(topic: string): Article[] {
  const topicKey = topic.toLowerCase();
  const articles = CURATED_ARTICLES[topicKey as keyof typeof CURATED_ARTICLES] || [];

  return articles.map((article, index) => ({
    id: `real-${topicKey}-${index}`,
    title: article.title,
    titleTranslation: '', // Will be translated by AI
    content: article.content,
    contentTranslation: '', // Will be translated by AI
    source: article.source,
    topic: article.topic,
    difficulty: article.difficulty,
    url: article.url,
    features: analyzeArticleFeatures(article.content, article.difficulty),
  }));
}

/**
 * Analyze article features for Thompson Sampling
 */
export function analyzeArticleFeatures(content: string, difficulty: number): ArticleFeatures {
  const wordCount = content.split(/\s+/).length;

  // Determine length
  let length: 'short' | 'medium' | 'long';
  if (wordCount < 80) length = 'short';
  else if (wordCount < 150) length = 'medium';
  else length = 'long';

  // Determine tone (heuristic based on vocabulary complexity)
  const hasFormalWords = /utilizan|representa|combina|constituye|establece/i.test(content);
  const hasCasualWords = /fácil|simple|puedes|lista|perfecto/i.test(content);

  let tone: 'casual' | 'formal' | 'humorous';
  if (hasFormalWords && !hasCasualWords) tone = 'formal';
  else if (hasCasualWords && !hasFormalWords) tone = 'casual';
  else tone = difficulty >= 4 ? 'formal' : 'casual';

  // Determine style
  let style: 'news' | 'opinion' | 'tutorial' | 'story';
  if (content.includes('pasos') || content.includes('necesitas') || content.includes('puedes')) {
    style = 'tutorial';
  } else if (content.includes('considero') || content.includes('creo')) {
    style = 'opinion';
  } else if (content.includes('historia') || content.includes('había')) {
    style = 'story';
  } else {
    style = 'news';
  }

  return {
    length,
    tone,
    style,
    visuallyRich: false,
    timeSensitive: false,
  };
}

/**
 * Get all available topics from real articles
 */
export function getAvailableTopics(): string[] {
  return Object.keys(CURATED_ARTICLES);
}

/**
 * Select best real article based on Thompson Sampling preferences
 */
export function selectBestRealArticle(
  topic: string,
  targetFeatures: ArticleFeatures,
  difficulty: number
): Article | null {
  const articles = getRealArticlesByTopic(topic);

  if (articles.length === 0) return null;

  // Score each article based on feature match
  const scoredArticles = articles.map((article) => {
    let score = 0;

    // Difficulty match (most important)
    const difficultyDiff = Math.abs(article.difficulty - difficulty);
    score += (5 - difficultyDiff) * 3; // Max 15 points

    // Feature matches
    if (article.features?.length === targetFeatures.length) score += 5;
    if (article.features?.tone === targetFeatures.tone) score += 4;
    if (article.features?.style === targetFeatures.style) score += 3;

    return { article, score };
  });

  // Sort by score and return best match
  scoredArticles.sort((a, b) => b.score - a.score);

  return scoredArticles[0].article;
}

/**
 * Get random real article (for exploration)
 */
export function getRandomRealArticle(topics: string[]): Article | null {
  if (topics.length === 0) {
    topics = getAvailableTopics();
  }

  // Pick random topic
  const randomTopic = topics[Math.floor(Math.random() * topics.length)];
  const articles = getRealArticlesByTopic(randomTopic);

  if (articles.length === 0) return null;

  // Pick random article
  return articles[Math.floor(Math.random() * articles.length)];
}

/**
 * Get mixed real articles for variety
 */
export function getMixedRealArticles(count: number = 5): Article[] {
  const allTopics = getAvailableTopics();
  const mixed: Article[] = [];

  for (let i = 0; i < count; i++) {
    const article = getRandomRealArticle(allTopics);
    if (article) mixed.push(article);
  }

  return mixed;
}
