function buildEmbeddingText(attributes) {
  return `
  Clothing item description:

  Type: ${attributes.type}
  Category: ${attributes.category}
  Primary color: ${attributes.primaryColor}
  Secondary color: ${attributes.secondaryColor || "none"}
  Pattern: ${attributes.pattern}
  Fit: ${attributes.fit}
  Style: ${Array.isArray(attributes.style) 
    ? attributes.style.join(", ") 
    : attributes.style}
  Season: ${Array.isArray(attributes.season)
    ? attributes.season.join(", ")
    : attributes.season}

  Fashion summary:
  A ${attributes.fit} ${attributes.primaryColor} 
  ${attributes.pattern} ${attributes.type}
  suitable for ${attributes.style}.
  `;
}

module.exports = buildEmbeddingText;