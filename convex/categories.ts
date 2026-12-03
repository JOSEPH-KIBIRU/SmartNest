import { internalMutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getAll = query({
  args: {},
  handler: async (ctx) => {
    const categories = await ctx.db.query("categories").take(200);
    return categories.sort((a, b) => a.sortOrder - b.sortOrder);
  },
});

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    return await ctx.db
      .query("categories")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
  },
});

type CatalogItem = {
  name: string;
  slug: string;
  parent?: string;
  icon: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
};

const CATALOG: CatalogItem[] = [
  // Top level
  {
    name: "Fashion",
    slug: "fashion",
    icon: "shirt",
    description:
      "Shop fashion in Kenya: women's and men's clothing, kids' wear, shoes, bags, jewellery and watches. New arrivals and everyday styles delivered across Kenya.",
    metaTitle: "Fashion in Kenya | Clothing, Shoes & Bags",
    metaDescription:
      "Shop women's and men's clothing, kids' fashion, shoes, bags, jewellery and watches in Kenya. New arrivals with Nairobi delivery.",
  },
  {
    name: "Electronics",
    slug: "electronics",
    icon: "tv",
    description:
      "Shop electronics in Kenya: TVs, audio systems, cameras, gaming and home entertainment. Genuine products with delivery and support.",
    metaTitle: "Electronics in Kenya | TVs, Audio, Cameras & Gaming",
    metaDescription:
      "Buy TVs, speakers, cameras, gaming gear and electronics in Kenya. Genuine products, competitive prices and fast delivery.",
  },
  {
    name: "Phones & Tablets",
    slug: "phones-tablets",
    icon: "smartphone",
    description:
      "Shop smartphones and tablets in Kenya from Samsung, Apple, Tecno, Infinix, Xiaomi and more. Compare prices, storage and accessories.",
    metaTitle: "Phones & Tablets in Kenya | Smartphones & iPads",
    metaDescription:
      "Buy smartphones and tablets in Kenya from Samsung, Apple, Tecno, Infinix, Xiaomi and more. Fast Nairobi delivery.",
  },
  {
    name: "Computers & Laptops",
    slug: "computers",
    icon: "laptop",
    description:
      "Shop laptops, desktops, monitors, printers and computer accessories in Kenya. Brand new and refurbished options with warranties and delivery.",
    metaTitle: "Computers & Laptops in Kenya | New & Refurbished",
    metaDescription:
      "Buy laptops, desktops, monitors, printers and computer accessories in Kenya. New and refurbished options with warranty.",
  },
  {
    name: "Home & Kitchen",
    slug: "home-kitchen",
    icon: "home",
    description:
      "Shop home and kitchen essentials in Kenya: cookware, small appliances, bedding, bathroom, decor, furniture and storage.",
    metaTitle: "Home & Kitchen in Kenya | Cookware & Appliances",
    metaDescription:
      "Shop cookware, kitchen appliances, bedding, bathroom essentials, furniture and home decor in Kenya. Fast delivery.",
  },
  {
    name: "Beauty & Health",
    slug: "beauty-health",
    icon: "sparkles",
    description:
      "Shop skincare, haircare, makeup, fragrance and health essentials in Kenya from trusted brands.",
    metaTitle: "Beauty & Health in Kenya | Skincare, Haircare & Makeup",
    metaDescription:
      "Shop skincare, haircare, makeup, fragrance and health products in Kenya. Authentic products with delivery.",
  },
  {
    name: "Baby & Kids",
    slug: "baby-kids",
    icon: "baby",
    description:
      "Shop baby care, kids' clothing, toys and school supplies in Kenya. Everyday essentials for parents and children.",
    metaTitle: "Baby & Kids in Kenya | Baby Care, Toys & School",
    metaDescription:
      "Shop baby care, kids' clothing, toys and school supplies in Kenya. Family essentials with delivery.",
  },
  {
    name: "Appliances",
    slug: "appliances",
    icon: "washing-machine",
    description:
      "Shop home appliances in Kenya: fridges, freezers, cookers, washing machines, water heaters and air conditioners.",
    metaTitle: "Home Appliances in Kenya | Fridges, Cookers & Washers",
    metaDescription:
      "Buy fridges, freezers, cookers, washing machines and water heaters in Kenya. Genuine appliances with delivery.",
  },
  {
    name: "Supermarket",
    slug: "supermarket",
    icon: "shopping-basket",
    description:
      "Shop groceries, beverages and household supplies in Kenya with convenient delivery.",
    metaTitle: "Supermarket Kenya | Groceries & Household Supplies",
    metaDescription:
      "Shop groceries, beverages and household supplies online in Kenya. Convenient delivery to your door.",
  },
  {
    name: "Sports & Outdoors",
    slug: "sports-outdoors",
    icon: "dumbbell",
    description:
      "Shop fitness equipment, sportswear and outdoor gear in Kenya.",
    metaTitle: "Sports & Outdoors in Kenya | Fitness & Outdoor Gear",
    metaDescription:
      "Shop fitness equipment, sportswear and outdoor gear in Kenya. Delivery available.",
  },
  {
    name: "Automotive",
    slug: "automotive",
    icon: "car",
    description:
      "Shop car accessories, audio, dash cameras and automotive essentials in Kenya.",
    metaTitle: "Car Accessories in Kenya | Automotive & Car Audio",
    metaDescription:
      "Shop car accessories, audio systems and automotive essentials in Kenya. Delivery available.",
  },

  // Fashion
  {
    name: "Women's Clothing",
    slug: "womens-clothing",
    parent: "fashion",
    icon: "shirt",
    description:
      "Shop women's clothing in Kenya: dresses, tops, Ankara, trousers, skirts and outerwear for every occasion.",
    metaTitle: "Women's Clothing in Kenya | Dresses, Tops & Ankara",
    metaDescription:
      "Shop women's dresses, tops, Ankara, trousers and skirts in Kenya. New styles with delivery.",
  },
  {
    name: "Men's Clothing",
    slug: "mens-clothing",
    parent: "fashion",
    icon: "shirt",
    description:
      "Shop men's clothing in Kenya: shirts, t-shirts, trousers, suits, jackets and streetwear.",
    metaTitle: "Men's Clothing in Kenya | Shirts, Trousers & Suits",
    metaDescription:
      "Shop men's shirts, t-shirts, trousers, suits and jackets in Kenya. New arrivals with delivery.",
  },
  {
    name: "Kids' Clothing",
    slug: "kids-clothing",
    parent: "fashion",
    icon: "baby",
    description:
      "Shop kids' clothing in Kenya: school wear, casual outfits, dresses, shoes and accessories.",
    metaTitle: "Kids' Clothing in Kenya | School & Casual Wear",
    metaDescription:
      "Shop kids' school wear, casual clothes, dresses and shoes in Kenya. Delivery available.",
  },
  {
    name: "Shoes",
    slug: "shoes",
    parent: "fashion",
    icon: "footprints",
    description:
      "Shop shoes in Kenya: sneakers, formal shoes, sandals, boots and school shoes for men, women and kids.",
    metaTitle: "Shoes in Kenya | Sneakers, Formal & Sandals",
    metaDescription:
      "Buy sneakers, formal shoes, sandals and boots in Kenya for men, women and kids.",
  },
  {
    name: "Bags & Handbags",
    slug: "bags",
    parent: "fashion",
    icon: "briefcase",
    description:
      "Shop bags in Kenya: handbags, backpacks, laptop bags, travel bags and purses.",
    metaTitle: "Bags in Kenya | Handbags, Backpacks & Laptop Bags",
    metaDescription:
      "Shop handbags, backpacks, laptop bags and travel bags in Kenya.",
  },
  {
    name: "Jewellery & Watches",
    slug: "jewellery-watches",
    parent: "fashion",
    icon: "watch",
    description:
      "Shop jewellery and watches in Kenya: necklaces, earrings, rings, bracelets and smartwatches.",
    metaTitle: "Jewellery & Watches in Kenya",
    metaDescription:
      "Shop necklaces, earrings, rings, bracelets and watches in Kenya.",
  },
  {
    name: "Fashion Accessories",
    slug: "fashion-accessories",
    parent: "fashion",
    icon: "glasses",
    description:
      "Shop fashion accessories in Kenya: belts, sunglasses, hats, scarves and more.",
    metaTitle: "Fashion Accessories in Kenya | Belts & Sunglasses",
    metaDescription:
      "Shop belts, sunglasses, hats, scarves and fashion accessories in Kenya.",
  },
  {
    name: "Jackets",
    slug: "jackets",
    parent: "fashion",
    icon: "shirt",
    description:
      "Shop jackets in Kenya: varsity, bomber, denim and lightweight jackets for men and women.",
    metaTitle: "Jackets in Kenya | Varsity, Bomber & Denim",
    metaDescription:
      "Shop varsity, bomber, denim and lightweight jackets in Kenya. New colourways and sizes.",
  },
  {
    name: "Shirts",
    slug: "shirts",
    parent: "fashion",
    icon: "shirt",
    description:
      "Shop shirts in Kenya: long-sleeve cotton, Oxford, linen and casual shirts in multiple colours.",
    metaTitle: "Shirts in Kenya | Long Sleeve, Oxford & Linen",
    metaDescription:
      "Shop long-sleeve cotton, Oxford, linen and casual shirts in Kenya in multiple colours and sizes.",
  },
  {
    name: "T-Shirts",
    slug: "t-shirts",
    parent: "fashion",
    icon: "shirt",
    description:
      "Shop t-shirts in Kenya: heavyweight cotton, relaxed fit and everyday basics in multiple colours.",
    metaTitle: "T-Shirts in Kenya | Cotton Basics & Relaxed Fit",
    metaDescription:
      "Shop heavyweight cotton and relaxed-fit t-shirts in Kenya in multiple colours.",
  },
  {
    name: "Pants & Trousers",
    slug: "pants",
    parent: "fashion",
    icon: "shirt",
    description:
      "Shop pants and trousers in Kenya: wide-leg, tailored, chinos and everyday trousers.",
    metaTitle: "Pants & Trousers in Kenya | Wide-Leg & Chinos",
    metaDescription:
      "Shop wide-leg trousers, chinos and everyday pants in Kenya in multiple colours.",
  },
  {
    name: "Jeans",
    slug: "jeans",
    parent: "fashion",
    icon: "shirt",
    description:
      "Shop jeans in Kenya: straight-leg, slim, wide-leg and relaxed denim in multiple washes.",
    metaTitle: "Jeans in Kenya | Straight, Slim & Wide-Leg Denim",
    metaDescription:
      "Shop straight-leg, slim, wide-leg and relaxed jeans in Kenya in multiple washes and sizes.",
  },
  {
    name: "Dresses",
    slug: "dresses",
    parent: "fashion",
    icon: "shirt",
    description:
      "Shop dresses in Kenya: skater, midi, maxi and Ankara dresses in multiple colours.",
    metaTitle: "Dresses in Kenya | Skater, Midi & Ankara",
    metaDescription:
      "Shop skater, midi, maxi and Ankara dresses in Kenya in multiple colours and sizes.",
  },
  {
    name: "Hoodies",
    slug: "hoodies",
    parent: "fashion",
    icon: "shirt",
    description:
      "Shop hoodies in Kenya: lightweight pullover, zip-up and fleece hoodies in multiple colours.",
    metaTitle: "Hoodies in Kenya | Lightweight & Zip-Up",
    metaDescription:
      "Shop lightweight pullover, zip-up and fleece hoodies in Kenya in multiple colours.",
  },

  // Electronics
  {
    name: "TVs & Audio",
    slug: "tv-audio",
    parent: "electronics",
    icon: "tv",
    description:
      "Shop TVs, soundbars, speakers and home theatre systems in Kenya from Samsung, LG, Sony, TCL and more.",
    metaTitle: "TVs & Audio in Kenya | Smart TVs & Soundbars",
    metaDescription:
      "Buy smart TVs, soundbars, speakers and home theatre systems in Kenya. Delivery available.",
  },
  {
    name: "Cameras",
    slug: "cameras",
    parent: "electronics",
    icon: "camera",
    description:
      "Shop cameras and photography equipment in Kenya: DSLR, mirrorless, action cameras and accessories.",
    metaTitle: "Cameras in Kenya | DSLR, Mirrorless & Action",
    metaDescription:
      "Shop DSLR, mirrorless and action cameras in Kenya with accessories.",
  },
  {
    name: "Gaming",
    slug: "gaming",
    parent: "electronics",
    icon: "gamepad",
    description:
      "Shop gaming consoles, controllers, gaming accessories and PC gaming gear in Kenya.",
    metaTitle: "Gaming in Kenya | Consoles & Accessories",
    metaDescription:
      "Buy gaming consoles, controllers and gaming accessories in Kenya.",
  },
  {
    name: "Headphones & Speakers",
    slug: "headphones-speakers",
    parent: "electronics",
    icon: "headphones",
    description:
      "Shop headphones, earbuds, Bluetooth speakers and audio accessories in Kenya.",
    metaTitle: "Headphones & Speakers in Kenya | Earbuds & Bluetooth",
    metaDescription:
      "Shop headphones, earbuds, Bluetooth speakers and audio accessories in Kenya.",
  },

  // Phones & Tablets
  {
    name: "Smartphones",
    slug: "smartphones",
    parent: "phones-tablets",
    icon: "smartphone",
    description:
      "Shop smartphones in Kenya from Samsung, Apple, Tecno, Infinix, Xiaomi, Oppo and more.",
    metaTitle: "Smartphones in Kenya | Samsung, Apple, Tecno & Infinix",
    metaDescription:
      "Buy smartphones in Kenya from Samsung, Apple, Tecno, Infinix and Xiaomi. Compare prices and storage.",
  },
  {
    name: "Tablets",
    slug: "tablets",
    parent: "phones-tablets",
    icon: "tablet",
    description:
      "Shop tablets in Kenya: iPad, Samsung Galaxy Tab, Lenovo Tab and accessories.",
    metaTitle: "Tablets in Kenya | iPad, Samsung & Lenovo",
    metaDescription:
      "Shop iPads, Samsung Galaxy Tab and Lenovo tablets in Kenya.",
  },
  {
    name: "Phone Accessories",
    slug: "phone-accessories",
    parent: "phones-tablets",
    icon: "headphones",
    description:
      "Shop phone accessories in Kenya: chargers, cables, cases, screen protectors, power banks and memory cards.",
    metaTitle: "Phone Accessories in Kenya | Chargers & Cases",
    metaDescription:
      "Shop chargers, cables, phone cases, screen protectors and power banks in Kenya.",
  },
  {
    name: "Smartwatches",
    slug: "smartwatches",
    parent: "phones-tablets",
    icon: "watch",
    description:
      "Shop smartwatches in Kenya from Apple, Samsung, Huawei, Xiaomi and more.",
    metaTitle: "Smartwatches in Kenya | Apple, Samsung & Huawei",
    metaDescription:
      "Buy smartwatches in Kenya from Apple, Samsung, Huawei and Xiaomi.",
  },

  // Computers
  {
    name: "Laptops",
    slug: "laptops",
    parent: "computers",
    icon: "laptop",
    description:
      "Shop brand new and refurbished laptops in Kenya from HP, Dell, Lenovo, Asus, Acer and Apple. Compare prices, specs and warranty.",
    metaTitle: "Laptops in Kenya | New & Refurbished Laptops",
    metaDescription:
      "Buy laptops in Kenya: HP, Dell, Lenovo, Asus, Acer and MacBook. New and refurbished options with warranty.",
  },
  {
    name: "Desktop Computers",
    slug: "desktops",
    parent: "computers",
    icon: "monitor",
    description:
      "Shop desktop computers, all-in-one PCs and custom builds in Kenya for home, office and gaming.",
    metaTitle: "Desktop Computers in Kenya | Office & Gaming PCs",
    metaDescription:
      "Buy desktop computers, all-in-one PCs and custom builds in Kenya.",
  },
  {
    name: "Monitors",
    slug: "monitors",
    parent: "computers",
    icon: "monitor",
    description:
      "Shop computer monitors in Kenya: Full HD, 2K and 4K displays for office, design and gaming.",
    metaTitle: "Computer Monitors in Kenya | FHD, 2K & 4K",
    metaDescription:
      "Buy computer monitors in Kenya for office, design and gaming.",
  },
  {
    name: "Printers & Scanners",
    slug: "printers",
    parent: "computers",
    icon: "printer",
    description:
      "Shop printers, scanners and all-in-one devices in Kenya for home and office.",
    metaTitle: "Printers in Kenya | Inkjet, Laser & All-in-One",
    metaDescription:
      "Shop printers, scanners and all-in-one devices in Kenya.",
  },
  {
    name: "Networking",
    slug: "networking",
    parent: "computers",
    icon: "wifi",
    description:
      "Shop routers, switches, access points and networking accessories in Kenya.",
    metaTitle: "Networking Equipment in Kenya | Routers & Switches",
    metaDescription:
      "Buy routers, switches, access points and networking accessories in Kenya.",
  },
  {
    name: "Computer Accessories",
    slug: "computer-accessories",
    parent: "computers",
    icon: "keyboard",
    description:
      "Shop keyboards, mice, chargers, docking stations, laptop bags, cables and accessories in Kenya.",
    metaTitle: "Computer Accessories in Kenya | Keyboards & Mice",
    metaDescription:
      "Shop keyboards, mice, chargers, docking stations and laptop bags in Kenya.",
  },
  {
    name: "Storage & Drives",
    slug: "storage",
    parent: "computers",
    icon: "hard-drive",
    description:
      "Shop SSDs, hard drives, flash drives and memory cards in Kenya.",
    metaTitle: "SSDs & Hard Drives in Kenya | Storage Upgrades",
    metaDescription:
      "Buy SSDs, hard drives, flash drives and memory cards in Kenya.",
  },
  {
    name: "Laptop Repairs",
    slug: "laptop-repairs",
    parent: "computers",
    icon: "wrench",
    description:
      "Laptop repair services in Nairobi: screen replacement, keyboard and battery repair, SSD upgrades, motherboard repair and data recovery.",
    metaTitle: "Laptop Repair in Nairobi | Screens, Batteries & SSDs",
    metaDescription:
      "Professional laptop repair in Nairobi: screens, keyboards, batteries, SSD upgrades and data recovery.",
  },
  {
    name: "Software & Security",
    slug: "software",
    parent: "computers",
    icon: "shield",
    description:
      "Shop genuine software, operating systems, antivirus and productivity licenses in Kenya.",
    metaTitle: "Software & Antivirus in Kenya | Genuine Licenses",
    metaDescription:
      "Buy genuine software, operating systems and antivirus licenses in Kenya.",
  },

  // Home & Kitchen
  {
    name: "Kitchen & Cookware",
    slug: "kitchen",
    parent: "home-kitchen",
    icon: "utensils",
    description:
      "Shop kitchen and cookware in Kenya: pots, pans, knife sets, cookware sets, utensils and food storage.",
    metaTitle: "Kitchen & Cookware in Kenya | Pots, Pans & Knives",
    metaDescription:
      "Shop pots, pans, knife sets and cookware in Kenya. Delivery available.",
  },
  {
    name: "Bathroom",
    slug: "bathroom",
    parent: "home-kitchen",
    icon: "bath",
    description:
      "Shop bathroom essentials in Kenya: towels, shower accessories, storage and bathroom decor.",
    metaTitle: "Bathroom Essentials in Kenya | Towels & Accessories",
    metaDescription:
      "Shop towels, shower accessories and bathroom storage in Kenya.",
  },
  {
    name: "Cookware",
    slug: "cookware",
    parent: "home-kitchen",
    icon: "utensils",
    description:
      "Shop cookware sets, non-stick pans, pots and kitchen tools in Kenya.",
    metaTitle: "Cookware in Kenya | Sets, Pans & Pots",
    metaDescription:
      "Shop cookware sets, pans, pots and kitchen tools in Kenya.",
  },
  {
    name: "Small Appliances",
    slug: "small-appliances",
    parent: "home-kitchen",
    icon: "blender",
    description:
      "Shop small kitchen appliances in Kenya: blenders, air fryers, kettles, microwaves and mixers.",
    metaTitle: "Small Appliances in Kenya | Blenders & Air Fryers",
    metaDescription:
      "Buy blenders, air fryers, kettles and small kitchen appliances in Kenya.",
  },
  {
    name: "Bedding & Bath",
    slug: "bedding-bath",
    parent: "home-kitchen",
    icon: "bed",
    description:
      "Shop bedding and bath essentials in Kenya: bedsheets, duvets, pillows, towels and blankets.",
    metaTitle: "Bedding & Bath in Kenya | Sheets, Duvets & Towels",
    metaDescription:
      "Shop bedsheets, duvets, pillows, towels and blankets in Kenya.",
  },
  {
    name: "Home Decor",
    slug: "home-decor",
    parent: "home-kitchen",
    icon: "lamp",
    description:
      "Shop home decor in Kenya: wall art, mirrors, vases, candles, rugs and lighting.",
    metaTitle: "Home Decor in Kenya | Wall Art, Mirrors & Rugs",
    metaDescription:
      "Shop wall art, mirrors, rugs, candles and home decor in Kenya.",
  },
  {
    name: "Furniture",
    slug: "furniture",
    parent: "home-kitchen",
    icon: "sofa",
    description:
      "Shop furniture in Kenya: sofas, beds, tables, chairs, wardrobes and office furniture.",
    metaTitle: "Furniture in Kenya | Sofas, Beds & Tables",
    metaDescription:
      "Shop sofas, beds, tables, chairs and office furniture in Kenya.",
  },
  {
    name: "Home Storage",
    slug: "home-storage",
    parent: "home-kitchen",
    icon: "archive",
    description:
      "Shop home storage in Kenya: organisers, shelves, boxes, baskets and space-saving solutions.",
    metaTitle: "Home Storage in Kenya | Organisers & Shelves",
    metaDescription:
      "Shop organisers, shelves, storage boxes and baskets in Kenya.",
  },

  // Beauty & Health
  {
    name: "Skincare",
    slug: "skincare",
    parent: "beauty-health",
    icon: "sparkles",
    description:
      "Shop skincare in Kenya: cleansers, moisturisers, sunblock, serums and body care.",
    metaTitle: "Skincare in Kenya | Cleansers, Serums & Sunblock",
    metaDescription:
      "Shop cleansers, moisturisers, serums and sunblock in Kenya.",
  },
  {
    name: "Haircare",
    slug: "haircare",
    parent: "beauty-health",
    icon: "scissors",
    description:
      "Shop haircare in Kenya: shampoos, conditioners, treatments, oils and styling tools.",
    metaTitle: "Haircare in Kenya | Shampoo, Conditioner & Oils",
    metaDescription:
      "Shop shampoos, conditioners, hair treatments and styling tools in Kenya.",
  },
  {
    name: "Makeup",
    slug: "makeup",
    parent: "beauty-health",
    icon: "brush",
    description:
      "Shop makeup in Kenya: foundation, lipstick, eyeshadow, mascara and beauty tools.",
    metaTitle: "Makeup in Kenya | Foundation, Lipstick & Tools",
    metaDescription:
      "Shop foundation, lipstick, eyeshadow and makeup tools in Kenya.",
  },
  {
    name: "Fragrance",
    slug: "fragrance",
    parent: "beauty-health",
    icon: "spray-can",
    description:
      "Shop perfume and fragrance in Kenya for women and men.",
    metaTitle: "Perfume & Fragrance in Kenya",
    metaDescription:
      "Shop perfume and fragrance for women and men in Kenya.",
  },
  {
    name: "Health & Wellness",
    slug: "health-wellness",
    parent: "beauty-health",
    icon: "heart-pulse",
    description:
      "Shop health and wellness products in Kenya: supplements, personal care and fitness essentials.",
    metaTitle: "Health & Wellness in Kenya | Supplements & Care",
    metaDescription:
      "Shop supplements, personal care and wellness products in Kenya.",
  },

  // Baby & Kids
  {
    name: "Baby Care",
    slug: "baby-care",
    parent: "baby-kids",
    icon: "baby",
    description:
      "Shop baby care in Kenya: diapers, feeding bottles, baby bath, skincare and essentials.",
    metaTitle: "Baby Care in Kenya | Diapers, Feeding & Bath",
    metaDescription:
      "Shop diapers, feeding bottles, baby bath and care essentials in Kenya.",
  },
  {
    name: "Toys & Games",
    slug: "toys",
    parent: "baby-kids",
    icon: "puzzle",
    description:
      "Shop toys and games in Kenya: educational toys, puzzles, dolls, cars and outdoor play.",
    metaTitle: "Toys & Games in Kenya | Educational & Outdoor",
    metaDescription:
      "Shop educational toys, puzzles, dolls and outdoor games in Kenya.",
  },
  {
    name: "School Supplies",
    slug: "school-supplies",
    parent: "baby-kids",
    icon: "backpack",
    description:
      "Shop school supplies in Kenya: bags, stationery, books and lunch boxes.",
    metaTitle: "School Supplies in Kenya | Bags & Stationery",
    metaDescription:
      "Shop school bags, stationery, books and lunch boxes in Kenya.",
  },

  // Appliances
  {
    name: "Fridges & Freezers",
    slug: "fridges-freezers",
    parent: "appliances",
    icon: "refrigerator",
    description:
      "Shop fridges and freezers in Kenya from LG, Samsung, Hisense, Bosch and more.",
    metaTitle: "Fridges & Freezers in Kenya | LG, Samsung & Hisense",
    metaDescription:
      "Buy fridges and freezers in Kenya from LG, Samsung and Hisense.",
  },
  {
    name: "Cookers & Ovens",
    slug: "cookers",
    parent: "appliances",
    icon: "flame",
    description:
      "Shop cookers, ovens and hobs in Kenya for home kitchens.",
    metaTitle: "Cookers & Ovens in Kenya | Gas & Electric",
    metaDescription:
      "Shop gas and electric cookers, ovens and hobs in Kenya.",
  },
  {
    name: "Washing Machines",
    slug: "washing-machines",
    parent: "appliances",
    icon: "washing-machine",
    description:
      "Shop washing machines in Kenya: front load, top load and washer-dryers.",
    metaTitle: "Washing Machines in Kenya | Front & Top Load",
    metaDescription:
      "Buy front-load and top-load washing machines in Kenya.",
  },
  {
    name: "Water Heaters",
    slug: "water-heaters",
    parent: "appliances",
    icon: "shower-head",
    description:
      "Shop water heaters in Kenya: instant showers and storage geysers.",
    metaTitle: "Water Heaters in Kenya | Instant & Storage",
    metaDescription:
      "Shop instant and storage water heaters in Kenya.",
  },

  // Supermarket
  {
    name: "Groceries",
    slug: "groceries",
    parent: "supermarket",
    icon: "shopping-basket",
    description:
      "Shop groceries in Kenya: pantry staples, snacks, cooking ingredients and household food.",
    metaTitle: "Groceries in Kenya | Pantry & Household Food",
    metaDescription:
      "Shop groceries, pantry staples and household food in Kenya.",
  },
  {
    name: "Beverages",
    slug: "beverages",
    parent: "supermarket",
    icon: "cup-soda",
    description:
      "Shop beverages in Kenya: juices, water, coffee, tea and soft drinks.",
    metaTitle: "Beverages in Kenya | Juices, Coffee & Tea",
    metaDescription:
      "Shop juices, water, coffee, tea and soft drinks in Kenya.",
  },
  {
    name: "Household Supplies",
    slug: "household-supplies",
    parent: "supermarket",
    icon: "spray-can",
    description:
      "Shop household supplies in Kenya: cleaning products, laundry and paper products.",
    metaTitle: "Household Supplies in Kenya | Cleaning & Laundry",
    metaDescription:
      "Shop cleaning products, laundry and household supplies in Kenya.",
  },

  // Sports
  {
    name: "Fitness Equipment",
    slug: "fitness",
    parent: "sports-outdoors",
    icon: "dumbbell",
    description:
      "Shop fitness equipment in Kenya: dumbbells, treadmills, yoga mats and home gym gear.",
    metaTitle: "Fitness Equipment in Kenya | Home Gym & Yoga",
    metaDescription:
      "Shop dumbbells, treadmills, yoga mats and home gym equipment in Kenya.",
  },
  {
    name: "Outdoor & Sports",
    slug: "outdoor-sports",
    parent: "sports-outdoors",
    icon: "bike",
    description:
      "Shop outdoor and sports gear in Kenya: camping, cycling, football and running.",
    metaTitle: "Outdoor & Sports Gear in Kenya",
    metaDescription:
      "Shop camping, cycling, football and running gear in Kenya.",
  },

  // Automotive
  {
    name: "Car Accessories",
    slug: "car-accessories",
    parent: "automotive",
    icon: "car",
    description:
      "Shop car accessories in Kenya: mats, seat covers, dash cameras, chargers and tools.",
    metaTitle: "Car Accessories in Kenya | Mats, Covers & Dash Cams",
    metaDescription:
      "Shop car mats, seat covers, dash cameras and accessories in Kenya.",
  },
  {
    name: "Car Audio",
    slug: "car-audio",
    parent: "automotive",
    icon: "speaker",
    description:
      "Shop car audio in Kenya: stereos, speakers, amplifiers and subwoofers.",
    metaTitle: "Car Audio in Kenya | Stereos & Speakers",
    metaDescription:
      "Shop car stereos, speakers, amplifiers and subwoofers in Kenya.",
  },
];

