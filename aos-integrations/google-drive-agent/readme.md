# Google Drive Agent API

An intelligent Google Drive agent that can read and create files based on natural language prompts using OpenAI.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
# Create .env file with:
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
OPENAI_API_KEY=your_openai_api_key
PORT=8001
```

3. Run the server:
```bash
npm run dev  # Development
npm run build && npm start  # Production
```

## API Endpoints

### POST /api/chat

Processes natural language prompts to perform Google Drive operations.

#### Request Body:
```json
{
  "refresh_token": "string (required)",
  "prompt": "string (required)",
  "file_id": "string (optional)"
}
```

#### Response:
```json
{
  "success": boolean,
  "message": "string",
  "action_taken": "read_file" | "create_file" | "no_action",
  "data": {
    "file_id": "string",
    "file_name": "string", 
    "content": "string",
    "mime_type": "string"
  },
  "error": "string (if error occurred)"
}
```

## Example Usage

### Reading a file:
```bash
curl -X POST http://localhost:8001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "refresh_token": "your_refresh_token",
    "prompt": "Read my todo list file"
  }'
```

### Creating a file:
```bash
curl -X POST http://localhost:8001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "refresh_token": "your_refresh_token", 
    "prompt": "Create a grocery list with milk, bread, and eggs"
  }'
```

### Reading a specific file by ID:
```bash
curl -X POST http://localhost:8001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "refresh_token": "your_refresh_token",
    "prompt": "Show me the content of this file",
    "file_id": "1ABC123DEF456GHI"
  }'
```

## Supported File Types

- Text files (.txt)
- JSON files (.json)
- Markdown files (.md)
- Google Docs (exported as text)
- HTML files (.html)
- CSV files (.csv)
- JavaScript/TypeScript files
- Python files

## Health Check

```bash
curl http://localhost:8001/health
```

Returns: `{"status": "OK", "service": "Google Drive Agent"}`
