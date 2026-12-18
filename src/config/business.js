// Who runs this website. The footer, the policy pages and the order forms read these, so the contact
// details stay the same everywhere (a payment gateway's review compares them page by page).
// The email and address set in the admin settings win over the ones here.
export const BUSINESS = {
  name: "Extrain Skills",
  nameBn: "এক্সট্রেইন স্কিলস",
  phone: "+880 1711-946614",
  phoneIntl: "+8801711946614",
  whatsapp: "8801711946614",
  payNumber: "01753924093", // Send Money on the checkout page: bKash, Nagad and Rocket
  email: "info.exrainweb@gmail.com",
  address: "House 25, Road - 11, DIT Project, Merul Badda, Badda, Dhaka, Bangladesh",
  addressBn: "বাড়ি ২৫, রোড - ১১, ডিআইটি প্রজেক্ট, মেরুল বাড্ডা, বাড্ডা, ঢাকা",
  tradeLicense: "TRAD/DNCC/032933/2023",
};

// Every policy page, in the order the footer lists them
export const LEGAL_PAGES = [
  { href: "/terms-and-conditions", en: "Terms & Conditions", bn: "শর্তাবলি" },
  { href: "/privacy-policy", en: "Privacy Policy", bn: "প্রাইভেসি পলিসি" },
  { href: "/refund-policy", en: "Refund Policy", bn: "রিফান্ড পলিসি" },
];
