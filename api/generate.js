export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { prompt } = req.body;
  const HF_TOKEN = process.env.HF_TOKEN;

  if (!HF_TOKEN) {
    return res.status(500).json({ error: "HF_TOKEN set nahi hai." });
  }

  try {
    const response = await fetch(
      "https://api-inference.huggingface.co/models/ali-vilab/text-to-video-ms-1.7b",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${HF_TOKEN}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ inputs: prompt })
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({
        error: "Free AI model busy ya load ho raha hai. Thodi der baad try karein. (" + errText.slice(0, 120) + ")"
      });
    }

    const buffer = await response.arrayBuffer();
    const base64Video = Buffer.from(buffer).toString("base64");
    const videoUrl = `data:video/mp4;base64,${base64Video}`;

    return res.status(200).json({ videoUrl });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
