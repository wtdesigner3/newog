/**
 * 2-Tier Header Navigation based on client requirements:
 * Top-level: Domestic AC, Light Commercial AC, About Us, Blogs, FAQs, Contact
 * Shared between Server Components (layout.jsx) and Client Components (DesktopNavigation / MobileNavigation).
 */
export const PUBLIC_NAV_ITEMS = [
  { label: "Home", href: "/" },
  {
    label: "Domestic AC",
    slug: "domestic-ac",
    href: "#",
    children: [
      {
        label: "Window AC",
        href: "/products/domestic-ac/window-ac",
      },
      {
        label: "Split Hi-Wall Air Conditioner",
        href: "/products/domestic-ac/split-ac",
      },
    ],
  },
  {
    label: "Light Commercial AC",
    slug: "light-commercial-ac",
    href: "#",
    children: [
      {
        label: "Four Way Cassette AC",
        href: "/products/light-commercial-ac/four-way-cassette-ac",
      },
      {
        label: "Ductable AC",
        href: "/products/light-commercial-ac/ductable-ac",
      },
      {
        label: "One-Way Cassette AC",
        href: "/products/light-commercial-ac/one-way-cassette-ac",
      },
      {
        label: "Floor Standing (Tower) AC",
        href: "/products/light-commercial-ac/floor-standing-ac",
      },
      {
        label: "Survivor AC",
        href: "/products/light-commercial-ac/survivor-ac",
      },
    ],
  },
  { label: "About Us", href: "/about-us" },
  { label: "Blogs", href: "/blogs" },
  { label: "FAQs", href: "/faq" },
  { label: "Contact", href: "/contact" },
];
