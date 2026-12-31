import puppeteer from "puppeteer";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const CHROME_PATH =
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const ROUTES = [
  "/",
  "/portfolio",
  "/about",
  "/blog",
  "/contact",
  "/services/software-development",
  "/services/mobile-app-development",
  "/services/web-development",
  "/services/ui-ux-design",
  "/services/social-media-management",
  "/services/digital-marketing",
  "/portfolio/skilledproz-global-work-platform",
  "/portfolio/deusizi-sparkle-home-cleaning",
  "/portfolio/deusizi-sparkle-pro-app",
  "/portfolio/designers-definition-luxury-boutique",
  "/portfolio/sugar-cocktail-bar-digital-menu",
];

// Per-route metadata (title, description, OG tags)
const META = {
  "/": {
    title: "GesTechCom — Software & Web Development Company in Abuja, Nigeria",
    description:
      "Tech company in Abuja, Nigeria building software, mobile apps, and websites for Nigerian businesses.",
  },
  "/portfolio": {
    title: "Portfolio — Tech Projects in Abuja & Nigeria | GesTechCom",
    description:
      "Explore our portfolio of successful projects across web development, mobile apps, design, and digital marketing in Nigeria.",
  },
  "/about": {
    title: "About GesTechCom — Tech Company in Abuja, Nigeria",
    description:
      "Learn about GesTechCom, a technology company based in Abuja, Nigeria building software and digital products.",
  },
  "/blog": {
    title: "Blog — Tech Insights from Abuja, Nigeria | GesTechCom",
    description:
      "Articles on software development, mobile apps, and digital marketing in Nigeria.",
  },
  "/contact": {
    title: "Contact GesTechCom — Tech Company in Abuja, Nigeria",
    description:
      "Get in touch with GesTechCom in Abuja, Nigeria. Start your software, app, or web project today.",
  },
  "/services/software-development": {
    title: "Software Development Company in Abuja | GesTechCom",
    description:
      "Custom software development in Abuja, Nigeria. Enterprise solutions, APIs, and cloud-native apps.",
  },
  "/services/mobile-app-development": {
    title: "Mobile App Development in Abuja & Lagos | GesTechCom",
    description:
      "iOS and Android app development in Nigeria. React Native and native apps for Abuja and Lagos businesses.",
  },
  "/services/web-development": {
    title: "Web Development Company in Abuja | GesTechCom",
    description:
      "Professional website development in Abuja. E-commerce, corporate sites, and web apps for Nigerian brands.",
  },
  "/services/ui-ux-design": {
    title: "UI/UX Design Services in Abuja | GesTechCom",
    description:
      "User-centered UI/UX design for Nigerian businesses. Web and mobile app design from Abuja.",
  },
  "/services/social-media-management": {
    title: "Social Media Management in Abuja | GesTechCom",
    description:
      "Social media strategy and content management for Nigerian brands.",
  },
  "/services/digital-marketing": {
    title: "Digital Marketing Agency in Abuja | GesTechCom",
    description: "SEO, paid ads, and growth marketing for Nigerian businesses.",
  },
  "/portfolio/skilledproz-global-work-platform": {
    title: "SkilledProz — Global Work Platform | GesTechCom Portfolio",
    description:
      "Global work platform connecting hirers with verified skilled workers across 50+ countries and 29 currencies.",
  },
  "/portfolio/deusizi-sparkle-home-cleaning": {
    title: "Deusizi Sparkle — Home Cleaning Platform | GesTechCom Portfolio",
    description:
      "Professional home cleaning platform connecting Nigerian homes with vetted maids in Abuja and Lagos.",
  },
  "/portfolio/deusizi-sparkle-pro-app": {
    title: "Deusizi Sparkle Pro App | GesTechCom Portfolio",
    description:
      "Professional Android app for cleaners and home service pros on Deusizi Sparkle. Available on Google Play.",
  },
  "/portfolio/designers-definition-luxury-boutique": {
    title: "Designers Definition — Luxury Male Boutique Abuja | GesTechCom",
    description:
      "Luxury menswear boutique in Wuse 2, Abuja with nationwide delivery and 24/7 WhatsApp ordering.",
  },
  "/portfolio/sugar-cocktail-bar-digital-menu": {
    title: "Sugar Cocktail Bar — Digital Menu | GesTechCom Portfolio",
    description:
      "Modern digital cocktail menu for Sugar Cocktail Bar with QR scanning and sharing.",
  },
};

const DIST_DIR = path.resolve("dist");

async function run() {
  const server = spawn("npx", ["serve", "-s", DIST_DIR, "-l", "4173"], {
    stdio: "ignore",
    shell: true,
  });

  await new Promise((r) => setTimeout(r, 2500));

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: "new",
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  for (const route of ROUTES) {
    console.log(`⏳ Prerendering ${route}`);
    try {
      await page.goto(`http://localhost:4173${route}`, {
        waitUntil: "networkidle0",
        timeout: 30000,
      });

      // Wait for React root to have real content
      await page
        .waitForFunction(
          () => {
            const root = document.getElementById("root");
            return root && root.innerHTML.length > 200;
          },
          { timeout: 15000 },
        )
        .catch(() => {
          console.log(`   ⚠️  Content wait timed out, saving anyway`);
        });

      // Extra wait for async fetches to finish
      await new Promise((r) => setTimeout(r, 1200));

      // Inject route-specific meta tags
      const meta = META[route];
      if (meta) {
        await page.evaluate(
          (m) => {
            document.title = m.title;

            const setMeta = (selector, attr, value) => {
              let el = document.querySelector(selector);
              if (!el) {
                el = document.createElement("meta");
                if (attr === "name") {
                  el.setAttribute("name", value.name);
                } else {
                  el.setAttribute("property", value.name);
                }
                document.head.appendChild(el);
              }
              el.setAttribute("content", value.content);
            };

            setMeta('meta[name="description"]', "name", {
              name: "description",
              content: m.description,
            });
            setMeta('meta[property="og:title"]', "property", {
              name: "og:title",
              content: m.title,
            });
            setMeta('meta[property="og:description"]', "property", {
              name: "og:description",
              content: m.description,
            });
            setMeta('meta[property="og:url"]', "property", {
              name: "og:url",
              content: `https://gestechcom.com${m.route || ""}`,
            });
          },
          { ...meta, route },
        );
      }

      const html = await page.content();
      const outDir = path.join(DIST_DIR, route === "/" ? "" : route);
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, "index.html"), html);
      console.log(`✅ Wrote ${outDir}/index.html (${html.length} bytes)`);
    } catch (err) {
      console.error(`❌ Failed on ${route}:`, err.message);
    }
  }

  await browser.close();
  server.kill();

  // sitemap
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${ROUTES.map((r) => `  <url><loc>https://gestechcom.com${r}</loc></url>`).join(
  "\n",
)}
</urlset>`;
  fs.writeFileSync(path.join(DIST_DIR, "sitemap.xml"), sitemap);
  console.log("✅ Wrote sitemap.xml");

  // robots
  const robots = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /login
Disallow: /register
Disallow: /cart
Disallow: /checkout
Disallow: /orders
Disallow: /payment

User-agent: GPTBot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: PerplexityBot
Allow: /

Sitemap: https://gestechcom.com/sitemap.xml`;
  fs.writeFileSync(path.join(DIST_DIR, "robots.txt"), robots);
  console.log("✅ Wrote robots.txt");
}

run().catch((e) => {
  console.error("❌ Prerender failed:", e);
  process.exit(1);
});
