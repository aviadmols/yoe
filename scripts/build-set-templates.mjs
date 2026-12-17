// Builds the Yoé set product templates from the shared product copy blocks
// (Seven Sets Full Website Copy) and the sections already used on the serum / cream PDPs.
// Usage: node scripts/build-set-templates.mjs
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HEADER = `/*
 * ------------------------------------------------------------
 * IMPORTANT: The contents of this file are auto-generated.
 *
 * This file may be updated by the Shopify admin theme editor
 * or related systems. Please exercise caution as any changes
 * made to this file may be overwritten.
 * ------------------------------------------------------------
 */
`;
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, "templates", f), "utf8").replace(/^\/\*[\s\S]*?\*\/\s*/, ""));
const clone = (o) => JSON.parse(JSON.stringify(o));
const esc = (s) => s.replace(/&/g, "&amp;");

// Desktop gallery per template: files uploaded once to Shopify Content > Files (see scripts/set-gallery.json,
// made from the designer's Drive folders). Mobile shows the product's own media, uploaded in the same order.
const GALLERY = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts", "set-gallery.json"), "utf8"));
const serumTpl = read("product.ympossible-serum.json");
const creamTpl = read("product.ympossible-cream-yc.json");

/* ---------- Part 1. Product blocks (copy doc, verbatim) ---------- */
const P = {
  serum: {
    title: "Ympossible Serum",
    benefits: ["Instantly blurs pores + fine lines", "Boosts renewal + collagen", "Visibly firms + lifts", "Smooths lines + wrinkles", "Refines texture", "Brightens + evens tone", "Reduces the look of dark spots", "Hydrates + strengthens the barrier", "Soothes + calms"],
    benefitsNote: "",
    full: "The lightweight texture and fast-absorbing, glowy finish of Ympossible Serum make it the first layer of any routine. Can be used day or night, suitable for all skin types including sensitive. Wear it as a makeup base or mix with foundation for healthy, radiant glass skin. For intensive renewal, use at night as a corrective treatment under Ympossible Cream or Ympossible Cream Light.",
    howto: "Apply 1 to 2 pumps to clean, dry skin on the face, neck, and décolletage. Use morning and evening before moisturizer. For best results, follow with Yoé Ympossible Cream or Ympossible Cream Light.",
    ingredients: "Water (Aqua/Eau), Glycerin, Oryza Sativa (Rice) Seed Water, Saccharomyces Ferment, Ethyl Macadamiate, Mannitol, Squalane, Niacinamide, Sodium Ascorbyl Phosphate, Tranexamic Acid, Hyaluronic Acid, Oligopeptide-1, Ferulic Acid, Tocopherol, Chlorella Vulgaris Extract, Porphyra Umbilicalis Extract, Terminalia Chebula Fruit Extract, Zanthoxylum Alatum Fruit Extract, Diosmin, Lactobacillus Ferment, Camelina Sativa Seed Oil, Helianthus Annuus (Sunflower) Seed Oil, Phosphatidylcholine, Lecithin, Pentylene Glycol, Propanediol, Lactic Acid, Malic Acid, Glyceryl Stearate, Cetyl Alcohol, Capryloyl Glycerin/Sebacic Acid Copolymer, Diheptyl Succinate, Sodium Stearoyl Glutamate, Sodium Acrylates Copolymer, Xanthan Gum, Cellulose, Decyl Glucoside, Citric Acid, Dipotassium Phosphate, Potassium Phosphate, Sodium Phytate, Sodium Chloride, Sodium Benzoate, Potassium Sorbate, Phenoxyethanol, Ethylhexylglycerin",
    short: "A potent treatment that instantly blurs the look of pores & lines, visibly lifts, firms & smooths wrinkles, and renews skin for a more even tone & radiant glow. Gentle enough for daily use on sensitive skin. Powered by RetiCode™, a next-generation bio-retinoid, and by SynerGenius®, our proprietary biotech complex, through advanced encapsulation technology that delivers actives deeper for visible results.",
    url: "shopify://products/ympossible-serum",
  },
  cream: {
    title: "Ympossible Cream",
    benefits: ["Instant hydration increased by up to 61.4% immediately upon application.", "Forehead wrinkle depth reduced by up to 66.7% in only 4 weeks.", "Under-eye wrinkle depth reduced by up to 66.7% in only 4 weeks.", "Frown wrinkle depth reduced by up to 50.0% in only 4 weeks.", "Jawline firmness improved by up to 66.7% in 4 weeks.", "Skin barrier function (TEWL) improved by up to 65.7% in only 4 weeks.", "Dark spot intensity reduced by up to 9.5% in 8 weeks."],
    benefitsNote: "In an instrumental and clinical evaluation of 22 to 23 subjects after 4 and 8 weeks of twice-daily use. Individual results may vary.",
    full: "The velvet texture and satin finish of the Ympossible Cream makes it perfect for use under makeup. Can be used day or night, suitable for dry climates and normal-to-dry complexions. For a more intensive treatment, apply a generous layer of Ympossible Cream to parched or stressed skin as an overnight mask, and wake up refreshed and glowing.",
    howto: "Apply to cleansed, dry skin on the face, neck, and décolletage. Use morning and evening, or as a smooth base before makeup. For intensive repair, apply a generous layer as an overnight treatment. Suitable for all skin types, including sensitive skin.",
    ingredients: "Water, Caprylic/Capric Triglyceride, Squalane, Hydrogenated Jojoba Oil, Dimethicone, Cetearyl Alcohol, Propanediol, Oryza Sativa (Rice) Seed Water, Cetearyl Olivate, Tranexamic Acid, Niacinamide, Oligopeptide-1, Diosmin, Ceramide NP, Hyaluronic Acid, Panthenol, Tocopherol, Ergothioneine, Beta-Sitosterol, Sodium Ascorbyl Phosphate, Saccharomyces Ferment, Lactobacillus Ferment, Porphyra Umbilicalis (Red Algae) Extract, Terminalia Chebula Fruit Extract, Zanthoxylum Alatum Fruit Extract, Helianthus Annuus (Sunflower) Seed Oil, Glycerin, Mannitol, Phosphatidylcholine, Pentylene Glycol, Sodium Chloride, Xanthan Gum, Decyl Glucoside, Cetyl Alcohol, Citric Acid, Sodium Benzoate, Sodium Phytate, Sodium Stearoyl Glutamate, Behenyl Alcohol, Sorbitan Olivate, Polyglyceryl-3 Stearate, Potassium Sorbate, Potassium Phosphate, Dipotassium Phosphate, Phenoxyethanol",
    short: "This clinically tested rich cream hydrates skin, targets the appearance of forehead, under-eye and frown wrinkles, improves jawline firmness, and reduces the appearance of dark spots. A rich, velvety texture with a soft satin finish. Powered by SynerGenius®, our proprietary biotech complex.",
    url: "shopify://products/ympossible-cream",
  },
  light: {
    title: "Ympossible Cream Light",
    benefits: ["Immediate hydration boost by up to 127.8% upon application.", "Hydration increased by up to 155.7% in only 4 weeks.", "Fine lines and wrinkles reduced by up to 62.8% in 8 weeks.", "Forehead wrinkle depth reduced by up to 66.7% in only 4 weeks.", "Cheek firmness improved by up to 50.0% in 8 weeks.", "Jawline definition improved by up to 66.7% in 8 weeks."],
    benefitsNote: "In an instrumental and clinical evaluation of 27 to 28 subjects after 4 and 8 weeks of twice-daily use. Individual results may vary.",
    full: "Can be used day or night, suitable for hot and humid climates, and normal-to-oily complexions, Ympossible Cream Light absorbs instantly, creating a healthy radiance. It may be applied under makeup, mixed with foundation, or on top of makeup for an enhanced glow.",
    howto: "Apply to cleansed, dry skin on the face, neck, and décolletage. Use morning and evening. Wear under or over makeup, or mix with foundation for a radiant finish.",
    ingredients: "Water, Caprylic/Capric Triglyceride, Squalane, Dimethicone, Propanediol, Hydrogenated Jojoba Oil, Cetearyl Alcohol, Oryza Sativa (Rice) Seed Water, Cetearyl Olivate, Oligopeptide-1, Diosmin, Squalene, Ceramide NP, Hyaluronic Acid, Panthenol, Tocopherol, Beta-Sitosterol, Sodium Ascorbyl Phosphate, Saccharomyces Ferment, Lactobacillus Ferment, Terminalia Chebula Fruit Extract, Porphyra Umbilicalis (Red Algae) Extract, Zanthoxylum Alatum Fruit Extract, Helianthus Annuus (Sunflower) Seed Oil, Glycerin, Mannitol, Phosphatidylcholine, Pentylene Glycol, Sodium Chloride, Xanthan Gum, Decyl Glucoside, Cetyl Alcohol, Citric Acid, Sodium Benzoate, Sodium Phytate, Sodium Stearoyl Glutamate, Behenyl Alcohol, Sorbitan Olivate, Polyglyceryl-3 Stearate, Potassium Sorbate, Potassium Phosphate, Dipotassium Phosphate, Phenoxyethanol",
    short: "This clinically tested lightweight cream instantly hydrates and helps smooth the appearance of fine lines and wrinkles. A light, airy texture with a dewy finish. Powered by SynerGenius®, our proprietary biotech complex.",
    url: "shopify://products/ympossible-cream-light",
  },
};

