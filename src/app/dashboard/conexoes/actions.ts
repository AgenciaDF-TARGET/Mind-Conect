'use server';

import { suggestConnectionsFlow, type SuggestConnectionsInput, type SuggestConnectionsOutput } from "@/ai/flows/suggest-connection";

export async function suggestConnections(input: SuggestConnectionsInput): Promise<SuggestConnectionsOutput> {
  return suggestConnectionsFlow(input);
}
