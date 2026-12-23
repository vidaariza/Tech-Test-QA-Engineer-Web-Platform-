# AI Workflow

## Tools

I used Claude Code because it can discuss test ideas, read my project files and query the SQLite database in one place. I used Claude Code to help me draft the bug reports, test cases and SQL queries, and to organize them according to the requirements. I ran the Postman requests and the UI order for the stock check, captured most of the evidence, and decided what to keep.

The AI also wrote the Playwright tests and the GitHub Actions workflow. It found the coupon discount bug (BUG-06) while checking the database, reproduced it and took the screenshot.

## Representative prompts

1. **"Regarding this part of the AC "Cart - Quantity is a whole number ≥ 1 and cannot exceed the available stock. Out-of-stock games cannot be added from the UI or the API. The cart counter shows the total number of units.", I found a bug. Review my draft and correct it if needed."** (with my BUG-02 draft edited for the new one and the screenshot from the postman response).

   The AI saw that my steps followed the structure from another bug, and that my evidence showed only the cart, not an order. I then ran the checkout, which created an order with a total of -$19.99. That justified Critical.

2. **"What is wrong with this api test?"** (with a 500 error from checkout)

   I missed a comma in the body. The AI explained this and pointed out that the 500 and stack trace were a separate defect. It became BUG-13.

3. **"According to the following product requirements (source of truth), suggest unusual edge cases, unexpected user interactions, and scenarios that developers might overlook."**

   The AI suggested a list of scenarios, and I added the relevant ones to my testing. One example is BUG-10: the cart counter doesn't update after removing products.

4. **"Can you help me create testing checklists, like a summary according to the progress I have shared?"**

   The AI created a summary of my progress. I used it to see what I had already tested and what was still pending.

## Where the AI was wrong

The AI used 24 as the starting stock of "Hollow Lantern" in the test cases. It took the number from one of my screenshots, but an order had already reduced the stock. The real value after a reset is 25, so TC-06 expected a valid quantity to be rejected. The AI found the mistake itself when it compared the database with my BUG-05 report. The lesson: check test data against a clean reset before trusting it.

I also noticed that its test cases had no steps, and questioned it.

## What I would not delegate to AI

- **Confirming a bug:** I reproduce it myself before reporting it.
- **Final severity and release decisions:** they depend on business impact, and someone must be accountable.
- **Exploratory testing and usability:** they need human curiosity and judgment.
- **Sensitive data:** I would not share real customer data or credentials with an AI tool.