// Titled section per product, formatted like the live Discovery Duo accordions
const titled = (p) => `<h4><span style="text-decoration:underline"><strong>${p.title}:</strong></span></h4>`;
const benefitsHtml = (keys) => keys.map((k) => titled(P[k]) + "<ul>" + P[k].benefits.map((b) => `<li>${esc(b)}</li>`).join("") + "</ul>" + (P[k].benefitsNote ? `<p><em>${P[k].benefitsNote}</em></p>` : "")).join("");
const fullHtml = (keys, intro) => (intro ? `<p>${esc(intro)}</p>` : "") + keys.map((k) => (keys.length > 1 || intro ? titled(P[k]) : "") + `<p>${esc(P[k].full)}</p>`).join("");
const howHtml = (keys) => keys.map((k) => (keys.length > 1 ? titled(P[k]) : "") + `<p>${esc(P[k].howto)}</p>`).join("");
const ingredientsHtml = (keys) => keys.map((k) => `<p><strong>${P[k].title}</strong></p><p>${esc(P[k].ingredients)}</p>`).join("");

/* ---------- Shared sections ---------- */
function mainSection(o) {
  const m = clone(creamTpl.sections.main);
  m.settings = {
    enable_sticky_info: true,
    media_size: "medium",
    constrain_to_viewport: false,
    media_fit: "cover",
    gallery_layout: "thumbnail_slider",
    media_position: "left",
    image_zoom: "none",
    mobile_thumbnails: "hide",
    hide_variants: true,
    enable_video_looping: true,
    padding_top: 0,
    padding_bottom: 12,
    set_layout: true,
    title_override: o.title,
    title_subline: o.subline,
    description_override: `<h3>${esc(o.tagline)}</h3><p>${esc(o.short)}</p>`,
    // Sets without hero artwork yet leave these empty: the hero then shows the product's own images
    mobile_lead_image_asset: o.heroMobile || "",
    custom_background_asset: o.heroDesktop || "",
    hero_theme: o.dark ? "dark" : "light",
    hero_dark_background: o.darkBg || "#3a0108",
  };
  // No icons given: the snippet's default row, as on the cream PDPs (firms, hydrates, smooths, brightens)
  m.blocks.benefit_icons_pdp.settings.custom_liquid = o.icons ? `{% render 'pdp-benefit-icons', icons: '${o.icons}' %}` : `{% render 'pdp-benefit-icons' %}`;
  m.blocks.collapsible_tab_mKjhEM.settings.content = benefitsHtml(o.keys);
  m.blocks.collapsible_tab_6RpJQj.settings.content = fullHtml(o.keys, o.fullIntro);
  m.blocks.collapsible_tab_WUPyXz.settings.content = howHtml(o.keys);
  // One-time purchase only: no subscription benefits / selling-plan options on set listings
  m.blocks.buy_buttons = { type: "buy_buttons", settings: { show_dynamic_checkout: false, show_gift_card_recipient: false } };
  m.blocks.icon_with_text_9jXtWM = clone(serumTpl.sections.main.blocks.icon_with_text_9jXtWM);
  m.blocks.icon_with_text_9jXtWM.settings.heading_2 = 'leap bunny certified'; // label as in the Figma set frames
  // Serum-only page: no EWG Verified badge (review: the page must not imply the Serum is EWG Verified)
  if (o.noEwg) m.blocks.icon_with_text_9jXtWM.settings.heading_1 = "";
  delete m.blocks.text_cT8XEa;
  m.block_order = m.block_order.filter((b) => b !== "text_cT8XEa");
  return m;
}

