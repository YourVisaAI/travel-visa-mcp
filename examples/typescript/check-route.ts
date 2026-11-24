// Check a trip, then what the first option's application asks for.
// Usage: YOURVISA_MCP_KEY=yv_mcp_... npm start -- IL VN
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

type Option = { productId: string; label: string; entries: number | string; stayDays?: number; price?: { total: number; currency: string }; applicationUrl: string };
type Route = { summary: string; options: Option[] };
type Requirements = { documents: { name: string }[] };

const [passport = 'IL', destination = 'VN'] = process.argv.slice(2);
const key = process.env.YOURVISA_MCP_KEY;
if (!key) throw new Error('Set YOURVISA_MCP_KEY to your YourVisa.ai MCP key');

const client = new Client({ name: 'yourvisa-example', version: '1.0.0' });
await client.connect(
  new StreamableHTTPClientTransport(new URL('https://mcp.yourvisa.ai/mcp'), {
    requestInit: { headers: { Authorization: `Bearer ${key}` } },
  }),
);

const route = (await client.callTool({ name: 'check_route', arguments: { passport, destination } })).structuredContent as Route;
console.log(route.summary);
for (const o of route.options) {
  const price = o.price ? `${o.price.total} ${o.price.currency}` : 'no price';
  console.log(`- ${o.label}, ${o.entries} entry, ${o.stayDays ?? '?'} days: ${price}`);
}

const first = route.options[0];
if (first) {
  const reqs = (await client.callTool({ name: 'get_application_requirements', arguments: { productId: first.productId } }))
    .structuredContent as Requirements;
  console.log(`\n${first.label} needs: ${reqs.documents.map((d) => d.name).join(', ')}`);
  console.log(`Apply: ${first.applicationUrl}`);
}

await client.close();
