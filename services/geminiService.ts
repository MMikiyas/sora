
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getProductionInsights(jobs: any[], timeframe: 'Daily' | 'Weekly' | 'Monthly' = 'Daily') {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Perform a deep-dive industrial analysis for WEPACK OMS (Printing & Packaging). 
      Timeframe: ${timeframe}. 
      Jobs Data: ${JSON.stringify(jobs)}.
      
      Generate a professional JSON report with:
      1. Operational Flow metrics (throughput %, bottlenecks, velocity).
      2. Financial Pulse (revenue captured, projected balances, cashflow health %).
      3. Strategic Recommendations (specific actionable steps).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            flowScore: { type: Type.NUMBER, description: "Overall production flow score 0-100" },
            financialHealth: { type: Type.NUMBER, description: "Financial health score 0-100" },
            operationalFlow: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  value: { type: Type.STRING },
                  status: { type: Type.STRING, description: "positive, neutral, or negative" }
                },
                required: ["title", "value", "status"]
              }
            },
            financialMetrics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  amount: { type: Type.STRING },
                  trend: { type: Type.STRING }
                },
                required: ["label", "amount", "trend"]
              }
            },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  action: { type: Type.STRING },
                  priority: { type: Type.STRING, description: "High, Medium, Low" }
                },
                required: ["category", "action", "priority"]
              }
            },
            summaryText: { type: Type.STRING, description: "A brief 2-sentence executive summary" }
          },
          required: ["flowScore", "financialHealth", "operationalFlow", "financialMetrics", "recommendations", "summaryText"]
        }
      },
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return null;
  }
}

export async function getHealthReport() {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "Generate a brief, professional daily status report template for a WEPACK OMS Factory Manager.",
    });
    return response.text;
  } catch (error) {
    return "Failed to load report.";
  }
}
