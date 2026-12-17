# Buffer Ring Desk

Step an educational fixed-capacity ring through producer enqueue and handler extraction, seeing slot contents, byte counts, pointer wraparound, occupancy and blocked attempts.

[Open the utility](https://sreenivas-sadhu-prabhakara.github.io/rfc-0007-buffer-ring/) · [Source repository](https://github.com/Sreenivas-Sadhu-Prabhakara/rfc-0007-buffer-ring) · [Official RFC 7](https://www.rfc-editor.org/rfc/rfc7.txt)

## Community benefit

Watch a shared queue fill, drain and wrap around to understand why fast producers must wait for slower consumers. Intended audience: Beginning programmers, teachers and curious readers of early networking.

## Run and test

Serve this directory with `python3 -m http.server 8000`, then open http://localhost:8000.
Use Node 22 or later to run `node --test`. No install or build step is needed.
The site has no runtime dependencies, tracking, storage, external scripts or fonts.
Inputs stay in this tab; reload resets state. All interactive features work offline after the modules load. This is not an offline-reload cache. External source links still require connectivity.

## Evidence and interpretation

II Scope (p. 2) and Fig. 2 (p. 7): Network/Handler exchange data via a buffer pool and information via a table. II-2 (pp. 3–4): handler empties buffers. II-3-1/2 (pp. 4–5): buffer size and separate filling/extracting pointers.

Single-threaded FIFO simulation; select 2–8 slots of 1024 bytes. Enter a 1–1006-byte payload, add four header/marking bytes, then enqueue or extract. Reject without overwriting when full; empty extraction is a no-op; these policies and explicit occupancy counter are original assumptions, not specified concurrency mechanisms. No timing, scheduling, performance, interrupts, hardware addresses or delivery guarantees simulated. Reset and a reproducible wraparound example included.

This single-threaded FIFO is an original educational interpretation. The occupancy counter, full/empty policy, sequential steps and slot labels are model choices. Slots stand in for buffer addresses. The RFC does not specify synchronization, memory barriers, scheduling, a ring-full convention or reliable delivery. Extraction here is not confirmation of receipt; no timing or performance predictions are made. RFC 7 is an acknowledged reconstruction of partially illegible originals.

Official status is **UNKNOWN**, not HISTORIC. This is a historical proposal, not a current Internet standard. Official [metadata](https://www.rfc-editor.org/rfc/rfc7.json) lists no formal updating or obsoleting RFCs. [Errata search](https://www.rfc-editor.org/errata_search.php?rfc=7) reported no matching records at review (2026-12-17 23:33:10 UTC); that does not certify an error-free source. [Status page](https://www.rfc-editor.org/info/rfc7).

Source format: txt. Original source SHA-256: `62598ffa96ad84a0da3b2cb2d4c66d45b7c1c965580636b784713bd7c9c37df9`.
All seven cached text pages and the reconstructed diagrams were reviewed.

## Try it

Load the three-slot example. All slots are occupied, and both pointers indicate slot 2. Extract three times: messages 2, 3 and 4 leave in that order even though message 4 sits in slot 1. Compare the full and empty states: why do we track occupancy as well as pointers?

## Publishing and contributing

Prepared for the deterministic daily runner, which runs tests and handles repository creation and GitHub Pages publication. This utility has not been published by the build agent. Pages serves the repository root; all runtime assets use relative paths. `.nojekyll` disables Jekyll. `ci/test.yml` is an inactive optional Actions template, kept outside `.github/workflows` for the configured credential.

Report issues with an RFC section/page and a reproducible example. [PROMOTION.md](PROMOTION.md) contains prepared sharing copy; no messages are sent automatically. Original code and reading notes are MIT licensed; referenced RFCs retain their own notices. Independent of the RFC Editor and IETF.
