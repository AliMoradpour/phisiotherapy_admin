export const submitPaymentForm = (redirectUrl, params) => {
  try {
    // Validate inputs
    if (!redirectUrl || typeof redirectUrl !== "string") {
      throw new Error("Invalid redirect URL");
    }

    if (!params || typeof params !== "object") {
      throw new Error("Invalid payment parameters");
    }

    // Create a hidden form element
    const form = document.createElement("form");
    form.method = "POST";
    form.action = redirectUrl;
    form.style.display = "none";

    // Add all parameters as hidden input fields
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = String(value);
        form.appendChild(input);
      }
    });

    // Append form to body
    document.body.appendChild(form);

    // Submit form
    form.submit();

    // Clean up after a short delay
    setTimeout(() => {
      if (document.body.contains(form)) {
        document.body.removeChild(form);
      }
    }, 1000);
  } catch (error) {
    console.error("Payment form submission error:", error);
    throw error;
  }
};

/**
 * Validates payment parameters before submission
 * @param {Object} params - Payment parameters to validate
 * @returns {boolean} - True if valid
 */
export const validatePaymentParams = (params) => {
  const requiredFields = ["MerchantID", "TerminalID", "Token"];

  for (const field of requiredFields) {
    if (!params[field]) {
      console.error(`Missing required payment parameter: ${field}`);
      return false;
    }
  }

  return true;
};

/**
 * Parse query parameters from payment result URL
 * @param {URLSearchParams} searchParams - URL search parameters
 * @returns {Object} - Parsed payment result data
 */
export const parsePaymentResult = (searchParams) => {
  return {
    success: searchParams.get("success") === "true" || searchParams.get("status") === "success",
    status: searchParams.get("status"),
    message: searchParams.get("message"),
    errorCode: searchParams.get("errorCode"),
    transactionId: searchParams.get("transactionId") || searchParams.get("transaction_id"),
    amount: searchParams.get("amount"),
    // Add any other fields your backend might return
  };
};

export const formatTimeRemaining = (minutes) => {
  if (!minutes || minutes < 0) return "Expired";

  const days = Math.floor(minutes / (24 * 60));
  const hours = Math.floor((minutes % (24 * 60)) / 60);
  const mins = minutes % 60;

  const parts = [];
  if (days > 0) parts.push(`${days} day${days !== 1 ? "s" : ""}`);
  if (hours > 0) parts.push(`${hours} hour${hours !== 1 ? "s" : ""}`);
  if (mins > 0 && days === 0) parts.push(`${mins} minute${mins !== 1 ? "s" : ""}`);

  return parts.join(", ") || "Less than a minute";
};

export const isSubscriptionConflictError = (error) => {
  if (!error) return false;

  const status = error?.status;
  const message = String(error?.message || "").toLowerCase();

  return status === 409 || message.includes("active subscription") || message.includes("already subscribed");
};
