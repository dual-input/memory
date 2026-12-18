---
title: How does the backend stop someone guessing a code?
about: [architecture/network/backend]
date: 2026-10-23
code: [src/backend/src/codes.ts, src/backend/src/address.ts, src/backend/src/index.ts]
---

It draws codes from about 729 million, and lets each address get only 20 codes wrong an hour. With about 1,000 sessions live at once, an address's 20 guesses in an hour would hit one with a chance of about 1 in 36,000.

The invite code is the only credential a session has: anyone who holds it joins with no approval. So a code found by guessing is a stranger in the cockpit. A lookup isn't signed, since it asks [the backend](../../parts/architecture/network/backend.md) about a code rather than about a member, so the limit has to be by address.

## How a code is drawn

- **Six characters from an alphabet of 30**, `ABCDEFGHJKMNPQRSTVWXYZ23456789`. It leaves out I, L, O, U, 0, and 1, since a pilot reads a code aloud to a crew member and types it while looking at a sim. That makes 30⁶, about 729 million codes.
- **Each character comes from one random byte** of `crypto.getRandomValues`. A byte of 240 or more, past the largest multiple of 30 under 256, is drawn again, so every character is equally likely.
- **A code that meets one a session already holds is drawn again.** The code is the sessions table's key, so inserting a held one takes nothing, and the backend draws again, up to 5 times. After 5 it refuses the host.

A lookup reads the code upper-cased, so a pilot can type it in either case.

## How guessing is limited

Each address has a count of wrong codes for the current hour, kept in the `wrong_codes` table.

- **The address** is the one Cloudflare names in `CF-Connecting-IP`. An IPv6 address counts by its /64, the block a home usually gets, whose billions of addresses its PCs may switch among freely. An IPv4 address counts by itself, as does one written inside IPv6, such as `::ffff:198.51.100.7`.
- **A lookup takes its guess first**, in the same statement that checks the count, and is refused once the count stands at 20. Lookups made at the same moment can't all read a count under 20 and all go through.
- **A right code gives its guess back.** So a right code never counts, and a pilot who mistypes once and then gets it right has spent nothing.
- **An address at its limit is refused even when it guesses right.** Otherwise the limit could be told apart from a wrong code by guessing on.
- **The refusal says when the limit ends**, the start of the next hour in UTC, and the start card shows it. The hourly sweep deletes past hours' counts.

A code that can't be a code at all, such as one with an O in it, counts as wrong too, since it never reaches the sessions table. A refusal for another version doesn't, since the code was right.

## Why only wrong codes count

Carrier-grade NAT, where an internet provider shares one public address among many homes, puts many pilots behind one address. Counting every lookup would let one busy address lock out pilots who typed their codes right. Counting only wrong codes keeps the limit on guessing, which is all it's for.

## How it differs from fsc-editor's Worker

fsc-editor, our earlier tool for writing profiles, has a Cloudflare Worker of its own that hands out session codes. Both draw a code again when it meets a held one, up to 5 times. fsc-editor's counts every well-formed join from an address through Cloudflare's rate-limiting binding. Ours counts only wrong codes, in its own database, and refuses an address at its limit outright.

## The chance

With 1,000 live sessions among 729 million codes, each guess hits one with a chance of about 1 in 729,000. An address's 20 guesses in an hour come to about 1 in 36,000 (arithmetic). Guessing from many addresses at once goes faster, and has a cost of its own on the free plan ([why the backend is a Worker on D1](../decisions/why-is-the-backend-a-cloudflare-worker-on-d1.md)).

## In the code

- `draw` and `claim` in `src/backend/src/codes.ts` draw a code and draw again when it's held.
- `counted` in `src/backend/src/address.ts` gives the key an address counts under.
- `lookup` in `src/backend/src/index.ts` takes the guess, looks the code up, and gives the guess back.
- `src/backend/test/` checks each of these: `codes.test.ts` and `address.test.ts` the drawing and the /64 on their own, and `backend.test.ts` the lookups against a local database, among them an address's 21st wrong code refused and a right code from it too, and two addresses in one /64 sharing their 20.
