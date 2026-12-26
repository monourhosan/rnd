# Design revision, December 2026

This replaces the November design. The owner asked for a full change of visuals, layout, user experience and animation, with ideas taken from strong research firms and with real video. Any people shown had to look like real people in Bangladesh.

## The idea

"Research that reflects reality" stands over real footage from Bangladesh, and every scene on the homepage comes with the research question it raises. The footage ends in a thin line in the blue and teal of the logo. On the homepage a navy band under it lists the four questions, and gold marks the one that is playing.

The first version mirrored the footage below a waterline as a field of dots. The owner found it unprofessional, so it was removed from every page.

## What we studied

| Site | What it does well | How it is used here |
| --- | --- | --- |
| [Dalberg](https://dalberg.com/) | Rotating real scenes behind a short statement | Homepage opening with four scenes, each asking a research question |
| [60 Decibels](https://60decibels.com/) | Leads with questions and draws data over people | Services led by the question each one answers; the example study starts with circles on real people |
| [Laterite](https://www.laterite.com/) | Maps and local context | Sampling map of the eight divisions |
| [Ipsos](https://www.ipsos.com/) | One featured item beside a list | Perspectives section |
| [Innovision](https://innovision-bd.com/) | Services and sectors that are easy to scan | Sector wall and service index |

No text, images, code, clients or results were copied from these sites.

## Main parts

- **Example study** (`study-journey.tsx`): one invented study followed from question to decision. It says on the page that the study and its numbers are invented.
- **Sampling map** (`sampling-map.tsx`): visitors plan a national survey and see interviews and margins of error for each division. The calculations are real and tested in `tests/sampling.test.mjs`.
- **Field trip map** (`field-route.tsx`): scrolling drives a team from Dhaka to Sylhet, Chattogram and the other divisions and home again, by road and river. At each stop two people hold an interview, that division's dots light up, and the count rises to 1,200. The map fills the screen with the whole country in view, and one small card for each stop floats over it. The surrounding land and sea carry no national borders. Both the text and the map say that the trip is an example. Route geometry is tested in `tests/route.test.mjs`.
- **Market research map** (`market-route.tsx`, on the Services page): the same kind of full-screen trip at district level. A van takes a team from Dhaka to Cumilla, Chattogram, Jashore, Bogura and Tangail to test an invented mango juice. Each visited district is shaded by its result, lighter for more buyers, with the percentage beside its name. The product and all numbers are invented, and both the text and the map say so. Both trips share one engine, `trip-map.tsx`.
- **Video** (`loop-video.tsx`): silent, with a still first. One pause button works across the site and the choice is remembered.
- **Type and colour**: Anek Bangla for headings and Hind Siliguri for text, so English and Bengali share one voice. Ink, teal and gold come from the logo.

## Rules to keep

- Motion follows scrolling and reverses with it. Nothing follows the cursor.
- Reduced motion and data saver switch video off by default.
- Scenarios stay labelled as examples. Footage stays labelled as not our fieldwork.
- No invented clients, results, staff or statistics.

## Earlier files

The AI-generated animated GIFs once kept in `GIF/` and `public/images/*-motion.*` were removed in this revision, with the owner's approval. They remain in the git history. The November screenshots in `docs/screenshots/` show the previous design.