function includedSection(items) {
  const blocks = {};
  const order = [];
  items.forEach((it, i) => {
    const id = `item_${i + 1}`;
    order.push(id);
    blocks[id] = { type: "item", settings: { image_asset: it.image, name: it.name, size: it.size || "30ML/1.0 FL.OZ", text: `<p>${esc(P[it.key].short)}</p>`, link: P[it.key].url, link_label: "Explore More" } };
  });
  return { type: "set-whats-included", blocks, block_order: order, settings: { heading: "What’s included" } };
}

function synergeniusSection(keys) {
  const s = clone(serumTpl.sections.synergenius);
  s.settings.ingredients_list = ingredientsHtml(keys);
  s.settings.cta_product = "";
  // Figma set frames: an "Advanced Encapsulation" card sits beside the table instead of the red photo panel
  Object.assign(s.settings, {
    pdp_side_mode: "encapsulation",
    enc_title: "Advanced Encapsulation",
    enc_body: "Advanced encapsulation technology gradually and precisely releases potent actives beyond the surface of the skin. Protecting ingredients at peak potency, maximizing efficacy, and minimizing irritation.",
    enc_diagram_desktop: "set-encapsulation-diagram-desktop.png",
    enc_diagram_mobile: "set-encapsulation-mobile.png",
    enc_feature_label: "Feature",
    enc_benefit_label: "Benefit",
  });
  const features = {
    // line breaks as in the Figma table (the section keeps them with newline_to_br)
    mechanism_1: ["Shields actives\nfrom oxidation", "Maximum ingredient efficacy. No\nsurface degradation."],
    mechanism_2: ["Time-controlled\nrelease", "Sustained delivery\nfor deeper, longer-lasting results"],
    mechanism_3: ["Targeted\ndelivery", "Delivered precisely where skin visibly\ntransforms."],
    mechanism_4: ["Minimizes\nirritation", "High performance yet gentle, suitable for all skin\ntypes including sensitive and reactive skin."],
  };
  for (const [id, [feature, benefit]] of Object.entries(features)) Object.assign(s.blocks[id].settings, { feature, benefit });

  // Actives table: each formula's own list, as in the designer's numbered SynerGenius files
  // (09A Serum 14 actives, 09B Cream Light 12 actives, 10 Cream original formula). Sets with more
  // than one product show one tab per product, serum first.
  for (const id of Object.keys(s.blocks)) if (s.blocks[id].type === "active") delete s.blocks[id];
  s.block_order = s.block_order.filter((id) => s.blocks[id]);
  for (const k of keys) {
    for (const name of FORMULA_ACTIVES[k]) {
      const a = ACTIVES[name];
      const id = `active_${k}_${name.toLowerCase().replace(/[^a-z]+/g, "_")}`;
      s.blocks[id] = { type: "active", settings: { ...a.icon, formula: k, name, action: a.action, benefits: a.benefits } };
      s.block_order.push(id);
    }
  }
  s.settings.formula_tabs = keys.length > 1 ? keys.map((k) => `${k}:${P[k].title}`).join("|") : "";
  return s;
}

