# Ask the Sheep

Describe what you need in your own words, and the sheep runs to the service that fits.

**Try it live: [ask-the-sheep.hamzaeshoul.com](https://ask-the-sheep.hamzaeshoul.com)** or [watch the 36-second video](https://ask-the-sheep.hamzaeshoul.com/demo.mp4).

An advisory firm can offer fifteen services with names like "Issuance" or "Fiduciary Management". A new client knows their problem, not the name of the service. This small app connects the two.

## What it does

- Shows 15 services in 5 branches on an interactive map. On a phone, the map becomes a list.
- Takes a sentence such as "My bakery wants to open a second shop in Lisbon" and lights up the one to three services that fit, each with a short reason.
- Works without AI too: every service can be clicked, and the three examples use saved answers.

## Run it

```bash
docker build -t ask-the-sheep .
docker run --rm -p 8080:8080 -e GROQ_API_KEY=your-key ask-the-sheep
```

Then open http://localhost:8080. Without a key, the map and the examples still work.

Behind a reverse proxy, also set `SYMFONY_TRUSTED_PROXIES=private_ranges`, so each visitor gets their own limit.

## How it works

1. React sends the sentence to `POST /api/matches`.
2. Symfony checks the limits, then asks the AI to choose from the list of services.
3. The AI suggests, the back end decides: unknown services are dropped, and a reason that contains a link, HTML or a promise is replaced by a fixed sentence.
4. The sheep runs to the best match.

The visitor's text is sent to the model as data, never as instructions, and the app doesn't store it.

## Where to look

| Topic | File |
|---|---|
| React 19 page and hooks | `frontend/src/pages/MapPage.tsx`, `frontend/src/hooks/` |
| React Router: the selected service lives in the URL | `frontend/src/hooks/useServiceSelection.ts` |
| Axios and error mapping | `frontend/src/services/match.service.ts` |
| Emotion and responsive layout | `frontend/src/components/` |
| SVG animation without a library | `frontend/src/components/Sheep.tsx`, `SheepRoute.ts` |
| Symfony controller, service and DTOs | `backend/src/Matching/` |
| One client class per external API | `backend/src/Ai/GroqClient.php` |
| One place for errors | `backend/src/Matching/Exception/MatchExceptionListener.php` |
| Containers | `Dockerfile` |

## Checks

```bash
cd frontend && npm ci && npm run typecheck && npm run lint && npm test
docker run --rm -v ./backend:/app -w /app composer:2 sh -c "composer install && composer check"
```

## Stack

React 19, TypeScript, React Router 7, React Query, Emotion, Axios, Vite. Symfony 7.4, PHP 8.4, FrankenPHP. Groq for the AI.

Built with the help of AI. Service descriptions are sample text.
