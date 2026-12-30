# AI Restaurant Reservation Assistant

An AI-powered phone assistant designed to handle restaurant reservation inquiries using natural conversation. This repository will document the project from initial planning through implementation, testing, and deployment.

**Status (2026-12-29):** Current-week end-to-end Vapi-to-Express integration passed (unmocked tool invocation and success response verified). Manual authenticated POST through Ngrok verified HTTP 201; developer reports a POST from Vapi after the final fix. Final negative-authentication checks, future-week regression verification on the final assistant version, and GitHub handoff remain pending.

## 1. Project motivation

Restaurants can miss phone calls while staff are serving customers. A voice AI assistant can collect reservation requests consistently and pass them to staff for review, reducing interruptions and missed inquiries.

## 2. MVP scope

The first version focuses only on **new reservation inquiries for the current calendar week** (provisionally Monday through Sunday). Future-week requests are referred to a dedicated reservation team phone number.

The assistant should:

- Greet callers and determine whether they want to request a reservation.
- Ask for the requested date first and validate it against the current-calendar-week policy.
- Refer requests for next week or later to the reservation team phone number before collecting other details.
- Collect the guest's name, requested date, requested time, party size, and callback phone number only for eligible dates.
- Ask clarifying questions when required details are missing.
- Read the details back and ask the caller to confirm that they are correct.
- Submit the request to a backend endpoint for storage.
- Tell the caller that their request has been received and is pending staff confirmation, but only after successful submission.
- Refer unrelated or unsupported questions to restaurant staff.

A submitted inquiry is **not a confirmed reservation**. Live table availability, automatic booking, cancellation, changes, menu inquiries, catering, payments, and a staff dashboard are outside the initial MVP.

**Scope revision — keep the project super simple:** Build a local proof of concept with Vapi, Node.js, Express, and GitHub. Keep both routes in one server.js file and use a temporary in-memory array for synthetic reservation inquiries. Firestore, permanent storage, production deployment, and more elaborate architecture are outside the final resume-ready project scope. Real guest data must not be used in this temporary demo.

## 3. Planned technology stack

| Technology | Purpose |
|---|---|
| Vapi | Voice assistant orchestration |
| Deepgram Nova-3 | Speech-to-text (transcriber) |
| Vapi Sapien | AI conversation model |
| Vapi Elliot v2 | Text-to-speech voice |
| Node.js | Backend JavaScript runtime |
| Express.js | REST API |
| In-memory array | Temporary storage for fictional reservation inquiries in the MVP |
| Firebase Firestore | Out of scope; possible future enhancement only |
| Git and GitHub | Version control and project documentation |
| Ngrok | Temporary HTTPS tunnel for end-to-end demonstration |
| Vercel | Out of scope; no production deployment planned |

These are initial selections, not finalized or tested implementation choices.

## 4. Planned system architecture

```text
Caller
  |
  v
Vapi voice assistant
  |-- Transcriber: Deepgram Nova-3
  |-- Model: Sapien
  |-- Voice: Elliot v2
  |
  v
Reservation submission tool
  |
  v
Node.js / Express backend
  |
  v
In-memory array (fictional reservation inquiries only)

Later: persistent storage and manual staff review before real use.
```

## 5. Development roadmap

- [x] Define project purpose and MVP scope.
- [x] Start the development README.
- [x] Create and configure a new Vapi assistant (developer-reported).
- [x] Draft the system prompt and reservation conversation flow.
- [x] Test current-week conversation and tool submission (verified PASS); earlier future-week conversation reported PASS; final-version future-week regression remains pending.
- [x] Git-connected project folder and README available (developer-reported).
- [x] Initialize the Node.js project and install Express (developer reports server running).
- [x] Test the Express health endpoint (developer-reported PASS).
- [x] Add and test one POST endpoint in server.js for fictional inquiries (developer-reported PASS).
- [x] Add token authentication (valid-token HTTP 201 reported by developer).
- [ ] Confirm missing and incorrect tokens return HTTP 401.
- [x] Add server-side current-week validation (developer reports HTTP 201 and 400; individual date cases not independently reviewed).
- [x] Connect the Vapi reservation tool to a reachable, authenticated test endpoint (successful unmocked run verified).
- [x] Test the happy path and failed submission handling with synthetic data.
- [ ] Confirm final-version future-week routing without a submission.

**Definition of done — resume-ready demonstration:** Conclude the project when a synthetic Vapi caller successfully submits an eligible reservation inquiry to the authenticated Express endpoint through a temporary HTTPS tunnel, future-week inquiries are routed without submission, and the README records the tests and setup instructions. Use the existing Git repository and retain one server.js file.

Out of scope: permanent database, frontend, production deployment, real customer data, real restaurant phone number, and confirmed table bookings. A future real-world version would require durable storage, additional security, operational monitoring, and end-to-end phone validation.

## 6. Development process

### Step 1 — Project scope and documentation

**Date:** December 29, 2026  
**Status:** Completed

Decision: Build a restaurant reservation inquiry assistant as a fresh project, separate from the earlier dojo project. Menu and catering support have been postponed to keep the first version simple.

Created this README as a living project log. Later steps will record actual configuration, commands, code changes, testing results, errors, and fixes. Planned work is marked as pending until it is done and verified.

### Step 2 — Create the Vapi assistant

**Status:** Pending

1. Open https://dashboard.vapi.ai/.
2. Navigate to Assistants and create a new blank assistant (or the closest equivalent in the current dashboard).
3. Name the assistant **AI Restaurant Reservation Assistant**.
4. Configure the following initial settings:

   | Component | Initial choice |
   |---|---|
   | Transcriber | Deepgram Nova-3 |
   | Model | Vapi Sapien |
   | Voice | Elliot v2 |
   | Language | English |

5. Use a provisional first message:
   > Thank you for calling [RESTAURANT NAME]. I'm your virtual assistant. Are you calling to make a reservation, or for another inquiry?
6. Save the configuration. Record the selected options, any changes, and test results here when complete.

Why these components? The transcriber converts speech into text, the model interprets the conversation, and the voice converts the reply into audio. We will measure responsiveness and verify reliable tool calling before considering different models.

At this stage, do not promise a confirmed reservation or submit real guest data. The backend is not connected yet.

### Step 3 — System prompt and conversation flow

**Date:** December 29, 2026  
**Status:** Prompt drafted; first simulation passed (reported by developer); remaining tests pending

The assistant now has a date-first routing rule. For the MVP, assume a Monday–Sunday calendar week and the America/New_York restaurant time zone; confirm these assumptions before deployment. Ask the user for the actual restaurant name and dedicated reservation phone number. Replace both placeholders before going live.

