export default function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ detail: "Method not allowed" });
  }
  const hasGemini = Boolean((process.env.GEMINI_API_KEY || "").trim());
  const model = process.env.GEMINI_MODEL || "gemini-flash-latest";

  return res.status(200).json({
    app_name: "Radiology Report Studio",
    version: "1.0.0",
    environment: "vercel-presentation",
    database_connected: false,
    database_dialect: "none",
    auth_required: false,
    ai_configured: hasGemini,
    ai_model: hasGemini ? model : "Not configured",
    cloud_storage_enabled: false,
    cloud_storage_provider: "none",
    encryption_at_rest: false,
    template_counts: { normal: 32, positive: 20 },
  });
}