// Icons as on the live product pages (file names there do not match the active), new ones cut from the 09A file
const ACTIVES = {
  "Epidermal Growth Factor": { action: "Renew", benefits: "Visibly renewed, younger-looking", icon: { icon: "shopify://shop_images/desktop-vitamin-c.jpg" } },
  "Vitamin C": { action: "Firm", benefits: "Visibly firmer, lifted", icon: { icon: "shopify://shop_images/mobile-red-algae.jpg" } },
  "Hyaluronic Acid": { action: "Plump", benefits: "Plumped, hydrated at every depth", icon: { icon: "shopify://shop_images/desktop-hyaluronic-acid.jpg" } },
  "Tranexamic Acid": { action: "Brighten", benefits: "Dark spots visibly reduced, brighter complexion", icon: { icon: "shopify://shop_images/mobile-timut-pepper.jpg" } },
  Niacinamide: { action: "Refine", benefits: "Pores minimized, tone evened, barrier strengthened", icon: { icon: "shopify://shop_images/Protective_-_Niacinamide_1.png" } },
  "Ferulic Acid": { action: "Boost", benefits: "Provides antioxidant support", icon: { icon_asset: "set-active-ferulic-acid.jpg" } },
  Ceramides: { action: "Protect", benefits: "Fortified, strengthened, barrier restored", icon: { icon: "shopify://shop_images/mobile-chebula.jpg" } },
  Squalane: { action: "Nourish", benefits: "Deeply nourished, supple", icon: { icon: "shopify://shop_images/desktop-ceramides.jpg" } },
  "Camelina Seed Oil": { action: "Replenish", benefits: "Replenishes moisture", icon: { icon_asset: "set-active-camelina-seed-oil.jpg" } },
  Panthenol: { action: "Soothe", benefits: "Visibly soothed, restored", icon: { icon: "shopify://shop_images/desktop-diosmin.jpg" } },
  "Vitamin E": { action: "Fortify", benefits: "Protected against oxidative stress and free radicals", icon: { icon: "shopify://shop_images/Hyaluronic_Acid_75814034-5f69-4cdc-9549-d79a71920723.png" } },
  Chebula: { action: "Defend", benefits: "Defended against oxidative stress and environmental damage", icon: { icon: "shopify://shop_images/Vitamin_B.png" } },
  Diosmin: { action: "Calm", benefits: "Visibly calmer, less reactive", icon: { icon: "shopify://shop_images/desktop-tranexamic-acid.jpg" } },
  "Red Algae": { action: "Shield", benefits: "Shielded from pollution and UV stress", icon: { icon: "shopify://shop_images/desktop-nicotiana-benthamiana.jpg" } },
  "Timut Pepper": { action: "Radiance", benefits: "Visibly brighter, more even-toned", icon: { icon: "shopify://shop_images/Squalene_b0fc49c7-dffd-43f8-bd65-732fe5460a52.png" } },
  "Rice Water": { action: "Smooth", benefits: "Smoother, more luminous", icon: { icon: "shopify://shop_images/Hyaluronic_Acid_1.png" } },
};
const FORMULA_ACTIVES = {
  serum: ["Epidermal Growth Factor", "Vitamin C", "Hyaluronic Acid", "Tranexamic Acid", "Niacinamide", "Ferulic Acid", "Squalane", "Camelina Seed Oil", "Vitamin E", "Chebula", "Diosmin", "Red Algae", "Timut Pepper", "Rice Water"],
  cream: ["Epidermal Growth Factor", "Vitamin C", "Hyaluronic Acid", "Tranexamic Acid", "Niacinamide", "Ceramides", "Squalane", "Panthenol", "Vitamin E", "Chebula", "Diosmin", "Red Algae", "Timut Pepper", "Rice Water"],
  light: ["Epidermal Growth Factor", "Vitamin C", "Hyaluronic Acid", "Ceramides", "Squalane", "Panthenol", "Vitamin E", "Chebula", "Diosmin", "Red Algae", "Timut Pepper", "Rice Water"],
};

