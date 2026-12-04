# Release runbook: public Vercel link

Owner and first responder: Tomasz Jeznach (access to the GitHub fork `jeznachtomek-stack/doroboty-ai` and the Vercel project). Audience: AIPH3 participants and instructors, a few dozen people. Plan: Vercel Hobby, budget 0 zł. Impact of an outage: low (course prototype, fictional data only, no backend, no login, no API keys).

The readiness audit and its evidence live in [production-readiness.html](production-readiness.html). This runbook is the agreed procedure, not proof that a deployment happened.

## 1. Release a version

1. Work on a branch (for Q4.1: `q4-1-production-readiness`, which contains P9 and the Miami design system). Run `./scripts/verify` (or the same checks in CI) before asking for review.
2. Push the branch to GitHub and open a pull request into `main`. CI (`.github/workflows/ci.yml`) runs the full gate, including browser journeys, on the pull request. Merge only when it is green.
3. Vercel project (first time only): import the GitHub fork, framework preset Vite, build command `npm run build`, output directory `dist`, production branch `main`. Environment variables (Production): `VITE_POSTHOG_KEY` (PostHog project API key, public by design) and `VITE_POSTHOG_HOST` (`https://eu.i.posthog.com`); they are read at build time, so redeploy after changing them. Without them the site works and sends no analytics. Node.js 24 comes from `engines.node` in package.json.
4. Merging into `main` creates the production deployment. The public link is the project's production domain (`<project>.vercel.app`). Do not share preview links: Vercel protects them with Vercel Authentication by default, so visitors would be asked to log in.
5. Note the deployment's commit SHA in Vercel (Deployments → the production entry). That SHA identifies the released version.

## 2. Five-minute check right after publishing

Use a private browser window (not logged in to Vercel), first on a computer, then on a phone.

1. The production link opens the DoRoboty.ai home page without any Vercel login screen, over HTTPS.
2. `#/oferty` lists offers; open one offer; company logos appear.
3. `#/auth/sign-in` → enter as Anna Kowalska → apply for an offer → the application appears under "Moje aplikacje".
4. Enter as Karolina (employer) → "Kandydaci" → open a candidate and move them to "Kolejny etap" → "Zobacz ofertę kolejnej rekrutacji" opens the P9 offer → "Rezerwuję i płacę zaliczkę" → confirm → the reservation confirmation appears (payment is simulated).
5. Reload the page: the changes are still there. `#/?debug=crash` shows the recovery screen ("Ta strona przestała działać"), not a blank page.
6. Analytics: PostHog → Activity → Live shows the `$pageview` and the `$autocapture` click from the production address within a minute.

Roll back (section 3) if the link asks for a login, the home page or offer list does not render, or step 3 or 4 cannot be completed. Cosmetic issues are fixed with a normal follow-up release.

## 3. Roll back to the previous version

1. Vercel → project → Deployments → the previous production deployment → menu (⋮) → Instant Rollback. On Hobby only the immediately previous production deployment is available. Rollback switches traffic without a rebuild.
2. Repeat the five-minute check on the production link.
3. Fix the problem on a branch and release again (section 1). The next production deployment re-enables automatic assignment of the production domain; if it does not, promote it in Vercel.

There is no server data, so a rollback cannot lose data. Each visitor's changes live in their own browser. If an older version cannot read a newer saved scenario, it says so and does not overwrite it.

For the very first release there is nothing to roll back to: fix forward, or temporarily remove the production domain in Vercel if the page must not be shown.

## 4. When something breaks

1. Confirm the problem on the production link in a private window, on a computer and a phone.
2. Ask the reporter for the view address and, if they can, the error log: Settings → add `?debug` to the address (`#/app/settings?debug`) → "Eksportuj dziennik błędów". The log contains no form text or scenario data.
3. If the app is unusable, roll back (section 3). Otherwise prepare a fix on a branch.
4. A visitor stuck with broken local data: "Pobierz moje dane" on the recovery screen keeps a copy; then Settings → "Resetuj scenariusz" or clear this site's data in the browser.
5. Tell course participants in the course channel what happened and when it is fixed.

Errors are not reported to the owner automatically yet: PostHog (Q4.3) collects usage only, with exception capture off. Until error reporting is agreed, problems reach the owner through participants.
