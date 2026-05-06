/**
 * utils/helpers.js — Shared utility functions for the server.
 */

/**
 * Sanitise a string: trim whitespace, cap length.
 * @param {string} str
 * @param {number} maxLen
 * @returns {string}
 */
function sanitise(str, maxLen = 30) {
  if (typeof str !== "string") return "";
  return str.trim().slice(0, maxLen);
}

/**
 * Sleep for `ms` milliseconds (useful for staged async flows).
 * @param {number} ms
 * @returns {Promise<void>}
 */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = { sanitise, sleep };