// "You might also like": the other six sets, in this order (the designer's frames start with Refill Reserve YC +
// the Collection). Card images are the designer's YMAL frames (Figma 89:3008 ... 89:3098), in theme assets.
const YMAL_SETS = [
  ["refill_reserve_yc", "The Refill Reserve", "Ympossible Cream + Refill", "/products/the-refill-reserve-ympossible-cream"],
  ["ympossible_collection", "The Ympossible Collection", "Ympossible Serum · Ympossible Cream · Ympossible Cream Light", "/products/the-ympossible-collection"],
  ["discovery_trio", "The Discovery Trio", "Ympossible Serum · Ympossible Cream · Ympossible Cream Light", "/products/the-discovery-trio"],
  ["renewal_duo", "The Renewal Duo", "Ympossible Serum · Ympossible Cream", "/products/the-renewal-duo"],
  ["renewal_duo_light", "The Renewal Duo Light", "Ympossible Serum · Ympossible Cream Light", "/products/the-renewal-duo-light"],
  ["refill_reserve_ycl", "The Refill Reserve", "Ympossible Cream Light + Refill", "/products/the-refill-reserve-ympossible-cream-light"],
  ["refill_reserve_ys", "The Refill Reserve", "Ympossible Serum + Refill", "/products/the-refill-reserve-ympossible-serum"],
];

