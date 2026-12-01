# Developer guide

How to build on the YourVisa.ai MCP server: the tools, how to chain them, what to tell your model, and what can go wrong. To connect first, see the [README](README.md#connect).

## Contents

- [The call chain](#the-call-chain)
- [Tools](#tools)
- [Response shape](#response-shape)
- [System prompt for your own chat](#system-prompt-for-your-own-chat)
- [The hosted assistant](#the-hosted-assistant)
- [Application links](#application-links)
- [Auth and limits](#auth-and-limits)
- [Errors](#errors)
- [Privacy](#privacy)

## The call chain

```
check_route(passport, destination)
  → options[]: productId, price, applicationUrl, documents, ...
    → get_application_requirements(productId, detail)   only for document or form questions
    → apply_for_visa(productId, travelers)              only when the traveler wants you to fill in the application
get_country_info(countryCode)                           on its own, for entry notes
```

Each option from `check_route` already carries the details, the price and the application link. There is no separate details, fees or link call.

**The passport is the traveler's nationality, not where they live.** "I live in London on an Israeli passport" means `passport: "IL"`, not `"GB"`. This is the most common integration mistake. If your assistant doesn't know the passport, it should ask.

## Tools

**`check_route(passport, destination)`** is the place to start for any "do I need a visa?" question.
- Codes are ISO 3166-1 alpha-2: `IL`, `TH`, and `GB` for the United Kingdom.
- It returns `covered`, `documentRequired`, a one-line `summary` and `options`. Each option has:
  - `productId`, `label` and `kind` (visa, travel authorization or arrival card);
  - `purpose`, `stayDays`, `validityDays`, `entries` (a number or `"unlimited"`) and `processingTime`;
  - `price`: `total` and `currency`, plus `governmentFee` and `serviceFee` when your agency shows travelers the split. When no price is set, `price` is absent: don't quote one;
  - `documents`, `eligibility`, `notes` and `applicationUrl`.
- A route often has several options, for example tourist and business, or single and multiple entry. Pick the one that fits the trip's purpose and length (`stayDays`), and ask the traveler when it isn't clear.
- When YourVisa.ai offers nothing for the route, `covered` is `false`, `options` is empty and `documentRequired` is absent. That is not "no visa required": the trip may need no document, or the route may not be in the catalogue. The `summary` says so, and tells the assistant to point the traveler to the destination's official immigration website or embassy.

**`get_application_requirements(productId, detail)`** returns what the application for one option asks for. The `productId` comes from `check_route`.
- `detail: "summary"` (the default) lists the documents, the eligibility rules and the form questions by section.
- `detail: "form"` also gives each field's type, choices, whether it is required, guidance (`description`), rules (`validation`), sub-questions (`fields`) and an example, to build or prefill a form.

**`get_country_info(countryCode)`** returns the entry notes for a destination, such as Thailand's TDAC arrival card. When there are none, `info` is absent.

**`apply_for_visa(productId, travelers, language)`** fills in a traveler's application in the chat and returns a link where they upload documents, review and pay. It is listed in both modes, and it is the only tool that writes: it saves an application on YourVisa.ai.
- Start with no answers: `travelers: [{ "answers": {} }]`. It returns `status: "needs_answers"` with every open `questions` item, for all travelers. Above 50, `moreQuestions` says how many come on the next call. An answer can make a follow-up question appear.
- Ask the traveler, then call again with every answer so far, keyed by each question's `name`. Dates are `YYYY-MM-DD`, and choices are exactly as listed in `options`.
- Once the traveler's email is accepted, every call saves the accepted answers to the application, so the agency can follow up if the chat stops. The link comes only when every answer is accepted. An answer that is not accepted comes back as a question with a `problem` and is not saved. Never invent an answer.
- `status: "ready"` returns `applications`. Each has the `travelers` it covers, a `link`, `linkValidUntil` and `stillToDo`, the steps in the order the traveler meets them. Usually there is one application; for some agencies each traveler gets their own.
- `status: "cannot_apply"` returns a `message` for the traveler.
- Up to 10 travelers, always in the same order. Each traveler is asked their own questions. Where an agency keeps a group in one application, later travelers are asked only the per-person ones.
- `productId` also takes an option's application link, which is all your assistant has in agent mode.
- `language` is the language of the page the traveler opens, such as `"en"` or `"he"`. The default is `"en"`.
- Passport scans and photos can't be sent through the tool. The traveler uploads them on the link.
- The same answers sent again return the same application, so a retry is safe. Once the traveler has continued on the link, the same answers return `cannot_apply`: they should use the link they have.

**`ask_visa_assistant(question)`** is listed only with `?mode=agent`. See [The hosted assistant](#the-hosted-assistant).

## Response shape

`check_route` for an Israeli passport to Vietnam, shortened to one option. Values are illustrative: your key returns your agency's prices and links.

```json
{
  "passport": "IL",
  "destination": "VN",
  "covered": true,
  "documentRequired": true,
  "summary": "Israel passport holders visiting Vietnam need a visa. Pick the option that fits the purpose and length of stay.",
  "options": [
    {
      "productId": "<productId>",
      "label": "Tourist eVisa",
      "kind": "visa",
      "purpose": "tourist",
      "stayDays": 90,
      "validityDays": 90,
      "entries": 1,
      "processingTime": "10 days",
      "price": { "total": 64, "currency": "USD", "governmentFee": 25, "serviceFee": 39 },
      "documents": ["Applicant's photo", "Passport page"],
      "eligibility": [],
      "applicationUrl": "https://www.yourvisa.ai/visa-wizard?productId=<productId>&affiliatedAgencyId=<your agency>&source=mcp"
    }
  ]
}
```

## System prompt for your own chat

The server sends these instructions to every client when it connects, and serves the same text as the MCP resource `yourvisa://guide`. If you build your own chat on the tools, put that text in your system prompt. Read it from the resource so you always have the current version. At the time of writing it says:

```text
YourVisa.ai: visa and entry requirements, prices and application links for any passport and destination.
1. Call check_route with the passport the traveler travels on (their nationality, not where they live) and the destination, as ISO 3166-1 alpha-2 codes (the United Kingdom is GB). If you don't know the passport, ask for it, and still answer what you can in general terms, without fees or processing times.
2. An empty options list (covered: false) means YourVisa.ai offers nothing for this route. It does not mean that no visa is required. Say you can't confirm what this trip needs, point the traveler to the destination's official immigration website or embassy, and share no application link.
3. Otherwise pick the option that fits the trip's purpose and length (stayDays). Arrival cards and travel authorizations (ETA, ESTA) are not visas: when one covers the trip, lead with "no visa needed", then name the document.
4. Every option is offered for the passport you checked, even if its eligibility or notes mention another nationality.
5. Quote price.total with its currency sign, like $54. Give the government and service fees separately only when the traveler asks and the option includes them.
6. End every answer about a trip that needs a document with the recommended option's price and its applicationUrl, exactly as returned (it credits your agency), also when the traveler only asked about documents or steps. While you fill in an application with apply_for_visa, leave this link out: the traveler gets their own link at the end.
7. For documents, photos and form questions, call get_application_requirements with the option's productId.
8. Only facts from these tools are confirmed. Don't add fees, processing times, stay limits or contact details from elsewhere, and never promise approval: the government decides.
9. If a tool says the catalogue is temporarily unavailable, say you can't check right now. An error never means "no visa required".
10. Answer in plain language: never show productIds, tool names or raw JSON to the traveler.
11. When the traveler wants you to fill in the application, use apply_for_visa: send the answers you have, ask only the questions it returns, never invent an answer, and repeat with every answer so far until it returns the link. Passport scans and photos cannot be sent in chat. Give the traveler the link with its stillToDo steps in the order listed: depending on the agency, the files are uploaded before or after payment.
```

## The hosted assistant

Connect to `https://mcp.yourvisa.ai/mcp?mode=agent` and your client sees two tools: `ask_visa_assistant(question)` and `apply_for_visa`. `ask_visa_assistant` takes one traveler question, in any language, and returns one complete answer: whether a document is needed, which one fits, its price and an application link credited to your agency. Use it when you'd rather not write the visa logic into your own prompt.

- Each call stands alone, so include the passport, destination, dates, purpose and anything the traveler already said.
- An answer takes up to about 45 seconds. Give the call a timeout of at least 60 seconds.
- The assistant needs no names or passport numbers, so don't send them.
- Relay the answer in your own voice, and keep prices and links exactly as given.
- To fill in the application for the traveler, call `apply_for_visa` with the application link from the answer as its `productId`. See [Tools](#tools).

## Application links

`applicationUrl` opens the application on YourVisa.ai. Its query string holds the product, your agency and `source=mcp`. Share the link exactly as returned: a changed link can lose the credit to your agency.

## Auth and limits

- Every request needs a valid key in the `Authorization` header. There is no anonymous access.
- The key decides the agency: prices are that agency's prices, and application links credit it.
- Each account can have up to 5 active keys. You revoke a key on the dashboard page where you created it; a revoked key can keep working for up to 5 minutes.
- Treat a key like a password: keep it on your server or in your client's config, never in a web page or an app you ship.
- Requests are rate-limited per IP address. The limit is far above normal use; past it the server answers HTTP 429 for a few minutes.

## Errors

- **HTTP 400:** the request was a JSON-RPC batch. Send one call per request.
- **HTTP 401:** the key is missing, malformed, unknown or revoked. The body's `error` always points to where to create a key, and its `detail` says whether no key was sent or the key was refused.
- **HTTP 429:** too many requests from your IP address in a short time. Slow down and try again in a few minutes.
- **HTTP 503:** we couldn't check the key. Try again.
- A tool that fails returns a result with `isError: true` and a message your assistant can act on:
  - "The YourVisa catalogue is temporarily unavailable…": we couldn't reach the catalogue. This never means "no visa required", and the server never returns an empty route in its place.
  - "Unknown productId…": call `check_route` and use a `productId` from its options.
  - A code that is not a country, or a malformed `productId`, is rejected before any lookup.
  - "The application could not be saved right now…": send the same answers again. It continues the same application.

## Privacy

To run and improve the service, we keep a record of every tool call: the tool's arguments and its result and, for `ask_visa_assistant`, the question and the answer, together with the key and agency that made the call. The read-only tools need no names, passport numbers or other personal details, so don't send any. `apply_for_visa` does take the traveler's answers: its record keeps only the question names and the traveler's email, never the other answers or the link. The answers themselves are saved only in the application on YourVisa.ai.

See the [YourVisa.ai privacy policy](https://www.yourvisa.ai/legal/privacy-policy).
