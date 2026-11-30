const fs = require("fs");
const csv = require("csv-parser");
const mongoose = require("mongoose");
require("dotenv").config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/shopkart";

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  brand: { type: String, default: "Amazon Verified" },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  mrp: { type: Number, required: true },
  stock: { type: Number, default: 25 },
  rating: { type: Number, default: 4.5 },
  image: { type: String, required: true },
  desc: { type: String, default: "" },
  tags: [String]
});

const Product = mongoose.model("Product", productSchema);

const parsePrice = (val, fallback) => {
  if (!val) return fallback;
  const num = parseFloat(String(val).replace(/[₹,]/g, "").trim());
  return isNaN(num) ? fallback : num;
};

const mapCategory = (rawCat = "") => {
  const lower = rawCat.toLowerCase();
  if (lower.includes("smartphone") || lower.includes("mobile")) return "Mobiles";
  if (lower.includes("laptop") || lower.includes("computer")) return "Laptops";
  if (lower.includes("kitchen") || lower.includes("home")) return "Kitchen";
  if (lower.includes("watch") || lower.includes("fashion")) return "Fashion";
  return "Electronics";
};

const importKaggleData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB for amazon.csv import...");

    const products = [];
    const seenIds = new Set();

    fs.createReadStream("../dataset/amazon.csv")
      .pipe(csv())
      .on("data", (row) => {
        if (seenIds.has(row.product_id)) return;
        seenIds.add(row.product_id);

        const title = row.product_name || "Amazon Product";
        const brand = title.split(" ")[0] || "Amazon";
        const price = parsePrice(row.discounted_price, 499);
        const mrp = parsePrice(row.actual_price, Math.round(price * 1.3));
        const rating = parseFloat(row.rating) || 4.3;
        const mappedCat = mapCategory(row.category);

        products.push({
          title: title,
          brand: brand,
          category: mappedCat,
          price: price,
          mrp: mrp < price ? price : mrp,
          stock: 30,
          rating: rating,
          image: row.img_link,
          desc: (row.about_product || "").split("|").join(" • "),
          tags: [
            mappedCat.toLowerCase(),
            brand.toLowerCase(),
            ...(row.category ? row.category.toLowerCase().split("|") : [])
          ]
        });
      })
      .on("end", async () => {
        await Product.insertMany(products);
        console.log(`Successfully imported ${products.length} real Amazon products into MongoDB!`);
        mongoose.connection.close();
      });
  } catch (err) {
    console.error("Error importing amazon.csv:", err);
  }
};

importKaggleData();