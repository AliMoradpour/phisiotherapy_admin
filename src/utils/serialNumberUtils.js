export const formatSerialNumber = (input) => {
  if (!input) return null;

  const cleaned = input.replace(/[^A-Z0-9]/gi, "").toUpperCase();

  if (cleaned.length !== 16) {
    return null;
  }

  const part1 = cleaned.substring(0, 8); // DC5WC3NR
  const part2 = cleaned.substring(8, 16); // SKG52508

  return `ER-${part1}-${part2}`;
};

export const validateSerialNumberFormat = (value) => {
  if (!value) return false;

  const cleaned = value.replace(/\s/g, "").toUpperCase();

  const withoutPrefix = cleaned.replace(/^ER-?/i, "").replace(/-/g, "");

  if (withoutPrefix.length !== 16) {
    return false;
  }

  return /^[A-Z0-9]{16}$/i.test(withoutPrefix);
};

export const cleanSerialNumber = (value) => {
  if (!value) return "";
  return value.replace(/\s/g, "").toUpperCase().replace(/^ER-?/i, "").replace(/-/g, "");
};

export const getSerialNumberPreview = (input) => {
  if (!input) return "";

  const cleaned = cleanSerialNumber(input);

  if (cleaned.length === 0) {
    return "";
  } else if (cleaned.length <= 8) {
    return `ER-${cleaned}`;
  } else if (cleaned.length <= 16) {
    const part1 = cleaned.substring(0, 8);
    const part2 = cleaned.substring(8);
    return `ER-${part1}-${part2}`;
  } else {
    // Truncate if too long
    const part1 = cleaned.substring(0, 8);
    const part2 = cleaned.substring(8, 16);
    return `ER-${part1}-${part2}`;
  }
};


export const parseSerialNumber = (input) => {
  const cleaned = cleanSerialNumber(input);

  if (cleaned.length !== 16) {
    return null;
  }

  return {
    prefix: "ER",
    part1: cleaned.substring(0, 8),
    part2: cleaned.substring(8, 16),
    full: `ER-${cleaned.substring(0, 8)}-${cleaned.substring(8, 16)}`,
  };
};
