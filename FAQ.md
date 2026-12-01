# FAQ

**Is this a travel visa API or an MCP server?**
Both. It is the YourVisa.ai travel visa API in the form AI assistants use: a remote MCP server that any MCP client can call. For the REST API (bookings, application links and embedded forms), see the [API docs](https://www.yourvisa.ai/resources/api-documentation).

**Do I need to install or host anything?**
No. The server is hosted at `https://mcp.yourvisa.ai/mcp`. Add it to your MCP client with your key, or call it from your own code. See [Connect](README.md#connect).

**Do I need an account? Is there anonymous access?**
You need a YourVisa.ai agency account and an MCP key, and every request must carry the key. There is no anonymous access. [Open an account](https://www.yourvisa.ai/products/travel-visa-api-mcp-integration), then [create a key](https://www.yourvisa.ai/dashboard?activeTab=mcp).

**Whose prices does it quote?**
Your agency's. The key decides the agency, so prices are the ones your agency sells at, and every application link credits your agency.

**Should I use the tools or the hosted assistant?**
Use the tools (`/mcp`) when your own model writes the answers and you want control over wording and flow. Use the hosted assistant (`/mcp?mode=agent`) when you'd rather send the traveler's question and relay a complete answer. See the [developer guide](GUIDE.md#the-hosted-assistant).

**I only need eVisas, or only ETAs. Can I use it as an eVisa MCP or an ETA MCP?**
Yes. One server covers every document type, and each option says which it is in `kind` and `label`, for example "Tourist eVisa" or "Tourist ETA". To use it as an eVisa MCP or an ETA MCP, keep the options you want and drop the rest.

**What does the assistant say when a trip needs an arrival card and not a visa?**
It says that no visa is needed, then names the arrival card with its price and application link. Arrival cards and travel authorizations (ETA, ESTA) are not visas, and the server labels them apart so that an assistant doesn't call them one. See the [Thailand example](examples/conversation.md#no-visa-but-an-arrival-card).

**What happens when YourVisa.ai doesn't cover a route?**
`check_route` returns `covered: false` and no options. That only means YourVisa.ai offers nothing for that passport and destination. It does not confirm that the traveler can enter without a visa, and the server tells the assistant to say so and to point the traveler to official sources.

**Which passport code do I send for a traveler who lives abroad?**
The passport they travel on, not where they live. An Israeli citizen living in London sends `IL`. Codes are ISO 3166-1 alpha-2, and the United Kingdom is `GB`.

**Can the assistant fill in the application for the traveler?**
Yes, with `apply_for_visa`. It returns the questions the application asks, saves the traveler's answers, and ends with a link where the traveler uploads their passport scan and photo, reviews and pays. See the [developer guide](GUIDE.md#tools).

**Do I need to send travelers' personal details?**
Not to check a trip. `check_route`, `get_application_requirements` and `get_country_info` need only the passport country, the destination and, for requirements, a product id. Every call is recorded, including the questions sent to the hosted assistant, so don't send names or passport numbers there. Only `apply_for_visa` takes the traveler's details, when they want you to fill in the application. Its record keeps only the question names and the traveler's email; the answers are saved in the application on YourVisa.ai. See [Privacy](GUIDE.md#privacy).

**A price, a document or a route looks wrong. Where do I report it?**
[Contact us](https://www.yourvisa.ai/company/contacts). The data comes from the YourVisa.ai catalogue, and we fix it there.
