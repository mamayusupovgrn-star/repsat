export interface ReferenceItem {
  id: string;
  title: string;
  formulas: string[];
  caption?: string;
  altText: string;
  svgMarkup?: string;
}

export interface ReferenceSection {
  id: "2d-area-circumference" | "3d-volume" | "angle-circle-facts";
  title: string;
  items: ReferenceItem[];
}

export const MATH_REFERENCE_SECTIONS: readonly ReferenceSection[] = [
  {
    id: "2d-area-circumference",
    title: "2D Area & Circumference",
    items: [
      {
        id: "ref-circle",
        title: "Circle",
        formulas: ["$A = \\pi r^2$", "$C = 2\\pi r$"],
        caption: "Radius $r$ measured from center to boundary.",
        altText: "Diagram of a circle with labeled radius r from center to edge.",
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 96" width="120" height="96" role="presentation">
  <circle cx="60" cy="48" r="34" fill="#E6EDF8" stroke="#1B2264" stroke-width="1.5" />
  <circle cx="60" cy="48" r="2.5" fill="#1B2264" />
  <line x1="60" y1="48" x2="94" y2="48" stroke="#324DC7" stroke-width="1.5" />
  <text x="77" y="42" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="13" font-style="italic" fill="#202124">r</text>
</svg>`,
      },
      {
        id: "ref-rectangle",
        title: "Rectangle",
        formulas: ["$A = lw$"],
        caption: "Length $l$ and width $w$ at right angles.",
        altText: "Diagram of a rectangle with labeled length l along the bottom and width w on the right side.",
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 96" width="120" height="96" role="presentation">
  <rect x="20" y="22" width="72" height="48" fill="#E6EDF8" stroke="#1B2264" stroke-width="1.5" />
  <polyline points="20,62 28,62 28,70" fill="none" stroke="#324DC7" stroke-width="1.5" />
  <text x="56" y="84" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="13" font-style="italic" fill="#202124">l</text>
  <text x="102" y="50" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="13" font-style="italic" fill="#202124">w</text>
</svg>`,
      },
      {
        id: "ref-triangle",
        title: "Triangle",
        formulas: ["$A = \\frac{1}{2}bh$"],
        caption: "Height $h$ perpendicular to base $b$.",
        altText: "Diagram of a triangle showing horizontal base b and perpendicular dashed altitude height h.",
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 96" width="120" height="96" role="presentation">
  <polygon points="18,72 102,72 48,20" fill="#E6EDF8" stroke="#1B2264" stroke-width="1.5" stroke-linejoin="round" />
  <line x1="48" y1="20" x2="48" y2="72" stroke="#324DC7" stroke-width="1.5" stroke-dasharray="3 3" />
  <polyline points="48,64 56,64 56,72" fill="none" stroke="#324DC7" stroke-width="1.5" />
  <text x="60" y="86" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="13" font-style="italic" fill="#202124">b</text>
  <text x="40" y="50" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="13" font-style="italic" fill="#202124">h</text>
</svg>`,
      },
      {
        id: "ref-pythagorean",
        title: "Pythagorean Theorem",
        formulas: ["$a^2 + b^2 = c^2$"],
        caption: "For a right triangle with hypotenuse $c$.",
        altText: "Diagram of a right triangle with legs a and b meeting at a right angle and hypotenuse c.",
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 96" width="120" height="96" role="presentation">
  <polygon points="24,72 92,72 92,22" fill="#E6EDF8" stroke="#1B2264" stroke-width="1.5" stroke-linejoin="round" />
  <polyline points="84,72 84,64 92,64" fill="none" stroke="#324DC7" stroke-width="1.5" />
  <text x="58" y="86" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="13" font-style="italic" fill="#202124">b</text>
  <text x="102" y="50" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="13" font-style="italic" fill="#202124">a</text>
  <text x="52" y="42" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="13" font-style="italic" fill="#202124">c</text>
</svg>`,
      },
      {
        id: "ref-special-30-60-90",
        title: "30°-60°-90° Triangle",
        formulas: ["Sides: $x,\\; x\\sqrt{3},\\; 2x$"],
        caption: "Opposite $30^\\circ$, $60^\\circ$, and $90^\\circ$ respectively.",
        altText: "Diagram of a 30-60-90 right triangle with legs x and x root 3 and hypotenuse 2x.",
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 132 100" width="132" height="100" role="presentation">
  <polygon points="18,74 104,74 104,22" fill="#E6EDF8" stroke="#1B2264" stroke-width="1.5" stroke-linejoin="round" />
  <polyline points="96,74 96,66 104,66" fill="none" stroke="#324DC7" stroke-width="1.5" />
  <text x="36" y="69" font-family="Public Sans Variable, sans-serif" font-size="10" fill="#324DC7">30°</text>
  <text x="86" y="42" font-family="Public Sans Variable, sans-serif" font-size="10" fill="#324DC7">60°</text>
  <text x="61" y="89" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="12" fill="#202124">x√3</text>
  <text x="115" y="52" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="12" font-style="italic" fill="#202124">x</text>
  <text x="54" y="41" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="12" fill="#202124">2x</text>
</svg>`,
      },
      {
        id: "ref-special-45-45-90",
        title: "45°-45°-90° Triangle",
        formulas: ["Sides: $s,\\; s,\\; s\\sqrt{2}$"],
        caption: "Isosceles right triangle with equal legs $s$.",
        altText: "Diagram of a 45-45-90 right triangle with equal legs s and hypotenuse s root 2.",
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 132 100" width="132" height="100" role="presentation">
  <polygon points="30,76 90,76 90,18" fill="#E6EDF8" stroke="#1B2264" stroke-width="1.5" stroke-linejoin="round" />
  <polyline points="82,76 82,68 90,68" fill="none" stroke="#324DC7" stroke-width="1.5" />
  <text x="42" y="71" font-family="Public Sans Variable, sans-serif" font-size="10" fill="#324DC7">45°</text>
  <text x="72" y="42" font-family="Public Sans Variable, sans-serif" font-size="10" fill="#324DC7">45°</text>
  <text x="60" y="91" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="12" font-style="italic" fill="#202124">s</text>
  <text x="100" y="50" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="12" font-style="italic" fill="#202124">s</text>
  <text x="49" y="40" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="12" fill="#202124">s√2</text>
</svg>`,
      },
    ],
  },
  {
    id: "3d-volume",
    title: "3D Volume",
    items: [
      {
        id: "ref-rect-prism",
        title: "Rectangular Prism",
        formulas: ["$V = lwh$"],
        altText: "Diagram of a rectangular prism with length l, width w, and height h.",
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 96" width="120" height="96" role="presentation">
  <rect x="20" y="34" width="60" height="42" fill="#E6EDF8" stroke="#1B2264" stroke-width="1.5" />
  <polygon points="20,34 38,20 98,20 80,34" fill="#E6EDF8" stroke="#1B2264" stroke-width="1.5" stroke-linejoin="round" />
  <polygon points="80,34 98,20 98,62 80,76" fill="#E6EDF8" stroke="#1B2264" stroke-width="1.5" stroke-linejoin="round" />
  <line x1="38" y1="20" x2="38" y2="62" stroke="#324DC7" stroke-width="1.2" stroke-dasharray="3 3" />
  <line x1="20" y1="76" x2="38" y2="62" stroke="#324DC7" stroke-width="1.2" stroke-dasharray="3 3" />
  <line x1="38" y1="62" x2="98" y2="62" stroke="#324DC7" stroke-width="1.2" stroke-dasharray="3 3" />
  <text x="50" y="89" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="12" font-style="italic" fill="#202124">l</text>
  <text x="95" y="75" font-family="STIX Two Text, Georgia, serif" font-size="12" font-style="italic" fill="#202124">w</text>
  <text x="106" y="45" font-family="STIX Two Text, Georgia, serif" font-size="12" font-style="italic" fill="#202124">h</text>
</svg>`,
      },
      {
        id: "ref-cylinder",
        title: "Right Circular Cylinder",
        formulas: ["$V = \\pi r^2 h$"],
        altText: "Diagram of a right circular cylinder with top radius r and height h.",
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 96" width="120" height="96" role="presentation">
  <path d="M 32 24 L 32 72 A 28 10 0 0 0 88 72 L 88 24 Z" fill="#E6EDF8" stroke="#1B2264" stroke-width="1.5" />
  <ellipse cx="60" cy="24" rx="28" ry="10" fill="#FFFFFF" stroke="#1B2264" stroke-width="1.5" />
  <line x1="60" y1="24" x2="88" y2="24" stroke="#324DC7" stroke-width="1.5" />
  <text x="74" y="20" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="12" font-style="italic" fill="#202124">r</text>
  <text x="98" y="52" font-family="STIX Two Text, Georgia, serif" font-size="12" font-style="italic" fill="#202124">h</text>
</svg>`,
      },
      {
        id: "ref-sphere",
        title: "Sphere",
        formulas: ["$V = \\frac{4}{3}\\pi r^3$"],
        altText: "Diagram of a sphere with radius r from center to surface.",
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 96" width="120" height="96" role="presentation">
  <circle cx="60" cy="48" r="32" fill="#E6EDF8" stroke="#1B2264" stroke-width="1.5" />
  <ellipse cx="60" cy="48" rx="32" ry="10" fill="none" stroke="#324DC7" stroke-width="1.2" stroke-dasharray="3 3" />
  <line x1="60" y1="48" x2="92" y2="48" stroke="#324DC7" stroke-width="1.5" />
  <text x="76" y="43" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="12" font-style="italic" fill="#202124">r</text>
</svg>`,
      },
      {
        id: "ref-cone",
        title: "Right Circular Cone",
        formulas: ["$V = \\frac{1}{3}\\pi r^2 h$"],
        altText: "Diagram of a right circular cone with base radius r and vertical height h.",
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 96" width="120" height="96" role="presentation">
  <ellipse cx="60" cy="72" rx="28" ry="9" fill="#E6EDF8" stroke="#1B2264" stroke-width="1.5" />
  <polygon points="32,72 60,16 88,72" fill="#E6EDF8" fill-opacity="0.7" stroke="#1B2264" stroke-width="1.5" stroke-linejoin="round" />
  <line x1="60" y1="16" x2="60" y2="72" stroke="#324DC7" stroke-width="1.5" stroke-dasharray="3 3" />
  <line x1="60" y1="72" x2="88" y2="72" stroke="#324DC7" stroke-width="1.5" />
  <text x="53" y="48" font-family="STIX Two Text, Georgia, serif" font-size="12" font-style="italic" fill="#202124">h</text>
  <text x="74" y="68" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="12" font-style="italic" fill="#202124">r</text>
</svg>`,
      },
      {
        id: "ref-pyramid",
        title: "Rectangular Pyramid",
        formulas: ["$V = \\frac{1}{3}lwh$"],
        altText: "Diagram of a rectangular pyramid with base dimensions l and w and height h.",
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 96" width="120" height="96" role="presentation">
  <polygon points="22,74 78,74 98,58 42,58" fill="#E6EDF8" stroke="#1B2264" stroke-width="1.5" stroke-linejoin="round" />
  <line x1="60" y1="16" x2="22" y2="74" stroke="#1B2264" stroke-width="1.5" />
  <line x1="60" y1="16" x2="78" y2="74" stroke="#1B2264" stroke-width="1.5" />
  <line x1="60" y1="16" x2="98" y2="58" stroke="#1B2264" stroke-width="1.5" />
  <line x1="60" y1="16" x2="42" y2="58" stroke="#324DC7" stroke-width="1.2" stroke-dasharray="3 3" />
  <line x1="60" y1="16" x2="60" y2="66" stroke="#324DC7" stroke-width="1.5" stroke-dasharray="3 3" />
  <text x="50" y="88" text-anchor="middle" font-family="STIX Two Text, Georgia, serif" font-size="12" font-style="italic" fill="#202124">l</text>
  <text x="94" y="72" font-family="STIX Two Text, Georgia, serif" font-size="12" font-style="italic" fill="#202124">w</text>
  <text x="67" y="43" font-family="STIX Two Text, Georgia, serif" font-size="12" font-style="italic" fill="#202124">h</text>
</svg>`,
      },
    ],
  },
  {
    id: "angle-circle-facts",
    title: "Angle & Circle Facts",
    items: [
      {
        id: "ref-circle-degrees",
        title: "Degrees in a Circle",
        formulas: ["$360^\\circ$"],
        caption: "The number of degrees of arc in a circle is 360.",
        altText: "Circle degree measure fact: 360 degrees in a full circle.",
      },
      {
        id: "ref-circle-radians",
        title: "Radians in a Circle",
        formulas: ["$2\\pi$ radians"],
        caption: "The number of radians of arc in a circle is $2\\pi$.",
        altText: "Circle radian measure fact: 2 pi radians in a full circle.",
      },
      {
        id: "ref-triangle-angles",
        title: "Angles in a Triangle",
        formulas: ["$180^\\circ$"],
        caption: "The sum of the measures in degrees of the angles of a triangle is 180.",
        altText: "Triangle angle sum fact: interior angles sum to 180 degrees.",
      },
    ],
  },
];
