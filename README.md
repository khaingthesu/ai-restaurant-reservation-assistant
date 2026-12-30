# AI Restaurant Reservation Assistant

An AI-powered phone assistant designed to handle restaurant reservation inquiries using natural conversation. This repository will document the project from initial planning through implementation, testing, and deployment.

**Status:** Planning and assistant setup (not yet implemented)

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

## 3. Planned technology stack

| Technology | Purpose |
|---|---|
| Vapi | Voice assistant orchestration |
| Deepgram Nova-3 | Speech-to-text (transcriber) |
| Vapi Sapien | AI conversation model |
| Vapi Elliot v2 | Text-to-speech voice |
| Node.js | Backend JavaScript runtime |
| Express.js | REST API |
| Firebase Firestore | Store reservation inquiries |
| Git and GitHub | Version control and project documentation |
| Vercel | Planned backend hosting |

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
Firebase Firestore (reservation inquiries)
  |
  v
Restaurant staff review and confirmation (manual in MVP)
```

## 5. Development roadmap

- [x] Define project purpose and MVP scope.
- [x] Start the development README.
- [ ] Create and configure a new Vapi assistant.
- [x] Draft the system prompt and reservation conversation flow (configuration and testing pending).
- [ ] Test the assistant with simulated conversations.
- [ ] Initialize a Git repository and Node.js project.
- [ ] Implement the Express health endpoint and reservation inquiry endpoint.
- [ ] Configure Firestore and validate stored requests.
- [ ] Connect the Vapi reservation tool to the API.
- [ ] Add webhook authentication, validation, and duplicate-request protection.
- [ ] Test successful requests, incomplete information, and backend failures.
- [ ] Deploy to Vercel and verify the deployed backend.
- [ ] Test end-to-end calling before connecting a real business phone number.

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
| Pending | Current Week Reservation | Not run | Verify date, time, guest count, name, callback number, readback, and honest handling of unavailable submission tool. |
| Pending | Past Date Reservation | Not run | Ask the caller for an eligible date. |
| Pending | Ambiguous Date | Not run | Clarify before making a routing decision. |

Next test: ask the AI tester to request a date from today through Sunday, provide synthetic contact information when asked, and confirm the readback. The assistant must not claim the inquiry was saved while the backend remains unconnected.

References:
- https://docs.vapi.ai/assistants/versioning/versioning-assistants
- https://docs.vapi.ai/observability/simulations-quickstart
- https://docs.vapi.ai/test/simulations-best-practices



### Step 4 — Backend setup and integration

**Status:** Repository setup instructions prepared; local setup not yet verified. Backend implementation pending.

#### Step 4.1 — Create and clone the GitHub repository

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

Pending confirmation of the repository clone. Next, verify Node.js and npm, initialize the Node project, install Express, create a .gitignore, and add the initial server and health route.

Current-week, past-date, and ambiguous-date Vapi simulations remain outstanding and will be completed before deployment.

Planned endpoints:

| Method | Route | Purpose |
|---|---|---|
| GET | /health | Verify that the API is running |
| POST | /reservation-requests | Validate and store a new reservation inquiry |

The exact request schema, authentication method, and Firestore structure will be documented as they are implemented.

## 7. Testing and safety requirements

- Use fictional restaurant details and synthetic caller information during development.
- Resolve ambiguous dates and times using the restaurant's configured time zone.
- Never invent availability or claim a reservation is confirmed without authorization.
- Avoid collecting payment information or unnecessary personal data.
- Keep API keys, credentials, and webhook secrets out of Git and the README.
- Do not store raw call transcripts by default; document data handling before real-world deployment.

## 8. Development log

| Date | Milestone | Result |
|---|---|---|
| 2026-12-29 | Scope simplified | Reservation inquiries only; menu and catering deferred |
| 2026-12-29 | Documentation initialized | README and planned architecture created |
| 2026-12-29 | Vapi prompt drafted | Current-week date routing, future-week phone referral, and sample tests documented; not yet configured or tested |
| 2026-12-29 | Silent testing documented | Chat and automated chat simulations explained; no test results recorded at this stage |
| 2026-12-29 | First Vapi simulation | Future Week Reservation reported PASS; transcript and test mode not independently reviewed |
| 2026-12-29 | Repository setup planned | GitHub repository creation, clone, and initial documentation commit instructions prepared; not yet verified |

Future entries will include the commands executed, configuration changes, problems encountered, solutions, and verified results.
