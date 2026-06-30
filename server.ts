import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { Product, Order, Coupon, BlogPost } from './src/types.js';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Serve src/assets folder directly as static to handle custom generated images consistently in both dev & prod
app.use('/src/assets', express.static(path.join(process.cwd(), 'src/assets')));

// Initialize Google GenAI
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// In-Memory Database State
let products: Product[] = [
  {
    id: 'prod-1',
    name: 'The Sovereign Leather Rucksack',
    description: 'Exquisitely crafted from full-grain vegetable-tanned leather, the Sovereign is the crown jewel of our collection. Designed for the modern professional, it blends timeless luxury with modern functionality, featuring a dedicated microfiber-lined laptop sleeve and custom gold-toned brass hardware.',
    category: 'Leather Backpacks',
    price: 24600,
    discountPrice: 20800,
    rating: 4.9,
    reviewsCount: 38,
    images: ['/src/assets/images/luxury_leather_backpack_1782796401493.jpg'],
    colors: ['Cognac Brown', 'Obsidian Black', 'Chestnut'],
    sizes: ['Standard (18L)', 'Grande (24L)'],
    stock: 14,
    sku: 'TBA-SOV-LTH-01',
    specs: {
      'Material': 'Full-grain Italian cowhide leather',
      'Lining': 'Water-resistant premium canvas',
      'Hardware': 'Solid brass with gold-tone finish',
      'Laptop Compartment': 'Fits up to 16" MacBook Pro',
      'Dimensions': '17.5" H x 12" W x 6" D',
      'Weight': '3.2 lbs',
      'Warranty': 'Lifetime Limited Warranty'
    },
    isTrending: true,
    isNew: false,
    reviews: [
      {
        id: 'rev-1',
        author: 'Alexander V.',
        rating: 5,
        comment: 'This bag is a masterpiece. The leather smells incredible and has already started to develop a beautiful patina. Worth every single rupee.',
        date: '2026-06-15',
        verified: true,
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100'
      },
      {
        id: 'rev-2',
        author: 'Eleanor K.',
        rating: 4,
        comment: 'Stunning design and exceptional craftsmanship. The pockets are perfectly laid out. It is a bit heavy, but that is the price for genuine full-grain leather!',
        date: '2026-06-10',
        verified: true,
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100'
      }
    ]
  },
  {
    id: 'prod-2',
    name: 'The Apex Waterproof Shield',
    description: 'Engineered to withstand the elements, the Apex Shield is constructed from ultra-durable 1680D ballistic nylon and coated with a matte-black hydrophobic finish. With watertight YKK AquaGuard zippers and seam-sealed compartments, your tech and travel gear remain bone-dry in any downpour.',
    category: 'Waterproof Bags',
    price: 15400,
    discountPrice: 13300,
    rating: 4.8,
    reviewsCount: 52,
    images: ['/src/assets/images/urban_tech_backpack_1782796428762.jpg'],
    colors: ['Matte Black', 'Tech Gray', 'Navy Blue'],
    sizes: ['Standard (22L)'],
    stock: 25,
    sku: 'TBA-APX-WPR-02',
    specs: {
      'Material': '1680D Ballistic Nylon with polyurethane coating',
      'Zippers': 'YKK AquaGuard weather-resistant zippers',
      'Laptop Compartment': 'Suspended padded sleeve for 15.6" laptop',
      'Waterproof Rating': 'IPX5 equivalent protection',
      'Dimensions': '19" H x 11.5" W x 6.5" D',
      'Weight': '2.4 lbs',
      'Safety Features': 'Reflective accents, hidden passport pocket'
    },
    isTrending: true,
    isNew: true,
    reviews: [
      {
        id: 'rev-3',
        author: 'Marcus T.',
        rating: 5,
        comment: 'Commuting in Seattle, I needed something 100% waterproof. This backpack has survived heavy storms without letting a single drop of water inside. Highly recommended.',
        date: '2026-06-22',
        verified: true,
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100'
      }
    ]
  },
  {
    id: 'prod-3',
    name: 'The Odyssey Alpine Trailblazer',
    description: 'For weekend escapes and demanding day hikes, the Odyssey combines rugged mountain resilience with elegant travel comfort. Built with lightweight, ripstop Robic nylon, an ergonomic air-mesh back panel, and weight-distributing hip straps, it offers unparalleled carry ease.',
    category: 'Hiking Backpacks',
    price: 17500,
    rating: 4.7,
    reviewsCount: 29,
    images: ['/src/assets/images/adventure_hiking_backpack_1782796443095.jpg'],
    colors: ['Sage Green', 'Slate Gray', 'Canyon Red'],
    sizes: ['Adventure (32L)', 'Expedition (40L)'],
    stock: 18,
    sku: 'TBA-ODY-HIK-03',
    specs: {
      'Material': '420D Ripstop Robic Nylon',
      'Frame': 'Internal lightweight alloy frame',
      'Suspension': 'Anti-Gravity air mesh harness',
      'Hydration': 'Integrated sleeve with hose port (reservoir not included)',
      'Dimensions': '21.5" H x 13" W x 8.5" D',
      'Weight': '2.8 lbs',
      'Included Accessories': 'Integrated high-visibility rain cover'
    },
    isTrending: false,
    isNew: true,
    reviews: [
      {
        id: 'rev-4',
        author: 'Chloe M.',
        rating: 5,
        comment: 'Took this on a 3-day trip to Yosemite. The load lifters and hip belt are incredible, made 25lbs feel like absolutely nothing. The Sage Green looks even better in person!',
        date: '2026-06-25',
        verified: true,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'
      }
    ]
  },
  {
    id: 'prod-4',
    name: 'The Scholar Classic Heritage',
    description: 'Combining clean heritage aesthetics with modern organization, the Scholar is the perfect companion for school and campus life. Crafted from eco-friendly recycled canvas with synthetic leather accents, it includes smart internal slip pockets and dual expandable bottle holders.',
    category: 'School Backpacks',
    price: 6600,
    discountPrice: 5400,
    rating: 4.6,
    reviewsCount: 84,
    images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=600'],
    colors: ['Forest Green', 'Classic Navy', 'Burgundy', 'Mustard Yellow'],
    sizes: ['Standard (18L)'],
    stock: 45,
    sku: 'TBA-SCH-CAN-04',
    specs: {
      'Material': '900D Recycled PET Polyester (Eco-Canvas)',
      'Accents': 'Premium Vegan PU Leather',
      'Laptop Compartment': 'Padded sleeve for up to 15" laptop',
      'Dimensions': '16.5" H x 11.5" W x 5.5" D',
      'Weight': '1.5 lbs',
      'Capacity': '18 Liters'
    },
    isTrending: true,
    isNew: false,
    reviews: [
      {
        id: 'rev-5',
        author: 'Jordan P.',
        rating: 5,
        comment: 'Great bag for college! Holds all my heavy textbooks, laptop, and bottles easily. Super comfortable straps.',
        date: '2026-06-18',
        verified: true,
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=100'
      }
    ]
  },
  {
    id: 'prod-5',
    name: 'The Metro Commuter Pack',
    description: 'Designed for daily urban navigation, the Metro offers a highly organized, streamlined silhouette that stays compact even when fully loaded. Perfect for crowded subways and sleek corporate environments, it includes quick-access card pockets on the shoulder straps.',
    category: 'Everyday Backpacks',
    price: 9200,
    rating: 4.5,
    reviewsCount: 41,
    images: ['https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&q=80&w=600'],
    colors: ['Charcoal Gray', 'Jet Black', 'Off-White'],
    sizes: ['Compact (14L)', 'Standard (18L)'],
    stock: 30,
    sku: 'TBA-MET-URB-05',
    specs: {
      'Material': 'Water-resistant structured polyester weave',
      'Pockets': '12+ organized compartments',
      'Special Features': 'Luggage pass-through strap, key clip',
      'Laptop Compartment': 'Plush lined sleeve fits 15" laptop',
      'Dimensions': '16" H x 11" W x 5" D',
      'Weight': '1.8 lbs'
    },
    isTrending: false,
    isNew: false,
    reviews: []
  },
  {
    id: 'prod-6',
    name: 'The Voyager Global Explorer',
    description: 'Bypass the baggage carousel. The Voyager is a premium, carry-on compliant travel pack that opens flat like a suitcase for effortless packing. Complete with a compression harness, removable laundry bag, and RFID-blocking security pouch, it is built for long-haul journeys.',
    category: 'Travel Backpacks',
    price: 18400,
    discountPrice: 16600,
    rating: 4.9,
    reviewsCount: 63,
    images: ['https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&q=80&w=600'],
    colors: ['Steel Blue', 'Carbon Black', 'Desert Sand'],
    sizes: ['Carry-On (38L)', 'Global (45L)'],
    stock: 12,
    sku: 'TBA-VOY-TRV-06',
    specs: {
      'Material': '1000D Cordura Nylon with high tensile strength',
      'Opening': 'Full 180-degree clamshell opening',
      'Harness': 'Stowable shoulder straps and hip belt',
      'Security': 'Lockable YKK zippers, RFID pocket',
      'Dimensions': '21" H x 13.5" W x 8" D',
      'Weight': '3.4 lbs'
    },
    isTrending: true,
    isNew: false,
    reviews: []
  },
  {
    id: 'prod-7',
    name: 'The Executive Slim Briefpack',
    description: 'Redefining the modern business briefcase, the Executive Briefpack boasts a formal structured frame, rich saffiano faux-leather trims, and a professional workspace layout. It transitions seamlessly from the board meeting to evening client dinners.',
    category: 'Office Backpacks',
    price: 13800,
    rating: 4.8,
    reviewsCount: 22,
    images: ['https://images.unsplash.com/photo-1581605405669-fcdf81165afa?auto=format&fit=crop&q=80&w=600'],
    colors: ['Premium Black', 'Navy Saffiano'],
    sizes: ['Standard (16L)'],
    stock: 8,
    sku: 'TBA-EXE-OFF-07',
    specs: {
      'Material': 'Saffiano structural nylon and premium vegan leather',
      'Pockets': 'Integrated tablet pocket, passport pocket, pen loops',
      'Laptop Compartment': 'Separate rear TSA-friendly 16" laptop pocket',
      'Dimensions': '17" H x 11" W x 4.5" D',
      'Weight': '2.1 lbs'
    },
    isTrending: false,
    isNew: false,
    reviews: []
  },
  {
    id: 'prod-8',
    name: 'The Nomad Rolltop Urban',
    description: 'Incredibly adaptable, the Nomad Rolltop features an expandable top section that increases the volume by up to 8 liters. Styled with modern brutalist geometry, a quick-access side zip lets you grab items on the go without unrolling the main compartment.',
    category: 'Casual Backpacks',
    price: 11300,
    rating: 4.6,
    reviewsCount: 19,
    images: ['https://images.unsplash.com/photo-1509762774605-f07235a08f1f?auto=format&fit=crop&q=80&w=600'],
    colors: ['Olive Green', 'Jet Black', 'Ash Gray'],
    sizes: ['Expandable (20-28L)'],
    stock: 5, // Low stock indicator alert!
    sku: 'TBA-NOM-RLT-08',
    specs: {
      'Material': '900D Tarpaulin with water-resistant TPU face',
      'Closure': 'Secure magnetic Fidlock buckle and rolltop',
      'Laptop Compartment': 'Fits 15" Macbook with side zipper access',
      'Dimensions': '18" H (closed) x 12" W x 6" D',
      'Weight': '2.0 lbs'
    },
    isTrending: false,
    isNew: true,
    reviews: []
  },
  {
    id: 'prod-9',
    name: 'The Collegiate Pro Explorer',
    description: 'Engineered specifically for busy students who balance studies, sports, and social clubs. The Collegiate Pro features an isolated ventilated bottom pocket for sports shoes or gym clothes, dual heavy-duty laptop sleeves, and responsive memory foam shoulder pads.',
    category: 'College Bags',
    price: 7900,
    discountPrice: 7100,
    rating: 4.7,
    reviewsCount: 31,
    images: ['https://images.unsplash.com/photo-1577733966973-d680bfa2ca11?auto=format&fit=crop&q=80&w=600'],
    colors: ['Varsity Navy', 'Steel Gray', 'Crimson'],
    sizes: ['Standard (25L)'],
    stock: 40,
    sku: 'TBA-COL-PRO-09',
    specs: {
      'Material': 'High-density structured polyester',
      'Bottom Compartment': 'Ventilated laundry/shoe partition',
      'Comfort': 'Perforated EVA shoulder padding, chest buckle',
      'Dimensions': '18.5" H x 12.5" W x 7" D',
      'Weight': '1.7 lbs'
    },
    isTrending: false,
    isNew: false,
    reviews: []
  },
  {
    id: 'prod-10',
    name: 'The Minimalist Daily Pack',
    description: 'An ultra-light, featherweight everyday backpack designed for those who appreciate pure simplicity. With a single main compartment and an exterior hidden zip pocket, it offers a beautifully clean outline that complements any outfit.',
    category: 'Everyday Backpacks',
    price: 5000,
    rating: 4.4,
    reviewsCount: 15,
    images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80&w=600'],
    colors: ['Off-White', 'Blush Pink', 'Jet Black', 'Warm Sand'],
    sizes: ['Mini (12L)', 'Standard (16L)'],
    stock: 50,
    sku: 'TBA-MIN-DLY-10',
    specs: {
      'Material': 'High-grade ultra-lightweight washed nylon',
      'Hardware': 'Lightweight custom matte-finished zippers',
      'Dimensions': '15" H x 10.5" W x 4.5" D',
      'Weight': '0.9 lbs'
    },
    isTrending: false,
    isNew: false,
    reviews: []
  }
];

