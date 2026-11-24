#!/bin/sh
# One raw MCP call over HTTP, no SDK. The server is stateless, so no initialize step is needed.
# The answer comes as a server-sent event: a "data:" line holding the JSON-RPC response.
# Usage: YOURVISA_MCP_KEY=yv_mcp_... sh curl.sh IL VN
curl -s https://mcp.yourvisa.ai/mcp \
  -H "Authorization: Bearer $YOURVISA_MCP_KEY" \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/call\",\"params\":{\"name\":\"check_route\",\"arguments\":{\"passport\":\"${1:-IL}\",\"destination\":\"${2:-VN}\"}}}"
