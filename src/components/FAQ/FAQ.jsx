import React, { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import styles from "./FAQ.module.css";

// Default FAQ sets per route — add more as needed
const FAQ_DATA = {
  "/": [
    {
      q: "What does GesTechCom do?",
      a: "GesTechCom is a technology company in Abuja, Nigeria. We build custom software, mobile apps, websites, and provide UI/UX design, social media management, and digital marketing for Nigerian businesses.",
    },
    {
      q: "Where is GesTechCom located?",
      a: "We are based in Abuja, FCT, Nigeria, and serve clients across Abuja, Lagos, and internationally.",
    },
    {
      q: "How much does a website or app cost in Nigeria?",
      a: "A standard business website starts from ₦300,000. Custom web applications and mobile apps typically range from ₦500,000 to ₦5,000,000+ depending on scope. We provide a fixed-price proposal after a free discovery call.",
    },
    {
      q: "How long does a project take?",
      a: "Websites take 2–4 weeks. Mobile apps and custom software take 6–12 weeks depending on features and integrations.",
    },
  ],
  "/services/software-development": [
    {
      q: "What kind of software do you build?",
      a: "We build custom web applications, enterprise software, APIs, dashboards, e-commerce systems, and cloud-native platforms for Nigerian businesses.",
    },
    {
      q: "How much does custom software development cost in Abuja?",
      a: "Custom software projects typically start from ₦500,000 and scale with complexity. We provide a fixed-price quote after a discovery session.",
    },
    {
      q: "Do you provide ongoing support after launch?",
      a: "Yes. We offer maintenance, monitoring, bug fixes, and feature updates on a monthly or per-project basis.",
    },
  ],
  "/services/mobile-app-development": [
    {
      q: "Do you build iOS and Android apps?",
      a: "Yes. We build cross-platform apps using React Native and native apps for iOS and Android. We handle design, development, publishing to the App Store and Google Play, and post-launch support.",
    },
    {
      q: "How long does mobile app development take?",
      a: "A typical app takes 8–12 weeks from discovery to store launch, depending on features, backend integrations, and payment setup.",
    },
    {
      q: "Can you integrate Paystack or Flutterwave?",
      a: "Yes. We integrate Paystack, Flutterwave, and other Nigerian payment providers, plus crypto and multi-currency payments when needed.",
    },
  ],
  "/services/web-development": [
    {
      q: "What types of websites do you build?",
      a: "Corporate websites, e-commerce stores, portfolios, blogs, landing pages, and custom web applications using React, Next.js, and modern backends.",
    },
    {
      q: "Will my website be SEO-friendly?",
      a: "Yes. Every site we build includes technical SEO: clean URLs, semantic HTML, structured data, sitemap, meta tags, fast loading, and mobile-first design.",
    },
    {
      q: "Do you handle hosting and domain setup?",
      a: "Yes. We deploy to Vercel, AWS, or your preferred host, and help you set up domain, DNS, SSL, and email.",
    },
  ],
  "/services/ui-ux-design": [
    {
      q: "What design services do you offer?",
      a: "User research, wireframing, prototyping, UI design, design systems, and usability testing for web and mobile products.",
    },
    {
      q: "What tools do you use for design?",
      a: "Figma is our primary design tool. We deliver clickable prototypes and hand off production-ready design files to developers.",
    },
  ],
  "/services/social-media-management": [
    {
      q: "Which platforms do you manage?",
      a: "Instagram, Facebook, TikTok, X (Twitter), LinkedIn, and YouTube. We create content calendars, produce short-form video, manage community engagement, and run paid ads.",
    },
    {
      q: "How do you measure social media success?",
      a: "We track engagement rate, follower growth, reach, clicks, leads, and conversions. You get a monthly report with insights and recommendations.",
    },
  ],
  "/services/digital-marketing": [
    {
      q: "What digital marketing services do you offer?",
      a: "SEO, Google Ads, Meta Ads, content marketing, email marketing, conversion optimization, and analytics for Nigerian businesses.",
    },
    {
      q: "How long before SEO shows results?",
      a: "Typically 3–6 months for competitive keywords. Local SEO in Abuja and Nigeria can show improvements in 6–12 weeks.",
    },
  ],
  "/portfolio": [
    {
      q: "What types of projects are in your portfolio?",
      a: "We have delivered web platforms, mobile apps, e-commerce systems, and digital marketing campaigns for clients across Abuja, Lagos, and internationally.",
    },
    {
      q: "Can I see a live demo of a project?",
      a: "Yes. Each project detail page includes a link to the live site or app. Some clients have NDAs but we can arrange a walkthrough.",
    },
  ],
  "/about": [
    {
      q: "When was GesTechCom founded?",
      a: "GesTechCom has been serving Nigerian businesses since 2014 with 10+ years of combined experience in software development and design.",
    },
    {
      q: "What industries do you work with?",
      a: "Tech startups, real estate, logistics, fitness, e-commerce, education, finance, and home services across Nigeria and Africa.",
    },
  ],
  "/contact": [
    {
      q: "How quickly do you respond to inquiries?",
      a: "We reply within 24 business hours. For urgent projects, WhatsApp or email us directly.",
    },
    {
      q: "Do you offer free consultations?",
      a: "Yes. Book a free 30-minute discovery call to discuss your project scope, timeline, and budget.",
    },
  ],
  "/blog": [
    {
      q: "What topics do you write about?",
      a: "Software development, mobile apps, web development, digital marketing, and technology trends relevant to Nigerian businesses.",
    },
    {
      q: "Can I request a topic?",
      a: "Yes. Send your suggestions to info@gestechcom.com and we'll consider it for an upcoming post.",
    },
  ],
};

const FAQ = ({ route, items, title = "Frequently Asked Questions" }) => {
  // Pick FAQ set: explicit items > route match > homepage default
  const faqItems = items || FAQ_DATA[route] || FAQ_DATA["/"];
  const [openIndex, setOpenIndex] = useState(0);

  if (!faqItems || faqItems.length === 0) return null;

  // FAQPage schema for Google + AI engines
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <section className={styles.faqSection} aria-labelledby="faq-heading">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <div className={styles.container}>
        <div className={styles.header}>
          <span className={styles.badge}>
            <HelpCircle size={16} />
            FAQ
          </span>
          <h2 id="faq-heading" className={styles.title}>
            {title}
          </h2>
          <p className={styles.subtitle}>
            Answers to common questions about our services in Abuja and Nigeria
          </p>
        </div>

        <div className={styles.list}>
          {faqItems.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className={`${styles.item} ${isOpen ? styles.itemOpen : ""}`}
              >
                <button
                  type="button"
                  className={styles.question}
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${index}`}
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={20}
                    className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ""}`}
                  />
                </button>
                <div
                  id={`faq-answer-${index}`}
                  className={`${styles.answer} ${isOpen ? styles.answerOpen : ""}`}
                >
                  <p>{item.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