let orders: Order[] = [
  {
    id: 'ORD-98214',
    customerName: 'Jaisal Ashplani',
    email: 'jaisalashplani8888@gmail.com',
    phone: '+1 (555) 019-2834',
    address: '100 Premium High Street, Fashion District',
    city: 'New York',
    zipCode: '10001',
    items: [
      {
        productId: 'prod-1',
        productName: 'The Sovereign Leather Rucksack',
        quantity: 1,
        price: 20800,
        selectedColor: 'Cognac Brown',
        selectedSize: 'Standard (18L)',
        image: '/src/assets/images/luxury_leather_backpack_1782796401493.jpg'
      }
    ],
    totalAmount: 24600,
    discountAmount: 3800,
    shippingFee: 0,
    finalTotal: 20800,
    status: 'Delivered',
    paymentMethod: 'Stripe Credit Card',
    trackingNumber: 'TBA-TRK-8374921',
    createdAt: '2026-06-25T14:32:00Z',
    estimatedDelivery: '2026-06-28T18:00:00Z'
  },
  {
    id: 'ORD-74621',
    customerName: 'Samantha Green',
    email: 'sam.green@example.com',
    phone: '+1 (555) 014-9844',
    address: '42 Maple Avenue',
    city: 'San Francisco',
    zipCode: '94102',
    items: [
      {
        productId: 'prod-2',
        productName: 'The Apex Waterproof Shield',
        quantity: 1,
        price: 13300,
        selectedColor: 'Matte Black',
        selectedSize: 'Standard (22L)',
        image: '/src/assets/images/urban_tech_backpack_1782796428762.jpg'
      }
    ],
    totalAmount: 15400,
    discountAmount: 2100,
    shippingFee: 1250,
    finalTotal: 14550,
    status: 'Shipped',
    paymentMethod: 'PayPal',
    trackingNumber: 'TBA-TRK-1092834',
    createdAt: '2026-06-28T09:15:00Z',
    estimatedDelivery: '2026-07-02T18:00:00Z'
  },
  {
    id: 'ORD-12345',
    customerName: 'Michael Chen',
    email: 'm.chen@example.com',
    phone: '+1 (555) 012-3456',
    address: '778 Lotus Way',
    city: 'Chicago',
    zipCode: '60601',
    items: [
      {
        productId: 'prod-4',
        productName: 'The Scholar Classic Heritage',
        quantity: 2,
        price: 5400,
        selectedColor: 'Classic Navy',
        selectedSize: 'Standard (18L)',
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=600'
      }
    ],
    totalAmount: 13200,
    discountAmount: 2400,
    shippingFee: 0,
    finalTotal: 10800,
    status: 'Processing',
    paymentMethod: 'Razorpay UPI',
    trackingNumber: 'TBA-TRK-7462947',
    createdAt: '2026-06-29T21:40:00Z',
    estimatedDelivery: '2026-07-03T18:00:00Z'
  }
];

