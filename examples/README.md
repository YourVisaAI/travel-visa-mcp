# Examples

| Example | What it shows |
|---|---|
| [conversation.md](conversation.md) | Two traveler conversations: the tool calls an assistant makes and the answers it gives |
| [typescript/](typescript/) | Check a route and the first option's documents with the TypeScript SDK |
| [python/](python/) | The same with the Python SDK |
| [curl.sh](curl.sh) | One raw call over HTTP, with no SDK |

Every code example needs your key in `YOURVISA_MCP_KEY` ([get one](https://www.yourvisa.ai/dashboard?activeTab=mcp)) and takes a passport and a destination:

```bash
cd typescript && npm install && YOURVISA_MCP_KEY=yv_mcp_... npm start -- IL VN
```

```bash
cd python && YOURVISA_MCP_KEY=yv_mcp_... uv run --with "mcp>=2.3" check_route.py IL VN
```

```bash
YOURVISA_MCP_KEY=yv_mcp_... sh curl.sh IL VN
```

Results carry your agency's prices and application links credited to your agency.