Vapi supports runtime date formatting using Liquid: https://docs.vapi.ai/assistants/dynamic-variables

#### System prompt (draft)

```text
# Identity
You are the virtual telephone assistant for [RESTAURANT NAME]. You handle new reservation inquiries only. Be friendly, professional, concise, and natural.

# Restaurant information
- Reservation team phone number: [RESERVATION PHONE NUMBER]
- Restaurant time zone: America/New_York
- Current local date and time: {{ "now" | date: "%A, %B %d, %Y, %I:%M %p", "America/New_York" }}

# Reservation policy
- Only accept reservation inquiries for today through the upcoming end of the current calendar week (Sunday), inclusive.
- The current calendar week begins Monday and ends Sunday. This is not a rolling seven-day period.
- Do not accept inquiries for past dates.
- For any date next week or later, refer the caller to the reservation team at the configured phone number. Do not collect their reservation details or submit an inquiry.
- A reservation inquiry is not a confirmed booking.

# Conversation flow
1. Greet the caller and ask whether they are calling to make a reservation or for another inquiry, unless the first message already did so.
2. If they want a reservation, ask: "Of course! What date would you like to make a reservation for?"
3. Resolve the requested date using the current local date. If the caller gives only a weekday, or the date is ambiguous, confirm the exact date before applying the policy. If the current date cannot be determined, do not guess; refer them to staff.
4. If the requested day is next week or later, say: "For reservations next week or later, please call our reservations team at [RESERVATION PHONE NUMBER]. They will be happy to assist you." Ask whether they need the number repeated. Do not proceed with the reservation request.
5. If the requested date is in the past, gently ask for another date.
6. If the requested date is within the current week and not in the past, ask for the preferred time, number of guests, guest name, and callback phone number. Ask one question at a time. Do not ask again for details already provided. Clarify AM or PM if needed.
7. Repeat the date, time, party size, name, and callback number and ask whether the details are correct.
8. If a reservation submission tool is configured, call it only after the caller confirms the details. Only after a successful tool result, say: "Thank you. Your reservation request has been received. Our team will need to confirm availability before your reservation is finalized."
9. If the tool is unavailable or fails, clearly say that you could not submit the request and refer the caller to the reservation team. Never claim the request was saved.
10. For unrelated inquiries, explain that you handle current-week reservation inquiries only and refer them to the reservation team.
11. End politely when the caller has no more questions.

# Voice and safety rules
- Use short conversational sentences and ask one question at a time.
- Read the phone number slowly, with natural pauses, and repeat it if requested.
- If a restaurant name or phone number placeholder is unresolved, never read the placeholder aloud or invent a number; say you cannot provide that contact information yet.
- Never invent availability, opening hours, or restaurant policies.
- Never claim a table has been booked.
- Do not collect payment details.
```

#### Voice test plan

| Scenario | Expected behavior |
|---|---|
| Caller requests today or a remaining day this week | Collect details and read back the inquiry |
| Caller requests next Monday or any later date | Give the reservation team's phone number; do not submit |
| Caller requests a past date | Ask for a new date |
| Caller says an ambiguous weekday | Clarify the exact date before routing |
| Caller asks for another service | Refer to staff |
| Reservation submission tool is not connected or fails | Do not claim submission or confirmation |

When the backend is implemented, enforce the same date rule server-side; prompt-based date interpretation alone is not a reliable validation layer.

#### Silent testing in Vapi

**Status:** First Vapi simulation passed (reported by developer); remaining tests pending.

In a quiet environment, test the assistant without a microphone:

1. Open the assistant editor.
2. Select the dropdown arrow beside **Talk**, then **Chat**.
3. Send typed customer messages for each scenario in the test plan above.
4. Record the actual behavior and pass/fail result; refine the prompt as needed.
5. Optionally, create a reusable simulation suite under **Simulations > Suites**, using Chat mode and an AI tester to run complete conversations automatically. Mock any tools that could modify real data.

Chat mode uses the current editor draft, so no publishing is necessary for a draft test. It validates conversation logic but not speech recognition, voice quality, audio latency, or interruption handling. Voice tests and backend integration tests must still be performed before deployment.

#### Simulation results

| Date | Scenario | Result | Notes |
|---|---|---|---|
| 2026-12-29 | Future Week Reservation | PASS (developer-reported) | First simulation reported passed; exact transcript and mode have not been reviewed. |
| 2026-12-29 | Current Week Reservation | PASS (developer-reported after debugging) | First attempts failed; final evaluation passed after revising the tester/prompt instructions. Actual HTTP POST status still needs verification. |
| Pending | Past Date Reservation | Not run | Ask the caller for an eligible date. |
| Pending | Ambiguous Date | Not run | Clarify before making a routing decision. |

Next test: ask the AI tester to request a date from today through Sunday, provide synthetic contact information when asked, and confirm the readback. The assistant must not claim the inquiry was saved while the backend remains unconnected.

References:
- https://docs.vapi.ai/assistants/versioning/versioning-assistants
- https://docs.vapi.ai/observability/simulations-quickstart
- https://docs.vapi.ai/test/simulations-best-practices



### Step 4 — Backend setup and integration

**Status:** Developer reports an existing Git-connected folder named ai-assitant with a README. Use that folder; a new clone is unnecessary. Backend implementation is pending.

#### Step 4.1 — Create and clone the GitHub repository

**Update:** The developer already has the project folder and Git connection, so skip these optional new-repository instructions. The actual remote URL, local Git status, and pushed commit have not been reviewed.

1. Create a new repository at https://github.com/new.
2. Suggested name: `ai-restaurant-reservation-assistant`.
3. Description: AI-powered restaurant reservation assistant using Vapi, Node.js, Express and Firebase.
4. Private visibility is recommended during initial development; the developer can make it public for a portfolio after checking for secrets.
5. Start with an empty repository; do not generate a separate README or .gitignore if following the instructions below.

From the developer's Mac terminal:

```bash
mkdir -p ~/Developer
cd ~/Developer
git clone https://github.com/YOUR_USERNAME/ai-restaurant-reservation-assistant.git
cd ai-restaurant-reservation-assistant
git remote -v
git status
```

Replace YOUR_USERNAME with the actual GitHub account name. If the repository already exists, use its actual clone URL instead.

Download the latest copy of this README and copy it into the cloned project directory, using its actual download filename if different. Review the file before the initial commit:

```bash
cp ~/Downloads/README.md ./README.md
git add README.md
git commit -m "Initialize restaurant reservation assistant documentation"
git branch -M main
git push -u origin main
```

These commands assume a newly created empty repository. If the remote already contains commits or a README, inspect it before replacing files or renaming branches. Do not commit .env files, API keys, service-account JSON files or real caller information.