let coupons: Coupon[] = [
  {
    code: 'BAGADDICT20',
    type: 'percentage',
    value: 20,
    minSpend: 8000,
    isActive: true,
    description: 'Get 20% off on orders over ₹8,000'
  },
  {
    code: 'WELCOME50',
    type: 'flat',
    value: 4000,
    minSpend: 16000,
    isActive: true,
    description: 'Get ₹4,000 off on orders over ₹16,000'
  },
  {
    code: 'FREESHIP',
    type: 'percentage',
    value: 0,
    isActive: true,
    description: 'Free shipping on all items'
  }
];

const blogs: BlogPost[] = [
  {
    id: 'blog-1',
    title: 'The Ultimate Guide to Selecting Your Daily Work & Travel Backpack',
    summary: 'Finding the balance between executive boardrooms, long flights, and rugged city subways is an art. Here is how to choose the perfect backpack for dual workspaces.',
    content: `Choosing a backpack used to be simple: you grabbed something nylon and threw your books in it. But today, our bags have to do much more. They are our mobile desks, our style statements, and our travel survival kits all rolled into one.

### 1. The Core Metrics: Capacity and Purpose
The first mistake most people make is buying a bag that is either too large for their commute or too small for a weekend trip.
* **14L - 18L (Compact)**: Perfect for daily office commuting. Fits a laptop, tablet, charger, notebook, and a slim jacket.
* **20L - 28L (Standard / Adaptable)**: The sweet spot. Excellent for college, heavy office users, or single-night travel.
* **30L - 45L (Travel / Weekender)**: Tailored for 3-5 day travel. These bags usually open like suitcases (clamshell) to maximize packing space.

### 2. Materials Matter: Cordura vs. Ballistic Nylon vs. Leather
If you are walking in the rain or crowded subways, your bag's outer layer is its primary shield.
* **Full-Grain Leather**: The ultimate style statement. Highly durable, develops character over time, but is heavy and requires maintenance.
* **Ballistic Nylon (1680D)**: Engineered originally for military flak jackets. Virtually indestructible, highly water-resistant, and structural.
* **Cordura**: Excellent rip-stop properties and light weight, giving it a modern tactical/streetwear feel.

### 3. Smart Organization Over Empty Space
A bag with a single massive compartment is a recipe for lost keys and scratched laptops. Look for suspended laptop compartments (which prevent your laptop from hitting the ground when you set your bag down) and quick-access top pockets for sunglasses or passports.

At *The Bag Addict*, we carefully balance these properties. Our **Apex Waterproof Shield** utilizes 1680D ballistic nylon and YKK AquaGuard technology to offer absolute dryness, while the **Sovereign Leather Rucksack** defines luxury and corporate elegance. Choose wisely, and your bag will last a lifetime.`,
    category: 'Backpack Guides',
    date: '2026-06-25',
    author: 'Elena Rostova',
    authorRole: 'Lead Designer',
    image: 'https://images.unsplash.com/photo-1509762774605-f07235a08f1f?auto=format&fit=crop&q=80&w=800',
    tags: ['Backpack Care', 'Commuter Style', 'Buying Guides'],
    readTime: '5 min read'
  },
  {
    id: 'blog-2',
    title: 'How to Maintain and Care for Luxury Leather Backpacks',
    summary: 'Genuine leather is a living material that ages beautifully over time. Learn our master guidelines on cleaning, conditioning, and protecting your leather rucksacks.',
    content: `A luxury leather backpack, like our **Sovereign Rucksack**, is an investment in lifetime style. With proper care, leather will not only last for decades but will also develop a rich, glossy patina that is completely unique to your journey. Here are the cardinal rules of leather bag preservation.

### 1. The Three Golden Rules of Storage
Leather is porous and must breathe.
* **Never store in plastic**: Sealed plastic bags trap humidity, leading to mildew. Always store in a soft, breathable cotton dust bag.
* **Maintain the shape**: Stuff your backpack with clean tissue paper or bubble wrap when not in use to keep its posture.
* **Avoid direct sunlight**: Leaving your bag next to a heat vent or under harsh sunlight for months will dry out the leather and fade the pigments.

### 2. Routine Cleaning and Conditioning
Treat leather care like skincare.
* **Weekly dusting**: Wipe your bag down with a dry, soft microfiber cloth to remove dust and urban grime.
* **Conditioning (Every 3-6 months)**: Apply a high-quality leather cream or balm using a circular motion. This keeps the fibers flexible and water-resistant. Let it absorb for 30 minutes, then buff with a soft cloth.
* **Dealing with water**: If caught in a downpour, do not panic or use a hairdryer. Gently blot the excess water with a towel and let the bag dry naturally at room temperature.

By following these simple steps, your Sovereign Rucksack will age elegantly, transforming into a cherished companion with stories of its own.`,
    category: 'Product Care',
    date: '2026-06-20',
    author: 'Giovanni Bellini',
    authorRole: 'Master Artisan',
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80&w=800',
    tags: ['Leather Preservation', 'Luxury Maintenance'],
    readTime: '4 min read'
  },
  {
    id: 'blog-3',
    title: 'Top Travel Essentials for Long-Haul Digital Nomads',
    summary: 'Unpacking the ultimate carry-on packing strategy. We analyze space, safety, weight distribution, and transit-friendly designs for the modern global traveler.',
    content: `For the modern digital nomad, the office is wherever there is reliable Wi-Fi and a strong cup of coffee. This lifestyle requires gear that is light, secure, and versatile. Here is our checklist for seamless international transit.

### 1. Suitcase Clamshell Opening
The biggest headache during airport security is digging to the bottom of a traditional top-loading backpack to find a stray charging brick. A clamshell bag (like our **Voyager Global Explorer**) opens 180 degrees, keeping everything perfectly visible and accessible.

### 2. TSA-Friendly Laptop Suspended Compartment
A good traveler bag isolates your laptop in a dedicated compartment at the back. When you lay the bag flat, it should open in half, allowing the laptop to pass through security scanners without actually leaving the bag.

### 3. Core Comfort: Shoulder & Hip Support
When walking through massive airports or cobblestone streets, weight distribution is key. Look for:
* Perforated EVA padding to allow airflow and prevent sweat.
* Sternum/chest straps to keep shoulder straps securely in place.
* A luggage trolley sleeve to slip the bag over your rolling luggage handle.

Investing in these small details saves immense physical strain and travel friction, letting you focus fully on exploring the globe.`,
    category: 'Travel Tips',
    date: '2026-06-12',
    author: 'Sarah Jenkins',
    authorRole: 'Global Travel Vlogger',
    image: 'https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&q=80&w=800',
    tags: ['Travel Hacks', 'Luggage Tips', 'Digital Nomad'],
    readTime: '6 min read'
  }
];

