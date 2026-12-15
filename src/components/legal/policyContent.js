// The three policy documents, in both languages. Each one is read as a whole, so the Bangla and English
// versions sit side by side here instead of being split across the locale files.
// Every statement must stay true to how the site works: the order form saving typed details, the
// chat assistant, the Meta Pixel, the public certificate check, SSLCommerz. Change the text when the
// site changes, and update POLICY_UPDATED with it.
import { BUSINESS } from "@/config/business";

export const POLICY_UPDATED = { en: "15 December 2026", bn: "১৫ ডিসেম্বর ২০২৬" };

const TERMS = {
  en: {
    badge: "Terms",
    title1: "Terms & ",
    title2: "Conditions",
    intro: `These terms apply when you use the ${BUSINESS.name} website or buy one of our courses. By placing an order you accept them.`,
    sections: [
      {
        heading: "1. Who we are",
        body: [
          `${BUSINESS.name} is an online IT and skills training institute in Bangladesh, run under trade licence ${BUSINESS.tradeLicense}. Our contact details are at the end of this page.`,
          `In these terms, "we" means ${BUSINESS.name} and "you" means the person who uses the website or buys a course.`,
        ],
      },
      {
        heading: "2. What you buy",
        body: [
          "Buying a course gives you a seat in one batch of that course: its live online classes, the class materials and recordings we share, and support from the mentor and our team while the course runs. Each course page shows what is included, how long it lasts and when the batch starts.",
          "Your seat is personal. It belongs to your student account and cannot be shared, resold or passed to someone else.",
        ],
      },
      {
        heading: "3. Your account",
        body: [
          "When you order, we open a student account for you. Your phone number is the login ID and the first password. Change the password after your first login and keep it to yourself: whatever is done from your account counts as done by you.",
          "Give us correct details. We contact you about your classes on the phone number and email you give.",
          "We may close an account that shares paid content or class links, pays fraudulently or disrupts classes.",
        ],
      },
      {
        heading: "4. Prices and payment",
        body: [
          "Prices are in Bangladeshi Taka (BDT). When a course shows an offer price, that is the price you pay. The price shown on the page when you order is the amount charged.",
          "You can pay online through SSLCommerz with bKash, Nagad, Rocket, a card or internet banking. Your card details and wallet PIN are entered on SSLCommerz's own secure page; we never see or store them.",
          "You can also send the fee with bKash or Nagad Send Money. Your seat is confirmed once we have checked that payment.",
          "If a price is shown wrongly because of an obvious mistake, we may cancel that order and refund you in full instead.",
        ],
      },
      {
        heading: "5. Classes and certificates",
        body: [
          "Classes run online at the times we announce for your batch. If we have to move a class or the start date, we tell you in advance. If you miss a class, use the recording where one is provided.",
          "To receive a certificate, complete the requirements your mentor sets, such as attendance, assignments and the final project or exam.",
        ],
      },
      {
        heading: "6. Course material and copyright",
        body: [
          `Class videos, recordings, slides, files and other course material belong to ${BUSINESS.name} or are used with permission. Use them for your own learning only.`,
          "Do not record, bulk-download, upload, share or sell any course material or class link. Doing so ends your access without a refund.",
        ],
      },
      {
        heading: "7. What we do not promise",
        body: [
          "We teach skills and guide you, but we cannot promise any job, income or result. What you earn depends on your own work, the platforms you use and the market.",
          "We work to keep the website and classes running, but a problem with the internet, a class platform or a payment provider can interrupt them for a while.",
        ],
      },
      {
        heading: "8. Refunds",
        body: ["Refunds follow our Refund Policy, linked on this page."],
      },
      {
        heading: "9. Changes to these terms",
        body: [
          "We may update these terms. The date at the top shows the last change, and the version shown here when you order applies to that order.",
        ],
      },
      {
        heading: "10. Governing law",
        body: ["These terms are governed by the laws of Bangladesh, and any dispute is handled by the courts of Bangladesh."],
      },
    ],
  },
  bn: {
    badge: "শর্তাবলি",
    title1: "ব্যবহারের ",
    title2: "শর্তাবলি",
    intro: `${BUSINESS.nameBn}-এর ওয়েবসাইট ব্যবহার করলে বা কোনো কোর্স কিনলে এই শর্তগুলো প্রযোজ্য। অর্ডার করার মাধ্যমে আপনি এগুলো মেনে নিচ্ছেন।`,
    sections: [
      {
        heading: "১. আমরা কারা",
        body: [
          `${BUSINESS.nameBn} বাংলাদেশের একটি অনলাইন আইটি ও দক্ষতা প্রশিক্ষণ প্রতিষ্ঠান, ট্রেড লাইসেন্স নম্বর ${BUSINESS.tradeLicense}। আমাদের যোগাযোগের তথ্য এই পেজের শেষে দেওয়া আছে।`,
          `এই শর্তাবলিতে "আমরা" মানে ${BUSINESS.nameBn}, আর "আপনি" মানে যিনি ওয়েবসাইট ব্যবহার করছেন বা কোর্স কিনছেন।`,
        ],
      },
      {
        heading: "২. আপনি কী কিনছেন",
        body: [
          "কোর্স কিনলে আপনি সেই কোর্সের একটি ব্যাচে সিট পান: লাইভ অনলাইন ক্লাস, আমাদের দেওয়া ক্লাস ম্যাটেরিয়াল ও রেকর্ডিং, আর কোর্স চলাকালীন মেন্টর ও আমাদের টিমের সাপোর্ট। কোর্সে কী কী আছে, কত দিনের কোর্স আর ব্যাচ কবে শুরু, তা প্রতিটি কোর্স পেজে লেখা থাকে।",
          "সিটটি শুধু আপনার। এটি আপনার স্টুডেন্ট অ্যাকাউন্টের সাথে যুক্ত, অন্য কাউকে শেয়ার, বিক্রি বা হস্তান্তর করা যাবে না।",
        ],
      },
      {
        heading: "৩. আপনার অ্যাকাউন্ট",
        body: [
          "অর্ডার করলে আমরা আপনার জন্য একটি স্টুডেন্ট অ্যাকাউন্ট খুলে দিই। লগইন আইডি আর প্রথম পাসওয়ার্ড দুটোই আপনার ফোন নম্বর। প্রথমবার লগইন করে পাসওয়ার্ড বদলে নিন এবং কাউকে জানাবেন না: আপনার অ্যাকাউন্ট থেকে যা করা হবে, তা আপনার কাজ হিসেবেই ধরা হবে।",
          "সঠিক তথ্য দিন। ক্লাস সংক্রান্ত সব খবর আমরা আপনার দেওয়া ফোন নম্বর ও ইমেইলে জানাই।",
          "কেউ পেইড কনটেন্ট বা ক্লাসের লিংক শেয়ার করলে, প্রতারণা করে পেমেন্ট করলে বা ক্লাসে বিঘ্ন ঘটালে আমরা তার অ্যাকাউন্ট বন্ধ করতে পারি।",
        ],
      },
      {
        heading: "৪. দাম ও পেমেন্ট",
        body: [
          "সব দাম বাংলাদেশি টাকায় (BDT)। কোর্সে অফার প্রাইস থাকলে সেটাই আপনার দেওয়ার দাম। অর্ডারের সময় পেজে যে দাম দেখানো থাকে, ঠিক সেটাই কাটা হয়।",
          "এসএসএলকমার্জ-এর মাধ্যমে বিকাশ, নগদ, রকেট, কার্ড বা ইন্টারনেট ব্যাংকিং দিয়ে অনলাইনে পেমেন্ট করতে পারেন। কার্ডের তথ্য বা ওয়ালেটের পিন আপনি এসএসএলকমার্জ-এর নিজস্ব নিরাপদ পেজে দেন; আমরা সেগুলো কখনো দেখি না, সংরক্ষণও করি না।",
          "বিকাশ বা নগদে সেন্ড মানি করেও কোর্স ফি দিতে পারেন। পেমেন্টটি যাচাই করার পর আপনার সিট নিশ্চিত হয়।",
          "স্পষ্ট কোনো ভুলের কারণে দাম ভুল দেখানো হলে আমরা সেই অর্ডার বাতিল করে পুরো টাকা ফেরত দিতে পারি।",
        ],
      },
      {
        heading: "৫. ক্লাস ও সার্টিফিকেট",
        body: [
          "আপনার ব্যাচের জন্য ঘোষিত সময়ে অনলাইনে ক্লাস হয়। কোনো ক্লাস বা কোর্স শুরুর তারিখ বদলাতে হলে আমরা আগেই জানিয়ে দিই। কোনো ক্লাস মিস করলে, রেকর্ডিং দেওয়া থাকলে সেটা দেখে নিন।",
          "সার্টিফিকেট পেতে মেন্টরের দেওয়া শর্তগুলো পূরণ করতে হবে, যেমন উপস্থিতি, অ্যাসাইনমেন্ট এবং ফাইনাল প্রজেক্ট বা পরীক্ষা।",
        ],
      },
      {
        heading: "৬. কোর্স ম্যাটেরিয়াল ও কপিরাইট",
        body: [
          `ক্লাসের ভিডিও, রেকর্ডিং, স্লাইড, ফাইল ও অন্যান্য কোর্স ম্যাটেরিয়াল ${BUSINESS.nameBn}-এর নিজস্ব অথবা অনুমতি নিয়ে ব্যবহৃত। এগুলো শুধু নিজের শেখার জন্য ব্যবহার করুন।`,
          "কোনো কোর্স ম্যাটেরিয়াল বা ক্লাসের লিংক রেকর্ড, একসাথে ডাউনলোড, আপলোড, শেয়ার বা বিক্রি করবেন না। করলে টাকা ফেরত ছাড়াই আপনার অ্যাক্সেস বন্ধ হয়ে যাবে।",
        ],
      },
      {
        heading: "৭. যা আমরা নিশ্চয়তা দিই না",
        body: [
          "আমরা দক্ষতা শেখাই ও পথ দেখাই, কিন্তু চাকরি, আয় বা কোনো নির্দিষ্ট ফলাফলের নিশ্চয়তা দিতে পারি না। আপনার আয় নির্ভর করে আপনার নিজের পরিশ্রম, যে প্ল্যাটফর্মে কাজ করছেন এবং বাজারের ওপর।",
          "ওয়েবসাইট ও ক্লাস সবসময় চালু রাখার চেষ্টা করি, তবে ইন্টারনেট, ক্লাসের প্ল্যাটফর্ম বা পেমেন্ট প্রোভাইডারের সমস্যায় কিছু সময়ের জন্য বিঘ্ন ঘটতে পারে।",
        ],
      },
      {
        heading: "৮. রিফান্ড",
        body: ["টাকা ফেরতের নিয়ম আমাদের রিফান্ড পলিসিতে দেওয়া আছে, লিংক এই পেজেই পাবেন।"],
      },
      {
        heading: "৯. শর্তাবলির পরিবর্তন",
        body: [
          "আমরা এই শর্তাবলি হালনাগাদ করতে পারি। সবশেষ কবে বদলেছে তা ওপরের তারিখে দেখা যায়। আপনি যখন অর্ডার করেন, তখন এখানে যে সংস্করণ থাকে, সেটাই সেই অর্ডারের জন্য প্রযোজ্য।",
        ],
      },
      {
        heading: "১০. প্রযোজ্য আইন",
        body: ["এই শর্তাবলি বাংলাদেশের আইন অনুযায়ী পরিচালিত, এবং যেকোনো বিরোধ বাংলাদেশের আদালতে নিষ্পত্তি হবে।"],
      },
    ],
  },
};