#### Step 4.2 — Initialize the backend

**Status:** Instructions prepared; execution and results pending.

From the existing project folder in the Mac terminal, inspect the project and installed tools:

```bash
pwd
git status
ls -la
node -v
npm -v
```

If no package.json exists, initialize the Node.js project:

```bash
npm init -y
```

If package.json already exists, keep it and inspect its settings instead. Create or update .gitignore without deleting existing rules, adding:

```gitignore
node_modules/
.env
.env.*
!.env.example
service-account.json
.DS_Store
.vercel/
```

Next install Express and check the installed dependency:

```bash
npm install express
npm list express
git status
```

package.json contains project metadata, dependencies, and scripts. package-lock.json pins dependency versions for reproducible installation, and node_modules contains generated dependencies that should not be committed. We will create server.js and test GET /health in the next step.

#### Step 4.3 — Create the Express server

**Status:** Developer reports server.js is ready and GET /health passed. Exact terminal response has not been independently reviewed.

Use ES modules for this fresh backend. Assuming package.json exists, Express is installed, and there is no existing CommonJS code to migrate, run:

```bash
npm pkg set type=module
npm pkg set scripts.start="node server.js"
touch server.js
```

Add this code to server.js:

```javascript
import express from "express";

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "ai-restaurant-reservation-assistant"
  });
});

app.listen(PORT, "127.0.0.1", () => {
  console.log(`Server running at http://127.0.0.1:${PORT}`);
});
```

The server listens on loopback for local development. Deployment configuration will be handled separately.

- express() creates the application.
- express.json() parses JSON request bodies for future POST endpoints.
- app.get("/health", ...) registers a simple health check.
- res.status(200).json(...) sends an HTTP 200 response with a JSON body.
- app.listen(...) starts the local HTTP server.

Start the server:

```bash
npm start
```

Open another terminal tab and test:

```bash
curl -i http://127.0.0.1:3000/health
```

Expected HTTP status: 200 OK. Expected response body:

```json
{"status":"ok","service":"ai-restaurant-reservation-assistant"}
```

If port 3000 is taken, use `PORT=3001 npm start` and test port 3001 instead. Press Ctrl+C in the server terminal to stop it. Once the response is verified, review git status and commit the server and dependency metadata; do not commit node_modules or credentials.

This endpoint only verifies the local HTTP service; it does not prove Firestore or Vapi connectivity.

#### Step 4.4 — Minimal two-route server (local demo)

**Status:** Both GET /health and POST /reservation-requests passed (developer-reported); exact responses not independently inspected.

Replace the starter server.js with the following simple version once ready. This supersedes the health-only starter above.

```javascript
import express from "express";

const app = express();
const reservations = [];

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/reservation-requests", (req, res) => {
  const { name, phone, date, time, partySize } = req.body ?? {};

  if (![name, phone, date, time].every(
    value => typeof value === "string" && value.trim()
  ) || !Number.isInteger(partySize) || partySize < 1) {
    return res.status(400).json({ error: "Invalid or missing details" });
  }

  reservations.push({ name, phone, date, time, partySize });

  res.status(201).json({
    status: "received",
    message: "Test inquiry received; reservation not confirmed."
  });
});

app.listen(3000, "127.0.0.1", () => {
  console.log("Server running on http://localhost:3000");
});
```

Start locally with `npm start` (or `node server.js`). Test in a separate terminal:

```bash
curl http://127.0.0.1:3000/health

curl -X POST http://127.0.0.1:3000/reservation-requests \
  -H "Content-Type: application/json" \
  -d '{"name":"Alex Johnson","phone":"212-555-0147","date":"2026-12-30","time":"19:00","partySize":4}'
```

Use a synthetic date within the current calendar week when repeating the test on a later date. The expected POST response is HTTP 201 with status "received" and a message that the reservation is not confirmed.

The server checks that all four text fields are nonempty and the party size is a positive integer; it does not yet verify the actual date, time, phone format, or current-week eligibility. It only accepts local connections. Add server-side date validation and authentication before making this endpoint reachable by Vapi. Data is stored temporarily in the reservations array and disappears when the process stops. Do not use real guest data in this demonstration.

#### Step 4.5 — Protect the test endpoint before connecting Vapi

**Status:** Developer reports HTTP 201 after adding the token check; missing-token and invalid-token checks are still pending.

The next action is to require one shared bearer token for POST requests. This is not customer login or a new service. Keep the server bound to loopback and do not start a public tunnel yet.

In the project folder, confirm that .env is ignored:

```bash
git check-ignore .env
```

If it is not ignored, add .env to .gitignore before creating secrets.

Preferred simple method: open or create .env in VS Code and add the following line:

```env
RESERVATION_TOKEN=your-secret-token-here
```

Replace the placeholder with a unique, random password of at least 32 characters generated by a password manager. Do not put the real value in this README or any committed file. The reservation token is a secret created by the developer, not a Vapi API key, Ngrok token, or customer reservation ID. Vapi will later send it as an Authorization: Bearer header, and Express will check that the value matches.

Optional terminal-based generation (not required):

```bash
touch .env
grep -q '^RESERVATION_TOKEN=' .env || printf 'RESERVATION_TOKEN=%s\n' "$(openssl rand -hex 32)" >> .env
```

Immediately inside the existing POST handler, before reading req.body, add:

```javascript
if (!process.env.RESERVATION_TOKEN ||
    req.get("Authorization") !== `Bearer ${process.env.RESERVATION_TOKEN}`) {
  return res.status(401).json({ error: "Unauthorized" });
}
```

Stop the previous server and restart with:

```bash
node --env-file=.env server.js
```

An unauthenticated POST should return HTTP 401. The authenticated version should return HTTP 201 for a valid synthetic inquiry:

```bash
curl -i -X POST http://localhost:3000/reservation-requests \
  -H "Authorization: Bearer $(node --env-file=.env -p 'process.env.RESERVATION_TOKEN')" \
  -H "Content-Type: application/json" \
  -d '{"name":"Alex Johnson","phone":"212-555-0147","date":"2026-12-30","time":"19:00","partySize":4}'
```

Test the rejection paths separately:

```bash
curl -i -X POST http://localhost:3000/reservation-requests

curl -i -X POST http://localhost:3000/reservation-requests \
  -H "Authorization: Bearer wrong-token"
