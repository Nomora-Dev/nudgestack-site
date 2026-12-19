# Connect VS Code

VS Code (GitHub Copilot agent mode) connects with an agent key; VS Code asks for it once and keeps it in its secret storage.

[Add to VS Code](https://vscode.dev/redirect/mcp/install?config=%7B%22headers%22%3A%7B%22Authorization%22%3A%22Bearer+%24%7Binput%3Anudgestack-agent-key%7D%22%7D%2C%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fapi.nudgestack.co.in%2Fmcp%22%7D&inputs=%5B%7B%22type%22%3A%22promptString%22%2C%22id%22%3A%22nudgestack-agent-key%22%2C%22description%22%3A%22NudgeStack+agent+key%22%2C%22password%22%3Atrue%7D%5D&name=nudgestack)

This installs an editor-managed MCP connection with a password prompt. Create an agent key first and enter it when VS Code asks. For manual editor-managed setup, follow the steps below. Copilot native configuration has different authentication and configuration requirements.

1. Create an agent key on the Agent access page (https://app.nudgestack.co.in/agent-access).
2. Add `.vscode/mcp.json` to the workspace:

```json
{
  "inputs": [
    { "type": "promptString", "id": "nudgestack-agent-key", "description": "NudgeStack agent key", "password": true }
  ],
  "servers": {
    "nudgestack": {
      "type": "http",
      "url": "https://api.nudgestack.co.in/mcp",
      "headers": { "Authorization": "Bearer ${input:nudgestack-agent-key}" }
    }
  }
}
```

3. Start the server from the file (or **MCP: List Servers**) and paste the key when asked.

To stop it, revoke the key on the Agent access page.

See also: [MCP server](mcp.md) · [Scopes, caps and approvals](safety.md)
