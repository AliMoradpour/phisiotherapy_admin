export const submitPaymentForm = (redirectUrl, params) => {
  console.log("🚀 Submitting payment form to Sizpay:", { redirectUrl, params });

  // Create a hidden form to submit to Sizpay
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = redirectUrl;
  form.style.display = 'none';

  // Add form fields from params (MerchantID, TerminalID, Token)
  Object.keys(params).forEach(key => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = key;
    input.value = params[key];
    form.appendChild(input);
  });

  // Append form to body
  document.body.appendChild(form);
  
  // Submit immediately to redirect to Sizpay
  form.submit();
  
  // Clean up after a short delay
  setTimeout(() => {
    if (form.parentNode) {
      form.parentNode.removeChild(form);
    }
  }, 1000);
};