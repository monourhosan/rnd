# Launch checklist

- Confirm the legal name and Bangladesh positioning are suitable for public use.
- Review all proposed capabilities and sectors against the organization's actual capacity.
- Review editorials and explicitly illustrative scenarios; no completed project claims are made.
- Review contextual stock images and release limitations in IMAGE_CREDITS.md. Add owner-cleared fieldwork, health/education, or women-enterprise photos if needed.
- Review the Creative Commons footage and its credits in IMAGE_CREDITS.md. Replace it with your own fieldwork footage when you have consented material.
- Check the division populations in `src/content/divisions.ts` against the Bangladesh Bureau of Statistics report you prefer to cite.
- Provide a verified contact email and privacy contact; configure Resend only when sender and recipient are ready.
- Establish actual enquiry-retention and access practices. Review the privacy statement against deployment settings before public use.
- Configure host/provider spam protection. The application throttle is instance-local and is not a distributed abuse-prevention system.
- Run checks and inspect responsive pages after content edits.
- Create the owner's GitHub repository and push this local source using the owner's normal authenticated Git tooling. No remote is preconfigured.
- In Vercel, import the repository, choose Next.js and Node 24, and keep `npm run build` as the build command. No custom output directory is needed.
- The live Vercel deployment uses its own production domain for canonical URLs, the sitemap, share pictures and indexing. Preview and local copies request no indexing.
- Verify all routes, image optimization, sitemap, robots, share image, keyboard menu, 404, and actual configured delivery on the deployment.
- After adding a custom domain in Vercel, redeploy so these addresses change to it. If they do not, set `NEXT_PUBLIC_SITE_URL` to the custom address, without a trailing slash, and redeploy.

Local implementation and a successful production build do not themselves constitute a public deployment or a guarantee of legal or security compliance.
