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

## Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.11+
- **Firefox** or **Chrome** browser

## Quick Start

### 1. Clone and Setup Backend

```bash
# Navigate to backend directory
cd backend

# Create Python virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install Python dependencies
pip install -r requirements.txt

# Create environment configuration
cp .env.example .env

# Edit .env with your settings (see Configuration section below)
# At minimum, set OPENAI_API_KEY and OPENAI_BASE_URL

# Start the backend server
uvicorn app.main:app --reload --port 8000
```

The backend should now be running at `http://localhost:8000`. You can verify by visiting `http://localhost:8000/health`.

### 2. Setup Extension

Open a new terminal:

```bash
# Navigate to extension directory
cd extension

# Install Node.js dependencies
npm install

# Build for Firefox
npm run build:firefox

# Or build for Chrome
npm run build:chrome

# Or build for both
npm run build
```

### 3. Install Extension

**Firefox (Recommended for testing):**

Option A - Temporary Install:
1. Open Firefox and navigate to `about:debugging#/runtime/this-firefox`
2. Click "Load Temporary Add-on..."
3. Navigate to `extension/dist/firefox/`
4. Select the `manifest.json` file
5. The extension sidebar will be available (View → Sidebar → LLM Assistant)

Option B - Install from .xpi file:
```bash
# Package as .xpi
npm run package:firefox
```
1. Open Firefox and navigate to `about:addons`
2. Click the gear icon (⚙️) → "Install Add-on From File..."
3. Select `extension/dist/llm-browser-assistant.xpi`

**Chrome:**
1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `extension/dist/chrome` folder
5. Click the extension icon to open the side panel

### 4. Configure Backend Environment

Edit `backend/.env`:

```bash
# Required: Your LLM provider API key
OPENAI_API_KEY=your-api-key-here

# Required: Base URL for your LLM provider (OpenAI-compatible API)
OPENAI_BASE_URL=https://api.openai.com/v1

# Optional: Model to use (default: gpt-4)
OPENAI_MODEL=gpt-4

# Optional: Enable browser actions (default: false)
BROWSER_ACTIONS_ENABLED=false
```

### 5. Test the Setup

1. Make sure the backend is running (`uvicorn app.main:app --reload --port 8000`)
2. Open Firefox/Chrome with the extension installed
3. Navigate to any webpage
4. Open the extension sidebar/side panel
5. Type a message like "What is this page about?" and click Send

---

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
| `OPENAI_API_KEY` | API key for your LLM provider | **Required** |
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

# Install dependencies (first time only)
npm install

# Chrome development (with hot reload)
npm run dev:chrome

# Firefox development (with hot reload)
npm run dev:firefox
```

After making changes, reload the extension:
- **Firefox**: Go to `about:debugging#/runtime/this-firefox` and click "Reload"
- **Chrome**: Go to `chrome://extensions/` and click the reload icon

### Backend Development

```bash
cd backend

# Activate virtual environment
source venv/bin/activate  # or venv\Scripts\activate on Windows

# Run with auto-reload
uvicorn app.main:app --reload --port 8000
```

## Troubleshooting

### Extension not connecting to backend
- Verify backend is running: `curl http://localhost:8000/health`
- Check browser console for CORS errors
- Ensure the backend URL in `src/background/index.ts` matches your setup

### Firefox sidebar not appearing
- Go to View → Sidebar → LLM Assistant
- Or use keyboard shortcut (usually Ctrl+B on Windows/Linux, Cmd+B on macOS)

### Build errors
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Clear build artifacts: `npm run clean`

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
