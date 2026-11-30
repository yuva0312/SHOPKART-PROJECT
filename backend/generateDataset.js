const fs = require('fs');
const path = require('path');

// Distinct models with their exact unique imagery
const uniqueCatalog = [
  // --- SAMSUNG PHONES (Each model is completely different) ---
  {
    category: "Mobiles",
    brand: "Samsung",
    models: [
      { name: "Samsung Galaxy S22 5G (Phantom Black)", price: 52999, mrp: 74999, img: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=600&q=80", desc: "Compact flagship featuring Nightography camera and Snapdragon 8 Gen 1." },
      { name: "Samsung Galaxy S22 Ultra (Burgundy)", price: 84999, mrp: 119999, img: "https://images.unsplash.com/photo-1678911637128-40f47e335520?auto=format&fit=crop&w=600&q=80", desc: "The ultimate ultra model with built-in S Pen and 108MP quad camera system." },
      { name: "Samsung Galaxy A54 5G (Awesome Lime)", price: 35999, mrp: 41999, img: "https://images.unsplash.com/photo-1583573636246-14cb261f8602?auto=format&fit=crop&w=600&q=80", desc: "Premium glass back design with vibrant Super AMOLED display and IP67 dust resistance." },
      { name: "Samsung Galaxy A55 5G (Awesome Iceblue)", price: 39999, mrp: 45999, img: "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?auto=format&fit=crop&w=600&q=80", desc: "Metal frame build with enhanced nightography and Knox security protection." },
      { name: "Samsung Galaxy M31s (Mirage Blue)", price: 18499, mrp: 22999, img: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=600&q=80", desc: "Massive 6000mAh battery smartphone featuring a Super AMOLED Infinity-O display." },
      { name: "Samsung Galaxy Z Flip 5 (Mint)", price: 79999, mrp: 99999, img: "https://images.unsplash.com/photo-1591337676887-a217a6970a8a?auto=format&fit=crop&w=600&q=80", desc: "Pocket-sized foldable phone with a larger Flex Window for instant control." }
    ]
  },

  // --- APPLE PHONES ---
  {
    category: "Mobiles",
    brand: "Apple",
    models: [
      { name: "Apple iPhone 13 (Midnight)", price: 52900, mrp: 65900, img: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80", desc: "Advanced dual-camera system with Cinematic mode and great battery life." },
      { name: "Apple iPhone 14 Pro (Deep Purple)", price: 99900, mrp: 119900, img: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=600&q=80", desc: "Features Dynamic Island, Always-On display, and 48MP Main camera." },
      { name: "Apple iPhone 15 (Pink)", price: 69900, mrp: 79900, img: "https://images.unsplash.com/photo-1697321558220-410f74d47225?auto=format&fit=crop&w=600&q=80", desc: "Color-infused glass design with Dynamic Island and USB-C connectivity." }
    ]
  },

  // --- ONEPLUS PHONES ---
  {
    category: "Mobiles",
    brand: "OnePlus",
    models: [
      { name: "OnePlus 11R 5G (Sonic Black)", price: 37999, mrp: 43999, img: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=600&q=80", desc: "High-performance Snapdragon 8+ Gen 1 with 100W SUPERVOOC fast charging." },
      { name: "OnePlus Nord CE 4 (Celadon Marble)", price: 24999, mrp: 27999, img: "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=600&q=80", desc: "Smooth multitasking and massive battery life engineered for speed." }
    ]
  },

  // --- LAPTOPS ---
  {
    category: "Laptops",
    brand: "Apple",
    models: [
      { name: "Apple MacBook Air M2 (Space Grey)", price: 99900, mrp: 114900, img: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80", desc: "Strikingly thin design powered by the next-generation M2 chip." },
      { name: "Apple MacBook Pro 16-inch M3 Max", price: 249900, mrp: 289900, img: "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=600&q=80", desc: "Extreme pro laptop for extreme workflows with Liquid Retina XDR display." }
    ]
  },
  {
    category: "Laptops",
    brand: "HP",
    models: [
      { name: "HP Pavilion 14 (Natural Silver)", price: 62990, mrp: 75990, img: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80", desc: "Compact laptop that makes it easy to get work done on the go." },
      { name: "HP Omen 16 Gaming Laptop", price: 104990, mrp: 129990, img: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80", desc: "Desktop-grade gaming performance with advanced cooling management." }
    ]
  }
];

let finalDataset = [];

uniqueCatalog.forEach(entry => {
  entry.models.forEach(item => {
    finalDataset.push({
      title: item.name,
      brand: entry.brand,
      category: entry.category,
      price: item.price,
      mrp: item.mrp,
      stock: 25,
      rating: 4.7,
      image: item.img, // Exact individual image mapping
      desc: item.desc,
      tags: [entry.category.toLowerCase(), entry.brand.toLowerCase(), "bestseller"]
    });
  });
});

const outputPath = path.join(__dirname, 'products.json');
fs.writeFileSync(outputPath, JSON.stringify(finalDataset, null, 2), 'utf-8');
console.log(`Generated ${finalDataset.length} unique items with distinct images in backend/products.json!`);