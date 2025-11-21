import { GoogleGenAI, Type } from "@google/genai";
import { MovieDetails } from "../types";

// Initialize the Gemini client
// API key must be provided via environment variable
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchMovieDetails = async (query: string): Promise<MovieDetails> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Gi detaljert informasjon om filmen eller TV-serien: "${query}".
      Svar på norsk bokmål.
      Hvis søket er vagt, gjett på en populær tittel.
      Sørg for at vurderingen er en IMDB-stil score (f.eks. "8.5/10").
      Gi også 3-5 lignende filmer eller TV-serier basert på sjanger eller skuespillere.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Filmens eller seriens fulle tittel" },
            year: { type: Type.STRING, description: "Utgivelsesår eller periode" },
            director: { type: Type.STRING, description: "Regissør eller skaper" },
            genre: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Liste over sjangre på norsk" },
            cast: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Topp 3-5 hovedrolleinnehavere" },
            rating: { type: Type.STRING, description: "IMDB eller Rotten Tomatoes vurdering" },
            plot: { type: Type.STRING, description: "Et kort og engasjerende sammendrag av handlingen på norsk" },
            funFact: { type: Type.STRING, description: "En interessant fakta fra bak kulissene på norsk" },
            tagline: { type: Type.STRING, description: "Den offisielle eller en passende slogan på norsk" },
            similarMovies: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  year: { type: Type.STRING },
                  reason: { type: Type.STRING, description: "Kort begrunnelse for likheten på norsk" }
                }
              },
              description: "3-5 anbefalinger av lignende filmer eller serier"
            }
          },
          required: ["title", "year", "director", "genre", "cast", "rating", "plot", "funFact", "tagline", "similarMovies"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("Ingen data mottatt fra Gemini.");
    
    return JSON.parse(text) as MovieDetails;
  } catch (error) {
    console.error("Error fetching movie details:", error);
    throw new Error("Kunne ikke hente filmdetaljer. Vennligst prøv igjen.");
  }
};

export const fetchSearchSuggestions = async (partialQuery: string): Promise<string[]> => {
  if (partialQuery.length < 3) return [];
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `List opp nøyaktig 5 populære film- eller TV-serietitler som matcher eller starter med: "${partialQuery}".
      Returner KUN en JSON-array av strenger. Ingen annen tekst.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text) as string[];
  } catch (error) {
    console.warn("Could not fetch suggestions", error);
    return [];
  }
};

export const generateMoviePoster = async (title: string, plot: string): Promise<string> => {
  try {
    // Using gemini-2.5-flash-image
    // Simplified prompt to avoid safety filter triggers (plot descriptions often trigger violence/sexual filters)
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [{
            text: `A high quality, cinematic movie poster for the film "${title}". Vertical composition (3:4), detailed, photorealistic, dramatic lighting. No text.`
        }]
      },
      config: {
        imageConfig: {
            aspectRatio: "3:4"
        }
      }
    });

    // Extract image from response parts
    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
    }
    
    // Check for text response explaining refusal
    const textPart = response.candidates?.[0]?.content?.parts?.find(p => p.text)?.text;
    if (textPart) {
        console.warn("Image generation refused/failed with text:", textPart);
    }

    throw new Error("Ingen bilde generert.");
  } catch (error) {
    console.error("Error generating poster:", error);
    return ""; // Return empty string on failure to allow UI to show fallback
  }
};