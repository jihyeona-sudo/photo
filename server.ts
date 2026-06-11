import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API endpoint to fetch live product image URLs from 193igusa.com
  app.get("/api/igusa-data", async (req, res) => {
    try {
      console.log("Fetching live images from 193igusa.com...");
      
      const headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      };

      // Fetch homepage, all-collections page, specific high-priority product pages, and full products catalog JSON
      const [homeRes, collRes, melodyRes, bishoujoRes, roseRes, productsRes] = await Promise.allSettled([
        fetch("https://193igusa.com/", { headers }),
        fetch("https://193igusa.com/collections/all", { headers }),
        fetch("https://193igusa.com/products/melody-shoulder-bag", { headers }),
        fetch("https://193igusa.com/products/%E7%BE%8E%E5%B0%91%E5%A5%B3-t-shirt", { headers }),
        fetch("https://193igusa.com/products/rose-skirt-1", { headers }),
        fetch("https://193igusa.com/ko-kr/products.json?limit=150", { headers })
      ]);

      let html = "";
      if (homeRes.status === "fulfilled" && homeRes.value.ok) {
        html += await homeRes.value.text();
      }
      if (collRes.status === "fulfilled" && collRes.value.ok) {
        html += await collRes.value.text();
      }
      if (melodyRes.status === "fulfilled" && melodyRes.value.ok) {
        html += await melodyRes.value.text();
      }
      if (bishoujoRes.status === "fulfilled" && bishoujoRes.value.ok) {
        html += await bishoujoRes.value.text();
      }
      if (roseRes.status === "fulfilled" && roseRes.value.ok) {
        html += await roseRes.value.text();
      }
      if (productsRes.status === "fulfilled" && productsRes.value.ok) {
        html += await productsRes.value.text();
      }

      if (!html) {
        throw new Error("Could not fetch page contents from 193igusa.com");
      }

      // Regexes to extract CDN and internal shopify image URLs
      const imgRegex = /https:\/\/cdn\.shopify\.com\/s\/files\/[^\s"']+\.(?:jpg|jpeg|png|webp|gif)/g;
      const internalImgRegex = /\/\/193igusa\.com\/cdn\/shop\/[^\s"']+\.(?:jpg|jpeg|png|webp|gif)/g;
      
      let images: string[] = [];
      let match;
      
      while ((match = imgRegex.exec(html)) !== null) {
        images.push(match[0]);
      }
      while ((match = internalImgRegex.exec(html)) !== null) {
        images.push("https:" + match[0]);
      }

      // Clean, filter, and deduplicate
      images = Array.from(new Set(images)).map(url => {
        // Strip out Shopify size scaling parameters like _110x110, _360x, etc., and query params
        let clean = url.split("?")[0];
        // Replace typical thumbnail dimensions to get high-res images
        clean = clean.replace(/_(?:[0-9]+x[0-9]*|[0-9]*x[0-9]+|small|medium|large|grande)(?=\.[a-z]+)/gi, "");
        return clean;
      });

      // Filter out files that are clearly small elements, icons, payment badges, or theme indicators
      const filterKeywords = [
        "payment", "icon", "badge", "logo", "avatar", "gift-card", 
        "trust", "star", "loading", "arrow", "checkbox", "cart"
      ];
      images = images.filter(url => {
        const lower = url.toLowerCase();
        return !filterKeywords.some(keyword => lower.includes(keyword));
      });

      res.json({
        success: true,
        images: images
      });
    } catch (error: any) {
      console.error("Error scraping 193igusa:", error.message);
      res.json({
        success: false,
        error: error.message,
        images: []
      });
    }
  });

  // Vite dev or production server routing
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express custom server running on http://localhost:${PORT}`);
  });
}

startServer();
