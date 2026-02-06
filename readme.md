# DevRev AI Agent Webhook Integration Guide

This repository contains the internal tools and documentation for integrating DevRev AI Agents with a local webhook server. It allows us to trigger AI analysis on specific tickets and receive structured JSON responses in real-time.

## 📋 Overview

- **Architecture:** `Curl Request` -> `DevRev AI Agent` -> `Local Node.js Server` -> `Frontend Dashboard`
- **Primary Use Case:** analyzing ticket content (e.g., suppression list consent) and returning strict JSON data.

## 🛠️ Prerequisites

- Node.js (v14+)
- [ngrok](https://ngrok.com/) (for public URL forwarding)
- DevRev PAT (Personal Access Token)

---

## 🚀 Step-by-Step Setup

### 1. Start the Local Server

First, run the Node.js application that listens for DevRev events.

```bash
# Install dependencies
npm install express body-parser

# Start the server
node server.js

```

- **Status:** Server runs on `http://localhost:3000`

### 2. Expose Server to Internet

In a separate terminal, expose port 3000 to the public internet using ngrok.

```bash
npx ngrok http 3000

```

- **Copy the URL:** e.g., `https://88c6-103-178-105-44.ngrok-free.app`

---

## ⚙️ Configuration (API Steps)

### 3. Register the Webhook

We need to register our ngrok URL with DevRev to listen for `ai_agent_response` events.

**Request:**

```bash
curl --location 'https://api.devrev.ai/webhooks.create' \
--header 'Content-Type: application/json' \
--header 'Authorization: Bearer <YOUR_PAT>' \
--data '{
    "url": "https://<YOUR_NGROK_URL>/webhook",
    "event_types": ["ai_agent_response"],
}'

```

**Expected Response:**
_Note: The status `unverified` is normal until the first event is received._

```json
{
  "webhook": {
    "created_by": {
      "type": "dev_user",
      "display_id": "DEVU-5",
      "display_name": "Aditya Mishra",
      "email": "aditya.mishra@clevertap.com",
      "full_name": "Aditya Mishra",
      "id": "don:identity:dvrv-us-1:devo/1iVu4ClfVV:devu/5",
      "state": "active"
    },
    "created_date": "2026-02-06T11:41:35.38049Z",
    "event_types": ["verify", "ai_agent_response"],
    "id": "don:integration:dvrv-us-1:devo/1iVu4ClfVV:webhook/F8yfIf_0",
    "secret": "MkO5CSYARYOW9ejFUHVTMDpTWgteFXFi",
    "status": "unverified",
    "url": "https://88c6-103-178-105-44.ngrok-free.app/webhook"
  }
}
```

**Action:** Copy the `id` from the response (e.g., `...:webhook/F8yfIf_0`).

---

## 🧪 Usage Guide

### 4. Monitor the Dashboard

Open `http://localhost:3000` in your browser.

- You should see the **"● Live Connected"** badge.
- Keep this tab open to see the AI results appear automatically.

### 5. Trigger the AI Agent

Send a request to the `execute-async` endpoint. This tells the Agent to analyze a specific ticket and send the answer to your webhook.

**Request Payload:**
_Replace `<YOUR_WEBHOOK_ID>` with the ID from Step 3._

```bash
curl --location 'https://api.devrev.ai/ai-agents.events.execute-async' \
--header 'Content-Type: application/json' \
--header 'Authorization: Bearer <YOUR_PAT>' \
--data '{
    "agent": "don:core:dvrv-us-1:devo/1iVu4ClfVV:ai_agent/6",
    "event": {
        "input_message": {
            "message": "Please check the content for the ticket TKT-303660. Did the customer agree to remove the email from suppression list? write the answer in following json format YES or NO example like - {\"consent\": \"YES\", \"TKT\": \"303660\", \"Email_to_remove\": \"email@example.com\"}"
        }
    },
    "session_object": "don:core:dvrv-us-1:devo/1iVu4ClfVV:ticket/307803",
    "webhook_target": {
        "webhook": "don:integration:dvrv-us-1:devo/1iVu4ClfVV:webhook/F8yfIf_0"
    },
    "target": "webhook_target"
}'

```

**Immediate API Response:**
You will receive a Session ID confirming the job started.

```json
{
  "session": {
    "display_id": "ai_agent_session-11395",
    "id": "don:core:dvrv-us-1:devo/1iVu4ClfVV:ai_agent_session/11395"
  }
}
```

### 6. View Final Result

Check your **localhost dashboard** or the **Node.js terminal**.
Within ~10-30 seconds, the AI will finish processing and push the result:

```json
{
  "consent": "YES",
  "TKT": "303660",
  "Email_to_remove": "mostafa@t4sy.com"
}
```

---

## ❓ Troubleshooting

| Issue                        | Cause                     | Solution                                                                                                     |
| ---------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **400 Bad Request**          | Invalid `session_object`. | Ensure you are using a valid DON (e.g., `ticket/307803`) and NOT a random string.                            |
| **No Response on Dashboard** | Webhook ID mismatch.      | Ensure the `webhook_target` in the `curl` matches the ID generated in Step 3.                                |
| **Parsing Error**            | Markdown in AI response.  | The updated `index.html` automatically cleans ````json` tags. Ensure you are using the latest frontend code. |