// PRODUCTS ENDPOINTS
app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  let adminEmail = 'jaisal@thebagaddict.com';
  let adminPassword = 'Jaisal_888';

  try {
    const credPath = path.join(process.cwd(), 'credentials.json');
    if (fs.existsSync(credPath)) {
      const data = JSON.parse(fs.readFileSync(credPath, 'utf8'));
      if (data.admin_email) adminEmail = data.admin_email;
      if (data.admin_password) adminPassword = data.admin_password;
    }
  } catch (err) {
    console.error('Error reading credentials.json:', err);
  }

  if (email.toLowerCase().trim() === adminEmail.toLowerCase().trim() && password === adminPassword) {
    return res.json({ success: true });
  } else {
    return res.status(401).json({ error: 'Invalid credentials. Please verify the security key details.' });
  }
});

app.get('/api/products', (req, res) => {
  res.json(products);
});

app.post('/api/products', (req, res) => {
  const newProduct: Product = {
    ...req.body,
    id: `prod-${Date.now()}`,
    rating: 5.0,
    reviewsCount: 0,
    reviews: []
  };
  products.unshift(newProduct);
  res.status(201).json(newProduct);
});

app.put('/api/products/:id', (req, res) => {
  const { id } = req.params;
  const index = products.findIndex(p => p.id === id);
  if (index !== -1) {
    products[index] = { ...products[index], ...req.body };
    res.json(products[index]);
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
});

app.delete('/api/products/:id', (req, res) => {
  const { id } = req.params;
  const index = products.findIndex(p => p.id === id);
  if (index !== -1) {
    const deleted = products.splice(index, 1);
    res.json(deleted[0]);
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
});

// ORDERS ENDPOINTS
app.get('/api/orders', (req, res) => {
  res.json(orders);
});

app.post('/api/orders', (req, res) => {
  const newOrder: Order = {
    ...req.body,
    id: `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
    status: 'Pending',
    trackingNumber: `TBA-TRK-${Math.floor(1000000 + Math.random() * 9000000)}`,
    createdAt: new Date().toISOString(),
    estimatedDelivery: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString() // 4 days delivery
  };

  // Adjust stock for products purchased
  newOrder.items.forEach(item => {
    const product = products.find(p => p.id === item.productId);
    if (product) {
      product.stock = Math.max(0, product.stock - item.quantity);
    }
  });

  orders.unshift(newOrder);
  res.status(201).json(newOrder);
});

app.put('/api/orders/:id', (req, res) => {
  const { id } = req.params;
  const index = orders.findIndex(o => o.id === id);
  if (index !== -1) {
    orders[index] = { ...orders[index], ...req.body };
    res.json(orders[index]);
  } else {
    res.status(404).json({ message: 'Order not found' });
  }
});

// COUPONS ENDPOINTS
app.get('/api/coupons', (req, res) => {
  res.json(coupons);
});

app.post('/api/coupons', (req, res) => {
  const newCoupon: Coupon = req.body;
  const exists = coupons.some(c => c.code.toUpperCase() === newCoupon.code.toUpperCase());
  if (exists) {
    return res.status(400).json({ message: 'Coupon code already exists' });
  }
  coupons.push(newCoupon);
  res.status(201).json(newCoupon);
});

// BLOGS ENDPOINTS
app.get('/api/blogs', (req, res) => {
  res.json(blogs);
});

// REVIEW SUBMISSION ENDPOINT
app.post('/api/products/:id/reviews', (req, res) => {
  const { id } = req.params;
  const product = products.find(p => p.id === id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const newReview = {
    id: `rev-${Date.now()}`,
    author: req.body.author || 'Anonymous Customer',
    rating: Number(req.body.rating) || 5,
    comment: req.body.comment || '',
    date: new Date().toISOString().split('T')[0],
    verified: true,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'
  };

  product.reviews = product.reviews || [];
  product.reviews.unshift(newReview);

  // Recalculate rating
  const totalRating = product.reviews.reduce((acc, r) => acc + r.rating, 0);
  product.reviewsCount = product.reviews.length;
  product.rating = parseFloat((totalRating / product.reviewsCount).toFixed(1));

  res.status(201).json(product);
});

// GEMINI API ASSISTANT PROXY
app.post('/api/chat', async (req, res) => {
  const { message, history = [] } = req.body;

  if (!ai) {
    return res.status(200).json({
      reply: "Hello! I'm your premium assistant at The Bag Addict. (Note: Gemini API Key is not configured in Secrets, but I can help you guide through our collection! We have the Sovereign Leather Rucksack (₹20,800), the rugged Odyssey Alpine Trailblazer (₹17,500), and the storm-proof Apex Waterproof Shield (₹13,300). What kind of backpack are you looking for?)"
    });
  }

  try {
    // Generate context of current products to feed into system prompt so chatbot has live stock and product details
    const productContext = products.map(p => {
      return `- ${p.name} (₹${p.discountPrice || p.price}): Category: ${p.category}. Stock: ${p.stock} units. Description: ${p.description}. SKU: ${p.sku}. Dimensions: ${p.specs['Dimensions'] || 'N/A'}`;
    }).join('\n');

    const systemInstruction = `You are "The Bag Addict" Luxury AI Shopping Concierge, a highly sophisticated, elegant, and helpful style advisor.
You represent a high-end, premium e-commerce store for premium backpacks and bags.
Your tone should be articulate, warm, and highly professional. All prices in our shop are in Indian Rupees (INR, ₹).

Here is the current active inventory available in our store:
${productContext}

Here are our active coupon codes you can share if asked for discounts:
- BAGADDICT20: 20% off on orders over ₹8,000
- WELCOME50: ₹4,000 off on orders over ₹16,000
- FREESHIP: Free shipping on all items

Your goals:
1. Provide personalized product suggestions based on user requirements (e.g. waterproof for rainy commutes, leather for executive boards, high capacity for travel, lightweight for school).
2. Answer questions about materials (like Cordura, Ballistic nylon, vegetable-tanned leather), dimensions, warranty, and care.
3. Keep responses relatively concise, structured, and pleasant.
4. If a user is interested in buying, enthusiastically point them to the specific products in our shop!`;

    // Format history for @google/genai Chat
    const chat = ai.chats.create({
      model: 'gemini-3.5-flash',
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    // Populate history if provided
    // Send message
    const response = await chat.sendMessage({ message });
    res.json({ reply: response.text });
  } catch (err: any) {
    console.error('Error with Gemini API:', err);
    res.status(500).json({ error: 'Failed to generate response from AI' });
  }
});

// VITE MIDDLEWARE SETUP FOR DEV / PROD
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Dev server running with Vite middleware');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Production server running');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Bag Addict server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
