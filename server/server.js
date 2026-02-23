const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const swaggerUi = require("swagger-ui-express");
const swaggerSpecs = require("./config/swagger");

dotenv.config();
connectDB();
const app = express();
app.set("trust proxy", true);
const CLIENT_URL = process.env.CLIENT_URL || "*";
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  }),
);
app.use(express.json());
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

// app.get("/uploads/*", (req, res) => {
//   const safePath = path
//     .normalize(decodeURIComponent(req.path))
//     .replace(/^(\.\.[\/\\])+/, "");
//   const absolutePath = path.join(__dirname, safePath);

//   if (!absolutePath.startsWith(path.join(__dirname, "uploads"))) {
//     return res.status(403).send("Access denied");
//   }

//   if (!fs.existsSync(absolutePath)) {
//     return res.status(404).send("File not found");
//   }

//   res.setHeader("X-Content-Type-Options", "nosniff");
//   res.sendFile(absolutePath);
// });

app.use("/uploads", express.static(path.join(__dirname, "uploads"), { fallthrough: false }));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/users"));
app.use("/api/projects", require("./routes/projects"));
app.use("/api/forms", require("./routes/forms"));
app.use("/api/public/forms", require("./routes/publicForms"));
app.use("/api/analytics", require("./routes/analytics"));
app.use("/api/ai", require("./routes/ai"));
app.use("/api/auth/2fa", require("./routes/twoFactor"));
app.use("/api/upload", require("./routes/upload"));
app.use("/api/admin", require("./routes/admin"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