const PRIVACY = {
  en: {
    badge: "Privacy",
    title1: "Privacy ",
    title2: "Policy",
    intro: "What we collect about you, why, who else sees it, and how to have it corrected or deleted.",
    sections: [
      {
        heading: "1. What we collect",
        body: [
          "When you order or register: your name, phone number, email address and location.",
          "Our order form saves what you have typed as soon as it has a phone number or an email, even if you do not finish the order, so our team can help you complete it.",
          "When you pay: the amount, the payment method and the transaction ID. For Send Money we also keep the number you sent it from.",
          "While you study: your class attendance, assignments, exam marks, course progress and certificates.",
          "What you write to us: contact form messages, support requests, WhatsApp messages and questions to the chat assistant on this site.",
        ],
      },
      {
        heading: "2. What we never collect",
        body: [
          "We never see or store your card number, card PIN, OTP or mobile-wallet PIN. Those are entered on SSLCommerz's secure page or in your bKash or Nagad app.",
        ],
      },
      {
        heading: "3. Why we use it",
        body: [
          "To open your student account and give you access to your course; to confirm payments and keep records; to send class times, links and updates by phone, SMS, WhatsApp or email; to answer your questions; to issue and verify certificates; and to improve our courses and website.",
          "We may tell you about new courses. Ask us to stop at any time and we will.",
        ],
      },
      {
        heading: "4. Who else sees it",
        body: [
          "Your mentor and our training team see your name, contact details and progress in their course.",
          "SSLCommerz receives your name, phone number, email and the amount, to process an online payment.",
          "Services that run parts of the site: our hosting and database servers, SMS and email services, and Google if you sign in with Google.",
          "The chat assistant on this site sends the questions you type to an AI service (Google or Groq) to write its answer. Do not type passwords or payment details into it.",
          "Our pages use the Meta (Facebook) Pixel to measure our Facebook ads. It records visits and actions on our pages from your browser.",
          "Anyone with a certificate ID can open our certificate check page and see the name, course and date on that certificate.",
          "We never sell your information. We share it only as described here, or when the law of Bangladesh requires it.",
        ],
      },
      {
        heading: "5. How long we keep it",
        body: [
          "Your account and course records stay as long as your account is open, so your certificate and course history remain available. Payment records are kept as long as accounting rules require. Unfinished order forms stay until our team deletes them or you ask us to.",
        ],
      },
      {
        heading: "6. How we protect it",
        body: [
          "Passwords are stored encrypted, the website and its server talk over a secure (HTTPS) connection, and only staff who need student details can open them.",
        ],
      },
      {
        heading: "7. Your choices",
        body: [
          "You can ask to see the information we hold about you, have it corrected, or have your account deleted. Contact us from the phone number on your account. Payment records that the law requires us to keep stay even after an account is deleted.",
        ],
      },
      {
        heading: "8. Cookies and browser storage",
        body: [
          "The site keeps your login and your language choice in your browser's storage. The Meta Pixel uses cookies to measure ads. You can clear them in your browser settings; you will then need to log in again.",
        ],
      },
      {
        heading: "9. Under 18",
        body: ["If you are under 18, please order and study with a parent's or guardian's permission."],
      },
      {
        heading: "10. Changes to this policy",
        body: ["When the way we handle information changes, we update this page. The date at the top shows the last change."],
      },
    ],
  },
  bn: {
    badge: "প্রাইভেসি",
    title1: "প্রাইভেসি ",
    title2: "পলিসি",
    intro: "আমরা আপনার কী তথ্য নিই, কেন নিই, আর কারা তা দেখে, এবং কীভাবে আপনি তা সংশোধন বা মুছে ফেলতে বলতে পারেন।",
    sections: [
      {
        heading: "১. আমরা কী তথ্য নিই",
        body: [
          "অর্ডার বা রেজিস্ট্রেশনের সময়: আপনার নাম, ফোন নম্বর, ইমেইল ও ঠিকানা।",
          "অর্ডার ফর্মে ফোন নম্বর বা ইমেইল লেখামাত্র ফর্মে যা লিখেছেন তা সেভ হয়ে যায়, অর্ডার শেষ না করলেও। এতে আমাদের টিম আপনাকে অর্ডার শেষ করতে সাহায্য করতে পারে।",
          "পেমেন্টের সময়: টাকার পরিমাণ, পেমেন্টের মাধ্যম আর ট্রানজেকশন আইডি। সেন্ড মানির ক্ষেত্রে যে নম্বর থেকে পাঠিয়েছেন সেটাও রাখি।",
          "পড়াশোনার সময়: ক্লাসে উপস্থিতি, অ্যাসাইনমেন্ট, পরীক্ষার নম্বর, কোর্সের অগ্রগতি ও সার্টিফিকেট।",
          "আপনি আমাদের যা লেখেন: কন্টাক্ট ফর্মের মেসেজ, সাপোর্ট রিকোয়েস্ট, হোয়াটসঅ্যাপ মেসেজ এবং এই সাইটের চ্যাট সহকারীকে করা প্রশ্ন।",
        ],
      },
      {
        heading: "২. যা আমরা কখনো নিই না",
        body: [
          "আপনার কার্ড নম্বর, কার্ডের পিন, ওটিপি বা মোবাইল ওয়ালেটের পিন আমরা কখনো দেখি না, রাখিও না। এগুলো আপনি এসএসএলকমার্জ-এর নিরাপদ পেজে বা বিকাশ/নগদের অ্যাপে দেন।",
        ],
      },
      {
        heading: "৩. কেন ব্যবহার করি",
        body: [
          "আপনার স্টুডেন্ট অ্যাকাউন্ট খুলে কোর্সে অ্যাক্সেস দিতে; পেমেন্ট নিশ্চিত করতে ও হিসাব রাখতে; ফোন, এসএমএস, হোয়াটসঅ্যাপ বা ইমেইলে ক্লাসের সময়, লিংক ও খবর পাঠাতে; আপনার প্রশ্নের উত্তর দিতে; সার্টিফিকেট দিতে ও যাচাই করতে; আর আমাদের কোর্স ও ওয়েবসাইট উন্নত করতে।",
          "নতুন কোর্সের খবর আপনাকে জানাতে পারি। যেকোনো সময় বন্ধ করতে বললে বন্ধ করে দেব।",
        ],
      },
      {
        heading: "৪. আর কারা দেখে",
        body: [
          "আপনার মেন্টর ও আমাদের ট্রেনিং টিম তাদের কোর্সে আপনার নাম, যোগাযোগের তথ্য ও অগ্রগতি দেখেন।",
          "অনলাইন পেমেন্ট সম্পন্ন করতে এসএসএলকমার্জ আপনার নাম, ফোন নম্বর, ইমেইল ও টাকার পরিমাণ পায়।",
          "যেসব সার্ভিস সাইটের বিভিন্ন অংশ চালায়: আমাদের হোস্টিং ও ডাটাবেস সার্ভার, এসএমএস ও ইমেইল সার্ভিস, আর গুগল দিয়ে লগইন করলে গুগল।",
          "এই সাইটের চ্যাট সহকারী আপনার লেখা প্রশ্ন একটি এআই সার্ভিসে (গুগল বা গ্রক) পাঠিয়ে উত্তর তৈরি করে। এতে পাসওয়ার্ড বা পেমেন্টের তথ্য লিখবেন না।",
          "আমাদের ফেসবুক বিজ্ঞাপনের ফলাফল মাপতে পেজগুলোতে মেটা (ফেসবুক) পিক্সেল ব্যবহার করা হয়। এটি আপনার ব্রাউজার থেকে আমাদের পেজে ভিজিট ও কাজগুলো রেকর্ড করে।",
          "সার্টিফিকেট আইডি জানা থাকলে যে কেউ আমাদের সার্টিফিকেট যাচাইয়ের পেজে সেই সার্টিফিকেটের নাম, কোর্স ও তারিখ দেখতে পারেন।",
          "আমরা কখনো আপনার তথ্য বিক্রি করি না। এখানে যা বলা আছে তার বাইরে, বা বাংলাদেশের আইন অনুযায়ী প্রয়োজন না হলে, কারও সাথে শেয়ার করি না।",
        ],
      },
      {
        heading: "৫. কত দিন রাখি",
        body: [
          "যতদিন আপনার অ্যাকাউন্ট চালু থাকে, ততদিন অ্যাকাউন্ট ও কোর্সের তথ্য রাখি, যাতে আপনার সার্টিফিকেট ও কোর্সের ইতিহাস পাওয়া যায়। পেমেন্টের রেকর্ড হিসাবের নিয়ম অনুযায়ী যতদিন দরকার ততদিন রাখা হয়। অসম্পূর্ণ অর্ডার ফর্ম আমাদের টিম মুছে না দেওয়া পর্যন্ত বা আপনি মুছতে না বলা পর্যন্ত থাকে।",
        ],
      },
      {
        heading: "৬. কীভাবে সুরক্ষিত রাখি",
        body: [
          "পাসওয়ার্ড এনক্রিপ্ট করে রাখা হয়, ওয়েবসাইট ও সার্ভারের যোগাযোগ নিরাপদ (HTTPS) সংযোগে হয়, আর শুধু যেসব কর্মীর প্রয়োজন তারাই ছাত্রদের তথ্য দেখতে পারেন।",
        ],
      },
      {
        heading: "৭. আপনার নিয়ন্ত্রণ",
        body: [
          "আপনার সম্পর্কে আমাদের কাছে কী তথ্য আছে তা দেখতে, সংশোধন করতে বা অ্যাকাউন্ট মুছে ফেলতে বলতে পারেন। অ্যাকাউন্টের ফোন নম্বর থেকে আমাদের সাথে যোগাযোগ করুন। আইন অনুযায়ী যেসব পেমেন্ট রেকর্ড রাখতে হয়, অ্যাকাউন্ট মুছে ফেলার পরও সেগুলো থেকে যায়।",
        ],
      },
      {
        heading: "৮. কুকিজ ও ব্রাউজারের স্টোরেজ",
        body: [
          "আপনার লগইন আর ভাষার পছন্দ সাইটটি আপনার ব্রাউজারের স্টোরেজে রাখে। বিজ্ঞাপনের ফলাফল মাপতে মেটা পিক্সেল কুকিজ ব্যবহার করে। ব্রাউজারের সেটিংস থেকে এগুলো মুছে ফেলতে পারেন; তখন আবার লগইন করতে হবে।",
        ],
      },
      {
        heading: "৯. ১৮ বছরের কম বয়সীরা",
        body: ["আপনার বয়স ১৮ বছরের কম হলে বাবা-মা বা অভিভাবকের অনুমতি নিয়ে অর্ডার করুন ও কোর্স করুন।"],
      },
      {
        heading: "১০. এই পলিসির পরিবর্তন",
        body: ["তথ্য ব্যবহারের নিয়ম বদলালে আমরা এই পেজ হালনাগাদ করি। সবশেষ কবে বদলেছে তা ওপরের তারিখে দেখা যায়।"],
      },
    ],
  },
};

