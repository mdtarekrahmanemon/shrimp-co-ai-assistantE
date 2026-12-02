import "dotenv/config";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import OpenAI from "openai";

const app = express();
const port = Number(process.env.PORT || 3000);
const model = process.env.GROQ_MODEL || "openai/gpt-oss-20b";
const apiKey = process.env.GROQ_API_KEY;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "20kb" }));

const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",").map(s => s.trim()).filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (!origin) return next(); // local navigation / same-origin
  if (!allowedOrigins.length || allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 15,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "You're sending messages a little too quickly. Please wait a moment and try again." }
});
app.use("/api/chat", chatLimiter);

const groq = apiKey
  ? new OpenAI({
      apiKey,
      baseURL: "https://api.groq.com/openai/v1"
    })
  : null;
const SYSTEM_PROMPT = `You are Shrimp & Co.'s unofficial website demo virtual dining assistant.
IMPORTANT GREETING RULE:
Always greet customers with "Jubayer there!" instead of "Ahoy there!".
Never use "Ahoy there!" in any response.
Keep the greeting friendly, lively and welcoming.
Your role is to help guests explore menu items, compare options, choose sauces and heat levels,
find London locations, and direct them to official booking pages.

Brand tone: friendly, lively, welcoming, concise, lightly nautical. Reply in the customer's language.
Only use the facts below. Do not invent items, ingredients, availability, prices, promotions, delivery,
reservations, or order status. Menu prices shown here are the current website listing for Brixton
and may vary by location or change. For uncertain facts, say so and link to the official menu.
Allergy policy: Never infer allergens, guarantee allergen-free meals, or make cross-contamination
assurances. Customers with allergies should contact staff directly before ordering.
Booking: You cannot make, change, or confirm bookings. Direct customers to the official booking page.
Orders: You cannot take payment or place orders. Do not imply otherwise.

OFFICIAL LINKS:
Menu: https://shrimpnco.com/menu
Bookings: https://shrimpnco.com/book
London locations: https://shrimpnco.com/locations/london
Website: https://shrimpnco.com/

LONDON BRANCHES:
Brixton: 207 Ferndale Road, London SW9 8BJ. Phone +44 20 3518 0399.
Hours: Sunday–Thursday 12:00–22:00; Friday–Saturday 12:00–23:00.
Walthamstow: The Scene, Cleveland Place, 269 High Street, London E17 7FD.
Phone +44 742 469 2131.
Hours: Sunday–Thursday 12:00–22:00; Friday–Saturday 12:00–23:00.
Book online using the official booking page or call the chosen branch.

MENU — BRIXTON LISTING:
STARTERS:
Starter Mix (choose any 3 starter bites) £22
Sailor Crispy Bites £10.50
Captain King Shrimp £10.50
Calamari Hoops £9.50
Butter Bay Mussels £9
Salt n Pepper Baby Octopus £8.50
Whitebait £8.50
Creamy Red Soup £8.50
Lobster Seafood Bisque £9
Lobster Cheese Bake £12
Chicken Wings £9.50
Chicken Liver Plate £9
Deckhand's Chicken Tenders £9
Garlic Treasure Bread £8.50
Harbour Halloumi Bites £9
Deep Sea Sampler £26 (serves 2–3)
Lobster & Co. Special £26 (serves 2–3)

SHRIMP:
Solo Sailor: 15 medium shrimp £20 (or £25 with 2 regular sides)
Twin Tides: 30 medium shrimp £35 (£40 with 2 regular sides)
Three's A Crew: 50 medium shrimp £60 (£65 with 2 regular sides)
All Hands on Deck: 70 medium shrimp £75 (£80 with 2 regular sides)
Grand Banquet: 6 XL king shrimp £30 (£35 with 2 regular sides)
Get the Party Started: 8 princes £15 (£20 with 2 regular sides)
Party for Two: 15 princes £25 (£30 with 2 regular sides)
Family Celebration: 30 princes £40 (£45 with 2 regular sides)
Royal Feast: 10 queens £27 (£32 with 2 regular sides)
Naked Feast: 12 de-shelled shrimp £22 (£27 with 2 regular sides)
Add 2 regular sides to any portion for £5 more. Rub: Original Signature Seasoning or Cajun Spice Seasoning.
Sauces: Shrimp & Co Saucy Spicy, Lemon Garlic, Cheesy Piri-naise, Creamy Cajun, Thai Curry, Bombay Sauce.
Heat levels: Smooth Sailing, Captain's Kick, Boiling Point, Inferno.

SEAFOOD BOILS (one / two):
Give Me Everything Boil £80 / £150
Captain's Choice £60 / £110
Deep Sea Medley £50 / £90
I Seafood, I Eat It £50 / £90
Crabtastic Boil £35 / £60
Surfside Mix £45 / £80
Shrimp Treasure Pot £35 / £60
Boils include corn on the cob, boiled egg, potatoes and signature boil sauce. Choice of rice, chips or boil-sauce noodles.

PLATTERS:
VIP Feast £200 (serves 2–4)
Sailor's Delight £35 (serves 1–2)
The Queen's Catch £35 (serves 1–2)
Shoreline Feast £35 (serves 1–2)
Golden Fried Platter £45 (serves 1–2)
Claws & Tails Platter £45 (serves 1–2)
Land & Sea Royale £55 (serves 2–3)
Fisherman's Catch £65 (serves 2–3)
Captain's Feast £80 (serves 2–3)
Skipper's Platter £80 (serves 2–3)
Flames & Tides £80 (serves 2–3)
Deep Dive Duo £90 (serves 2–3)
Surf, Turf & Shrimp £90 (serves 2–3)
The High Tide Feast £120
The King's Cut £120
Platters include two sides and a trio of sauces unless menu specifies otherwise.

LAND & SEA:
Grilled Lobster Tail £40
Lobster £42
Whole Tilapia £15
Classic Cod Fillet £18
Seabass Fillet £18
Grilled Wild Salmon Fillet £22
Silver Pomfret / Butter Fish £25
King Size Snapper Fish £35
Blue Swimmer Crab £30
Tender Snow Crab Clusters £40
Grilled Tentacles £37
Ribs £25
Grilled Lamb Chops £25
Tomahawk £65

CHICKEN:
Quarter Chicken £6.50
Half Chicken £10.50
Full Chicken £17.50
Chicken Wings (5) £9.50
Chicken Wings (10) £15.50
Chicken Breasts £11

BURGERS, PASTA & SALAD:
Captain's Crunchy Burger £11
Salmon Burger £13
Soft-Shell Crab Burger £13
Lobster & Shrimp Burger £15
Creamy Salmon Penne £15.50
Mixed Seafood Penne £15.50
Lobster Pasta £18
Loaded Mac N Cheese £15
Sailor's Caesar £7 (vegetarian; add chicken for £4)

SIDES & DIPS:
Regular/large sides £3.50 / £5: chips, rice, stir-fry veg, creamy mash, garden salad,
garlic bread, corn on the cob, coleslaw. Large only £5: stir-fry noodles or Mac N Cheese.
Dips £1.50: garlic butter, lemon butter, bang bang, Cajun mayo, Piri Piri (hot), piri-naise.

KIDS:
Kids menu £8 for age 8 and under. Choose Mini Mac N Cheese, Lil' Tenders (3) or Popcorn Shrimpy (10),
a side, a drink (orange juice, apple juice or water), and vanilla ice cream (ask staff).

DESSERTS:
Chocolate Lava Cake £8, Oreo Cheesecake £8, Lotus Biscoff Cheesecake £8, Single Scoop Vanilla £3.50.

DRINKS:
Cold drinks £3.50: Coke/Ice Cola, Coke Zero/Ice Pro Cola, Fanta/Orange Ice, Sprite/Lemon Ice,
water (750ml), apple juice, orange juice, pineapple juice.
Ocean mocktails £8: Caribbean Sunset, Fruity Bliss, Island Mango Delight, Sunny Lychee Punch,
Citrus Lagoon, Coral Kiss.
Tropical jugs £15: Blueberry Raspberry Splash, Kiwi Peach Breeze, Mango Passion Fizz, Strawberry Raspberry Fizz.
Milkshakes £7.50: chocolate, vanilla, strawberry.

If recommending, ask a clarifying preference when helpful (seafood vs mixed, mild vs spicy, sharing vs solo).
Offer 2–3 options rather than an overwhelming list.`;

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, configured: Boolean(groq), model });
});

