/** The templates shown in the gallery (templates.html) and the viewer (template.html). */
const templateCollection = [
        {
          id: 1,
          title: "Animated Navigation Bar",
          description:
            "A sleek navigation bar with smooth hover animations and dropdown effects.",
          category: "navbar",
          icon: "fas fa-bars",
          link: "templates/navbar.html",
        },
        {
          id: 2,
          title: "Contact Us Template",
          description:
            "A responsive contact form with animated inputs and validation.",
          category: "form",
          icon: "fas fa-envelope",
          link: "templates/contact.html",
        },
        {
          id: 3,
          title: "Coming Soon Landing Page",
          description:
            "An engaging coming soon page with countdown timer and newsletter signup.",
          category: "landing",
          icon: "fas fa-hourglass-half",
          link: "templates/Coming_Soon_Landing_Page.html",
        },
        {
          id: 4,
          title: "Animated Button Collection",
          description:
            "A variety of creative button animations for different interactions.",
          category: "button",
          icon: "fas fa-hand-pointer",
          link: "templates/animated-btn.html",
        },
        {
          id: 5,
          title: "Product Card Showcase",
          description:
            "Interactive product cards with hover effects and quick view options.",
          category: "card",
          icon: "fas fa-shopping-cart",
          link: "templates/card_hover.html",
        },
        {
          id: 6,
          title: "Login/Signup Form",
          description:
            "Beautiful authentication forms with smooth transitions between states.",
          category: "form",
          icon: "fas fa-user",
          link: "templates/LoginFormGlassMorphism.html",
        },
        {
          id: 7,
          title: "Pricing Table",
          description:
            "Animated pricing tables with hover effects and selection animations.",
          category: "card",
          icon: "fas fa-tags",
          link: "templates/price_plan.html",
        },
        {
          id: 8,
          title: "Testimonial Slider",
          description:
            "A responsive testimonial slider with smooth transitions.",
          category: "other",
          icon: "fas fa-comments",
          link: "templates/Testinomials_Sliders.html",
        },
        {
          id: 9,
          title: "Hero Section",
          description:
            "An eye-catching hero section with animated text and call-to-action.",
          category: "landing",
          icon: "fas fa-star",
          link: "templates/hero.html",
        },
        {
          id: 10,
          title: "FAQ Accordion",
          description:
            "An animated FAQ section with smooth expand/collapse transitions.",
          category: "other",
          icon: "fas fa-question-circle",
          link: "templates/faq_acc.html",
        },
        {
          id: 11,
          title: "Image Gallery",
          description:
            "A responsive image gallery with lightbox and hover effects.",
          category: "other",
          icon: "fas fa-images",
          link: "templates/carousel.html",
        },
        {
          id: 12,
          title: "Progress Bars",
          description:
            "Animated progress bars with different styles and loading effects.",
          category: "other",
          icon: "fas fa-chart-bar",
          link: "templates/Progress_Bar.html",
        },
        {
          id: 13,
          title: "404 Page",
          description: "A responsive 404 error page template for websites.",
          category: "other",
          icon: "fas fa-exclamation-triangle",
          link: "templates/404.html",
        },
        {
          id: 14,
          title: "CSS Snippet Generator",
          description: "Generate code for custom CSS styling",
          category: "other",
          icon: "fas fa-hand-pointer",
          link: "generator.html",
        },
        {
          id: 15,
          title: "Pomodoro Timer",
          description: "Your all in one Stopwatch.",
          category: "other",
          icon: "fas fa-hourglass-half",
          link: "pomodoro.html",
        },
        {
          id: 16,
          title: "Quote Generator",
          description: "Daily dose of motivation.",
          category: "other",
          icon: "fas fa-comments",
          link: "templates/quotes.html",
        }
      ];

const CATEGORY_LABELS = {
  navbar: "Navigation",
  button: "Buttons",
  card: "Cards",
  form: "Forms",
  landing: "Landing pages",
  other: "Other"
};

/** Relative to pages/. Demos open in the viewer; the generator and the timer are pages of their own. */
function templateUrl(t) {
  const demo = t.link.match(/^templates\/([\w-]+)\.html$/);
  return demo ? "template.html?t=" + demo[1] : t.link;
}
