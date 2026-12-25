# State St Dough Luxx website

Sheila edits this website through a form-style editor, and orders are emailed to her.

- **GitHub** stores the site.
- **Netlify** puts it online and emails the orders.
- **Pages CMS** is the editor Sheila signs in to.

## Set it up

[Copy this site into your own account](https://app.netlify.com/start/deploy?repository=https://github.com/tianapeterson92/state-st-dough-luxx)

1. Make a GitHub account with the bakery's email.
2. Open the link above, sign up for Netlify with GitHub, and deploy.
3. In Netlify, open Forms and choose "Enable form detection". Add an email notification for form submissions.
4. In Domain management, add a domain. Turn on auto-renew and privacy protection.
5. Sign in to app.pagescms.org with GitHub and give it access to this repository.

`yourdomain.com/admin` opens the editor.

## Before orders are turned on

- [ ] Sheila has approved all wording, including the lines written in her voice.
- [ ] Each bake has its ingredients, allergens, sizes and prices.
- [ ] The county has answered about pizza dough and cinnamon rolls. Both are hidden until then.
- [ ] Ask the county if the labels posted on the website must show her home address. The field is blank for now because anyone could see it.
- [ ] Turn on "Take online orders" in the editor.
- [ ] Send a test order and check that the email arrives. Look in Junk too, and mark it as not junk.

A bake can only be ordered online once its ingredients and allergens are filled in.

## Good to know

- Each save republishes the site, usually within a couple of minutes.
- Netlify's free plan has a monthly allowance, and each publish uses some of it. At 15 of 300 credits per publish, that is under 20 saves a month once visits are counted. If the allowance runs out, the site pauses until the next month. Make several changes, then save once.
- To undo a change, open Deploys in Netlify, pick an earlier one and publish it.
- To see the site on a computer with Node installed, run `node build.mjs` and serve the `dist` folder.

The font is Libre Baskerville, under the SIL Open Font License.
