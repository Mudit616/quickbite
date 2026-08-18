// src/middleware/asyncHandler.js
//
// Wraps an async route/controller function so any thrown error or
// rejected promise is forwarded to next(err) automatically, instead of
// crashing the process or requiring a try/catch in every controller.
// Usage (Step 3+): router.get("/x", asyncHandler(controllerFn))

const asyncHandler = (requestHandler) => (req, res, next) => {
  Promise.resolve(requestHandler(req, res, next)).catch(next);
};

export default asyncHandler;
