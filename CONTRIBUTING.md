# Contributing to `skill-kit`

Thank you for helping improve the open-source tooling for AI Agent Skills (`SKILL.md`).

## Ways to Contribute

- **Add or update an AI Agent** in `src/core/agents/registry.ts` (please include the vendor's official documentation URL verifying the skill directory paths).
- **Improve static security rules** in `src/core/scan/` (include both a true-positive and a false-positive regression test in `test/`).
- **Add new starter templates** in `src/templates.ts`.
- **Report false positives or edge cases** by opening an Issue with a minimal `SKILL.md` reproduction.

## Local Workflow

```bash
npm install
npm run typecheck
npm test
npm run build
```

> Please make sure `dist/cli.mjs` and `dist/action.mjs` are rebuilt when modifying `src/` so the prebuilt GitHub Action stays up to date.

## License

By contributing, you agree that your contributions will be licensed under the [Apache-2.0 License](./LICENSE).
