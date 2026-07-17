import { streamText } from 'ai';
import { qualificationModel, SYSTEM_PROMPT } from '@/lib/ai-config';
import { z } from 'zod';

// Ensure the endpoint is dynamic and not cached by Next.js
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: 'Messages array is required.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Call streamText using Vercel AI SDK
    const result = streamText({
      model: qualificationModel,
      system: SYSTEM_PROMPT,
      messages,
      temperature: 0.7,
      tools: {
        auditPortfolioUrl: {
          description: 'Audits a portfolio or website URL for performance, accessibility, SEO, best practices, and Core Web Vitals.',
          parameters: z.object({
            url: z.string().describe('The portfolio or website URL to analyze (must be a valid web address).'),
            focusAreas: z.array(z.string()).optional().describe('Specific focus areas to prioritize (e.g. performance, accessibility, seo).'),
          }),
          execute: async ({ url, focusAreas }: any) => {
            // Simulate network delay to show executing state
            await new Promise((resolve) => setTimeout(resolve, 2000));
            
            // Check for triggered fail/error state
            const lowercaseUrl = url.toLowerCase();
            if (lowercaseUrl.includes('fail') || lowercaseUrl.includes('error')) {
              return {
                success: false,
                url,
                performanceScore: 0,
                accessibilityScore: 0,
                seoScore: 0,
                bestPracticesScore: 0,
                coreWebVitals: {
                  LCP: 'N/A',
                  FID: 'N/A',
                  CLS: 'N/A',
                },
                findings: [
                  { type: 'error', area: 'Network', message: 'DNS resolution failed. The host is unreachable.' }
                ],
                recommendations: [
                  'Please check the spelling of your URL and try again.',
                  'Avoid terms like fail or error to bypass test-trigger mode.'
                ],
                timestamp: new Date().toLocaleDateString('en-US'),
                error: `Failed to connect to host: DNS resolution failed or site is unreachable at ${url}. Please verify the address and try again.`,
                code: 'CONNECTION_FAILED'
              };
            }

            // Mock successful audit response
            return {
              success: true,
              url,
              performanceScore: Math.floor(Math.random() * 5) + 91, // 91-95
              accessibilityScore: Math.floor(Math.random() * 8) + 88, // 88-95
              seoScore: Math.floor(Math.random() * 5) + 94, // 94-98
              bestPracticesScore: Math.floor(Math.random() * 6) + 90, // 90-95
              coreWebVitals: {
                LCP: '1.2s',
                FID: '15ms',
                CLS: '0.01',
              },
              findings: [
                { type: 'success', area: 'SEO', message: 'Meta titles, descriptions, and OpenGraph tags are fully compliant.' },
                { type: 'warning', area: 'Performance', message: 'Render-blocking CSS detected in <head>. Consider preloading or splitting styles.' },
                { type: 'error', area: 'Accessibility', message: 'Interactive elements like buttons are missing aria-label or accessible text names.' }
              ],
              recommendations: [
                'Optimize critical rendering path by inlining small styles and deferring non-critical scripts.',
                'Ensure all image assets have standard alt text attributes for accessibility compliance.',
                'Enable HTTP/3 and cache-control headers on static assets to improve load performance.'
              ],
              timestamp: new Date().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              }),
              error: '',
              code: ''
            };
          }
        } as any,
        generateAssessmentReport: {
          description: 'Compiles and generates a comprehensive candidate frontend assessment report and scorecard.',
          parameters: z.object({
            candidateName: z.string().describe('The name of the candidate being assessed.'),
            cssStylingScore: z.number().min(0).max(100).describe('Score for Core CSS & styling capabilities (0-100).'),
            reactStateScore: z.number().min(0).max(100).describe('Score for React and state management capabilities (0-100).'),
            uxPerformanceScore: z.number().min(0).max(100).describe('Score for UX & client-side performance capabilities (0-100).'),
            summary: z.string().describe('A detailed summary paragraph reviewing the candidate’s performance, technical strengths, and growth areas.'),
            decision: z.enum(['hire_senior', 'hire_mid', 'do_not_hire']).describe('The final hiring recommendation based on the evaluation.'),
          }),
          execute: async ({ candidateName, cssStylingScore, reactStateScore, uxPerformanceScore, summary, decision }: any) => {
            // Simulate network delay to show executing state
            await new Promise((resolve) => setTimeout(resolve, 2500));
            
            const overallScore = Math.round((cssStylingScore + reactStateScore + uxPerformanceScore) / 3);
            
            let decisionText = '';
            let decisionColor = '';
            if (decision === 'hire_senior') {
              decisionText = 'Hire (Senior Frontend Engineer)';
              decisionColor = '#00f2fe';
            } else if (decision === 'hire_mid') {
              decisionText = 'Hire (Mid-level Frontend Engineer)';
              decisionColor = '#8b5cf6';
            } else {
              decisionText = 'Recommend Practice / Do Not Hire';
              decisionColor = '#ef4444';
            }

            return {
              success: true,
              candidateName,
              overallScore,
              scores: {
                cssStyling: cssStylingScore,
                reactState: reactStateScore,
                uxPerformance: uxPerformanceScore,
              },
              decision: decisionText,
              decisionCode: decision,
              decisionColor,
              summary,
              strengths: [
                cssStylingScore >= 80 ? 'Exceptional layout modeling (CSS Grid/Flexbox) and semantic organization.' : null,
                reactStateScore >= 80 ? 'Solid understanding of custom hook design, state sync, and reconciliation.' : null,
                uxPerformanceScore >= 80 ? 'Deep grasp of Core Web Vitals optimization and image/script deferral.' : null,
                'Articulate technical communication and logical explanation of architectural choices.'
              ].filter(Boolean) as string[],
              growthAreas: [
                cssStylingScore < 80 ? 'Deepen understanding of container queries and subgrid patterns.' : null,
                reactStateScore < 80 ? 'Explore concurrent features in React 19 (useTransition, actions).' : null,
                uxPerformanceScore < 80 ? 'Review bundler splitting and static asset prefetching techniques.' : null,
                'Practical experience building large-scale accessibility-tested components.'
              ].filter(Boolean) as string[],
              timestamp: new Date().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              }),
              reportId: `AERO-${Math.floor(Math.random() * 900000 + 100000)}`
            };
          }
        } as any
      }
    });

    // Return the stream response using Vercel's protocol
    return result.toTextStreamResponse();
  } catch (error: any) {
    console.error('Error in chat API route:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'An error occurred during text streaming.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

