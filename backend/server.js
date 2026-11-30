const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/shopkart";

const productSchema = new mongoose.Schema({
  title: String,
  brand: String,
  category: String,
  price: Number,
  mrp: Number,
  stock: Number,
  rating: Number,
  image: String,
  desc: String,
  tags: [String]
});
const Product = mongoose.model('Product', productSchema);

const orderSchema = new mongoose.Schema({
  orderId: String,
  customerName: String,
  phone: String,
  address: String,
  paymentMethod: String,
  items: [
    {
      title: String,
      brand: String,
      price: Number,
      qty: Number,
      image: String
    }
  ],
  totalAmount: Number,
  status: { type: String, default: "Confirmed - Out for 11-min Delivery" },
  createdAt: { type: Date, default: Date.now }
});
const Order = mongoose.model('Order', orderSchema);

// Every single item below is completely unique — NO cloning, NO repeated products
const uniqueProductsCatalog = [
  // --- MOBILES (Each phone is a completely different model & image) ---
  { title: "Samsung Galaxy S24 Ultra 5G (Titanium Gray)", brand: "Samsung", category: "Mobiles", price: 129999, mrp: 149999, stock: 15, rating: 4.9, image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=600&q=80", desc: "Built-in S Pen, 200MP quad telephoto camera, and Snapdragon 8 Gen 3.", tags: ["mobiles", "samsung", "s24"] },
  { title: "Samsung Galaxy A55 5G (Awesome Iceblue)", brand: "Samsung", category: "Mobiles", price: 39999, mrp: 45999, stock: 25, rating: 4.5, image: "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?auto=format&fit=crop&w=600&q=80", desc: "Metal frame build with 120Hz Super AMOLED display and Knox Vault security.", tags: ["mobiles", "samsung", "a55"] },
  { title: "Samsung Galaxy Z Flip 5 Foldable (Mint)", brand: "Samsung", category: "Mobiles", price: 79999, mrp: 99999, stock: 12, rating: 4.7, image: "https://images.unsplash.com/photo-1591337676887-a217a6970a8a?auto=format&fit=crop&w=600&q=80", desc: "Compact pocket-sized foldable smartphone with Flex Window cover screen.", tags: ["mobiles", "samsung", "flip"] },
  { title: "Apple iPhone 15 Pro Max (Natural Titanium)", brand: "Apple", category: "Mobiles", price: 139900, mrp: 159900, stock: 18, rating: 4.9, image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=600&q=80", desc: "Forged in titanium with A17 Pro chip and 5x optical zoom camera.", tags: ["mobiles", "apple", "iphone"] },
  { title: "OnePlus 12 5G Hasselblad Edition (Flowy Emerald)", brand: "OnePlus", category: "Mobiles", price: 64999, mrp: 69999, stock: 22, rating: 4.7, image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=600&q=80", desc: "2K 120Hz ProXDR display with 100W SUPERVOOC ultra-fast charging.", tags: ["mobiles", "oneplus", "12"] },
  { title: "Nothing Phone (2a) Plus Glyph 5G (Black)", brand: "Nothing", category: "Mobiles", price: 27999, mrp: 31999, stock: 30, rating: 4.5, image: "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=600&q=80", desc: "Iconic transparent rear design with customizable LED Glyph interface.", tags: ["mobiles", "nothing", "5g"] },

  // --- LAPTOPS ---
  { title: "Apple MacBook Air M3 13-inch (Midnight)", brand: "Apple", category: "Laptops", price: 114900, mrp: 134900, stock: 14, rating: 4.9, image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80", desc: "Thin, fanless aluminum laptop powered by Apple M3 with 18-hour battery.", tags: ["laptops", "apple", "macbook"] },
  { title: "HP Victus 15 Gaming Ryzen 7 RTX 4060", brand: "HP", category: "Laptops", price: 74990, mrp: 94990, stock: 16, rating: 4.5, image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80", desc: "144Hz FHD gaming display with OMEN Tempest dual-fan cooling.", tags: ["laptops", "hp", "gaming"] },
  { title: "Dell XPS 13 Plus OLED Touch Ultrabook", brand: "Dell", category: "Laptops", price: 124990, mrp: 149990, stock: 10, rating: 4.7, image: "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=600&q=80", desc: "Edge-to-edge 3.5K OLED InfinityEdge touchscreen in CNC aluminum.", tags: ["laptops", "dell", "xps"] },
  { title: "Lenovo IdeaPad Slim 5 OLED Laptop", brand: "Lenovo", category: "Laptops", price: 62990, mrp: 79990, stock: 20, rating: 4.6, image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80", desc: "Vibrant 100% DCI-P3 OLED panel built for work and entertainment.", tags: ["laptops", "lenovo", "ideapad"] },
  { title: "ASUS ROG Strix G16 165Hz Esports Laptop", brand: "ASUS", category: "Laptops", price: 129990, mrp: 159990, stock: 9, rating: 4.8, image: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=600&q=80", desc: "Intel Core i9 processor with tri-fan cooling and per-key RGB keyboard.", tags: ["laptops", "asus", "rog"] },

  // --- OIL & GHEE ---
  { title: "Fortune Sunlite Refined Sunflower Oil (1L)", brand: "Fortune", category: "Oil & ghee", price: 145, mrp: 180, stock: 60, rating: 4.5, image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80", desc: "Light, healthy cooking oil fortified with Vitamins A and D.", tags: ["oil", "fortune"] },
  { title: "Saffola Gold Pro Healthy Blended Oil (1L)", brand: "Saffola", category: "Oil & ghee", price: 185, mrp: 220, stock: 45, rating: 4.6, image: "https://images.unsplash.com/photo-1620706857370-e1b5f4d23212?auto=format&fit=crop&w=600&q=80", desc: "Dual-seed technology with balanced MUFA and PUFA for heart health.", tags: ["oil", "saffola"] },
  { title: "Amul Pure Cow Ghee Jar (1L)", brand: "Amul", category: "Oil & ghee", price: 650, mrp: 720, stock: 35, rating: 4.9, image: "https://images.unsplash.com/photo-1574856344391-372032e60d7d?auto=format&fit=crop&w=600&q=80", desc: "Traditional rich aroma and granular texture made from fresh cream.", tags: ["ghee", "amul"] },
  { title: "Dhara Kachi Ghani Pure Mustard Oil (1L)", brand: "Dhara", category: "Oil & ghee", price: 160, mrp: 195, stock: 50, rating: 4.4, image: "https://images.unsplash.com/photo-1550989460-0adf9ea622e2?auto=format&fit=crop&w=600&q=80", desc: "Cold-pressed pungent mustard oil for authentic Indian curries.", tags: ["oil", "dhara"] },

  // --- ATTA & RICE ---
  { title: "Aashirvaad Shudh Chakki Whole Wheat Atta (5kg)", brand: "Aashirvaad", category: "Atta & rice", price: 245, mrp: 290, stock: 55, rating: 4.8, image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80", desc: "0% Maida, 100% MP Sharbati wheat grains for soft, fluffy rotis.", tags: ["atta", "aashirvaad"] },
  { title: "India Gate Classic Aged Basmati Rice (5kg)", brand: "India Gate", category: "Atta & rice", price: 475, mrp: 550, stock: 40, rating: 4.8, image: "https://images.unsplash.com/photo-1516684732162-7984084bfe17?auto=format&fit=crop&w=600&q=80", desc: "2-year aged extra-long slender basmati grains for royal biryani.", tags: ["rice", "india gate"] },
  { title: "Pillsbury Multigrain Chakki Atta (5kg)", brand: "Pillsbury", category: "Atta & rice", price: 295, mrp: 350, stock: 30, rating: 4.5, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80", desc: "Blended with 7 natural whole grains rich in dietary fiber.", tags: ["atta", "pillsbury"] },

  // --- TEA & COFFEE ---
  { title: "Tata Tea Premium Desh Ki Chai (500g)", brand: "Tata Tea", category: "Tea & coffee", price: 290, mrp: 340, stock: 60, rating: 4.7, image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=600&q=80", desc: "Unique blend of big and small tea leaves for rich taste and aroma.", tags: ["tea", "tata"] },
  { title: "Nescafe Classic 100% Pure Instant Coffee (200g)", brand: "Nescafe", category: "Tea & coffee", price: 540, mrp: 610, stock: 45, rating: 4.8, image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80", desc: "Signature roasted coffee beans for an invigorating morning kick.", tags: ["coffee", "nescafe"] },
  { title: "Taj Mahal Rich & Flavourful Leaf Tea (500g)", brand: "Taj Mahal", category: "Tea & coffee", price: 375, mrp: 425, stock: 35, rating: 4.6, image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80", desc: "Handpicked Assam tea leaves graded by master tea blenders.", tags: ["tea", "taj mahal"] },

  // --- NUTRITION & PROTEIN ---
  { title: "MuscleBlaze Biozyme Performance Whey (1kg)", brand: "MuscleBlaze", category: "Nutrition & protein", price: 2499, mrp: 3199, stock: 25, rating: 4.8, image: "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=600&q=80", desc: "25g protein per scoop with Enhanced Absorption Formula for recovery.", tags: ["protein", "muscleblaze"] },
  { title: "Optimum Nutrition Gold Standard Whey (900g)", brand: "Optimum Nutrition", category: "Nutrition & protein", price: 3899, mrp: 4599, stock: 20, rating: 4.9, image: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&w=600&q=80", desc: "World's #1 whey protein isolate with 5.5g naturally occurring BCAAs.", tags: ["protein", "on"] },
  { title: "Pintola High Protein Crunchy Peanut Butter (1kg)", brand: "Pintola", category: "Nutrition & protein", price: 449, mrp: 549, stock: 40, rating: 4.7, image: "https://images.unsplash.com/photo-1579722820308-d7cc75439343?auto=format&fit=crop&w=600&q=80", desc: "30g protein per 100g made from roasted peanuts and whey isolate.", tags: ["protein", "pintola"] },

  // --- MEAT & FISH ---
  { title: "Licious Fresh Chicken Curry Cut Skinless (500g)", brand: "Licious", category: "Meat & fish", price: 225, mrp: 270, stock: 30, rating: 4.7, image: "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=600&q=80", desc: "Antibiotic-free tender chicken pieces cleaned and ready to cook.", tags: ["meat", "chicken", "licious"] },
  { title: "FreshToHome Bengali Cut Rohu Fish (500g)", brand: "FreshToHome", category: "Meat & fish", price: 275, mrp: 330, stock: 22, rating: 4.6, image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=600&q=80", desc: "Freshwater Rohu cleaned, descaled, and cut into uniform curry pieces.", tags: ["fish", "seafood"] },
  { title: "Licious Boneless Chicken Breast Fillets (450g)", brand: "Licious", category: "Meat & fish", price: 265, mrp: 315, stock: 28, rating: 4.8, image: "https://images.unsplash.com/photo-1587593810167-a84920ea0781?auto=format&fit=crop&w=600&q=80", desc: "High-protein lean boneless chicken breasts packed chilled.", tags: ["meat", "chicken"] },

  // --- KITCHEN ---
  { title: "Prestige Omega Granite Non-Stick Fry Pan (24cm)", brand: "Prestige", category: "Kitchen", price: 899, mrp: 1299, stock: 25, rating: 4.5, image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80", desc: "5-layer granite finish induction-compatible fry pan.", tags: ["kitchen", "prestige"] },
  { title: "Hawkins Contura Hard Anodised Cooker (3L)", brand: "Hawkins", category: "Kitchen", price: 1799, mrp: 2150, stock: 18, rating: 4.8, image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=600&q=80", desc: "Curved body for easy stirring and faster pressure cooking.", tags: ["kitchen", "hawkins"] },
  { title: "Milton Thermosteel Hot & Cold Flask (1L)", brand: "Milton", category: "Kitchen", price: 799, mrp: 1050, stock: 35, rating: 4.6, image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80", desc: "304 rust-proof stainless steel keeps drinks hot or cold for 24 hrs.", tags: ["kitchen", "milton"] },

  // --- HAIR CARE ---
  { title: "Dove Intense Repair Shampoo (650ml)", brand: "Dove", category: "Hair care", price: 499, mrp: 620, stock: 45, rating: 4.6, image: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=600&q=80", desc: "Nutri-Keratin repair actives nourish damaged hair strands.", tags: ["hair", "dove"] },
  { title: "L'Oreal Paris Keratin Smooth Conditioner (340ml)", brand: "L'Oreal Paris", category: "Hair care", price: 340, mrp: 410, stock: 35, rating: 4.5, image: "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=600&q=80", desc: "Micro-keratin formula controls frizz for up to 3 days.", tags: ["hair", "loreal"] },
  { title: "Mamaearth Onion Hair Fall Control Oil (250ml)", brand: "Mamaearth", category: "Hair care", price: 399, mrp: 499, stock: 40, rating: 4.4, image: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=600&q=80", desc: "Redensyl and onion seed oil boost hair strength and shine.", tags: ["hair", "mamaearth"] },

  // --- FEMININE HYGIENE ---
  { title: "Whisper Ultra Clean XL+ Sanitary Pads (44 Pads)", brand: "Whisper", category: "Feminine hygiene", price: 349, mrp: 420, stock: 50, rating: 4.8, image: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=600&q=80", desc: "Dri-Weave cover with leak-lock channels for all-day comfort.", tags: ["hygiene", "whisper"] },
  { title: "Stayfree Cottony Soft Wings Pads (40 Pads)", brand: "Stayfree", category: "Feminine hygiene", price: 289, mrp: 350, stock: 45, rating: 4.7, image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80", desc: "Extra-soft cottony cover prevents rashes and irritation.", tags: ["hygiene", "stayfree"] },

  // --- ORAL CARE ---
  { title: "Colgate Strong Teeth Anticavity Toothpaste (500g)", brand: "Colgate", category: "Oral care", price: 235, mrp: 290, stock: 65, rating: 4.7, image: "https://images.unsplash.com/photo-1559591937-e68214366b0a?auto=format&fit=crop&w=600&q=80", desc: "Amino Shakti formula adds natural calcium to strengthen teeth.", tags: ["oral", "colgate"] },
  { title: "Sensodyne Rapid Relief Sensitive Toothpaste (160g)", brand: "Sensodyne", category: "Oral care", price: 195, mrp: 230, stock: 50, rating: 4.8, image: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=600&q=80", desc: "Clinically proven relief from tooth sensitivity in 60 seconds.", tags: ["oral", "sensodyne"] },

  // --- PHARMACY ---
  { title: "Crocin Advance Pain & Fever Relief (15 Tabs)", brand: "GSK", category: "Pharmacy", price: 32, mrp: 40, stock: 100, rating: 4.8, image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80", desc: "Optizorb formulation releases paracetamol up to 5x faster.", tags: ["pharmacy", "crocin"] },
  { title: "Dabur Chyawanprash 2X Immunity Booster (1kg)", brand: "Dabur", category: "Pharmacy", price: 395, mrp: 475, stock: 45, rating: 4.7, image: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=600&q=80", desc: "40+ Ayurvedic herbs including Amla and Ashwagandha.", tags: ["pharmacy", "dabur"] },

  // --- DAIRY & BREAD ---
  { title: "Amul Taaza Homogenised Toned Milk (1L)", brand: "Amul", category: "Dairy & bread", price: 72, mrp: 78, stock: 80, rating: 4.8, image: "https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=600&q=80", desc: "UHT treated pure milk requiring no boiling.", tags: ["dairy", "milk", "amul"] },
  { title: "Britannia 100% Whole Wheat Brown Bread (400g)", brand: "Britannia", category: "Dairy & bread", price: 50, mrp: 55, stock: 60, rating: 4.6, image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80", desc: "Soft, fiber-rich whole wheat bread baked fresh daily.", tags: ["bread", "britannia"] },
  { title: "Amul Pasteurised Table Butter (500g)", brand: "Amul", category: "Dairy & bread", price: 275, mrp: 295, stock: 50, rating: 4.9, image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80", desc: "Utterly butterly delicious salted table butter.", tags: ["dairy", "butter", "amul"] },

  // --- FRUITS ---
  { title: "Ratnagiri Alphonso Mangoes Box (1 Dozen)", brand: "Shopkart Fresh", category: "Fruits", price: 899, mrp: 1200, stock: 25, rating: 4.9, image: "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=600&q=80", desc: "Carbide-free, naturally ripened GI-tagged Alphonso mangoes.", tags: ["fruits", "mango"] },
  { title: "Royal Gala Imported Red Apples (4 Pc)", brand: "Fresho", category: "Fruits", price: 189, mrp: 240, stock: 45, rating: 4.6, image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80", desc: "Crisp, sweet, and juicy apples rich in dietary fiber.", tags: ["fruits", "apple"] },
  { title: "Seedless Black Grapes Basket (500g)", brand: "Farm Direct", category: "Fruits", price: 110, mrp: 145, stock: 35, rating: 4.5, image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=600&q=80", desc: "Sweet, firm, residue-free black grapes.", tags: ["fruits", "grapes"] },

  // --- VEGETABLES ---
  { title: "Fresh Organic Hybrid Red Tomatoes (1kg)", brand: "Shopkart Fresh", category: "Vegetables", price: 38, mrp: 55, stock: 75, rating: 4.5, image: "https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?auto=format&fit=crop&w=600&q=80", desc: "Juicy, firm farm-fresh hybrid tomatoes.", tags: ["vegetables", "tomato"] },
  { title: "Nashik Red Onions Mesh Bag (2kg)", brand: "Organic Farm", category: "Vegetables", price: 68, mrp: 90, stock: 65, rating: 4.4, image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80", desc: "Pungent, crisp red onions sorted for uniform size.", tags: ["vegetables", "onion"] },
  { title: "Agra Jyoti Fresh Potatoes (2kg)", brand: "Green Basket", category: "Vegetables", price: 52, mrp: 70, stock: 70, rating: 4.5, image: "https://images.unsplash.com/photo-1597362925123-77861dcf3bc7?auto=format&fit=crop&w=600&q=80", desc: "Washed low-sugar potatoes ideal for curries and fries.", tags: ["vegetables", "potato"] },

  // --- FASHION ---
  { title: "Nike Air Max 270 Running Sneakers", brand: "Nike", category: "Fashion", price: 6499, mrp: 8999, stock: 22, rating: 4.8, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80", desc: "Max Air heel unit delivers plush cushioning for all-day wear.", tags: ["fashion", "nike", "shoes"] },
  { title: "Levi's 511 Slim Fit Stretch Denim Jeans", brand: "Levi's", category: "Fashion", price: 2199, mrp: 3299, stock: 30, rating: 4.6, image: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=80", desc: "Modern slim fit crafted from durable cotton-stretch denim.", tags: ["fashion", "levis", "jeans"] },
  { title: "Titan Neo Splash Analog Stainless Steel Watch", brand: "Titan", category: "Fashion", price: 3499, mrp: 4499, stock: 18, rating: 4.7, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80", desc: "Water-resistant quartz chronograph with mineral glass.", tags: ["fashion", "titan", "watch"] },
  { title: "Allen Solly Men's Cotton Polo T-Shirt", brand: "Allen Solly", category: "Fashion", price: 999, mrp: 1499, stock: 40, rating: 4.5, image: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=600&q=80", desc: "Breathable pique cotton polo with classic ribbed collar.", tags: ["fashion", "tshirt"] },

  // --- BEVERAGES ---
  { title: "Tropicana 100% Valencia Orange Juice (1L)", brand: "Tropicana", category: "Beverages", price: 115, mrp: 140, stock: 50, rating: 4.6, image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80", desc: "No added sugar, packed with Vitamin C from sun-ripened oranges.", tags: ["beverages", "juice"] },
  { title: "Coca-Cola Original Taste Can (6 Pack)", brand: "Coca-Cola", category: "Beverages", price: 210, mrp: 240, stock: 60, rating: 4.7, image: "https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=600&q=80", desc: "Classic refreshing sparkling soft drink cans.", tags: ["beverages", "coke"] },
  { title: "Paper Boat Aamras Mango Drink (600ml)", brand: "Paper Boat", category: "Beverages", price: 95, mrp: 115, stock: 45, rating: 4.8, image: "https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=600&q=80", desc: "Thick, nostalgic mango pulp drink with no preservatives.", tags: ["beverages", "mango"] },

  // --- SNACKS & TREATS ---
  { title: "Lay's India's Magic Masala Chips (Family Pack)", brand: "Lay's", category: "Snacks & treats", price: 45, mrp: 50, stock: 90, rating: 4.7, image: "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=600&q=80", desc: "Crispy potato chips seasoned with bold Indian spices.", tags: ["snacks", "lays"] },
  { title: "Cadbury Dairy Milk Silk Roast Almond (150g)", brand: "Cadbury", category: "Snacks & treats", price: 175, mrp: 200, stock: 70, rating: 4.9, image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=600&q=80", desc: "Velvety smooth chocolate loaded with crunchy roasted almonds.", tags: ["snacks", "cadbury"] },
  { title: "Haldiram's Aloo Bhujia Crispy Namkeen (1kg)", brand: "Haldiram's", category: "Snacks & treats", price: 215, mrp: 250, stock: 50, rating: 4.7, image: "https://images.unsplash.com/photo-1621252171221-c4d5f479d85b?auto=format&fit=crop&w=600&q=80", desc: "Traditional spiced potato and gram flour noodle snack.", tags: ["snacks", "haldirams"] },

  // --- PAAN STORE ---
  { title: "Pass Pass Calcutta Meetha Paan Mix (200g)", brand: "Pass Pass", category: "Paan store", price: 140, mrp: 170, stock: 40, rating: 4.6, image: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=600&q=80", desc: "Sweet, aromatic betel leaf mouth freshener with gulkand.", tags: ["paan", "mouth freshener"] },
  { title: "Chandan Silver Coated Elaichi & Saunf (150g)", brand: "Chandan", category: "Paan store", price: 165, mrp: 195, stock: 35, rating: 4.5, image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80", desc: "Roasted fennel seeds and cardamom for post-meal freshness.", tags: ["paan", "saunf"] },

  // --- BATH & BODY ---
  { title: "Dove Deeply Nourishing Body Wash (800ml)", brand: "Dove", category: "Bath & body", price: 349, mrp: 430, stock: 45, rating: 4.7, image: "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=600&q=80", desc: "NutriumMoisture formula leaves skin softer after one shower.", tags: ["bath", "dove"] },
  { title: "Nivea Soft Light Moisturizing Cream (300ml)", brand: "Nivea", category: "Bath & body", price: 275, mrp: 340, stock: 50, rating: 4.6, image: "https://images.unsplash.com/photo-1608248597359-994ab34c442e?auto=format&fit=crop&w=600&q=80", desc: "Enriched with Vitamin E and Jojoba oil for non-greasy hydration.", tags: ["bath", "nivea"] },
  { title: "Dettol Original Germ Protection Handwash (750ml)", brand: "Dettol", category: "Bath & body", price: 175, mrp: 210, stock: 60, rating: 4.8, image: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=600&q=80", desc: "Protects against 99.9% of illness-causing germs.", tags: ["bath", "dettol"] },

  // --- CLEANERS ---
  { title: "Lizol Disinfectant Surface Cleaner Citrus (2L)", brand: "Lizol", category: "Cleaners", price: 340, mrp: 410, stock: 40, rating: 4.7, image: "https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=600&q=80", desc: "Kills 99.9% germs and removes 100 types of tough floor stains.", tags: ["cleaners", "lizol"] },
  { title: "Surf Excel Matic Top Load Liquid Detergent (2L)", brand: "Surf Excel", category: "Cleaners", price: 399, mrp: 480, stock: 35, rating: 4.8, image: "https://images.unsplash.com/photo-1563453392212-326f5e854473?auto=format&fit=crop&w=600&q=80", desc: "Dissolves quickly in washing machines leaving zero residue.", tags: ["cleaners", "surf excel"] },

  // --- ICE CREAM ---
  { title: "Baskin Robbins Belgian Dark Chocolate Tub (1L)", brand: "Baskin Robbins", category: "Ice Cream", price: 420, mrp: 495, stock: 20, rating: 4.9, image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=80", desc: "Decadent, velvety dark Belgian chocolate ice cream.", tags: ["ice cream", "chocolate"] },
  { title: "Amul Alphonso Mango Real Fruit Tub (750ml)", brand: "Amul", category: "Ice Cream", price: 210, mrp: 250, stock: 30, rating: 4.7, image: "https://images.unsplash.com/photo-1501443762994-82bd5dace89a?auto=format&fit=crop&w=600&q=80", desc: "Made with real milk and Alphonso mango pulp.", tags: ["ice cream", "amul"] },
  { title: "Kwality Wall's Cornetto Double Chocolate (4 Pack)", brand: "Kwality Wall's", category: "Ice Cream", price: 180, mrp: 210, stock: 35, rating: 4.6, image: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80", desc: "Crunchy waffle cone filled with rich chocolate ice cream.", tags: ["ice cream", "cornetto"] }
];

const seedUniqueProducts = async () => {
  try {
    await Product.deleteMany({});
    await Product.insertMany(uniqueProductsCatalog);
    console.log(`Seeded ${uniqueProductsCatalog.length} completely unique, non-repeating products!`);
  } catch (err) {
    console.error("Seeding error:", err);
  }
};

app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const { customerName, phone, address, paymentMethod, items, totalAmount } = req.body;
    const newOrder = new Order({
      orderId: "SK-" + Math.floor(100000 + Math.random() * 900000),
      customerName,
      phone,
      address,
      paymentMethod,
      items,
      totalAmount
    });
    await newOrder.save();
    res.status(201).json({ success: true, order: newOrder });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/orders', async (req, res) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/orders/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const orderId = req.params.id;
    const query = mongoose.Types.ObjectId.isValid(orderId) 
      ? { _id: orderId } 
      : { orderId: orderId };
      
    const updated = await Order.findOneAndUpdate(
      query,
      { $set: { status } },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    res.json({ success: true, order: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log("Connected to MongoDB successfully!");
    await seedUniqueProducts();
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Shopkart Backend running on http://localhost:${PORT}`);
    });
  })
  .catch(err => console.error("MongoDB connection error:", err));