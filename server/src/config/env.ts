import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: process.env.PORT || 3001,
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  clerkSecretKey: process.env.CLERK_SECRET_KEY || "",
};

export const validateEnv = () => {
  const missing: string[] = [];
  if (!config.openaiApiKey) missing.push("OPENAI_API_KEY");
  if (!config.geminiApiKey) missing.push("GEMINI_API_KEY");
  if (!config.clerkSecretKey) missing.push("CLERK_SECRET_KEY");

  if (missing.length > 0) {
    console.error(`Missing required environment variables: ${missing.join(", ")}`);
    process.exit(1);
  }
};
