export function validateSocialLinks(value) {
  if (!Array.isArray(value)) {
    throw new Error(
      "Social links must be an array of { label, url } objects.",
    );
  }

  return value.map((link, index) => {
    if (
      !link ||
      typeof link.label !== "string" ||
      !link.label.trim() ||
      typeof link.url !== "string"
    ) {
      throw new Error(`Social link ${index + 1} must include a label and URL.`);
    }

    let url;
    try {
      url = new URL(link.url);
    } catch {
      throw new Error(`Social link ${index + 1} has an invalid URL.`);
    }

    if (!["http:", "https:"].includes(url.protocol)) {
      throw new Error(`Social link ${index + 1} must use HTTP or HTTPS.`);
    }

    return { label: link.label.trim(), url: url.toString() };
  });
}
