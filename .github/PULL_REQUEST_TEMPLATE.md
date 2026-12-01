## Summary

<!-- Describe what changed and why. -->

## Related Issue

<!-- Link any issue, e.g. Closes #123 -->

## Verification Checklist

- [ ] `pnpm lint` passes with zero errors or warnings
- [ ] `pnpm typecheck` passes with zero errors
- [ ] `pnpm test` passes all test suites
- [ ] `pnpm examples` regenerated offline SVGs in `public/examples/` (if theme, pattern, or icon output changed)
- [ ] `pnpm build` (and `pnpm exec opennextjs-cloudflare build` if runtime/worker config changed) succeeds
- [ ] `python scripts/check-doc-links.py` passes with zero errors
- [ ] Confirmed no `.env` files, API keys, or secrets are included
