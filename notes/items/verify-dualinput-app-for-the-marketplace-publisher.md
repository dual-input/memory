---
title: Verify dualinput.app for the Marketplace publisher
about: [profile-extension]
date: 2026-11-22
type: upkeep
status: later
minor: true
---

The profile extension's publisher on VS Code's Marketplace, `dual-input`, can show a verified check beside "Dual Input" once `dualinput.app` is verified as its domain.

Microsoft verifies a publisher once it has had an extension on the Marketplace for at least 6 months, and its domain has been registered for at least 6 months (documented, [publishing extensions](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)). Each release puts the extension on the Marketplace ([How is the profile extension released?](../how-it-works/how-is-the-profile-extension-released.md)), and the first that did was 0.2.0, on 2026-11-30, so this can start around 2027-05-30.

The domain has to be `dualinput.app` itself, not a subdomain, served over HTTPS, and answer a HEAD request with 200. On 2026-12-18 it didn't resolve at all, while its subdomains, such as `docs.` and `memory.`, did, so it needs a page there first.

1. On the publisher's page at https://marketplace.visualstudio.com/manage, start verification for `dualinput.app`.
2. Add the DNS TXT record the Marketplace gives, in Cloudflare.
3. Wait for Microsoft's review, which takes up to 5 business days.
