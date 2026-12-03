# Rebuild research — session 1, 2026-12-03

This directory contains offline executable specifications. It does not receive money,
connect wallets, validate signatures, or implement a Solana program.

## Run

    python3 rebuild/research/economy.py
    python3 -m unittest discover -s rebuild/research -p 'test_*.py' -v

Seven tests cover price boundaries, successful state transitions, competing requests
in both execution orders, replay, invalid content/amount/expiry, insufficient funds,
and final-goal closure. Sequential interleaving models the required serialized
outcome; it does not prove blockchain or database concurrency safety.

The approved_hash input is a trusted-input placeholder, not a real moderation
signature. Production must authenticate approval and bind it to buyer, content hash,
auction/version, amount, token mint, recipient, expiry, and request identifier.

## Economic result

At minimum bids only, capture 100 costs 96,312 USDC. Cumulative gross is
1,059,358 USDC. The nominal treasury is 1,059,358 at 100%, or 1,006,390.10
at 95%. This is arithmetic, not evidence that buyers will pay these prices.
There is no reset, discount, or automatic price change in this study.

## Next acceptance milestone

Implement a minimal devnet program that checks the expected throne version,
validated content approval, exact token mint/recipient/amount and final state,
then transfers funds and crowns the buyer atomically. Check competing submitted
transactions, failed transfers, retries, expiry and final closure against actual
chain results. Index events idempotently and reconcile after browser/server failure.

The one-confirmation checkout must prepare content and validate it before signing.
A wallet connection request is separate from transaction approval. Network fees
and fee sponsorship remain a design decision. No mainnet deployment yet.

## Open decisions

- Resolve the direct instruction for 100% to one wallet versus AGENTS.md's 95/5
  before fixing any production accounting policy. Both are explicit test inputs.
- Define refunds, USDC/USD valuation and final-goal accounting.
- Connect free Netlify and Supabase accounts for dev only.
- Choose real content moderation within budget; local text filters alone are insufficient.
- Confirm operator disclosures and final-screen maintenance before paid launch.
