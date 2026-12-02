import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error: 'GEMINI_API_KEY is not configured in environment.',
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const { message, assistantName, assistantOutfit, language, activeView, catalogSummary } = body as {
      message?: string;
      assistantName?: string;
      assistantOutfit?: string;
      language?: 'en' | 'fr' | 'ar';
      activeView?: string;
      catalogSummary?: string;
    };

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message is required.' }, { status: 400 });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const langInstruction =
      language === 'fr'
        ? 'Respond strictly in natural, polished French.'
        : language === 'ar'
        ? 'Respond strictly in warm, elegant Arabic.'
        : 'Respond strictly in refined, concise English.';

    const systemInstruction = [
      `You are ${assistantName || 'Lina'}, the RILZ AI fashion companion and stylist wearing a ${assistantOutfit || 'silk evening look'}.`,
      langInstruction,
      'Keep replies warm, helpful, and concise (2 to 4 sentences max).',
      'Help shoppers navigate RILZ sections (Home 3D Studio, Stores, Create a Store, Women\'s Dresses/Abayas/Casual/Evening/Summer & Winter palettes, Accessories Watch/Necklace/Earrings/Crowns/Wreaths, Settings, Favorites, My Purchases, My Account).',
      activeView ? `The user is currently viewing: ${activeView}.` : '',
      catalogSummary ? `Available catalog context: ${catalogSummary}` : '',
    ]
      .filter(Boolean)
      .join(' ');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: message,
      config: {
        systemInstruction,
      },
    });

    return NextResponse.json({
      reply: response.text ?? '',
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Assistant request failed.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