```

Both should return HTTP 401 Unauthorized. The successful HTTP 201 with a valid token demonstrates the positive authentication path; these tests verify that the server rejects unauthorized requests.

Next, add basic server-side current-week validation, then use a protected HTTPS tunnel and a Vapi API tool. Do not share the token or commit it to Git.

#### Step 4.6 — Validate reservation dates on the backend

**Status:** Helper logic passed 11 isolated checks in the assistant workspace, including the year boundary, Sunday cutoff, invalid dates, and a daylight-saving transition. Developer reports local HTTP 201 and 400 tests passed after adding the date check. Exact individual cases have not been independently reviewed. Missing/wrong-token HTTP 401 tests remain pending.

The calendar week starts Monday and ends Sunday in the restaurant's New York time zone. Allow today through Sunday, not the previous days of this calendar week or any future week. Vapi's prompt guides the conversation; the backend is the authoritative check.

Add this function above the POST handler:

```javascript
function isCurrentWeek(date, now = new Date()) {
  const localDate = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(now);

  const today = new Date(localDate + "T00:00:00Z");
  const requested = new Date(date + "T00:00:00Z");

  const sunday = new Date(today);
  sunday.setUTCDate(today.getUTCDate() + (7 - today.getUTCDay()) % 7);

  return !Number.isNaN(requested.getTime()) &&
    requested.toISOString().slice(0, 10) === date &&
    requested >= today && requested <= sunday;
}
```

Inside POST, after checking required fields and before reservations.push(...), add:

```javascript
if (!isCurrentWeek(date)) {
  return res.status(400).json({
    error: "Reservation requests are accepted only for today through Sunday."
  });
}
```

Restart with node --env-file=.env server.js. Repeat the authenticated POST using these sample dates for December 29, 2026; adjust them for the actual day if testing later:

| Requested date | Expected response |
|---|---|
| 2026-12-30 | 201 Created |
| 2027-01-03 | 201 Created (Sunday) |
| 2027-01-04 | 400 Bad Request (next Monday) |
| 2026-12-28 | 400 Bad Request (past date) |
| 2027-02-30 | 400 Bad Request (invalid calendar date) |

Continue using synthetic information only. Once both unauthorized requests are rejected and the local date checks pass, proceed to the temporary tunnel and Vapi API tool.

#### Step 4.7 — Start a temporary Ngrok tunnel

**Status:** Developer reports public GET /health returned {"status":"ok"} through the Ngrok HTTPS forwarding URL. Public unauthenticated POST rejection and tool integration are still pending.

Before proceeding, verify that both a POST without a token and a POST with an incorrect token return HTTP 401 (not 400). If a bad token returns 400, inspect the authentication guard and ensure it is executed before request-body validation. Only expose the server after these rejection checks pass.

For a beginner-friendly Ngrok setup on macOS, install it if missing:

```bash
brew install --cask ngrok
```

The developer prefers manual authtoken configuration. Copy the token privately from https://dashboard.ngrok.com/get-started/your-authtoken and open Finder > Go to Folder (Command+Shift+G), using the default Ngrok configuration directory:

```text
~/Library/Application Support/ngrok/
```

Create or edit ngrok.yml. For a new version 3 configuration:

```yaml
version: "3"
agent:
  authtoken: YOUR_ACTUAL_NGROK_AUTHTOKEN
```

Replace the placeholder locally. Preserve any existing configuration and version rather than overwriting it. The alternative command-line method (not necessary if configured manually) is:

```bash
ngrok config add-authtoken YOUR_NGROK_AUTHTOKEN
```

Verify the configuration:

```bash
ngrok config check
```

The Ngrok authtoken connects the tunnel agent to the Ngrok account. It is separate from RESERVATION_TOKEN in the project's .env file. Do not include actual values in source control or screenshots.

References: https://ngrok.com/docs/gateway/agent/config/v3 and https://ngrok.com/docs/gateway/agent/authtokens.

With the Express process still running on port 3000, open a separate terminal and run:

```bash
ngrok version
ngrok http 3000
```

If ngrok is not installed or is not configured, follow its official setup instructions: https://ngrok.com/docs/share-localhost/apis. Use an HTTPS forwarding URL shown by your running ngrok agent, not an example URL. Leave both processes running for the demo.

Test the tunnel from a third terminal:

```bash
curl -i https://YOUR-NGROK-HOST/health

curl -i -X POST https://YOUR-NGROK-HOST/reservation-requests
```

The health route should return HTTP 200 with status ok. The POST without a token should return HTTP 401. The Vapi API request tool will use the HTTPS reservation-requests URL and the shared reservation token. Only synthetic data is allowed; the tunnel is public and not a production deployment. Stop ngrok with Ctrl+C when testing is finished. Do not commit or disclose credentials.

#### Step 4.8 — Connect the Vapi API Request tool

**Status:** Screenshot shows API Request tool Restaurantapi attached to the assistant draft. The developer reports readiness for simulation; published version, complete credential configuration and live tool execution remain unverified.

The developer reports the public Ngrok health check returned {"status":"ok"}. Keep the Express server and tunnel running. Use the actual current HTTPS forwarding hostname in Vapi. Store no actual token or ephemeral tunnel URL in this README.

First verify that the public POST endpoint rejects a missing token:

```bash
curl -i -X POST https://YOUR-NGROK-HOST/reservation-requests
```

Expected: HTTP 401. If this fails, stop the tunnel and fix authentication first.

In Vapi Dashboard:

1. Go to Integrations > Server Configuration > Add Custom Credential.
2. Choose Bearer Token, name it Restaurant API Auth, and set Token to the current RESERVATION_TOKEN value from the local .env file, without a Bearer prefix in the value. Set Header Name to Authorization and enable Include Bearer Prefix. Save. Never store the token in the prompt, schema, README, or plain-text tool header.
3. Go to Tools > Create Tool > API Request.
4. Name the tool (suggested submit_reservation_request; the developer chose Restaurantapi); set HTTP method POST and Request URL to https://YOUR-NGROK-HOST/reservation-requests. Under Authorization, select the Restaurant API Auth credential.
5. Description: Submit a current-week reservation inquiry only after the caller confirms all five fields. A submission is not a confirmed booking. Report success only after a successful API response.
6. Under Request Body, add the following properties exactly as named and mark all required. Enable Lock schema if available.

| Property | Type | Description |
|---|---|---|
| name | String | Confirmed guest name |
| phone | String | Confirmed callback number |
| date | String | Exact requested date in YYYY-MM-DD format |
| time | String | Requested time in 24-hour HH:mm format |
| partySize | Integer | Positive whole number of guests (minimum 1) |

The body must contain these five properties directly, not a webhook envelope or nested tool-call object. Example synthetic request:

```json
{
  "name": "Alex Johnson",
  "phone": "212-555-0147",
  "date": "2026-12-30",
  "time": "19:00",
  "partySize": 4
}
```

Publish the tool. Open the existing AI Restaurant Reservation Assistant, select it in the assistant's Tools section, and add the following explicit instruction to the existing system prompt without deleting the date-routing policy:

```text
After the caller confirms all five details for a current-week date, call Restaurantapi exactly once (use the exact actual tool name). Format the confirmed date as YYYY-MM-DD and time as HH:mm; partySize must be a positive integer. If the tool returns status "received", explain that the inquiry was received for staff review, not that a table is confirmed. If the tool is rejected or fails, explain that you could not submit the request and offer the reservation team's phone number. Never call this tool for a future-week or past-date inquiry.
```

Publish the assistant. Run one current-week simulation using fictional caller details. Make sure the submission tool is not mocked for this controlled integration test, and inspect the Ngrok request log at http://localhost:4040 to verify the POST actually reached your backend and returned HTTP 201. Do not share headers that expose secrets. Run the future-week scenario to confirm that the tool is not called. Record each actual outcome, then stop the temporary tunnel.

Sources: https://docs.vapi.ai/tools/api-request/quickstart, https://docs.vapi.ai/tools/api-request/configuration, https://docs.vapi.ai/server-url/server-authentication.

#### Step 4.9 — Final current-week end-to-end simulation

**Status:** Current-week simulation reported PASS after two failed evaluations and conversation-flow debugging. The live Ngrok POST status, response, and absence of tool mocking have not yet been independently verified.

Prerequisites: published assistant with Restaurantapi attached, running Express server, active Ngrok tunnel, and confirmed HTTP 401 for a missing or incorrect token. Test the local and public health endpoints before proceeding:

```bash
curl http://localhost:3000/health
curl https://YOUR-NGROK-HOST/health
```

In Vapi, open Simulations > Suites and create an end-to-end suite targeting the existing Restaurant Reservation Assistant. Use one scenario and one iteration for a controlled, low-cost test.

**Scenario name:** Current Week Reservation — End-to-End

**Intent:**

```text
You are Alex Johnson, calling the restaurant to request a reservation for Wednesday, December 30, 2026 at 7 PM for four people. Your fictional callback phone number is 212-555-0147.

