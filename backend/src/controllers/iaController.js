import { IA } from "../IA/IAClient.js";

export const askIA = async (req, res) => {
  const { prompt } = req.body;

  try {
    const completion = await IA.chat.completions.create({
      model: "openai/gpt-4.1-mini",
      max_tokens: 200,
      messages: [
        { role: "user", content: prompt }
      ]
    });

    return res.json({
      ok: true,
      answer: completion.choices[0].message.content
    });

  } catch (error) {
    console.error("IA Error:", error);
    return res.status(500).json({
      ok: false,
      error: error.message
    });
  }
};
