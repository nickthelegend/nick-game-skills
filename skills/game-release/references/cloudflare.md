# Cloudflare game deployment

Use the project's Wrangler version. Check the active account with `npx wrangler whoami` and compare the project name, environment, production branch and domain against the requested target. Retain the last working production version ID or deployment and a tested local archive. A new project may have no recovery version.

If CI already manages the release, use its existing path. Avoid uploading twice. If a command times out, check deployment history before retrying. Replace the uppercase names in the examples with verified values.

## Workers Static Assets

For a static-only Worker, set `assets.directory` in the existing Wrangler configuration to the built folder, for example `"./dist"`. Keep the configured Worker name and compatibility date. Check the existing routes, bindings, build hooks and environment before using it. Treat a Worker with server logic as a combined release. [Static Assets setup](https://developers.cloudflare.com/workers/static-assets/get-started/)

```sh
npx wrangler deploy --dry-run
```

A dry run checks the packaging. Review which directory and Worker it resolves to, then use `npx wrangler deploy` for the authorized rollout. Pass the same `--env ENVIRONMENT` on both commands for a named environment. For a preview-only request use the project's established preview process or an authorized staging environment. [Wrangler deploy options](https://developers.cloudflare.com/workers/wrangler/commands/workers/)

## Existing Pages project

Check the configured production branch and [upload limits](https://developers.cloudflare.com/pages/get-started/direct-upload/). For a preview, select an allowed nonproduction branch. For an authorized production release use the actual production branch. [Pages commands](https://developers.cloudflare.com/workers/wrangler/commands/pages/)

```sh
npx wrangler pages deployment list --project-name PROJECT
npx wrangler pages deploy dist --project-name PROJECT --branch BRANCH
```

## Verify and recover

Record the returned deployment URL and ID. In a fresh session, confirm the intended revision loads at the correct path and repeat the [game checks](../SKILL.md#test-what-a-player-will-receive). Check the custom domain separately. A wrong project, missing chunk or broken save migration warrants stopping promotion.

- **Workers.** For an approved rollback, use `npx wrangler rollback VERSION_ID` in the same project and environment. This replaces the traffic split with the selected version at 100%. Check binding and save compatibility. Data migrations require their own recovery plan. [Workers rollback](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)
- **Pages.** In Workers & Pages, open the project’s Deployments list. Select the previous successful production deployment and choose **Rollback to this deployment**. Preview builds are ineligible. [Pages rollback](https://developers.cloudflare.com/pages/configuration/rollbacks/)

After recovery, verify the live revision, load a saved game and check late asset requests from a previously open tab. Report any failure and whether production changed.
