/**
 * Safely extracts error message from various error formats
 * Prevents React error: "Objects are not valid as a React child"
 * 
 * @param {any} error - Error object, string, or response data
 * @param {string} defaultMessage - Default message if error can't be extracted
 * @returns {string} - Safe string error message
 */
export const extractErrorMessage = (error, defaultMessage = 'An error occurred') => {
  // If it's already a string, return it
  if (typeof error === 'string') {
    return error;
  }

  // If it's null or undefined, return default
  if (!error) {
    return defaultMessage;
  }

  // If it's an object, try to extract message
  if (typeof error === 'object') {
    // Check common error message properties
    if (error.message) {
      return String(error.message);
    }
    if (error.sqlMessage) {
      return String(error.sqlMessage);
    }
    if (error.error) {
      return extractErrorMessage(error.error, defaultMessage);
    }
    if (error.data) {
      return extractErrorMessage(error.data, defaultMessage);
    }
    // If it's an error object with code, create a user-friendly message
    if (error.code) {
      return `Database error: ${error.code}`;
    }
    // Last resort: stringify the object (but this shouldn't happen)
    return defaultMessage;
  }

  // Convert to string as last resort
  return String(error) || defaultMessage;
};

/**
 * Extracts error from API response
 * @param {object} response - API response object
 * @param {string} defaultMessage - Default error message
 * @returns {string} - Error message string
 */
export const extractResponseError = (response, defaultMessage = 'Request failed') => {
  if (!response) {
    return defaultMessage;
  }

  // Check response.data.data (backend error format)
  if (response.data?.data) {
    return extractErrorMessage(response.data.data, defaultMessage);
  }

  // Check response.data.error
  if (response.data?.error) {
    return extractErrorMessage(response.data.error, defaultMessage);
  }

  return defaultMessage;
};

/**
 * Extracts error from catch block error
 * @param {Error} err - Caught error
 * @param {string} defaultMessage - Default error message
 * @returns {string} - Error message string
 */
export const extractCatchError = (err, defaultMessage = 'An error occurred') => {
  // Check if it's an axios error with response
  if (err.response) {
    return extractResponseError(err.response, defaultMessage);
  }

  // Check error message
  if (err.message) {
    return String(err.message);
  }

  // Fallback to default
  return defaultMessage;
};

