# Portfolio

The site at [www.abonline.live](https://www.abonline.live). Plain HTML, CSS and JavaScript, with no packages to install.

    node build.mjs     # writes the finished site to public/

| To change | Edit |
| --- | --- |
| A project, or its order | `content/projects.mjs` |
| Name, booking link, social links | `content/person.mjs` |
| Home page text | `site/index.html` |
| Project and About page layout | `build.mjs`, `site/styles/page.css` |
| The animated project scenes | `site/scripts/scenes.js` |
| The three app cards in the opening film | `film/` (drawn with the animation-studio engine) |

Adding a project to `content/projects.mjs` also adds it to the reel, the storyboard, the footer, the sitemap and the structured data. It needs a scene in `scenes.js` and a 1200 x 630 picture in `site/media/og/`.

Set `CONTACT_EMAIL` in the hosting settings to show email links. Without it they are left out.