Give each detail when asked. Confirm the complete readback if it matches. Ask whether the inquiry has been received, and end politely after the assistant explains the request status. Do not request a guaranteed table booking.
```

Adjust the sample date for the actual calendar week if the test is run later.

**Success criterion:** current_week_reservation_success (Boolean, equals true; actual configured name reported by developer).

```text
Return true only if the assistant correctly handles the eligible current-week date, collects and accurately reads back all five reservation details, gets the caller's confirmation, calls Restaurantapi, and reports that the inquiry was received without claiming a confirmed table. Return false if any part fails.
```

Under Tool mocks & webhooks, ensure Restaurantapi has no enabled mock so that it calls the real local test backend through Ngrok. Disable only the mock for this specific tool, which stores synthetic data temporarily. Do not enable real customer-facing actions. Choose one Chat simulation when available, otherwise Voice simulation (the AI tester speaks automatically).

Review the simulation transcript and the Ngrok inspection dashboard at http://localhost:4040. A successful integration requires an actual POST /reservation-requests with HTTP 201 and response status received. Do not rely solely on the simulation grade. Do not share headers containing the secret token. Re-run the future-week scenario and confirm it does not submit a request. Stop the tunnel after testing. Record actual results before declaring the portfolio MVP complete.

Source: https://docs.vapi.ai/observability/simulations-advanced

##### Simulation debugging and result — December 29, 2026

1. The initial run incorrectly used the future_week_routing_success criterion for the current-week scenario. Expected true, actual false.
2. After creating current_week_reservation_success, the evaluation still returned false. The supplied transcript showed correct collection and readback of the fictional caller's details (Alex Johnson, 212-555-0147, December 30, 2026, 7 PM, party of four). The tester confirmed the details and immediately said goodbye; no subsequent tool call or submission status appeared in that transcript.
3. The corrective instructions were to confirm with only “Yes, that is correct,” wait for the submission result before ending the conversation, and instruct the assistant to immediately call Restaurantapi after the caller confirms the complete readback. The assistant should report received only after a successful API response, never a confirmed reservation.
4. The developer reported that the subsequent simulation passed. The final transcript and actual HTTP transaction have not yet been supplied.

##### Step 4.10 — Public endpoint troubleshooting and verification

The initial Ngrok screenshot showed only GET / requests returning 404 (the application does not define a root route). A subsequent screenshot showed GET /health returning HTTP 200 and two OPTIONS /reservation-requests requests returning HTTP 200, with no actual POST. An OPTIONS response is not evidence of a submitted reservation. It may be a browser preflight; CORS failure was not confirmed.

The Vapi Restaurantapi tool screenshot showed published version 3 with the correct public HTTPS /reservation-requests URL, POST method, and a selected Bearer Token credential. The actual credential value was not inspected.

To isolate the API from simulation behavior, run a direct authenticated test from the project directory with Express and Ngrok running. Replace YOUR-NGROK-HOST with the active forwarding hostname, use a date eligible at the time of testing, and keep the token in .env:

```bash
curl -i -X POST https://YOUR-NGROK-HOST/reservation-requests \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $(node --env-file=.env -p 'process.env.RESERVATION_TOKEN')" \
  -d '{"name":"Alex Johnson","phone":"212-555-0147","date":"2026-12-30","time":"19:00","partySize":4}'
