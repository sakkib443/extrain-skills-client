"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { FaStar } from "react-icons/fa";
import { LuArrowLeft, LuArrowRight, LuAward, LuBookOpen, LuCheck, LuCirclePlay, LuClock, LuHourglass, LuUsers, LuWrench } from "react-icons/lu";
import API from "@/config/api";
import OrderSummary from "@/components/checkout/OrderSummary";
import PaymentMethods, { WALLETS } from "@/components/checkout/PaymentMethods";
import SectionDecor from "@/components/Home/SectionDecor";
import { useLanguage } from "@/context/LanguageContext";
import { isRecorded, typeLabel } from "@/lib/courseFormat";
import { priceLabel, toNumber } from "@/lib/coursePrice";
import { checkoutHref, courseHref, findCourse } from "@/lib/courseLink";

const DRAFT = "checkout-draft"; // what was typed, kept while the student logs in
const card = "rounded-md border border-gray-200 bg-white p-4 shadow-sm sm:p-5";

// Bangla digits, spaces, dashes and the country code are all fine
const cleanPhone = (value) =>
  value.replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d)).replace(/[^0-9]/g, "").replace(/^88(?=01)/, "");

// A full-page message: not found, already enrolled, or details received
const Notice = ({ Icon, title, text, href, action }) => (
  <main className="relative flex min-h-[60vh] items-center justify-center overflow-hidden bg-gradient-to-br from-[#eef9f8] via-white to-[#FFF3E8] px-4 py-16">
    <SectionDecor />
    <div role="status" className="relative w-full max-w-lg rounded-md border border-gray-200 bg-white p-8 text-center shadow-xl shadow-teal-900/5">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E6F7F5] text-3xl text-[#0b7f79]"><Icon aria-hidden="true" /></span>
      <h1 className="outfit mt-5 text-2xl text-gray-900">{title}</h1>
      <p className="mt-2 leading-relaxed text-gray-600">{text}</p>
      <Link href={href} className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#EA580C] px-6 py-3 font-bold text-white transition-colors hover:bg-[#C2410C]">
        {action} <LuArrowRight aria-hidden="true" />
      </Link>
    </div>
  </main>
);