function ymalSection(handle) {
  const card = (name, subtitle, image, url) => ({ type: "product", settings: { product_image_asset: image, show_cosmopolitan_icon: false, show_beauty_awards: false, show_snippets: false, show_snippets_right: false, show_snippets01: false, show_snippets01_right: false, product_name: name, product_subtitle: subtitle, product_url: url } });
  const sets = YMAL_SETS.filter(([, , , url]) => url !== `/products/${handle}`);
  if (sets.length !== YMAL_SETS.length - 1) throw new Error(`ymalSection: unknown handle ${handle}`);
  const blocks = {};
  for (const [id, name, subtitle, url] of sets) blocks[`set_${id}`] = card(name, subtitle, `set-card-${id.replace(/_/g, "-")}.jpg`, url);
  return {
    type: "Products_slide_Section",
    blocks,
    block_order: Object.keys(blocks),
    settings: { heading: "You might also like..", description: "" },
  };
}

function reviewsSection() {
  return {
    type: "apps",
    blocks: { okendo_reviews_widget_set: { type: "shopify://apps/okendo/blocks/reviews-widget/bb689e69-ea70-4661-8fb7-ad24a2e23c29", settings: { product: "{{product}}", widget_type: "reviews_widget" } } },
    block_order: ["okendo_reviews_widget_set"],
    settings: { include_margins: true },
  };
}

function template(o) {
  const sections = { main: mainSection(o) };
  const order = ["main"];
  // The four press quotes are about the creams: not on the Serum-only page (as on the Serum product page)
  if (o.keys.some((k) => k !== "serum")) {
    sections.press = clone(creamTpl.sections.press_mention_custom_tBb8eV);
    order.push("press");
  }
  Object.assign(sections, {
    whats_included: includedSection(o.items),
    synergenius: synergeniusSection(o.keys),
    sustainability: clone(serumTpl.sections.sustainability),
  });
  order.push("whats_included", "synergenius", "sustainability");
  if (o.twoColumn) {
    sections.two_column_images = clone(serumTpl.sections.two_column_images);
    order.push("two_column_images");
  }
  sections.you_might_also_like = {}; // filled per page below (needs the product handle)
  sections.reviews = reviewsSection();
  order.push("you_might_also_like", "reviews");
  return { sections, order };
}

