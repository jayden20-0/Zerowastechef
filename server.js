import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Groq from 'groq-sdk';
import { Resend } from 'resend';

// Load environment variables from the .env file
dotenv.config();

const app = express();

// Middleware to allow your frontend to talk to this backend
app.use(cors());
app.use(express.json());

// Initialize the API Clients using your secure keys
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const resend = new Resend(process.env.RESEND_API_KEY);

// ==========================================
// ROUTE 1: The AI Generation Engine
// ==========================================
app.post('/api/generate-recipe', async (req, res) => {
  try {
    const { imageUrl } = req.body;

    if (!imageUrl) {
      return res.status(400).json({ error: "Image URL is required" });
    }

    const visionResponse = await groq.chat.completions.create({
     model: "meta-llama/llama-4-scout-17b-16e-instruct",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: "List the edible ingredients visible in this image. Output ONLY a comma-separated list. No intro, no explanation." },
            { type: "image_url", image_url: { url: imageUrl } }
          ]
        }
      ]
    });
    
    const ingredients = visionResponse.choices[0].message.content;

    const recipeResponse = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content: "You are a Michelin-star chef focused on zero-waste cooking. Create a short, gourmet recipe using only the provided ingredients. Format the response strictly as JSON with keys: 'title', 'instructions' (as a single string)."
        },
        {
          role: "user",
          content: `Ingredients: ${ingredients}`
        }
      ],
      response_format: { type: "json_object" }
    });

    const recipe = JSON.parse(recipeResponse.choices[0].message.content);
    res.json({ ingredients, recipe });

  } catch (error) {
    console.error("Groq API Error:", error);
    res.status(500).json({ error: "Failed to generate recipe" });
  }
});

// ==========================================
// ROUTE 2: The Email Engine
// ==========================================
app.post('/api/send-email', async (req, res) => {
  const { email, recipeTitle, ingredients, instructions } = req.body;

  if (!email || !recipeTitle || !ingredients) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // The Premium Dark-Mode HTML Brand Template
  const emailHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your ZeroWaste Recipe</title>
    </head>
    <body style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #030712; color: #ffffff; margin: 0; padding: 20px;">
      
      <div style="max-width: 600px; margin: 0 auto; background-color: #09090b; border: 1px solid #27272a; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.4);">
        
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #059669 0%, #0d9488 100%); padding: 40px 30px; text-align: center;">
          <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 800; letter-spacing: -0.5px;">ZeroWaste Chef</h1>
          <p style="margin: 10px 0 0 0; color: #d1fae5; font-size: 16px; opacity: 0.9;">Your culinary magic has arrived.</p>
        </div>
        
        <!-- Content -->
        <div style="padding: 40px 30px; background-color: #18181b;">
          <h2 style="color: #34d399; font-size: 24px; font-weight: bold; margin-top: 0; margin-bottom: 24px;">${recipeTitle}</h2>
          
          <div style="color: #a1a1aa; font-size: 12px; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 12px; font-weight: 700;">Detected Ingredients</div>
          <div style="background-color: #27272a; padding: 20px; border-radius: 12px; margin-bottom: 30px;">
            <p style="margin: 0; color: #e4e4e7; font-size: 15px; line-height: 1.6;">${ingredients}</p>
          </div>
          
          <div style="color: #a1a1aa; font-size: 12px; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 12px; font-weight: 700;">Cooking Instructions</div>
          <div style="color: #e4e4e7; font-size: 15px; line-height: 1.8; white-space: pre-wrap;">${instructions || 'Follow your culinary instincts!'}</div>
        </div>
        
        <!-- Footer -->
        <div style="text-align: center; padding: 30px; border-top: 1px solid #27272a; background-color: #09090b;">
          <p style="color: #71717a; font-size: 12px; margin: 0 0 5px 0; font-weight: 600;">Powered by Groq AI & Resend</p>
          <p style="color: #52525b; font-size: 12px; margin: 0;">Saving the planet, one meal at a time.</p>
        </div>

      </div>
      
    </body>
    </html>
  `;

  try {
    const data = await resend.emails.send({
      from: 'ZeroWaste Chef <onboarding@resend.dev>', // Keep the Resend sandbox address for now
      to: email,
      subject: `✨ Your AI Recipe: ${recipeTitle}`,
      html: emailHtml,
    });

    res.status(200).json({ success: true, data });
  } catch (error) {
    console.error('Email failed:', error);
    res.status(500).json({ error: error.message });
  }
});
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`🚀 Secure API Server running on port ${PORT}`));