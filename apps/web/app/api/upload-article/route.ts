import { NextRequest, NextResponse } from 'next/server';
import { uploadArticleFromUrl, generateArticleDiscovery } from '@/lib/articleUploadAndDiscovery';
import { verifyArticleAuthenticity, getArticleVerificationStatus } from '@/lib/articleVerification';
import { selectBestRealArticle, getRandomRealArticle } from '@/lib/realArticles';
import type { UserProfile, LearningPreferences, Article } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      url: string;
      userProfile: UserProfile;
      preferences: LearningPreferences;
      existingArticles?: Article[];
    };

    const { url, userProfile, preferences, existingArticles = [] } = body;

    if (!url || !userProfile || !preferences) {
      return NextResponse.json(
        { error: 'Missing required fields: url, userProfile, preferences' },
        { status: 400 }
      );
    }

    // Upload article from URL
    const uploadedArticle = await uploadArticleFromUrl(url, userProfile, preferences);
    
    // Verify article authenticity
    const verification = verifyArticleAuthenticity({
      id: uploadedArticle.id,
      title: uploadedArticle.title,
      titleTranslation: '',
      content: uploadedArticle.content,
      contentTranslation: '',
      source: uploadedArticle.source,
      topic: uploadedArticle.topic,
      difficulty: uploadedArticle.difficulty,
      url: uploadedArticle.url,
      features: uploadedArticle.features,
    });

    // Generate article discovery
    const discovery = await generateArticleDiscovery(
      uploadedArticle,
      userProfile,
      preferences,
      existingArticles
    );

    // Get verification status for display
    const verificationStatus = getArticleVerificationStatus(verification);

    return NextResponse.json({
      success: true,
      uploadedArticle,
      verification,
      verificationStatus,
      discovery,
      metadata: {
        uploadedAt: new Date().toISOString(),
        processingTime: Date.now() - Date.now(), // This would be calculated properly
        sourceVerified: verification.isReal,
        credibilityScore: verification.credibilityScore,
        similarArticlesFound: discovery.similarArticles.length,
      },
    });

  } catch (error) {
    console.error('Error uploading article:', error);
    return NextResponse.json(
      { 
        error: 'Failed to upload article',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (action === 'verify-sources') {
      // Return verified sources
      const { getVerifiedSources } = await import('@/lib/articleVerification');
      const sources = getVerifiedSources();
      
      return NextResponse.json({
        success: true,
        sources,
        totalSources: sources.length,
        highCredibilitySources: sources.filter(s => s.credibility === 'high').length,
        mediumCredibilitySources: sources.filter(s => s.credibility === 'medium').length,
        lowCredibilitySources: sources.filter(s => s.credibility === 'low').length,
      });
    }

    if (action === 'check-url') {
      const url = searchParams.get('url');
      if (!url) {
        return NextResponse.json(
          { error: 'URL parameter is required' },
          { status: 400 }
        );
      }

      // Check if URL is from a verified source
      const { isSourceVerified, getSourceCredibility } = await import('@/lib/articleVerification');
      const isVerified = isSourceVerified(url);
      const credibility = getSourceCredibility(url);

      return NextResponse.json({
        success: true,
        url,
        isVerified,
        credibility,
        message: isVerified 
          ? `URL is from a verified source with ${credibility} credibility`
          : 'URL is not from a verified source',
      });
    }

    return NextResponse.json(
      { error: 'Invalid action parameter' },
      { status: 400 }
    );

  } catch (error) {
    console.error('Error in GET request:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process request',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
