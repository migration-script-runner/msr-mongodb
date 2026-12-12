# Pull Request

## Issue context

Describe the problem or project context for this change. Link the tracked issue through the pull request's **Development** field; do not add a `Closes #...` line here.

## Summary

Describe the MongoDB adapter changes and any migration behavior or support-boundary impact.

## Validation

List the checks run and their results. Include relevant Node.js, MongoDB Server, and driver versions for integration checks. Do not claim matrix coverage that was not run.

- [ ] `npm run build`
- [ ] `npm run typecheck`
- [ ] `npm run lint`
- [ ] `npm test` (includes isolated MongoDB integration tests; requires Docker Compose)
- [ ] `npm run test:coverage` or `npm run test:coverage:strict`
- [ ] `npm run docs:check` (when documentation changes)

## Checklist

- [ ] Tests cover changed behavior where applicable and use only disposable test databases.
- [ ] No production credentials, connection strings, or sensitive data are included.
- [ ] Documentation and examples match the current MongoDB adapter API and support matrix.
- [ ] The related issue is linked through GitHub's **Development** field.
- [ ] Commit subjects follow `#<issue number>: <imperative title>` when issue-scoped.
