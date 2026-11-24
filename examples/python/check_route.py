"""Check a trip, then what the first option's application asks for.

Needs the MCP Python SDK 2.3 or later.
Usage: YOURVISA_MCP_KEY=yv_mcp_... uv run --with "mcp>=2.3" check_route.py IL VN
   or: pip install "mcp>=2.3" && YOURVISA_MCP_KEY=yv_mcp_... python check_route.py IL VN
"""
import asyncio
import os
import sys

from mcp import ClientSession
from mcp.client.streamable_http import create_mcp_http_client, streamable_http_client


async def main(passport: str, destination: str) -> None:
    http = create_mcp_http_client(headers={"Authorization": f"Bearer {os.environ['YOURVISA_MCP_KEY']}"})
    async with http, streamable_http_client("https://mcp.yourvisa.ai/mcp", http_client=http) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()

            route = (await session.call_tool("check_route", {"passport": passport, "destination": destination})).structured_content
            print(route["summary"])
            for o in route["options"]:
                price = f"{o['price']['total']} {o['price']['currency']}" if o.get("price") else "no price"
                print(f"- {o['label']}, {o['entries']} entry, {o.get('stayDays', '?')} days: {price}")

            if route["options"]:
                first = route["options"][0]
                reqs = (await session.call_tool("get_application_requirements", {"productId": first["productId"]})).structured_content
                print(f"\n{first['label']} needs: {', '.join(d['name'] for d in reqs['documents'])}")
                print(f"Apply: {first['applicationUrl']}")


if __name__ == "__main__":
    asyncio.run(main(*(sys.argv[1:3] or ["IL", "VN"])))