const REFUND = {
  en: {
    badge: "Refunds",
    title1: "Refund ",
    title2: "Policy",
    intro: "When you can get your money back for a course, and how it reaches you.",
    sections: [
      {
        heading: "1. If you change your mind",
        body: [
          "Ask within 7 days of your payment. If by then you have joined no more than 2 live classes of the course, we refund the full course fee.",
        ],
      },
      {
        heading: "2. After that",
        body: [
          "After 7 days, or once you have joined more than 2 live classes, the fee is not refundable. Instead, you can ask once to move to a later batch of the same course.",
        ],
      },
      {
        heading: "3. If we cancel or delay a batch",
        body: [
          "If we cancel a batch, or its start is delayed by more than 30 days, you can choose a full refund or a seat in the next batch.",
        ],
      },
      {
        heading: "4. Payment problems",
        body: [
          "If you were charged twice, or money was taken but your order did not go through, we refund the extra amount in full after checking it with the payment provider.",
        ],
      },
      {
        heading: "5. How the money comes back",
        body: [
          "Online payments are refunded through SSLCommerz to the same card or wallet you paid with. Send Money payments go back to the same bKash or Nagad number.",
          "We start a refund within 3 working days of approving it. Your bank or wallet may take another 7 to 10 working days to show it.",
        ],
      },
      {
        heading: "6. When there is no refund",
        body: [
          "There is no refund for an account closed for sharing course material or class links, or for fraud.",
        ],
      },
      {
        heading: "7. How to ask",
        body: [
          "Message us on WhatsApp, call or email with the phone number of your account, the course name and the transaction ID. We reply within 2 working days.",
        ],
      },
    ],
  },
  bn: {
    badge: "রিফান্ড",
    title1: "রিফান্ড ",
    title2: "পলিসি",
    intro: "কোর্সের টাকা কখন ফেরত পাবেন, আর কীভাবে তা আপনার কাছে পৌঁছাবে।",
    sections: [
      {
        heading: "১. মত বদলালে",
        body: [
          "পেমেন্টের ৭ দিনের মধ্যে জানান। ততদিনে কোর্সের ২টির বেশি লাইভ ক্লাসে যোগ না দিয়ে থাকলে পুরো কোর্স ফি ফেরত দেওয়া হবে।",
        ],
      },
      {
        heading: "২. এর পরে",
        body: [
          "৭ দিন পার হলে, অথবা ২টির বেশি লাইভ ক্লাসে যোগ দিলে কোর্স ফি আর ফেরতযোগ্য নয়। তবে একবার একই কোর্সের পরের কোনো ব্যাচে চলে যাওয়ার অনুরোধ করতে পারেন।",
        ],
      },
      {
        heading: "৩. আমরা ব্যাচ বাতিল বা পিছিয়ে দিলে",
        body: [
          "আমরা কোনো ব্যাচ বাতিল করলে, অথবা শুরু হতে ৩০ দিনের বেশি দেরি হলে, আপনি পুরো টাকা ফেরত অথবা পরের ব্যাচে সিট, যেকোনো একটি বেছে নিতে পারবেন।",
        ],
      },
      {
        heading: "৪. পেমেন্টে সমস্যা হলে",
        body: [
          "দুইবার টাকা কেটে গেলে, অথবা টাকা কেটেছে কিন্তু অর্ডার সম্পন্ন হয়নি, তাহলে পেমেন্ট প্রোভাইডারের সাথে মিলিয়ে দেখে অতিরিক্ত টাকা পুরোটা ফেরত দেওয়া হবে।",
        ],
      },
      {
        heading: "৫. টাকা কীভাবে ফেরত আসে",
        body: [
          "অনলাইন পেমেন্টের টাকা এসএসএলকমার্জ-এর মাধ্যমে যে কার্ড বা ওয়ালেট থেকে দিয়েছিলেন সেখানেই ফেরত যায়। সেন্ড মানির টাকা ফেরত যায় একই বিকাশ বা নগদ নম্বরে।",
          "রিফান্ড অনুমোদনের ৩ কর্মদিবসের মধ্যে আমরা টাকা ফেরতের প্রক্রিয়া শুরু করি। আপনার ব্যাংক বা ওয়ালেটে দেখাতে আরও ৭ থেকে ১০ কর্মদিবস লাগতে পারে।",
        ],
      },
      {
        heading: "৬. যখন টাকা ফেরত হয় না",
        body: [
          "কোর্স ম্যাটেরিয়াল বা ক্লাসের লিংক শেয়ার করার জন্য অথবা প্রতারণার কারণে অ্যাকাউন্ট বন্ধ হলে টাকা ফেরত দেওয়া হয় না।",
        ],
      },
      {
        heading: "৭. কীভাবে অনুরোধ করবেন",
        body: [
          "অ্যাকাউন্টের ফোন নম্বর, কোর্সের নাম আর ট্রানজেকশন আইডি দিয়ে হোয়াটসঅ্যাপে মেসেজ দিন, ফোন করুন বা ইমেইল করুন। আমরা ২ কর্মদিবসের মধ্যে উত্তর দিই।",
        ],
      },
    ],
  },
};

export const POLICIES = {
  "terms-and-conditions": TERMS,
  "privacy-policy": PRIVACY,
  "refund-policy": REFUND,
};
