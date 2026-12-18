// Only paths inside this site, and never back to the sign in or sign up page
export const safeRedirect = (value) => {
  if (!value || !/^\/(?![/\\])/.test(value) || /^\/(login|register)(?=$|[/?#])/.test(value)) return "/";
  return value;
};

export const withRedirect = (path, redirectTo) =>
  redirectTo === "/" ? path : `${path}?redirect=${encodeURIComponent(redirectTo)}`;

export const saveSession = (token, user) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
};

// Sends the visitor to Google; /auth/google/callback finishes the sign in. False when it is not set up.
export const startGoogle = (redirectTo) => {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!clientId) return false;
  localStorage.setItem("authRedirect", redirectTo);
  const query = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${window.location.origin}/auth/google/callback`,
    response_type: "token",
    scope: "openid email profile",
  });
  window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${query}`;
  return true;
};

// Server messages in the visitor's language
export const authError = (message = "", bn) => {
  if (/not found/i.test(message))
    return bn ? "এই ইমেইল বা ফোন নম্বরে কোনো অ্যাকাউন্ট পাওয়া যায়নি।" : "We could not find an account with that email or phone number.";
  if (/incorrect password/i.test(message))
    return bn ? "পাসওয়ার্ড ঠিক হয়নি। আবার চেষ্টা করুন।" : "That password is not right. Please try again.";
  if (/E11000|duplicate|already/i.test(message))
    return bn ? "এই ইমেইল বা ফোন নম্বরে আগে থেকেই অ্যাকাউন্ট আছে। সাইন ইন করুন।" : "An account with this email or phone number already exists. Please sign in.";
  if (/valid (email|phone)/i.test(message))
    return bn ? "ইমেইল বা ফোন নম্বরটা ঠিক আছে কি না দেখুন।" : "Please check the email or phone number.";
  if (!message || /failed to fetch|network|load failed/i.test(message))
    return bn ? "সংযোগ পাওয়া যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।" : "We could not connect. Please try again in a moment.";
  return bn ? "কিছু একটা সমস্যা হয়েছে। তথ্যগুলো দেখে আবার চেষ্টা করুন।" : message;
};
