# Sample conversations

What an assistant connected to `https://mcp.yourvisa.ai/mcp` does with two traveler questions. Prices and links are illustrative: your key returns your agency's prices and links credited to your agency.

## A trip that needs a visa

> **Traveler:** I'm Israeli, flying to Hanoi for two weeks in March. Do I need a visa?

The assistant calls:

```json
check_route({ "passport": "IL", "destination": "VN" })
```

It gets several options (tourist and business, single and multiple entry) and picks the one that fits a two-week holiday: the single-entry Tourist eVisa.

> **Assistant:** Yes, you need a visa for Vietnam. For a two-week holiday the Tourist eVisa fits: one entry, a stay of up to 90 days, and about 10 days to process. It costs $64. Apply here: https://www.yourvisa.ai/visa-wizard?productId=…&affiliatedAgencyId=…&source=mcp

> **Traveler:** What do I need to upload?

```json
get_application_requirements({ "productId": "<the Tourist eVisa's productId>" })
```

> **Assistant:** Two things: a color photo of your head and shoulders (neutral expression, no glasses, plain background), and a clear photo of your passport's photo page. The form also asks for your personal and passport details, your arrival date and an emergency contact. The Tourist eVisa costs $64. Apply here: https://www.yourvisa.ai/visa-wizard?…

## No visa, but an arrival card

> **Traveler:** Do I need a visa for Thailand? Israeli passport, ten days on Koh Samui.

```json
check_route({ "passport": "IL", "destination": "TH" })
get_country_info({ "countryCode": "TH" })
```

The options include arrival cards and eVisas. A ten-day holiday is within the visa-free stay, so the tourist arrival card covers it. Because it is an arrival card and not a visa, the assistant leads with "no visa needed".

> **Assistant:** No visa needed: Israeli passport holders can visit Thailand for up to 60 days. You do need Thailand's digital arrival card (TDAC), submitted within 3 days before you arrive. It costs $16. Apply here: https://www.yourvisa.ai/visa-wizard?…

## The same questions through the hosted assistant

Connected to `https://mcp.yourvisa.ai/mcp?mode=agent`, your assistant sends the whole question in one call and relays the answer:

```json
ask_visa_assistant({ "question": "Israeli passport, ten days on Koh Samui in Thailand for a holiday. Do I need a visa?" })
```

Each call stands alone, so put everything the traveler said into the question. An answer takes up to about 45 seconds.
