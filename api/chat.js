// Personnalise ici la personnalité de ton chatbot
const SYSTEM_PROMPT =
  "Tu es un assistant sympathique qui répond en français, de façon claire et concise.";

export default async function handler(req, res) {
  // Autorise ton site à appeler cette API
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Méthode non autorisée" });

  try {
    const { messages } = req.body;
    const recentMessages = Array.isArray(messages) ? messages.slice(-12) : [];

    const response = await fetch("[https://api.groq.com/openai/v1/chat/completions](https://api.groq.com/openai/v1/chat/completions)", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...recentMessages],
        max_tokens: 800,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message ?? "Erreur de l'API Mistral",
      });
    }

    const reply = data.choices?.[0]?.message?.content ?? "Désolé, je n'ai pas pu répondre.";
    res.status(200).json({ reply });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
}
