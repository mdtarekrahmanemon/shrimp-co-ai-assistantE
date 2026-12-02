SHRIMP & CO. AI ASSISTANT — FULL DEMO PROJECT
==============================================

IMPORTANT
This is an independent demo concept, not an official Shrimp & Co. service.
It is not connected to the restaurant's order, payment, reservation, CRM or staff systems.
Menu details and prices are compiled from the public website listing and can change by branch/time.
Always verify live menu and allergy details on the official site.

REQUIREMENTS
- Node.js LTS installed on your Windows/Mac/Linux computer
- OpenAI API key with API billing enabled

SETUP (WINDOWS)
1) Extract the ZIP to a folder.
2) Open the extracted folder.
3) Click the folder address bar, type cmd, press Enter.
4) Install dependencies:
   npm install
5) Copy .env.example and rename the copy to .env
   (Windows may warn about extension; ensure the filename is exactly .env, not .env.txt)
6) Open .env with Notepad and set:
   OPENAI_API_KEY=your_secret_key_here
   OPENAI_MODEL=gpt-4.1-mini
   PORT=3000
   The API key is private. Do not put it in public JavaScript or upload .env.
7) Start:
   npm start
8) Open in browser:
   http://localhost:3000

TROUBLESHOOTING
- 'node' or 'npm' not recognized: install Node.js LTS and reopen Command Prompt.
- API key missing: confirm .env exists beside server.js and key is pasted correctly; restart server.
- API quota/billing errors: check the OpenAI Platform API billing/usage and model access.
- Port in use: set PORT=3001 in .env, restart, then open http://localhost:3001.
- If a model is unavailable for your account, change OPENAI_MODEL to a model enabled for your API account.

FEATURES
- Responsive demo webpage with floating chat widget
- Server-side API key handling (key is not in browser code)
- OpenAI Responses API backend
- Restaurant menu, sauces, heat levels, branch information, links in prompt
- Chat history limited to recent messages
- Input length limit and per-IP rate limiting
- Health endpoint: /api/health

EMBED ON ANOTHER WEBSITE
For a real deployment, host this app on HTTPS. To embed its widget on another site,
the project needs a deployment and an origin allowlist configuration. This demo bundle
serves the landing page and widget together (same-origin) for safer local testing.
Do not embed this as a production service or sell it as official until the restaurant
authorizes you and the content/integration are verified.

Official pages:
https://shrimpnco.com/
https://shrimpnco.com/menu
https://shrimpnco.com/book
https://shrimpnco.com/locations/london
