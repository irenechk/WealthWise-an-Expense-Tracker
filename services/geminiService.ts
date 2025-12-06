import { GoogleGenAI, Type } from "@google/genai";
import { ExpenseCategory } from "../types";

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const modelName = "gemini-2.5-flash";

/**
 * Parses a receipt image to extract expense details.
 */
export const parseReceiptImage = async (base64Image: string): Promise<any> => {
  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image,
            },
          },
          {
            text: `Analyze this receipt. Extract the store name, date (ISO format YYYY-MM-DD), items (name, quantity, price), subtotal, tax, and total. 
            Also categorize the overall expense into one of these: ${Object.values(ExpenseCategory).join(', ')}.
            Return JSON only.`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            storeName: { type: Type.STRING },
            date: { type: Type.STRING },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  quantity: { type: Type.NUMBER },
                  price: { type: Type.NUMBER },
                },
              },
            },
            subtotal: { type: Type.NUMBER },
            tax: { type: Type.NUMBER },
            total: { type: Type.NUMBER },
            category: { type: Type.STRING },
          },
        },
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error parsing receipt:", error);
    throw new Error("Failed to analyze receipt.");
  }
};

/**
 * Parses a natural language voice command/text into structured expense data.
 */
export const parseVoiceCommand = async (text: string, currency: string = '₹'): Promise<any> => {
  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: `Parse this expense command: "${text}". 
      Extract store/payee name (use generic if not specified), date (use today if not specified), items (if inferred), total amount, and category from: ${Object.values(ExpenseCategory).join(', ')}.
      
      CRITICAL: If the user mentions an item but does NOT mention a price, you MUST ESTIMATE a realistic market price for it in ${currency}.
      
      Return JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            storeName: { type: Type.STRING },
            date: { type: Type.STRING },
            total: { type: Type.NUMBER },
            category: { type: Type.STRING },
            note: { type: Type.STRING },
          },
        },
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error parsing voice command:", error);
    throw new Error("Failed to understand command.");
  }
};

/**
 * Analyzes a product name to estimate price and category.
 */
export const analyzeProduct = async (productName: string, currency: string): Promise<{ estimatedPrice: number, category: string }> => {
  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: `User wants to add an expense for: "${productName}". 
      1. Estimate the average market price for this item in ${currency}. Be realistic.
      2. Categorize it into one of: ${Object.values(ExpenseCategory).join(', ')}.
      
      Return JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            estimatedPrice: { type: Type.NUMBER },
            category: { type: Type.STRING },
          },
        },
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error analyzing product:", error);
    return { estimatedPrice: 0, category: 'Other' };
  }
};

/**
 * Generates financial insights based on expense history.
 */
export const generateFinancialInsights = async (
  expenses: any[],
  budget: number,
  currency: string
): Promise<any[]> => {
  try {
    const expensesSummary = JSON.stringify(expenses.map(e => ({
      date: e.date,
      category: e.category,
      total: e.total,
      store: e.storeName
    })));

    const response = await ai.models.generateContent({
      model: modelName,
      contents: `Analyze these expenses against a monthly budget of ${budget} ${currency}.
      Current Expenses Data: ${expensesSummary}.
      Provide 3-5 specific insights. Include:
      1. Overspending alerts if any category is high.
      2. Saving suggestions.
      3. Budget warnings if projected to exceed.
      4. Positive reinforcement if doing well.
      
      Return a JSON array of insights.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING, enum: ["warning", "suggestion", "praise"] },
              message: { type: Type.STRING },
              relatedCategory: { type: Type.STRING },
            },
          },
        },
      },
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Error generating insights:", error);
    return [
      { type: "suggestion", message: "Try tracking your daily coffee expenses to save more." },
      { type: "warning", message: "Review your subscription bills for unused services." }
    ];
  }
};

/**
 * Predicts price trends for a shopping item.
 */
export const predictPriceTrend = async (itemName: string, currentPrice: number, currency: string) => {
  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: `Product: ${itemName}, Current Price: ${currency}${currentPrice}.
      Predict if the price will drop, rise, or stay stable in the next 30 days based on general seasonal sales trends and product lifecycle. 
      Suggest the best time to buy.
      Return JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                trend: { type: Type.STRING, enum: ["drop", "rise", "stable"] },
                bestTimeToBuy: { type: Type.STRING },
                advice: { type: Type.STRING },
            }
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (e) {
    return { trend: 'stable', bestTimeToBuy: 'Anytime', advice: 'Could not predict trend.' };
  }
};

/**
 * AI Budget Butler Chat
 */
export const chatWithButler = async (
    message: string, 
    contextData: { expenses: any[], budget: number, currency: string, remaining: number }
) => {
    try {
        const summary = JSON.stringify({
            budget: contextData.budget,
            spent: contextData.budget - contextData.remaining,
            remaining: contextData.remaining,
            recent_expenses: contextData.expenses.slice(0, 5)
        });

        const response = await ai.models.generateContent({
            model: modelName,
            contents: `You are WealthWise Butler, a sophisticated, witty, and helpful AI financial assistant.
            User Context: ${summary} (Currency: ${contextData.currency}).
            User says: "${message}".
            
            Reply as a personal butler. Be concise (max 2 sentences). If the user asks to change the budget, acknowledge it but say "You can do that in the Wallet tab, Sir/Madam".
            If the user asks about savings, give a tip. If they are over budget, be politely concerned.`,
        });

        return response.text;
    } catch (e) {
        return "I apologize, Sir/Madam, but I am having trouble connecting to my financial records at the moment.";
    }
}