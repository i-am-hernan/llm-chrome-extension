# LLM Browser Assistant

A Chrome extension that provides an AI-powered chat interface with browser context awareness and optional browser control capabilities.

## Features

- **Chat Interface**: Side panel chat UI for interacting with an LLM
- **Browser Context**: Automatically extracts page content, forms, buttons, and links
- **Browser Actions**: (Feature flagged) Execute actions like clicking, typing, and navigating
- **Action Confirmation**: All browser actions require explicit user approval

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Chrome Extension                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │  Side Panel │  │  Content    │  │   Background Service    │  │
│  │  (React UI) │  │   Script    │  │       Worker            │  │
│  └─────────────┘  └─────────────┘  └───────────┬─────────────┘  │
└──────────────────────────────────────────────────┼───────────────┘
                                                   │ HTTP
                                                   ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Python Backend (FastAPI)                      │
│                              │                                   │
│                              ▼                                   │
│              OpenAI SDK (configurable base_url)                  │
└─────────────────────────────────────────────────────────────────┘
```

## Project Structure

```
llm-chrome-extension/
├── extension/                    # Chrome extension
│   ├── src/
│   │   ├── background/          # Service worker
│   │   ├── content/             # Content script (DOM access)
│   │   ├── sidepanel/           # React UI
│   │   ├── store/               # Redux store
│   │   └── shared/              # Shared types
│   ├── public/
│   │   └── manifest.json
│   ├── package.json
│   ├── tsconfig.json
│   └── webpack.config.js
│
├── backend/                      # FastAPI backend
│   ├── app/
│   │   ├── api/routes/          # API endpoints
│   │   ├── models/              # Pydantic models
│   │   ├── services/            # Business logic
│   │   ├── config.py            # Settings
│   │   └── main.py              # FastAPI app
│   ├── requirements.txt
│   └── .env.example
│
└── README.md
```

## Setup

### Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Configure environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. Run the server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

### Extension

1. Navigate to the extension directory:
   ```bash
   cd extension
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the extension:
   ```bash
   npm run build
   ```

4. Load in Chrome:
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `extension/dist` folder

## Configuration

### Backend Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | API key for your LLM provider | Required |
| `OPENAI_BASE_URL` | Base URL for OpenAI-compatible API | `https://api.openai.com/v1` |
| `OPENAI_MODEL` | Model to use | `gpt-4` |
| `BROWSER_ACTIONS_ENABLED` | Enable browser action feature | `false` |
| `ALLOWED_ACTIONS` | Comma-separated list of allowed actions | `click,type,scroll,navigate,extract` |
| `MAX_ACTIONS_PER_TURN` | Maximum actions per response | `5` |

### Feature Flags

Browser actions are controlled by the `BROWSER_ACTIONS_ENABLED` flag in the backend. When disabled:
- The extension only provides chat with page context
- No action plans are returned from the API
- The UI hides action-related features

When enabled:
- Users can request browser actions (click, type, etc.)
- Actions require explicit user confirmation
- The LLM can analyze the page and suggest actions

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `GET /` | GET | Health check with feature status |
| `GET /health` | GET | Simple health check |
| `GET /api/features` | GET | Get feature flags |
| `POST /api/chat` | POST | Send chat message with context |

### Chat Request Example

```json
{
  "message": "Click the login button",
  "context": {
    "url": "https://example.com",
    "title": "Example Page",
    "content": {
      "text": "Page content...",
      "buttons": [
        {"text": "Login", "selector": "#login-btn"}
      ]
    },
    "timestamp": 1234567890
  },
  "conversation_history": []
}
```

## Development

### Extension Development

```bash
cd extension
npm run dev  # Watches for changes and rebuilds
```

### Backend Development

```bash
cd backend
uvicorn app.main:app --reload
```

## Security Considerations

1. **Action Confirmation**: All browser actions require user approval
2. **Feature Flag**: Browser actions are disabled by default
3. **Selector Validation**: Actions only execute on elements present in the page
4. **No Sensitive Data**: Password field values are not sent to the backend

## Tech Stack

### Extension
- React 19
- TypeScript
- Redux Toolkit
- Webpack 5

### Backend
- Python 3.11+
- FastAPI
- OpenAI SDK
- Pydantic