/**
 * Creates or updates the full category tree. Parent categories are linked by
 * slug. Run with: npx convex run categories:seedCatalog
 */
export const seedCatalog = internalMutation({
  args: {},
  handler: async (ctx) => {
    let inserted = 0;
    let updated = 0;
    let order = 1;

    for (const item of CATALOG) {
      const existing = await ctx.db
        .query("categories")
        .withIndex("by_slug", (q) => q.eq("slug", item.slug))
        .unique();

      const fields = {
        name: item.name,
        nameSwahili: item.name,
        slug: item.slug,
        icon: item.icon,
        description: item.description,
        metaTitle: item.metaTitle,
        metaDescription: item.metaDescription,
        sortOrder: order,
      };
      order += 1;

      if (existing) {
        await ctx.db.patch(existing._id, fields);
        updated += 1;
      } else {
        await ctx.db.insert("categories", fields);
        inserted += 1;
      }
    }

    // Second pass for hierarchy so parents exist.
    for (const item of CATALOG) {
      if (!item.parent) continue;
      const child = await ctx.db
        .query("categories")
        .withIndex("by_slug", (q) => q.eq("slug", item.slug))
        .unique();
      const parent = await ctx.db
        .query("categories")
        .withIndex("by_slug", (q) => q.eq("slug", item.parent))
        .unique();
      if (child && parent) {
        await ctx.db.patch(child._id, { parentId: parent._id });
      }
    }

    return { inserted, updated, total: CATALOG.length };
  },
});
