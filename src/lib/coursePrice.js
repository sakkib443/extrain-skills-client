// "৫০০০৳", "5,000৳" or "5000" -> 5000
export const toNumber = (value) =>
  Number(
    String(value ?? "")
      .replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d))
      .replace(/[^0-9]/g, "")
  );

// The price label a student pays: the offer price when there is one, otherwise the regular fee
export const priceLabel = (course) => course.offerPrice?.trim() || course.fee;
