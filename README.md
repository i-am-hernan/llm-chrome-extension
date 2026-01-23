# LLM Browser Assistant

A browser extension that provides an AI-powered chat interface with browser context awareness and optional browser control capabilities. Supports both **Chrome** and **Firefox**.

## Features

- **Chat Interface**: Sidebar/side panel chat UI for interacting with an LLM
- **Browser Context**: Automatically extracts page content, forms, buttons, and links
- **Browser Actions**: (Feature flagged) Execute actions like clicking, typing, and navigating
- **Action Confirmation**: All browser actions require explicit user approval
- **Cross-Browser**: Works on both Chrome (MV3) and Firefox (MV2)

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                Browser Extension (Chrome/Firefox)                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   Sidebar   │  │  Content    │  │      Background         │  │
│  │  (React UI) │  │   Script    │  │       Script            │  │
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
├── extension/
│   ├── src/
│   │   ├── adapters/            # Browser API abstraction layer
│   │   ├── background/          # Background script
│   │   ├── content/             # Content script (DOM access)
│   │   ├── panel/               # React UI (sidebar/side panel)
│   │   ├── store/               # Redux store
│   │   └── shared/              # Shared types
│   ├── manifests/
│   │   ├── chrome/              # Chrome manifest (MV3)
│   │   └── firefox/             # Firefox manifest (MV2)
│   ├── package.json
│   ├── tsconfig.json
│   └── webpack.config.js
│
├── backend/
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
   cp .env.example .env.local
   # Edit .env.local with your configuration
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

3. Build for your target browser:
   ```bash
   # Build for both browsers
   npm run build

   # Build for Chrome only
   npm run build:chrome

   # Build for Firefox only
   npm run build:firefox

   # Package Firefox extension as .xpi
   npm run package:firefox
   ```

4. Load the extension:

   **Chrome:**
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `extension/dist/chrome` folder

   **Firefox:**
   - Open `about:debugging#/runtime/this-firefox`
   - Click "Load Temporary Add-on"
   - Select any file in `extension/dist/firefox` folder

   Or install the packaged `.xpi` file:
   - Run `npm run package:firefox`
   - Open `about:addons`
   - Click the gear icon → "Install Add-on From File"
   - Select `extension/dist/llm-browser-assistant.xpi`

## Build Scripts

| Command | Description |
|---------|-------------|
| `npm run build` | Build for both Chrome and Firefox |
| `npm run build:chrome` | Build for Chrome only |
| `npm run build:firefox` | Build for Firefox only |
| `npm run dev` | Development mode (Chrome, with watch) |
| `npm run dev:chrome` | Development mode for Chrome |
| `npm run dev:firefox` | Development mode for Firefox |
| `npm run package:firefox` | Build and package as .xpi file |
| `npm run clean` | Remove all build artifacts |

## Browser Differences

| Feature | Chrome | Firefox |
|---------|--------|---------|
| Manifest Version | V3 | V2 |
| UI Location | Side Panel | Sidebar |
| Background | Service Worker | Background Script |
| API Namespace | `chrome.*` | `browser.*` |

The extension uses a custom adapter layer (`src/adapters/browser-api.ts`) to normalize these differences, so the core code is shared between both browsers.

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

# Chrome development (with hot reload)
npm run dev:chrome

# Firefox development (with hot reload)
npm run dev:firefox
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
- Custom browser adapter (no external polyfills)

### Backend
- Python 3.11+
- FastAPI
- OpenAI SDK
- Pydantic
