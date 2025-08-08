'use server'

import { suggestConnection } from '@/ai/flows/suggest-connection'

// In a real application, this data would come from the logged-in user's profile.
const mockUserProfile = {
  areaAtuacao: 'Desenvolvimento de Software e IA',
  cidadesAtendidas: 'São Paulo, Remoto',
  tipoServicoProduto: 'Aplicações Web e Mobile com integração de IA',
  interesse: 'buscar parceiros',
  comportamentoPlataforma: 'Visitou páginas de startups de fintech e saúde, participou de um workshop sobre IA, e interagiu em um grupo sobre capital de risco.',
};

export async function generateSuggestions() {
  try {
    console.log("Generating suggestions with profile:", mockUserProfile);
    const result = await suggestConnection(mockUserProfile);
    console.log("Suggestions received:", result);
    // Add some mock user data to the suggestions for display purposes
    const decoratedSuggestions = {
      ...result,
      suggestedConnections: result.suggestedConnections.map((name, index) => ({
        name,
        title: index % 2 === 0 ? 'Founder @ TechCorp' : 'Marketing Lead @ InovaCo',
        avatar: `https://placehold.co/100x100.png?text=${name.substring(0,1)}`,
        hint: 'person portrait'
      }))
    };
    return { success: true, data: decoratedSuggestions };
  } catch (error) {
    console.error('Error generating suggestions:', error);
    return { success: false, error: 'Não foi possível gerar sugestões. Tente novamente mais tarde.' };
  }
}