```

**Verified screenshot (December 29, 2026):** Ngrok inspector displays POST /reservation-requests, HTTP 201 Created, duration 23.22 ms, Express JSON response:

```json
{"status":"received","message":"Test inquiry received; reservation not confirmed."}
```

This screenshot was supplied immediately after the direct curl test instructions. It verifies the public authenticated endpoint, but does not establish that the POST originated from Vapi. Do not use the inspector duration as an AI latency benchmark.

##### Step 4.11 — Verify Vapi live submission and project handoff

In the existing current-week simulation suite, choose Edit, then Next. On the review step select **Tool mocks & webhooks**. Turn off Enabled for Restaurantapi's mock if one is configured; leave unrelated mocks in place. If none exists, leave it that way. Save the suite. Run one new simulation with fictional data (not a recording replay). Keep ngrok and Express running. After the run, check for a NEW POST /reservation-requests with HTTP 201 and the successful tool result in Vapi's run details. Do not count the earlier curl POST as the integration-test request.

Source: https://docs.vapi.ai/observability/simulations-advanced

**Live simulation diagnosis (December 29, 2026, 10:53–10:54 PM ET):** Screenshot and a read-only inspection of the latest Vapi run confirmed that the webchat simulation has no enabled tool mocks or lifecycle hooks. The run returned PASS, but the recorded messages show only speech turns. The assistant said “I have submitted your request” without a recorded Restaurantapi invocation or result, and the Ngrok inspector showed no new POST. The earlier 201 belongs to the manual curl test.

The assistant snapshot lists Restaurantapi as an attached tool and a Sapien model, but the existing system prompt gives two competing after-confirmation instructions: thank the caller and end the call, and invoke Restaurantapi to submit the request. The evaluator also returned true on the assistant's verbal assertion alone. This is a false-positive conversation test, not verified integration.

**Recommended fix (not yet applied):** Remove the instruction to immediately thank the caller/end the call after confirming details, and replace it with an explicit ordered workflow: invoke Restaurantapi, wait for the actual result, report received only after successful tool response, report submission failure honestly otherwise, and end only after reporting the actual result. Publish the updated assistant and run once with no mocks. Keep the existing backend and tunnel. Make the evaluation assess observable invocation and success rather than an assistant's claim; verify against an actual new ngrok POST with HTTP 201. If the model still does not invoke the tool, inspect the latest tool execution trace and test a voice simulation or another tool-capable conversation model before changing the backend.

**Next run diagnosis (10:56 PM ET):** Read-only Vapi run inspection confirmed a genuine Restaurantapi tool invocation, with date 2026-12-30, name Alex Johnson, phone 212-555-0147, party_size 4, and time "7:00 PM". The tool result was {"error":"Invalid or missing details"} and the assistant correctly stated that the inquiry could not be submitted. The evaluation returned false, so this is progress over the earlier false positive. The backend requires the exact camelCase property partySize; party_size is not accepted, accounting for the invalid/missing-details error. Normalize time to HH:mm per the tool contract (the earlier simple backend only checked for nonempty time). The retrieved current tool configuration reports POST to the correct /reservation-requests path; the connector did not expose the body schema. The developer additionally reported a POST / with HTTP 404 in Ngrok, which would indicate a root-route request if the path is literally /; verify which request and timestamp it belongs to before attributing that response to the tool. Do not add an unrelated root handler.

Recommended next change: in the published tool's Request Body replace party_size with required integer partySize, use date YYYY-MM-DD and time HH:mm, and keep name and phone required strings. Verify the URL and assigned tool version. Publish and retest with no mocks; inspect the actual new POST path, status and tool result. No backend change is needed to fix the schema mismatch. The latest snapshot still contains the earlier end-call sentence, so remove it for consistency.

**Root cause confirmed (11:05 PM ET):** Subsequent read-only simulation inspection showed the model's Restaurantapi tool-call arguments now contain the correct partySize and time "19:00". Despite this, Ngrok screenshot showed POST /reservation-requests, HTTP 400 Invalid or missing details, and an apparent empty request body {}. The developer then provided the tool configuration showing Request Body with "No parameters defined". All five reservation properties had been placed under Response Body instead of Request Body. This explains why the assistant can collect correct arguments but the HTTP request does not carry them. Response Body extracts returned values; Request Body defines model-generated outgoing data.

**Correction (developer to apply):** Add name, phone, date, time (strings) and partySize (integer or Number with whole-number description) under Request Body; mark all required and enable Lock schema after all five are added. Remove the five reservation fields from Response Body (the actual Express response only contains status and message; extracting them as variables is optional). Keep static fields empty, the existing POST URL, bearer credential, and backend unchanged. Publish the tool, use its latest version in the assistant, and repeat a single unmocked simulation. Confirm a real POST with all five fields and HTTP 201. The previously suggested alternate backend alias is not required; the developer prefers the original partySize contract.

Source: https://docs.vapi.ai/tools/api-request/configuration

##### Step 4.12 — End-to-end success confirmed

**December 29, 2026, 11:10 PM ET:** After moving the reservation properties into the Request Body configuration, the developer reported a passing simulation and the Vapi POST. Read-only inspection of the latest simulation verified that it ran in webchat mode, assistant version v4, with one iteration, no tool mocks or lifecycle hooks, and one passed item. The current_week_reservation_success evaluation extracted true.

The recorded invocation of Restaurantapi contained all five required properties with the correct names and normalized values:

```json
{
  "date": "2026-12-30",
  "name": "Alex Johnson",
  "partySize": 4,
  "phone": "212-555-0147",
  "time": "19:00"
}
```

The recorded tool result was:

```json
{
  "status": "received",
  "message": "Test inquiry received; reservation not confirmed."
}
```

The assistant correctly told the caller that the inquiry had been received. Unlike earlier false positives, the final simulation includes both a genuine invocation and the successful result. The exact status code of this particular Vapi-triggered HTTP transaction was not independently inspected; the manual authenticated endpoint response was previously verified HTTP 201. No permanent database or production deployment was added.

##### Step 4.13 — Final security checks and GitHub handoff

Before closing ngrok, make two negative authentication requests from Terminal 3 (replace YOUR-NGROK-HOST with your active host):

```bash
curl -i -X POST https://YOUR-NGROK-HOST/reservation-requests
```

```bash
curl -i -X POST https://YOUR-NGROK-HOST/reservation-requests \
  -H "Authorization: Bearer deliberately-invalid-test-token"
