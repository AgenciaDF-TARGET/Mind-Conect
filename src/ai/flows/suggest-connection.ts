'use server';
/**
 * @fileOverview An AI agent for suggesting professional connections.
 *
 * - suggestConnections - A function that handles the connection suggestion process.
 * - SuggestConnectionsInput - The input type for the suggestConnections function.
 * - SuggestConnectionsOutput - The return type for the suggestConnections function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit/zod';

export const SuggestConnectionsInputSchema = z.object({
  currentUser: z.object({
    name: z.string().describe('The name of the current user.'),
    title: z.string().describe('The job title or headline of the current user.'),
    skills: z.array(z.string()).describe('A list of skills the current user has.'),
  }),
  existingConnections: z.array(z.string()).describe('A list of names of users the current user is already connected with, to avoid suggesting them again.'),
});
export type SuggestConnectionsInput = z.infer<typeof SuggestConnectionsInputSchema>;


const SuggestedProfileSchema = z.object({
    name: z.string().describe('Full name of the suggested professional.'),
    title: z.string().describe('Job title or headline of the suggested professional.'),
    avatarFallback: z.string().describe('Initials for the avatar fallback (e.g., "FL" for "Fernanda Lima").'),
    reason: z.string().describe('A brief, compelling reason why this connection is relevant for the current user (e.g., "Shared interest in UI/UX Design").'),
});

export const SuggestConnectionsOutputSchema = z.object({
    suggestions: z.array(SuggestedProfileSchema).describe('A list of 3 to 6 suggested professional profiles.'),
});
export type SuggestConnectionsOutput = z.infer<typeof SuggestConnectionsOutputSchema>;

export async function suggestConnections(input: SuggestConnectionsInput): Promise<SuggestConnectionsOutput> {
  return suggestConnectionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestConnectionsPrompt',
  input: { schema: SuggestConnectionsInputSchema },
  output: { schema: SuggestConnectionsOutputSchema },
  prompt: `You are an expert AI matchmaking algorithm for a professional social network called ConectaMente. Your goal is to suggest relevant new connections to a user based on their profile.

You will be given the current user's profile information. Based on this, you must generate a list of 3 to 6 diverse and realistic professional profiles that would be valuable connections.

For each suggestion, provide a name, a professional title, avatar initials, and a concise reason for the connection. The reason should be specific and highlight shared interests, complementary skills, or potential collaboration opportunities.

Do not suggest anyone from the list of existing connections.

Current User:
- Name: {{{currentUser.name}}}
- Title: {{{currentUser.title}}}
- Skills: {{#each currentUser.skills}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

Existing Connections to Exclude:
- {{#each existingConnections}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

Generate your suggestions now.`,
});

const suggestConnectionsFlow = ai.defineFlow(
  {
    name: 'suggestConnectionsFlow',
    inputSchema: SuggestConnectionsInputSchema,
    outputSchema: SuggestConnectionsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
        throw new Error("Unable to generate connection suggestions.");
    }
    return output;
  }
);
