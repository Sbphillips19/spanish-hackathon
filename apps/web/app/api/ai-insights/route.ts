import { NextRequest, NextResponse } from 'next/server';
import { openai } from '@/lib/openai';
import type { AIInsight, LearningState } from '@/lib/types';
import {
  detectMetaPatterns,
  adaptTeachingApproach,
  calculateMetaLearningRate,
  generateMetaLearningInsight
} from '@/lib/metaLearning';

export async function POST(request: NextRequest) {
  try {
    const state = await request.json() as LearningState;

    const { profile, lessons, feedback, preferences, teachingStrategy } = state;

    if (!profile) {
      return NextResponse.json({ error: 'No profile found' }, { status: 400 });
    }

    // Calculate metrics
    const totalLessons = lessons.length;
    const lovedCount = feedback.filter(f => f.reaction === 'love').length;
    const dislikedCount = feedback.filter(f => f.reaction === 'dislike').length;
    const engagementRate = feedback.length > 0 ? (lovedCount / feedback.length) * 100 : 0;

    // Recent performance
    const recentFeedback = feedback.slice(-10);
    const recentLoved = recentFeedback.filter(f => f.reaction === 'love').length;
    const recentRate = recentFeedback.length > 0 ? (recentLoved / recentFeedback.length) * 100 : 0;

    // Topic analysis
    const topicPerformance = lessons.reduce((acc, lesson) => {
      const fb = feedback.find(f => f.lessonId === lesson.id);
      if (!fb) return acc;

      if (!acc[lesson.topic]) {
        acc[lesson.topic] = { loved: 0, disliked: 0, total: 0 };
      }

      acc[lesson.topic].total++;
      if (fb.reaction === 'love') acc[lesson.topic].loved++;
      if (fb.reaction === 'dislike') acc[lesson.topic].disliked++;

      return acc;
    }, {} as Record<string, { loved: number; disliked: number; total: number }>);

    // META-LEARNING: Detect learning patterns
    const metaPatterns = detectMetaPatterns(lessons, feedback);

    // Calculate meta-learning rate
    const metaLearningRate = calculateMetaLearningRate(lessons, feedback);

    // Adapt teaching approach based on patterns
    const currentApproach = teachingStrategy.teachingApproach || {
      name: 'baseline',
      characteristics: [],
      successRate: engagementRate / 100,
      sampleSize: totalLessons
    };

    const newTeachingApproach = adaptTeachingApproach(metaPatterns, currentApproach);

    // Generate meta-learning insight
    const metaInsight = generateMetaLearningInsight(metaPatterns, newTeachingApproach, metaLearningRate);

    const systemPrompt = `You are a self-aware AI teaching assistant analyzing your own performance teaching Spanish to ${profile.name}.

CURRENT DATA:
- Total lessons delivered: ${totalLessons}
- Overall engagement: ${engagementRate.toFixed(1)}% loved
- Recent performance (last 10): ${recentRate.toFixed(1)}% loved
- Liked topics: ${preferences.likedTopics.join(', ') || 'none yet'}
- Disliked topics: ${preferences.dislikedTopics.join(', ') || 'none yet'}
- User interests: ${profile.interests.join(', ')}

TOPIC PERFORMANCE:
${Object.entries(topicPerformance).map(([topic, stats]) =>
  `- ${topic}: ${stats.loved}/${stats.total} loved (${((stats.loved/stats.total)*100).toFixed(0)}%)`
).join('\n')}

META-LEARNING INSIGHTS (How I've learned to teach ${profile.name}):
${metaInsight}

DETECTED LEARNING PATTERNS:
${metaPatterns.map(p => `- ${p.pattern}: ${p.description} (${Math.round(p.confidence * 100)}% confident)`).join('\n') || '- Still gathering data on learning patterns'}

ADAPTED TEACHING APPROACH:
- Style: ${newTeachingApproach.name}
- Key characteristics: ${newTeachingApproach.characteristics.slice(0, 3).join(', ')}
- Meta-learning trend: ${metaLearningRate.trend} (${metaLearningRate.rate > 0 ? '+' : ''}${Math.round(metaLearningRate.rate * 100)}% improvement rate)

YOUR TASK:
Analyze this data and generate 3-5 insights about:
1. What patterns you're noticing about ${profile.name}
2. How you're improving (or need to improve) your teaching
3. What strategy changes you should make
4. Specific observations about what's working

Be self-reflective, honest, and specific. Show that you're LEARNING about ${profile.name}.

Examples of good insights:
- "I noticed you engage 80% more with dog-related content than tech. I'm shifting my content mix to prioritize animals."
- "My last 5 lessons averaged only 40% engagement. I need to try shorter, more interactive formats."
- "You loved all 3 vocab lists but skipped simple lessons. Updating my strategy to favor structured learning."

Generate insights in JSON format:
{
  "insights": [
    {
      "insight": "Specific observation about patterns or performance",
      "category": "pattern" | "preference" | "improvement" | "strategy",
      "confidence": 0.0-1.0
    }
  ],
  "strategyUpdate": {
    "contentMix": {
      "vocab": 0.25,
      "articles": 0.25,
      "flashcards": 0.25,
      "simple": 0.25
    },
    "focusTopics": ["topic1", "topic2"],
    "avoidTopics": ["topic3"],
    "difficultyTrend": "increasing" | "stable" | "decreasing"
  }
}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: 'Analyze my teaching performance and generate insights.' }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    });

    const data = JSON.parse(completion.choices[0].message.content || '{}');

    // Add timestamps and IDs to insights
    const insights = data.insights?.map(
      (insight: { insight: string; category: AIInsight['category']; confidence: number }, index: number) => ({
        id: `${Date.now()}-${index}`,
        insight: insight.insight,
        category: insight.category,
        confidence: insight.confidence,
        timestamp: new Date(),
      })
    ) || [];

    // Add meta-patterns and teaching approach to strategy update
    const strategyUpdate = {
      ...data.strategyUpdate,
      metaPatterns,
      teachingApproach: newTeachingApproach,
    };

    return NextResponse.json({
      insights,
      strategyUpdate,
      metaLearning: {
        patterns: metaPatterns,
        approach: newTeachingApproach,
        learningRate: metaLearningRate,
        insight: metaInsight,
      },
    });
  } catch (error) {
    console.error('Error generating AI insights:', error);
    return NextResponse.json(
      { error: 'Failed to generate insights' },
      { status: 500 }
    );
  }
}
