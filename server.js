import express from "express";
import cors from "cors";
import compression from "compression";
import { connectDB } from "./config/db.js";
import foodRouter from "./routes/foodRoute.js";
import userRouter from "./routes/userRoute.js";
import orderRouter from "./routes/orderRoute.js";
import promoRouter from "./routes/promoRoute.js";
import restaurantRouter from "./routes/restaurantRoute.js";
import 'dotenv/config';

const app  = express();
const port = process.env.PORT || 4000;

// ── Gzip/Brotli-style compression on all JSON + text responses ──
app.use(compression());

app.use(express.json());

app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        // Add your deployed Vercel URLs here after deployment, e.g.:
        "https://food-del-frontend-six-ruddy.vercel.app/",
        "https://food-del-admin-ebon.vercel.app/",
    ],
    credentials: true,
}));

connectDB();

/*
  ══════════════════════════════════════════════════════════
  PERFORMANCE FIX — "Use efficient cache lifetimes" (92 KiB)
  Food images never change once uploaded (admin uploads a new
  file = new filename via Date.now() prefix in multer config),
  so it's always safe to cache them for a full year and mark
  them `immutable` — the browser will NEVER re-check with the
  server, it just uses the cached copy instantly on repeat visits.
  ══════════════════════════════════════════════════════════
*/
app.use("/images", express.static('uploads', {
    maxAge: '365d',
    immutable: true,
    etag: true,
    lastModified: true,
    setHeaders: (res) => {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }
}));

app.use("/api/food",       foodRouter);
app.use("/api/user",       userRouter);
app.use("/api/order",      orderRouter);
app.use("/api/promo",      promoRouter);
app.use("/api/restaurant", restaurantRouter);

app.get("/", (req, res) => res.send("API Working"));

app.listen(port, () => console.log(`Server started on http://localhost:${port}`));