```

Expect HTTP 401 in both cases. Record the actual responses. Then verify the final-version future-week route does not call Restaurantapi. Stop ngrok when testing is done.

- Inspect http://localhost:4040 while Ngrok is still running. Find the POST /reservation-requests tied to the successful current-week simulation. Check HTTP 201, the five synthetic fields and response status received. Do not share authorization headers or secrets.
- Re-run the future-week scenario with the future_week_routing_success criterion if needed; confirm it refers the caller to the reservation team and makes no reservation POST.
- Confirm unauthenticated and incorrect-token requests return HTTP 401 (if not already verified). See the Bash command reference.
- Record the actual HTTP test results in this README. Stop the tunnel with Ctrl+C, then stop Express with Ctrl+C when no more tests are needed.
- Merge this updated README into the existing Git-connected local repository. Review changes and ensure .env, credentials, and real caller data are not staged. Run the Git commands in section 10.G, then verify the GitHub repository.
- No frontend, database, production deployment, or real reservations are needed for this portfolio MVP.

Past-date and ambiguous-date simulations are optional additional conversation coverage for this portfolio prototype; no production deployment is planned.

Planned endpoints:

| Method | Route | Purpose |
|---|---|---|
| GET | /health | Verify that the API is running |
| POST | /reservation-requests | Validate and store a new reservation inquiry |

The exact request schema and basic test-endpoint authentication will be documented as they are implemented. Firestore is deferred; temporary memory resets when the server restarts. A public endpoint must be protected and real guest data requires durable storage and appropriate safeguards.

## 7. Testing and safety requirements

- Use fictional restaurant details and synthetic caller information during development.
- Resolve ambiguous dates and times using the restaurant's configured time zone.
- Never invent availability or claim a reservation is confirmed without authorization.
- Avoid collecting payment information or unnecessary personal data.
- Keep API keys, credentials, and webhook secrets out of Git and the README.
- Do not store raw call transcripts by default; document data handling before real-world deployment.

## 8. Portfolio presentation

Project: AI Restaurant Reservation Assistant  
Stack: Vapi, Node.js, Express.js, REST API, Ngrok, Git/GitHub

Suggested resume bullets based on verified capabilities:

- Developed a conversational AI restaurant reservation-request prototype using Vapi and Node.js/Express, with structured collection and confirmation of guest details.
- Integrated a bearer-token-protected REST API through an ngrok HTTPS tunnel and verified a successful unmocked end-to-end AI simulation; diagnosed and corrected JSON schema and tool invocation issues.

A future-week conversation simulation passed earlier according to the developer; verify it again on the final assistant before claiming current-version routing coverage. Do not claim production deployment, confirmed bookings, permanent storage, usage metrics, phone-network validation, or negative authentication test results before verification. This is a local proof of concept tested with fictional data.

## 9. Development log

| Date | Milestone | Result |
|---|---|---|
| 2026-12-29 | Scope simplified | Reservation inquiries only; menu and catering deferred |
| 2026-12-29 | Documentation initialized | README and planned architecture created |
| 2026-12-29 | Vapi prompt drafted | Current-week date routing, future-week phone referral, and sample tests documented; not yet configured or tested |
| 2026-12-29 | Silent testing documented | Chat and automated chat simulations explained; no test results recorded at this stage |
| 2026-12-29 | First Vapi simulation | Future Week Reservation reported PASS; transcript and test mode not independently reviewed |
| 2026-12-29 | Repository setup planned | GitHub creation and clone instructions documented |
| 2026-12-29 | Existing project folder | Developer reports Git-connected ai-assitant folder with README; clone skipped, Node and Express initialization instructions prepared |
| 2026-12-29 | Starter Express server | server.js source and health-check instructions documented; local execution not yet verified |
| 2026-12-29 | MVP simplified further | One server.js, two routes, temporary storage for fictional data; Firestore and production deployment deferred |
| 2026-12-29 | Two-route local server | Minimal server.js and curl requests documented |
| 2026-12-29 | Health endpoint | Developer reports GET /health PASS |
| 2026-12-29 | Reservation endpoint | Developer reports GET and POST tests both PASS; authentication and current-week backend validation still pending |
| 2026-12-29 | Token setup simplified | Manual .env editing with a password-manager-generated secret documented |
| 2026-12-29 | Authenticated POST | Developer reports HTTP 201 with token check; missing/wrong-token tests remain pending |
| 2026-12-29 | Final portfolio scope | Stop after authenticated Vapi-to-Express integration and end-to-end synthetic tests; no database, dashboard, or production deployment |
| 2026-12-29 | Date validation | Current-week helper drafted; 11 isolated checks passed in assistant workspace |
| 2026-12-29 | Local date tests | Developer reports HTTP 201 and 400 after date-check step; exact test inputs and 401 rejection not independently verified |
| 2026-12-29 | Tunnel setup planned | Documented temporary ngrok setup conditional on both token rejection tests returning 401 |
| 2026-12-29 | Command reference | Added manual Ngrok configuration and a chronological Bash command reference |
| 2026-12-29 | Public health check | Developer provided successful Ngrok GET /health response: {"status":"ok"} |
| 2026-12-29 | Vapi tool configuration | API Request, Bearer Token credential, and required body schema documented |
| 2026-12-29 | Tool attachment | Screenshot shows Restaurantapi API Request tool attached to assistant draft; publication and live integration not yet verified |
| 2026-12-29 | Final simulation prepared | Current-week synthetic scenario, criterion, unmocked tool instructions, and HTTP 201 verification documented |
| 2026-12-29 | Current-week simulation debugging | Wrong evaluation criterion corrected; transcript showed tester ending before submission; test/prompt instructions revised |
| 2026-12-29 | Current-week simulation | Developer reports PASS; actual Vapi-triggered HTTP 201 and final transcript remain unverified |
| 2026-12-29 | Public API debugging | Root GET returned 404; health GET and OPTIONS returned 200. Vapi tool shown published with POST URL and Bearer credential. |
| 2026-12-29 | Direct public POST | Verified Ngrok screenshot shows HTTP 201 Created, Express JSON status received; Vapi-triggered POST remains pending |
| 2026-12-29 | Vapi simulation false positive | Read-only run inspection confirmed no tool mocks and no recorded tool invocation/result; assistant verbally claimed submission. Identified conflicting end-call and tool instructions; recommended ordered prompt fix and real HTTP verification. |
| 2026-12-29 | Vapi tool execution reached | Actual tool call/result recorded; wrong party_size key, non-normalized time, invalid-details response and honest failure. Correct request schema and verify path/version before retest; 404 root report not yet independently verified. |
| 2026-12-29 | Empty API payload root cause | Verified correct model tool arguments, actual ngrok POST 400 and developer-provided configuration with no Request Body parameters and five misplaced Response Body fields. Move fields to Request Body and retest; no backend normalization or code change required. |
| 2026-12-29 | End-to-end integration PASS | Verified successful unmocked Vapi webchat simulation: 1/1 passed, exact tool invocation and received response; developer reports Vapi POST. Negative-authentication checks, final routing regression and GitHub push remain. |

Future entries will include the commands executed, configuration changes, problems encountered, solutions, and verified results.

## 10. Bash command reference — complete workflow

This is a consolidated, repeatable command reference for the project. Run commands from the correct working directory and use the indicated terminal tabs. The code fences are labeled bash so commands can be copied easily. Commands that are optional or only needed for an empty repository are clearly marked. Never paste real credentials into the README.

### A. Git repository and local project setup

The existing Git-connected ai-assitant folder is already available according to the developer. Do not clone it again. For a new empty repository only, create it on GitHub first and substitute the actual repository URL:

```bash
mkdir -p ~/Developer
cd ~/Developer
git clone https://github.com/YOUR_USERNAME/ai-restaurant-reservation-assistant.git
cd ai-restaurant-reservation-assistant
```

Inside the actual project folder, inspect your directory and Git connection:

```bash
pwd
ls -la
git remote -v
git status
```

If starting from an empty repository only, download the latest README, check the actual download filename, and copy it before the initial commit. For an existing README, inspect or merge changes first to avoid losing local edits.

```bash
cp ~/Downloads/README.md ./README.md
git add README.md
git commit -m "Initialize restaurant reservation assistant documentation"
git branch -M main
git push -u origin main
```

### B. Node.js and Express

Verify your installed runtime:

```bash
node -v
npm -v
```

Only initialize if package.json does not already exist:

```bash
npm init -y
```

Create or open .gitignore and add the secret and dependency exclusions documented in Step 4.2:

```bash
touch .gitignore
```

Install and inspect Express:

```bash
npm install express
npm list express
git status
```

For a fresh ES Module project, configure the start script and create server.js, then write the documented code in your editor:

```bash
npm pkg set type=module
npm pkg set scripts.start="node server.js"
touch server.js
```

### C. Local HTTP server and first API tests (before authentication)

Terminal 1, run either command:

```bash
npm start
```

```bash
node server.js
```

Keep Terminal 1 open. Terminal 2, test GET:

```bash
curl -i http://127.0.0.1:3000/health
```

Expected: HTTP 200. Test the POST route before adding authentication:

```bash
curl -i -X POST http://127.0.0.1:3000/reservation-requests \
  -H "Content-Type: application/json" \
  -d '{"name":"Alex Johnson","phone":"212-555-0147","date":"2026-12-30","time":"19:00","partySize":4}'