export default function CheckoutPage() {
  const { courseid: courseId } = useParams();
  const router = useRouter();
  const { language } = useLanguage();
  const bn = language === "bn";

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [method, setMethod] = useState("bkash");
  const [form, setForm] = useState({ senderNumber: "", transactionId: "", paymentType: "bkash" });
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({});
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API}/courses`);
        const data = await res.json();
        const found = data.success && findCourse(data.data, courseId);
        if (found && !toNumber(priceLabel(found))) {
          router.replace(courseHref(found)); // a free course is joined on its own page
          return;
        }
        if (found) {
          setCourse(found);
          // An old link with the course number moves to the address with the course name
          if (found.slug && decodeURIComponent(String(courseId)) !== found.slug) router.replace(checkoutHref(found));
          // Someone who already has the course must not pay for it again
          const token = localStorage.getItem("token");
          if (token) {
            const access = await fetch(`${API}/enrollments/check-access/${found._id}`, { headers: { Authorization: `Bearer ${token}` } })
              .then((r) => r.json())
              .catch(() => null);
            if (access?.success && access.data?.hasAccess) setEnrolled(true);
            else {
              // Opening the checkout counts as an incomplete order until it is placed or paid
              fetch(`${API}/orders/checkout-start`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ courseId: found._id }),
              }).catch(() => null);
            }
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [courseId, router]);

  // Back from logging in: what they typed is still here
  useEffect(() => {
    try {
      const kept = JSON.parse(sessionStorage.getItem(DRAFT) || "null");
      sessionStorage.removeItem(DRAFT);
      if (kept?.courseId !== courseId) return;
      setMethod(kept.method);
      setForm(kept.form);
    } catch {
      /* nothing kept */
    }
  }, [courseId]);

  const digits = (n) => new Intl.NumberFormat(bn ? "bn-BD" : "en-US").format(n);
  const money = (n) => `৳\u00a0${digits(n)}`;

  const updateForm = (changes) => {
    setForm((f) => ({ ...f, ...changes }));
    setErrors((e) => {
      const next = { ...e };
      Object.keys(changes).forEach((key) => delete next[key]);
      return next;
    });
  };

  const post = async (path, body) => {
    const res = await fetch(`${API}/payment/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("token")}` },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message || "");
    return data.data;
  };

  const payWithBkash = async (amount) => {
    const payment = await post("bkash/initiate", { courseId: course._id, amount });
    if (payment?.isDemo) {
      await post("bkash/demo-complete", { paymentID: payment.paymentID, courseId: course._id, amount });
      router.push(`/checkout/success?${new URLSearchParams({ course: course.title, id: course._id, type: course.type || "" })}`);
    } else if (payment?.bkashURL) {
      window.location.href = payment.bkashURL;
    } else {
      throw new Error("");
    }
  };

  const handlePay = async () => {
    const senderNumber = cleanPhone(form.senderNumber);
    const transactionId = form.transactionId.trim();

    const found = {};
    if (method === "manual") {
      if (!/^01[3-9]\d{8}$/.test(senderNumber)) found.senderNumber = bn ? "১১ সংখ্যার সঠিক মোবাইল নম্বর দিন" : "Enter a valid 11-digit mobile number";
      if (!transactionId) found.transactionId = bn ? "ট্রানজেকশন আইডি দিন" : "Enter the transaction ID";
    }
    if (!agreed) found.agreed = bn ? "এগোতে হলে শর্তগুলোতে টিক দিন" : "Tick the box to agree before you continue";
    setErrors(found);
    const first = ["senderNumber", "transactionId"].find((name) => found[name]);
    if (first) document.getElementById(`checkout-${first}`)?.focus();
    if (Object.keys(found).length) return;

    if (!localStorage.getItem("token")) {
      sessionStorage.setItem(DRAFT, JSON.stringify({ courseId, method, form }));
      router.push(`/login?redirect=${encodeURIComponent(checkoutHref(course))}`);
      return;
    }

    setProcessing(true);
    const amount = toNumber(priceLabel(course));
    try {
      if (method === "bkash") {
        await payWithBkash(amount);
      } else {
        await post("manual/submit", {
          courseId: course._id,
          amount,
          courseName: course.title,
          senderNumber,
          transactionId,
          paymentType: form.paymentType,
          bankName: WALLETS.find((w) => w.id === form.paymentType)?.name, // the server stores the wallet under this name
        });
        setSubmitted(true);
        window.scrollTo(0, 0);
      }
    } catch (err) {
      const reason = /already enrolled/i.test(err.message)
        ? bn ? "এই কোর্সে আপনার একটা অর্ডার আগে থেকেই আছে। ড্যাশবোর্ডে দেখুন।" : "You already have an order for this course. See your dashboard."
        : bn ? "পেমেন্ট এগোয়নি। আবার চেষ্টা করুন, না হলে হোয়াটসঅ্যাপ-এ জানান।" : "The payment did not go through. Try again, or message us on WhatsApp.";
      setErrors({ pay: reason });
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div role="status" aria-label={bn ? "লোড হচ্ছে" : "Loading"} className="flex min-h-[70vh] items-center justify-center bg-[#f5faf9]">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-teal-100 border-t-[#0b7f79]" />
      </div>
    );
  }

  if (!course) {
    return <Notice Icon={LuBookOpen} title={bn ? "কোর্সটি পাওয়া যায়নি" : "Course not found"} text={bn ? "লিংকটা হয়তো পুরোনো। আমাদের সব কোর্স দেখে নিন।" : "The link may be old. Have a look at all our courses."} href="/courses" action={bn ? "সব কোর্স দেখুন" : "See all courses"} />;
  }

  if (enrolled) {
    return <Notice Icon={LuCheck} title={bn ? "আপনি এই কোর্সে আগে থেকেই আছেন" : "You already have this course"} text={course.title} href={`/learn/${course._id}`} action={bn ? "ক্লাস চালিয়ে যান" : "Continue learning"} />;
  }

  if (submitted) {
    return <Notice Icon={LuHourglass} title={bn ? "তথ্য পেয়েছি, ধন্যবাদ!" : "We have your details, thank you!"} text={bn ? "পেমেন্ট মিলিয়ে দেখে আমরা কোর্সটা চালু করে দেব। অবস্থা ড্যাশবোর্ডে দেখতে পাবেন।" : "We will check the payment and open your course. You can follow it on your dashboard."} href="/dashboard/user" action={bn ? "ড্যাশবোর্ডে যান" : "Go to dashboard"} />;
  }

  const price = toNumber(priceLabel(course));
  const recorded = isRecorded(course);
  const count = (value) => Number(value) || 0;
  const includes = [
    count(course.lectures) > 0 && { Icon: LuCirclePlay, text: bn ? `${digits(count(course.lectures))}টি ${recorded ? "ভিডিও" : "লাইভ"} ক্লাস` : `${course.lectures} ${recorded ? "video lessons" : "live classes"}` },
    count(course.totalProject) > 0 && { Icon: LuWrench, text: bn ? `${digits(count(course.totalProject))}টি প্রজেক্ট` : `${course.totalProject} projects` },
    count(course.totalExam) > 0 && { Icon: LuBookOpen, text: bn ? `${digits(count(course.totalExam))}টি পরীক্ষা` : `${course.totalExam} exams` },
    { Icon: LuAward, text: bn ? "সার্টিফিকেট" : "Certificate" },
    { Icon: LuUsers, text: bn ? "স্টুডেন্ট কমিউনিটি" : "Student community" },
  ].filter(Boolean);
  const steps = bn ? ["কোর্স", "পেমেন্ট", "ক্লাস শুরু"] : ["Course", "Payment", "Learn"];

  return (
    <main className="relative overflow-x-clip bg-gradient-to-br from-[#eef9f8] via-[#f8fcfb] to-[#FFF3E8] pb-12 pt-5 lg:pb-14 lg:pt-6">
      <div className="absolute inset-0 overflow-hidden [&_.decor-float]:hidden"><SectionDecor /></div>

      <div className="container relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link href={courseHref(course)} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-gray-600 transition-colors hover:text-[#C2410C]">
          <LuArrowLeft aria-hidden="true" /> {bn ? "কোর্সে ফিরে যান" : "Back to the course"}
        </Link>

        <div className="mb-5 mt-2 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="font-semibold text-2xl leading-tight text-gray-900">{bn ? "আর মাত্র এক ধাপ বাকি" : "Just one step left"}</h1>
            <p className="mt-0.5 text-sm text-gray-600">{bn ? "পেমেন্ট শেষ করে কোর্সে যোগ দিন।" : "Complete the payment to join the course."}</p>
          </div>
          <ol className="flex items-center self-start rounded-full border border-gray-200 bg-white py-1.5 pl-1.5 pr-4 text-[13px] font-medium shadow-sm lg:self-auto">
            {steps.map((step, i) => (
              <li key={step} aria-current={i === 1 ? "step" : undefined} className={`flex items-center ${i === 2 ? "text-gray-500" : "text-gray-900"}`}>
                {i > 0 && <span aria-hidden="true" className={`mx-2 h-0.5 w-4 sm:mx-3 sm:w-10 ${i === 1 ? "bg-[#0b7f79]" : "bg-gray-300"}`} />}
                <span className={`mr-1.5 flex h-6 w-6 shrink-0 text-xs items-center justify-center rounded-full ${i === 0 ? "bg-[#0b7f79] text-white" : i === 1 ? "bg-[#EA580C] text-white ring-[3px] ring-[#EA580C]/15" : "border-2 border-gray-300 bg-white"}`}>
                  {i === 0 ? <LuCheck aria-hidden="true" /> : digits(i + 1)}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0 space-y-5">
            <section className={card}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <img src={course.image} alt="" className="aspect-video w-full shrink-0 rounded-md border border-gray-100 object-cover sm:w-40" />
                <div className="min-w-0">
                  <span className="inline-block rounded-md bg-[#0b7f79] px-2 py-0.5 text-xs font-medium text-white">{typeLabel(course, bn)}</span>
                  <h2 className="mt-1.5 text-lg font-semibold leading-snug text-gray-900">{course.title}</h2>
                  <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-gray-600">
                    {count(course.totalRating) > 0 && <span className="flex items-center gap-1.5"><FaStar aria-hidden="true" className="text-amber-400" /> <b className="font-semibold text-gray-900">{digits(Number(course.rating))}</b> ({digits(count(course.totalRating))})</span>}
                    {count(course.durationMonth) > 0 && <span className="flex items-center gap-1.5"><LuClock aria-hidden="true" className="text-[#0b7f79]" /> {bn ? `${digits(count(course.durationMonth))} মাস` : `${course.durationMonth} months`}</span>}
                    {count(course.totalStudentsEnroll) > 0 && <span className="flex items-center gap-1.5"><LuUsers aria-hidden="true" className="text-[#0b7f79]" /> {bn ? `${digits(count(course.totalStudentsEnroll))}+ শিক্ষার্থী` : `${course.totalStudentsEnroll}+ students`}</span>}
                  </p>
                </div>
              </div>
              <ul aria-label={bn ? "কোর্সে যা পাবেন" : "What you get"} className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-gray-100 pt-3.5">
                {includes.map(({ Icon, text }) => (
                  <li key={text} className="flex items-center gap-1.5 text-[13px] text-gray-700">
                    <Icon aria-hidden="true" className="text-base text-[#0b7f79]" /> {text}
                  </li>
                ))}
              </ul>
            </section>

            <section className={card}>
              <h2 className="mb-3 text-base font-semibold text-gray-900">{bn ? "কীভাবে পেমেন্ট করবেন?" : "How would you like to pay?"}</h2>
              <PaymentMethods method={method} onMethod={(m) => { setMethod(m); setErrors({}); }} form={form} onForm={updateForm} errors={errors} amount={money(price)} digits={digits} bn={bn} />
            </section>
          </div>

          <OrderSummary
            course={course}
            price={price}
            fullPrice={toNumber(course.fee)}
            money={money}
            digits={digits}
            method={method}
            agreed={agreed}
            onAgree={(on) => { setAgreed(on); setErrors((e) => ({ ...e, agreed: undefined })); }}
            agreeError={errors.agreed}
            error={errors.pay}
            processing={processing}
            onPay={handlePay}
            bn={bn}
          />
        </div>
      </div>
    </main>
  );
}