const TEMPLATES = {
  // Figma: "Yoe - Sets Page Desktop / Mobile - The Refill Reserve" (set 7: Ympossible Serum + refill)
  "product.set-refill-reserve-ys.json": template({
    title: "The Refill Reserve",
    subline: "Ympossible Serum + Refill",
    tagline: "Advanced Multi-Corrective Bio-Renewal Concentrate. Refill Included.",
    short: "A potent treatment that instantly blurs the look of pores & lines, visibly lifts, firms & smooths wrinkles, and renews skin for a more even tone & radiant glow. Gentle enough for daily use on sensitive skin. Powered by RetiCode™, a next-generation bio-retinoid, and by SynerGenius®, our proprietary biotech complex, through advanced encapsulation technology that delivers actives deeper for visible results. Comes with a matching refill, ready for when your bottle is empty.",
    keys: ["serum"],
    noEwg: true,
    icons: "renews,firms,blurs,brightens",
    heroDesktop: "set-hero-refill-reserve-ys-desktop.jpg",
    heroMobile: "set-hero-refill-reserve-ys-mobile.jpg",
    items: [
      { key: "serum", name: "Ympossible Serum", image: "set-included-ys.jpg" },
      { key: "serum", name: "Ympossible Serum Refill", image: "set-included-ys-refill.jpg" },
    ],
    twoColumn: true,
  }),
  // Figma: "Yoe - Sets Page Desktop / Mobile - The Ympossible Collection" (set 2)
  "product.set-ympossible-collection.json": template({
    title: "The Ympossible Collection",
    subline: "<span>Ympossible Serum</span><span>Ympossible Cream</span><span>Ympossible Cream Light</span>",
    tagline: "Three Full-Size Hero Formulas, One Complete Routine.",
    short: "Ympossible Serum, powered by RetiCode™, a next-generation bio-retinoid, instantly blurs the look of pores & lines, visibly lifts, firms & smooths wrinkles. Follow with clinically tested Ympossible Cream for rich, velvety moisture and a soft satin finish, or Ympossible Cream Light for airy hydration and a dewy finish. Powered by SynerGenius®, our proprietary biotech complex, which delivers actives deeper for visible results.",
    keys: ["serum", "cream", "light"],
    fullIntro: "The complete Ympossible routine in full size.",
    icons: "renews,firms,blurs,brightens",
    heroDesktop: "set-hero-ympossible-collection-desktop.jpg",
    heroMobile: "set-hero-ympossible-collection-mobile.jpg",
    dark: true,
    darkBg: "#ab1d17",
    items: [
      { key: "serum", name: "Ympossible Serum", image: "set-included-ys.jpg" },
      { key: "cream", name: "Ympossible Cream", image: "set-included-yc.jpg" },
      { key: "light", name: "Ympossible Cream Light", image: "set-included-ycl.jpg" },
    ],
    twoColumn: false,
  }),
  // Set 1. No Figma frame yet: same layout, travel sizes, hero from the product images
  "product.set-discovery-trio.json": template({
    title: "The Discovery Trio",
    subline: "<span>Ympossible Serum</span><span>Ympossible Cream</span><span>Ympossible Cream Light</span>",
    tagline: "Three Hero Formulas, One Complete Routine. Travel-Size.",
    short: "Ympossible Serum, powered by RetiCode™, a next-generation bio-retinoid, instantly blurs the look of pores & lines, visibly lifts, firms & smooths wrinkles. Follow with clinically tested Ympossible Cream for rich, velvety moisture and a soft satin finish, or Ympossible Cream Light for airy hydration and a dewy finish. Powered by SynerGenius®, our proprietary biotech complex, which delivers actives deeper for visible results.",
    heroDesktop: "set-hero-discovery-trio-desktop.jpg",
    heroMobile: "set-hero-discovery-trio-mobile.jpg",
    keys: ["serum", "cream", "light"],
    fullIntro: "Three powerful skincare essentials, in an on-the-go format: Ympossible Serum, the lightweight, fast-absorbing first layer of any routine; the Ympossible Cream, a rich, deeply nourishing formula ideal for nighttime use; and Ympossible Cream Light, a weightless, dewy finish moisturizer perfect for daytime. Powered by the revolutionary SynerGenius® complex, together, they work to deliver a rejuvenated and radiant complexion.",
    icons: "renews,firms,blurs,brightens",
    items: [
      { key: "serum", name: "Ympossible Serum", image: "set-included-ys-mini.jpg", size: "8ML/0.27 FL.OZ" },
      { key: "cream", name: "Ympossible Cream", image: "set-included-yc-mini.jpg", size: "8ML/0.27 FL.OZ" },
      { key: "light", name: "Ympossible Cream Light", image: "set-included-ycl-mini.jpg", size: "8ML/0.27 FL.OZ" },
    ],
    twoColumn: false,
  }),
  // Set 3
  "product.set-renewal-duo.json": template({
    title: "The Renewal Duo",
    subline: "<span>Ympossible Serum</span><span>Ympossible Cream</span>",
    tagline: "Bio-Renewal Serum + Ultra-Rich, Advanced Repair Cream",
    short: "Ympossible Serum, powered by RetiCode™, a next-generation bio-retinoid, instantly blurs the look of pores & lines, visibly lifts, firms & smooths wrinkles, and renews skin for a more even tone & radiant glow. Follow with Ympossible Cream, the clinically tested rich cream that hydrates skin, targets the appearance of forehead, under-eye and frown wrinkles, improves jawline firmness, and reduces the appearance of dark spots. Powered by SynerGenius®, our proprietary biotech complex, which delivers actives deeper for visible results.",
    heroDesktop: "set-hero-renewal-duo-desktop.jpg",
    heroMobile: "set-hero-renewal-duo-mobile.jpg",
    keys: ["serum", "cream"],
    icons: "renews,firms,blurs,brightens",
    items: [
      { key: "serum", name: "Ympossible Serum", image: "set-included-ys.jpg" },
      { key: "cream", name: "Ympossible Cream", image: "set-included-yc.jpg" },
    ],
    twoColumn: false,
  }),
  // Set 4
  "product.set-renewal-duo-light.json": template({
    title: "The Renewal Duo Light",
    subline: "<span>Ympossible Serum</span><span>Ympossible Cream Light</span>",
    tagline: "Bio-Renewal Serum + Weightless, Radiant Hydration",
    short: "Ympossible Serum, powered by RetiCode™, a next-generation bio-retinoid, instantly blurs the look of pores & lines, visibly lifts, firms & smooths wrinkles, and renews skin for a more even tone & radiant glow. Follow with Ympossible Cream Light, the clinically tested lightweight cream that instantly hydrates and helps smooth the appearance of fine lines and wrinkles, with a light, airy texture and a dewy finish. Powered by SynerGenius®, our proprietary biotech complex, which delivers actives deeper for visible results.",
    heroDesktop: "set-hero-renewal-duo-light-desktop.jpg",
    heroMobile: "set-hero-renewal-duo-light-mobile.jpg",
    keys: ["serum", "light"],
    icons: "renews,firms,blurs,brightens",
    items: [
      { key: "serum", name: "Ympossible Serum", image: "set-included-ys.jpg" },
      { key: "light", name: "Ympossible Cream Light", image: "set-included-ycl.jpg" },
    ],
    twoColumn: false,
  }),
  // Set 5. How to: the refill steps are still to come from Hazel
  "product.set-refill-reserve-yc.json": template({
    title: "The Refill Reserve",
    subline: "Ympossible Cream + Refill",
    tagline: "Ultra-Rich, Age-Defying, Advanced Repair. Refill Included.",
    short: "This clinically tested rich cream hydrates skin, targets the appearance of forehead, under-eye and frown wrinkles, improves jawline firmness, and reduces the appearance of dark spots. A rich, velvety texture with a soft satin finish. Powered by SynerGenius®, our proprietary biotech complex. Comes with a matching refill, ready for when your bottle is empty.",
    heroDesktop: "set-hero-refill-reserve-yc-desktop.jpg",
    heroMobile: "set-hero-refill-reserve-yc-mobile.jpg",
    keys: ["cream"],
    icons: "",
    items: [
      { key: "cream", name: "Ympossible Cream", image: "set-included-yc.jpg" },
      { key: "cream", name: "Ympossible Cream Refill", image: "set-included-yc-refill.jpg" },
    ],
    twoColumn: false,
  }),
  // Set 6. How to: the refill steps are still to come from Hazel
  "product.set-refill-reserve-ycl.json": template({
    title: "The Refill Reserve",
    subline: "Ympossible Cream Light + Refill",
    tagline: "Weightless, Revitalizing, Radiant Hydration. Refill Included.",
    short: "This clinically tested lightweight cream instantly hydrates and helps smooth the appearance of fine lines and wrinkles. A light, airy texture with a dewy finish. Powered by SynerGenius®, our proprietary biotech complex. Comes with a matching refill, ready for when your bottle is empty.",
    heroDesktop: "set-hero-refill-reserve-ycl-desktop.jpg",
    heroMobile: "set-hero-refill-reserve-ycl-mobile.jpg",
    keys: ["light"],
    icons: "",
    items: [
      { key: "light", name: "Ympossible Cream Light", image: "set-included-ycl.jpg" },
      { key: "light", name: "Ympossible Cream Light Refill", image: "set-included-ycl-refill.jpg" },
    ],
    twoColumn: false,
  }),
};

for (const [file, data] of Object.entries(TEMPLATES)) {
  const desktop = GALLERY[file]?.desktop || [];
  if (desktop.length > 15) throw new Error(`${file}: ${desktop.length} desktop images, the gallery has 15 slots`);
  desktop.forEach((img, i) => (data.sections.main.settings[`desktop_gallery_image_${i + 1}`] = `shopify://shop_images/${img}`));
  data.sections.you_might_also_like = ymalSection(GALLERY[file].handle);
  fs.writeFileSync(path.join(ROOT, "templates", file), HEADER + JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log("wrote", file);
}
