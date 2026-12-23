const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const env = require("./config/env");

const publicRoutes = require("./routes/publicRoutes");
const profileRoutes = require("./routes/profileRoutes");
const projectRoutes = require("./routes/projectRoutes");
const messageRoutes = require("./routes/messageRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const sessionRoutes = require("./routes/sessionRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Behind a hosting proxy, req.ip must be read from X-Forwarded-For; otherwise every
// visitor looks like the proxy and all of them share one rate-limit bucket.
app.set("trust proxy", env.TRUST_PROXY);

const isProduction = env.NODE_ENV === "production";

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isProduction ? 300 : 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many API requests. Please try again later." },
});

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isProduction ? 10 : 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many contact submissions. Please try again later." },
});

const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isProduction ? 180 : 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many admin requests. Please wait and try again." },
});

app.use(helmet());

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);

app.use("/api/contact", contactLimiter);
app.use("/api/admin", adminLimiter);
app.use("/api", apiLimiter);
app.use(express.json({ limit: "1mb" }));

// Admin responses carry private data; browsers and proxies must not store them.
app.use("/api/admin", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

app.use("/api", publicRoutes);
app.use("/api/admin/session", sessionRoutes);
app.use("/api/admin/profile", profileRoutes);
app.use("/api/admin/projects", projectRoutes);
app.use("/api/admin/messages", messageRoutes);
app.use("/api/admin/upload", uploadRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: "Route not found.",
  });
});

app.use(errorHandler);

if (require.main === module) {
  global.portfolioServer = app.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
  });
  global.portfolioServer.ref();
}

module.exports = app;
