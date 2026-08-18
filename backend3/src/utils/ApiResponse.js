// src/utils/ApiResponse.js
//
// Standard shape for every successful response, per the architecture
// doc's response-format spec:
//   { success: true, message, data, meta? }
// `meta` is only included when explicitly provided (paginated list
// endpoints), so it never shows up as a stray `null` on simple responses.

class ApiResponse {
  /**
   * @param {number} statusCode - HTTP status code to send.
   * @param {string} message - Human-readable summary of what happened.
   * @param {*} [data=null] - Payload returned to the client.
   * @param {object} [meta] - Optional pagination/metadata block.
   */
  constructor(statusCode, message, data = null, meta = undefined) {
    this.success = statusCode < 400;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
    if (meta !== undefined) {
      this.meta = meta;
    }
  }

  /**
   * Sends this response on the given Express `res`, using `statusCode`
   * as the HTTP status and omitting `statusCode` itself from the JSON
   * body (it belongs in the HTTP status line, not the payload).
   */
  send(res) {
    const { statusCode, ...body } = this;
    return res.status(statusCode).json(body);
  }
}

export default ApiResponse;
