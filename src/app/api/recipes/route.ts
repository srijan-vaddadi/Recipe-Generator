import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { ingredients } = await request.json();

    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return NextResponse.json(
        { error: 'Please provide at least one ingredient' },
        { status: 400 }
      );
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: 'API key not configured. Please set ANTHROPIC_API_KEY in your environment.' },
        { status: 500 }
      );
    }

    const ingredientList = ingredients.join(', ');

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1500,
      messages: [
        {
          role: 'user',
          content: `You are a helpful cooking assistant. Based on the following ingredients, suggest 3 creative and delicious recipes that can be made using some or all of these ingredients.

Ingredients available: ${ingredientList}

For each recipe, please provide:
1. Recipe name
2. Brief description (1-2 sentences)
3. Additional ingredients needed (if any common pantry items)
4. Step-by-step cooking instructions
5. Estimated cooking time

Format your response clearly with each recipe separated and easy to read. Be creative but practical!`,
        },
      ],
    });

    const textContent = message.content.find((block) => block.type === 'text');
    const recipes = textContent ? textContent.text : 'No recipes generated';

    return NextResponse.json({ recipes });
  } catch (error) {
    console.error('Error generating recipes:', error);

    if (error instanceof Anthropic.APIError) {
      return NextResponse.json(
        { error: `API Error: ${error.message}` },
        { status: error.status || 500 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to generate recipes. Please try again.' },
      { status: 500 }
    );
  }
}
