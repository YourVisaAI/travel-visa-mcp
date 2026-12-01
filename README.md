# YourVisa.ai MCP Server: Travel Visa API for AI Assistants

[Developer guide](GUIDE.md) | [Examples](examples/) | [FAQ](FAQ.md) | [API Docs](https://www.yourvisa.ai/resources/api-documentation) | [Open an account](https://www.yourvisa.ai/products/travel-visa-api-mcp-integration) | [Get a key](https://www.yourvisa.ai/dashboard?activeTab=mcp) | [Contact](https://www.yourvisa.ai/company/contacts)

> [!IMPORTANT]
> **Before you start.** To use this server you need a YourVisa.ai agency account and an MCP key.
>
> 1. [Open an account](https://www.yourvisa.ai/products/travel-visa-api-mcp-integration).
> 2. [Create a key in Dashboard → MCP API](https://www.yourvisa.ai/dashboard?activeTab=mcp).
> 3. [Connect](#connect).

A travel visa MCP server and API that lets AI assistants and chatbots check visa and entry requirements for any passport and destination: eVisas, visas on arrival, ETAs, ESTA, arrival cards and other travel authorizations. Each answer includes the price, processing time, allowed stay, required documents and an application link credited to your agency.

It speaks the [Model Context Protocol](https://modelcontextprotocol.io) and answers from the [YourVisa.ai](https://www.yourvisa.ai) catalogue. The hosted server is at `https://mcp.yourvisa.ai/mcp`. There is nothing to install or run: get a key and connect.

This repository is the developer guide for the hosted server. It holds documentation and examples, not the server's code.

## What you can build

- **An AI travel assistant.** It answers "do I need a visa for Thailand?" with the document the traveler needs, its price and a link to apply.
- **A visa check in a booking flow.** When a traveler picks a trip, check the route for their passport and show what they need before they pay.
- **An agency chatbot.** A chatbot on your website or in your app that answers visa questions with your agency's prices, and credits every application to your agency.

## How it works

1. Your assistant connects with your agency's key.
2. For a trip, it calls `check_route` with the traveler's passport and destination. It gets back every visa or entry document YourVisa offers for that trip, with your agency's price, the processing time, the allowed stay, the documents needed and an application link.
3. The traveler applies through that link on YourVisa.ai, and the application is credited to your agency.
4. Or your assistant fills in the application in the chat with `apply_for_visa`. The traveler then gets a link to upload documents, review and pay.

There are two ways to use it:

| URL | Tools | Who writes the answer |
|---|---|---|
| `https://mcp.yourvisa.ai/mcp` | `check_route`, `get_application_requirements`, `get_country_info`, `apply_for_visa` | Your assistant, from the tool results |
| `https://mcp.yourvisa.ai/mcp?mode=agent` | `ask_visa_assistant`, `apply_for_visa` | The YourVisa visa assistant, which runs the catalogue tools on the server; your assistant relays its answer |

## Get a key

Keys belong to agency accounts on [www.yourvisa.ai](https://www.yourvisa.ai).

1. No account yet? Click **Open an account** on the [MCP integration page](https://www.yourvisa.ai/products/travel-visa-api-mcp-integration) and fill in the agency form.
2. Sign in, open the profile menu and choose **MCP API**, or go to [www.yourvisa.ai/dashboard?activeTab=mcp](https://www.yourvisa.ai/dashboard?activeTab=mcp). The agency's first user and its agency managers can create keys.
3. Name the key, then click **Create**.
4. Copy the key, which starts with `yv_mcp_`. It is shown only once.

## Connect

Point any MCP client that can send a header at the server:

- **URL:** `https://mcp.yourvisa.ai/mcp`, or `https://mcp.yourvisa.ai/mcp?mode=agent` for the hosted assistant
- **Header:** `Authorization: Bearer <your key>`
- **Transport:** Streamable HTTP. The server is stateless: there are no sessions and no SSE stream on GET. It speaks MCP 2026-07-28 and also serves 2025-era clients. Send one call per request: JSON-RPC batches are refused.

**Claude Code:**

```bash
claude mcp add --transport http yourvisa https://mcp.yourvisa.ai/mcp --header "Authorization: Bearer yv_mcp_..."
```

**Cursor, and other clients that use the `mcpServers` format:**

```json
{
  "mcpServers": {
    "yourvisa": {
      "url": "https://mcp.yourvisa.ai/mcp",
      "headers": { "Authorization": "Bearer yv_mcp_..." }
    }
  }
}
```

**Your own code:** see the runnable [TypeScript](examples/typescript/), [Python](examples/python/) and [curl](examples/curl.sh) examples.

A client that only starts local (stdio) servers can reach the server through a bridge that forwards the header, such as [mcp-remote](https://www.npmjs.com/package/mcp-remote).

## Tools

| Tool | What it does |
|---|---|
| `check_route` | Every visa or entry document for a passport and destination, with price, processing time, stay, documents and an application link |
| `get_application_requirements` | What the application for one option asks for: documents, eligibility and form questions |
| `get_country_info` | Entry notes for a destination |
| `ask_visa_assistant` | One traveler question in, one complete answer out (only with `?mode=agent`) |
| `apply_for_visa` | Fills in an application in the chat and returns a link where the traveler uploads documents, reviews and pays |

Every tool has an output schema, and all but `apply_for_visa` are read-only. Results come as `structuredContent`, with the same JSON as text. Parameters, response fields, limits and errors are in the [developer guide](GUIDE.md).

## Where next

- [Developer guide](GUIDE.md): the tools in detail, the system prompt for your own chat, application links, limits and errors.
- [Examples](examples/): a sample conversation, and code you can run with your key.
- [FAQ](FAQ.md): common questions about coverage, document types and accounts.

Questions, or a visa fact that looks wrong? [Contact us](https://www.yourvisa.ai/company/contacts).

## License

MIT, see [LICENSE](LICENSE). The license covers this guide and its examples, not the visa data, which stays behind the YourVisa API.
