# Version picker on Render

Render's service checkout is shallow and has no `origin` remote. The historical picker deliberately requires complete history, so fetching from that checkout cannot build the archive.

`.github/workflows/render-versions.yml` checks out the full source history in GitHub Actions, runs the archive behavior tests and `npm run stage:versions`, then validates and publishes the runtime-only output to the dedicated `render-versions` branch. The source branch and existing Pages deployment stay separate. No GitHub credential is required in Render.

The stager currently requires a Pages `CNAME` input; the workflow creates it if absent and removes it from the generated Render artifact. Generated output excludes repository tooling, test files, environment files and Git metadata. The generated branch is replaced with an explicit force-with-lease, so successive builds do not retain another complete artifact in its Git history.

Render's `aepler-midio-versions` service uses branch `render-versions`, publish directory `_site`, and this build command:

```sh
mkdir -p _site && cp -R index.html history-worker.js engine versions src soundfonts _site/
```

Copying explicit runtime paths keeps the generated branch's `.git` directory outside the public site. The current deployment policy remains manual. After a successful GitHub history build, deploy the latest commit of the Render service to publish an updated archive. A workflow failure leaves the previous artifact branch untouched. The workflow can also be run manually from GitHub Actions.

The implementation branch `codex/render-version-build` is included in the workflow trigger for initial verification. Once merged, pushes to `main` build the archive. Documentation-only pushes do not rebuild it.
