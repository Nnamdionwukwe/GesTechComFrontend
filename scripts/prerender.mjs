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

async function getBrowser() {
  // On Vercel / Linux CI, try serverless-compatible Chromium
  if (process.env.VERCEL) {
    try {
      const chromium = (await import("@sparticuz/chromium")).default;
      const puppeteerCore = await import("puppeteer-core");
      console.log("🌐 Using @sparticuz/chromium for Vercel");
      return await puppeteerCore.default.launch({
        args: [...chromium.args, "--no-sandbox", "--disable-setuid-sandbox"],
        executablePath: await chromium.executablePath(),
        headless: chromium.headless,
      });
    } catch (err) {
      console.log("⚠️  @sparticuz/chromium not available:", err.message);
      return null;
    }
  }

  // Local development — use system Chrome
  try {
    return await puppeteer.launch({
      executablePath: CHROME_PATH,
      headless: "new",
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
  } catch (err) {
    console.error("❌ Puppeteer launch failed:", err.message);
    return null;
  }
}

async function prerenderRoute(page, route) {
  await page.goto(`http://localhost:4173${route}`, {
    waitUntil: "networkidle0",
    timeout: 30000,
  });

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

  await new Promise((r) => setTimeout(r, 1200));

  const meta = META[route];
  if (meta) {
    await page.evaluate(
      (m, routePath) => {
        document.title = m.title;

        const setMeta = (selector, attrName, attrValue, contentValue) => {
          let el = document.querySelector(selector);
          if (!el) {
            el = document.createElement("meta");
            el.setAttribute(attrName, attrValue);
            document.head.appendChild(el);
          }
          el.setAttribute("content", contentValue);
        };

        setMeta(
          'meta[name="description"]',
          "name",
          "description",
          m.description,
        );
        setMeta('meta[property="og:title"]', "property", "og:title", m.title);
        setMeta(
          'meta[property="og:description"]',
          "property",
          "og:description",
          m.description,
        );
        setMeta(
          'meta[property="og:url"]',
          "property",
          "og:url",
          `https://gestechcom.com${routePath}`,
        );
        setMeta('meta[name="twitter:title"]', "name", "twitter:title", m.title);
        setMeta(
          'meta[name="twitter:description"]',
          "name",
          "twitter:description",
          m.description,
        );

        let canonical = document.querySelector('link[rel="canonical"]');
        if (!canonical) {
          canonical = document.createElement("link");
          canonical.setAttribute("rel", "canonical");
          document.head.appendChild(canonical);
        }
        canonical.setAttribute(
          "href",
          `https://gestechcom.com${routePath === "/" ? "/" : routePath}`,
        );
      },
      meta,
      route,
    );
  }

  const html = await page.content();
  const outDir = path.join(DIST_DIR, route === "/" ? "" : route);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "index.html"), html);
  console.log(`✅ Wrote ${outDir}/index.html (${html.length} bytes)`);
}

function generateSitemapAndRobots() {
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${ROUTES.map((r) => {
  const loc = `https://gestechcom.com${r === "/" ? "/" : r}`;
  const priority =
    r === "/"
      ? "1.0"
      : r.startsWith("/services/") || r === "/portfolio"
        ? "0.9"
        : r.startsWith("/portfolio/")
          ? "0.8"
          : "0.7";
  return `  <url><loc>${loc}</loc><priority>${priority}</priority><changefreq>monthly</changefreq></url>`;
}).join("\n")}
</urlset>`;
  fs.writeFileSync(path.join(DIST_DIR, "sitemap.xml"), sitemap);
  console.log("✅ Wrote sitemap.xml");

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
User-agent: Google-Extended
Allow: /

Sitemap: https://gestechcom.com/sitemap.xml`;
  fs.writeFileSync(path.join(DIST_DIR, "robots.txt"), robots);
  console.log("✅ Wrote robots.txt");
}

async function run() {
  console.log("🚀 Starting prerender...");

  const browser = await getBrowser();

  if (!browser) {
    console.log(
      "⏭️  No browser available — skipping prerender, generating sitemap + robots only",
    );
    generateSitemapAndRobots();
    return;
  }

  const server = spawn("npx", ["serve", "-s", DIST_DIR, "-l", "4173"], {
    stdio: "ignore",
    shell: true,
  });

  await new Promise((r) => setTimeout(r, 2500));

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });

    for (const route of ROUTES) {
      console.log(`⏳ Prerendering ${route}`);
      try {
        await prerenderRoute(page, route);
      } catch (err) {
        console.error(`❌ Failed on ${route}:`, err.message);
      }
    }

    await browser.close();
  } finally {
    server.kill();
  }

  generateSitemapAndRobots();
  console.log("🎉 Prerender complete");
}

run().catch((e) => {
  console.error("❌ Prerender failed:", e);
  // Don't fail the whole build — sitemap/robots are still useful
  try {
    generateSitemapAndRobots();
  } catch {}
  process.exit(0);
});