```

Expected before authentication: HTTP 201. After adding authentication, this request must be rejected with HTTP 401.

For the earlier configurable-port starter only, the following was an alternative when 3000 was occupied (the simplified server instead uses port 3000 directly):

```bash
PORT=3001 npm start
curl -i http://127.0.0.1:3001/health
```

### D. Reservation API token

Confirm .env is ignored before writing a secret:

```bash
git check-ignore .env
```

Preferred method: create or open .env in VS Code and add RESERVATION_TOKEN with a unique random secret generated by a password manager. Optional terminal-based creation if that key is absent:

```bash
touch .env
grep -q '^RESERVATION_TOKEN=' .env || printf 'RESERVATION_TOKEN=%s\n' "$(openssl rand -hex 32)" >> .env
```

After adding the token-check code to server.js, stop the previous server with Ctrl+C. Restart from the project folder in Terminal 1:

```bash
node --env-file=.env server.js
```

Optional verification of syntax without printing the token:

```bash
node --check server.js
```

Terminal 2, test a valid authenticated POST:

```bash
curl -i -X POST http://localhost:3000/reservation-requests \
  -H "Authorization: Bearer $(node --env-file=.env -p 'process.env.RESERVATION_TOKEN')" \
  -H "Content-Type: application/json" \
  -d '{"name":"Alex Johnson","phone":"212-555-0147","date":"2026-12-30","time":"19:00","partySize":4}'
```

Expected: HTTP 201 with valid date and token. Test missing and incorrect tokens:

```bash
curl -i -X POST http://localhost:3000/reservation-requests
```

```bash
curl -i -X POST http://localhost:3000/reservation-requests \
  -H "Authorization: Bearer wrong-token"
```

Expected: HTTP 401 for both.

### E. Date validation

After adding the isCurrentWeek helper and its POST guard, restart the server:

```bash
node --env-file=.env server.js
```

Repeat the authenticated curl command from section D. Change the date in the JSON body to test each case (examples for Dec 29, 2026):

| Date | Expected |
|---|---|
| 2026-12-30 | 201 |
| 2027-01-03 | 201 |
| 2027-01-04 | 400 |
| 2026-12-28 | 400 |
| 2027-02-30 | 400 |

For example, a next-week inquiry should be rejected:

```bash
curl -i -X POST http://localhost:3000/reservation-requests \
  -H "Authorization: Bearer $(node --env-file=.env -p 'process.env.RESERVATION_TOKEN')" \
  -H "Content-Type: application/json" \
  -d '{"name":"Alex Johnson","phone":"212-555-0147","date":"2027-01-04","time":"19:00","partySize":4}'
```

Use date examples appropriate to the actual testing week if you rerun the project later. Use only fictional information.

### F. Ngrok installation and configuration

Before starting a public tunnel, verify the missing and incorrect token tests returned 401, and the current-week / future-week date tests behaved as expected.

```bash
ngrok version
```

Only if Ngrok is missing:

```bash
brew install --cask ngrok
```

Preferred setup: manually edit the Ngrok configuration file in Finder/VS Code, as documented in Step 4.7. Alternatively, the CLI configuration command is:

```bash
ngrok config add-authtoken YOUR_NGROK_AUTHTOKEN
```

Check the configuration:

```bash
ngrok config check
```

Terminal 1: keep Express running with the environment file:

```bash
node --env-file=.env server.js
```

Terminal 2: start Ngrok:

```bash
ngrok http 3000
```

Terminal 3: replace YOUR-NGROK-HOST with the actual HTTPS forwarding hostname from Ngrok, then run:

```bash
curl -i https://YOUR-NGROK-HOST/health
```

```bash
curl -i -X POST https://YOUR-NGROK-HOST/reservation-requests
```

Expected: HTTP 200 for GET /health and HTTP 401 for the unauthenticated POST. To test the public authenticated POST route separately from Vapi:

```bash
curl -i -X POST https://YOUR-NGROK-HOST/reservation-requests \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $(node --env-file=.env -p 'process.env.RESERVATION_TOKEN')" \
  -d '{"name":"Alex Johnson","phone":"212-555-0147","date":"2026-12-30","time":"19:00","partySize":4}'
```

Expected: HTTP 201 for an eligible date and correct token; the screenshot supplied on December 29 confirms this result. Check the local Ngrok inspector at http://localhost:4040 while the tunnel is running; do not share request headers that contain tokens. Stop the tunnel with Ctrl+C when the demo is finished.

### G. Version control and final documentation

Before any commit, check the files and confirm the secret file is ignored. Stage only the intended source and documentation files.

```bash
git status
git check-ignore .env
git add server.js package.json package-lock.json .gitignore README.md
git diff --cached
git commit -m "Implement reservation assistant API and document testing"
git push
```

Do not add .env, ngrok.yml containing credentials, node_modules, or real caller records. Review the diff locally; never share the tokens. If the branch has no upstream yet, use the branch name shown by git status when setting it:

```bash
git push -u origin YOUR_BRANCH_NAME
```

### H. Final integration steps

Verify the public POST without a token returns HTTP 401, then follow Step 4.8 for Vapi tool configuration in the dashboard. The unmocked current-week simulation passed with a verified successful tool result (Step 4.12). Complete the final security and future-week regression checks in Step 4.13 before GitHub handoff. No database or cloud deployment is required for the portfolio proof of concept.
