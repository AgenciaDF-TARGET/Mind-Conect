// src/ai/flows/suggest-connection.ts
'use server';
/**
 * @fileOverview A flow that suggests potential connections (clients, partners, suppliers) based on user profile information and interests.
 *
 * - suggestConnection - A function that handles the connection suggestion process.
 * - SuggestConnectionInput - The input type for the suggestConnection function.
 * - SuggestConnectionOutput - The return type for the suggestConnection function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestConnectionInputSchema = z.object({
  areaAtuacao: z.string().describe('The user\'s area of expertise.'),
  cidadesAtendidas: z.string().describe('The cities the user serves.'),
  tipoServicoProduto: z.string().describe('The type of service or product the user offers.'),
  interesse: z
    .string()
    .describe(
      'The user\'s interests (buscar parceiros / oferecer serviços / investir / comprar / vender / mentorias).'
    ),
  comportamentoPlataforma: z
    .string()
    .describe('The user\'s behavior within the platform (e.g., pages visited, groups joined).'),
});
export type SuggestConnectionInput = z.infer<typeof SuggestConnectionInputSchema>;

const SuggestConnectionOutputSchema = z.object({
  suggestedConnections: z
    .array(z.string())
    .describe('A list of suggested connections (user IDs or names) for the user.'),
  reasoning: z
    .string()
    .describe('The reasoning behind the connection suggestions, explaining why each connection is relevant.'),
});
export type SuggestConnectionOutput = z.infer<typeof SuggestConnectionOutputSchema>;

export async function suggestConnection(input: SuggestConnectionInput): Promise<SuggestConnectionOutput> {
  return suggestConnectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestConnectionPrompt',
  input: {schema: SuggestConnectionInputSchema},
  output: {schema: SuggestConnectionOutputSchema},
  prompt: `You are an AI assistant designed to suggest potential connections for users of the ConectaMente platform.

  Based on the user's profile information and interests, identify relevant individuals and opportunities within the network.

  Consider the following information about the user:
  - Area de atuação: {{{areaAtuacao}}}
  - Cidades atendidas: {{{cidadesAtendidas}}}
  - Tipo de serviço/produto: {{{tipoServicoProduto}}}
  - Interesse: {{{interesse}}}
  - Comportamento na plataforma: {{{comportamentoPlataforma}}}

  Suggest connections that would be beneficial for the user, providing a clear reasoning for each suggestion.
  Format your response as a JSON object:
  {
    "suggestedConnections": ["connection1", "connection2"],
    "reasoning": "Explanation of why these connections are relevant."
  }
  `,
});

const suggestConnectionFlow = ai.defineFlow(
  {
    name: 'suggestConnectionFlow',
    inputSchema: SuggestConnectionInputSchema,
    outputSchema: SuggestConnectionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
