const REQUIRED_FIELDS = ["wardId","notificationType","recipientId"];

/**
 * Add bed availability notification rules
 * Reusable WardWatch feature foundation.
 */

export const featureName = "Add bed availability notification rules";

export const requiredFields = Object.freeze([...REQUIRED_FIELDS]);

export function validateRecord(record) {
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    return {
      valid: false,
      errors: ["A record object is required."]
    };
  }

  const errors = REQUIRED_FIELDS
    .filter((field) => {
      const value = record[field];
      return value === undefined ||
        value === null ||
        String(value).trim() === "";
    })
    .map((field) => ${field} is required.);

  return {
    valid: errors.length === 0,
    errors
  };
}

export function createRecord(input) {
  const validation = validateRecord(input);

  if (!validation.valid) {
    const error = new Error(validation.errors.join(" "));
    error.validationErrors = validation.errors;
    throw error;
  }

  return Object.freeze({
    ...input,
    createdAt: input.createdAt || new Date().toISOString()
  });
}