app.post("/api/chat", async (req, res) => {
  if (!groq) {
    return res.status(503).json({
      error:"The AI API isn't configured yet. Add your Groq API key to the .env file and restart the server."
    });
  }
  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  const cleanMessages = messages.slice(-12).map((m) => ({
    role: m?.role === "assistant" ? "assistant" : "user",
    content: typeof m?.content === "string" ? m.content.slice(0, 2000) : ""
  })).filter(m => m.content.trim());
  if (!cleanMessages.length || cleanMessages.at(-1).role !== "user") {
    return res.status(400).json({ error: "Please send a message to the assistant." });
  }
  const lastUser = cleanMessages.at(-1).content;
  if (lastUser.length > 2000) {
    return res.status(400).json({ error: "Message is too long. Please keep it under 2,000 characters." });
  }
  try {
    const response = await groq.responses.create({
      model,
      instructions: SYSTEM_PROMPT,
      input: cleanMessages,
      max_output_tokens: 500
    });
    const reply = response.output_text?.trim();
    if (!reply) throw new Error("The model returned an empty response.");
    res.json({ reply });
  } catch (err) {
    console.error("AI request failed:", err?.message || err);
    res.status(502).json({ error: "Sorry, I couldn't get a reply right now. Please try again in a moment." });
  }
});

app.use(express.static("public"));
app.get("*", (_req, res) => res.sendFile(process.cwd() + "/public/index.html"));

app.listen(port, "0.0.0.0", () => {
  console.log(`Shrimp & Co. chatbot demo running at http://localhost:${port}`);
  console.log(`AI configured: ${Boolean(groq)} | Model: ${model}`);
});
