export const SITE_NAME = "Repset" as const;

export const PRIMARY_SLOGAN = "One more rep." as const;

export const SECONDARY_PHRASE = "Do it again." as const;

export const FEEDBACK_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLScXKEEJ2dpgXgK80TO40_UqXYEN6jlVDAQGhaDqu6DvUiMkmw/viewform" as const;

export const TRADEMARK_DISCLAIMER =
  "SAT® is a registered trademark of the College Board. Bluebook™ is a trademark of the College Board. Repset is an independent product and is not affiliated with, endorsed by, or sponsored by the College Board." as const;

export const COMPLEMENT_STATEMENT =
  "Repset is designed to complement official Bluebook practice, not replace it." as const;

/**
 * The live address, with no trailing slash, e.g. "https://repset.app". Leave empty until the site has one:
 * the build then skips what needs a full address (sitemap.xml and the link-preview image).
 */
export const SITE_URL = "https://getrepset.netlify.app" as const;
