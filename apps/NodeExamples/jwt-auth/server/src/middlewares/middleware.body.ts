import express from "express";

// Reads a JSON body into req.body. The limit is small on purpose: a login or logout body is a few hundred bytes,
// so anything bigger is refused with 413 before it is read. Invalid JSON answers 400 (the error middleware maps both).
export const JSON_BODY_LIMIT = "10kb";

export const jsonBody = express.json({ limit: JSON_BODY_LIMIT, type: "application/json" });
