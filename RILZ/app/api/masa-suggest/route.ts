import { GoogleGenAI, Type } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

export type MasaSuggestField =
  | 'storeName'
  | 'tagline'
  | 'productName'
  | 'productDescription';

interface MasaSuggestRequestBody {
  field?: MasaSuggestField;
  language?: 'en' | 'fr' | 'ar';
  context?: {
    storeName?: string;
    tagline?: string;
    department?: string;
    category?: string;
    season?: string;
    color?: string;
    productName?: string;
    currentText?: string;
  };
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error: 'masa AI suggestions are unavailable because GEMINI_API_KEY is not configured.',
      },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as MasaSuggestRequestBody;
    const field = body.field;
    const language = body.language ?? 'en';
    const ctx = body.context ?? {};

    if (
      field !== 'storeName' &&
      field !== 'tagline' &&
      field !== 'productName' &&
      field !== 'productDescription'
    ) {
      return NextResponse.json({ error: 'Invalid suggestion field.' }, { status: 400 });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const langDirective =
      language === 'fr'
        ? 'Write all suggestions strictly in refined, editorial French.'
        : language === 'ar'
        ? 'Write all suggestions strictly in warm, poetic luxury Arabic.'
        : 'Write all suggestions strictly in restrained, luxury fashion English.';

    const fieldDirective =
      field === 'storeName'
        ? 'Generate 3 distinct, memorable luxury women’s fashion house or boutique names (2 to 4 words each). Do not use clichés like "Luxury Shop" or "Best Dress".'
        : field === 'tagline'
        ? `Generate 3 refined editorial store taglines (6 to 12 words each) for the boutique "${ctx.storeName || 'an independent women’s fashion atelier'}".`
        : field === 'productName'
        ? `Generate 3 refined fashion item titles (3 to 6 words each) for a ${ctx.season || 'seasonal'} ${ctx.category || 'piece'} in ${ctx.department || 'womenswear'} (${ctx.color || 'signature tone'}) for "${ctx.storeName || 'the boutique'}".`
        : `Generate 3 concise luxury product descriptions (14 to 26 words each) describing craftsmanship, silhouette, and drape for "${ctx.productName || 'this atelier piece'}" (${ctx.category || 'fashion'}, ${ctx.color || 'signature shade'}, ${ctx.season || 'all-season'}).`;

    const prompt = [
      fieldDirective,
      ctx.currentText ? `User's current draft for inspiration: "${ctx.currentText}".` : '',
      'Return strictly 3 suggestions in the JSON schema.',
    ]
      .filter(Boolean)
      .join(' ');

    const generateWithModel = (model: string) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction: `You are masa, the luxury editorial writing assistant inside RILZ women's fashion studio. ${langDirective} Keep copy calm, authentic, specific to fashion tailoring, and free of exclamation marks or hype.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.STRING,
                },
                description: 'Exactly 3 refined luxury fashion suggestions.',
              },
            },
            required: ['suggestions'],
          },
        },
      });

    let response;
    try {
      response = await generateWithModel('gemini-4-hydrogen');
    } catch (primaryErr) {
      const primaryMsg = primaryErr instanceof Error ? primaryErr.message : '';
      if (primaryMsg.includes('503') || primaryMsg.includes('UNAVAILABLE')) {
        response = await generateWithModel('gemini-3.1-flash-lite');
      } else {
        throw primaryErr;
      }
    }

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      return NextResponse.json(
        { error: 'masa could not generate suggestions right now.' },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText) as { suggestions?: unknown };
    const suggestions = Array.isArray(parsed.suggestions)
      ? parsed.suggestions
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map((item) => item.trim())
          .slice(0, 3)
      : [];

    if (suggestions.length === 0) {
      return NextResponse.json(
        { error: 'masa returned no usable suggestions. Please try again.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ suggestions });
  } catch (error) {
    const rawMsg = error instanceof Error ? error.message : 'masa suggestion service failed.';
    let cleanMsg = 'masa is momentarily busy. Please try again in a moment.';
    let statusCode = 500;
    try {
      const parsedErr = JSON.parse(rawMsg) as { error?: { code?: number; message?: string } };
      if (parsedErr?.error?.message) {
        cleanMsg = parsedErr.error.message;
      }
      if (typeof parsedErr?.error?.code === 'number') {
        statusCode = parsedErr.error.code;
      }
    } catch {
      if (rawMsg && !rawMsg.startsWith('{')) {
        cleanMsg = rawMsg;
      }
    }
    return NextResponse.json({ error: cleanMsg }, { status: statusCode });
  }
}
