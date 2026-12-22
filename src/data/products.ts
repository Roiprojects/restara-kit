export interface Product {
  id: string;
  name: string;
  slug: string;
  category: "Mattresses" | "Pillows" | "Mattress Protectors";
  type?: "Orthopedic" | "Memory Foam" | "Latex" | "Hybrid";
  price: number;
  originalPrice?: number;
  image: string;
  images?: string[];
  description: string;
  warranty: string;
  sizes: string[];
  features: string[];
  benefits: string[];
  inStock: boolean;
  rating: number;
  reviews: number;
}

export const products: Product[] = [
  {
    id: "1",
    name: "Easy Comfort Orthopedic Foam Mattress",
    slug: "easy-comfort-orthopedic",
    category: "Mattresses",
    type: "Orthopedic",
    price: 15999,
    originalPrice: 19999,
    image: "/src/assets/product-orthopedic.jpg",
    description: "The Restara Easy Comfort is built for those who prefer the perfect blend of firmness and softness. It's powered by orthopedic foam that supports your spine alignment while a top layer of super soft comfort foam adds gentle relaxation. Finished with a breathable outer fabric, this mattress ensures cool, restful sleep every night.",
    warranty: "10 Years",
    sizes: ["Single", "Queen", "King", "Custom"],
    features: [
      "Orthopedic foam base for firm spine support",
      "Soft comfort layer for relaxed sleeping experience",
      "Breathable fabric for cool, sweat-free nights",
      "Anti-sag construction for long-lasting durability",
      "Lightweight and easy to move or rotate",
      "Handcrafted with precision at Restara Factory, Bengaluru 🇮🇳",
      "10 Years Warranty for total peace of mind"
    ],
    benefits: [
      "Corrects posture and relieves back discomfort",
      "Ensures balanced comfort without being too soft or too hard",
      "Maintains airflow for a cool and hygienic sleep surface",
      "Long-lasting with excellent shape retention",
      "Perfect for daily use, senior citizens, and orthopedic comfort seekers",
      "Backed by a 10-year Restara warranty"
    ],
    inStock: true,
    rating: 4.8,
    reviews: 245
  },
  {
    id: "2",
    name: "Orthopedic Latex Mattress",
    slug: "grand-supreme-luxury",
    category: "Mattresses",
    type: "Latex",
    price: 29999,
    originalPrice: 39999,
    image: "/src/assets/product-latex.jpg",
    description: "Experience luxury like never before with the Restara Orthopedic Latex Mattress. It combines orthopedic foam, soft comfort foam, and a natural latex layer to deliver ultimate support, bounce, and plush comfort. Wrapped in premium organic natural fabric, it offers a fresh, breathable, and eco-friendly sleep environment.",
    warranty: "15 Years",
    sizes: ["Single", "Queen", "King", "Custom"],
    features: [
      "Multi-layer structure – orthopedic foam, comfort foam, and natural latex",
      "Organic natural fabric – breathable, eco-friendly, and chemical-free",
      "Latex layer enhances bounce, airflow, and ventilation",
      "Reinforced edge support for consistent shape",
      "Hypoallergenic, anti-microbial, and dust-resistant surface",
      "Handcrafted luxury made at Restara Factory, Bengaluru 🇮🇳",
      "15 Years Warranty – unmatched quality and durability"
    ],
    benefits: [
      "Combines firmness and softness for five-star comfort",
      "Improves blood circulation and reduces pressure points",
      "Natural latex ensures ventilation and odor-free freshness",
      "Exceptional resilience for long-lasting comfort",
      "Ideal for couples and luxury lovers seeking premium feel",
      "Backed by a 15-year Restara warranty"
    ],
    inStock: true,
    rating: 4.9,
    reviews: 189
  },
  {
    id: "3",
    name: "Memory Foam Mattress",
    slug: "memory-foam-mattress",
    category: "Mattresses",
    type: "Memory Foam",
    price: 19999,
    originalPrice: 24999,
    image: "/src/assets/product-memory-foam.jpg",
    description: "Indulge in the ultimate sleep experience with our premium Memory Foam Mattress. Designed to contour to your body's natural curves, this mattress provides personalized support and pressure relief for a truly restful night's sleep.",
    warranty: "12 Years",
    sizes: ["Single", "Queen", "King", "Custom"],
    features: [
      "High-density memory foam adapts to body contours",
      "Temperature-regulating technology",
      "Motion isolation for undisturbed sleep",
      "Hypoallergenic and dust mite resistant",
      "Removable and washable cover",
      "Made in India at our Bengaluru factory",
      "12 Years comprehensive warranty"
    ],
    benefits: [
      "Relieves pressure points and joint pain",
      "Reduces partner disturbance during sleep",
      "Maintains optimal body temperature",
      "Perfect for all sleeping positions",
      "Long-lasting comfort and support",
      "Ideal for people with allergies"
    ],
    inStock: true,
    rating: 4.7,
    reviews: 312
  },
  {
    id: "4",
    name: "Restara Memory Foam Pillow",
    slug: "memory-foam-pillow",
    category: "Pillows",
    price: 1999,
    originalPrice: 2499,
    image: "/src/assets/product-pillow.jpg",
    description: "Designed to perfectly cradle your head and neck, the Restara Memory Foam Pillow offers superior pressure relief and ergonomic comfort. It adapts to your shape and sleeping style, ensuring a restful, pain-free night.",
    warranty: "3 Years",
    sizes: ["Standard"],
    features: [
      "Premium memory foam adapts to body contours",
      "Breathable and soft removable outer cover",
      "Supports neck and shoulder alignment",
      "Long-lasting with consistent comfort"
    ],
    benefits: [
      "Reduces neck and shoulder strain",
      "Enhances sleep posture and relaxation",
      "Retains shape and support for years",
      "Washable cover keeps it hygienic and fresh"
    ],
    inStock: true,
    rating: 4.6,
    reviews: 428
  },
  {
    id: "5",
    name: "Restara Waterproof Mattress Protector",
    slug: "waterproof-mattress-protector",
    category: "Mattress Protectors",
    price: 1499,
    originalPrice: 1999,
    image: "/src/assets/mattress-protector-new.jpg",
    description: "Protect your mattress from spills, stains, and allergens with the Restara Waterproof Mattress Protector. It combines a soft cotton top with a waterproof barrier underneath, ensuring comfort and hygiene.",
    warranty: "2 Years",
    sizes: ["Single", "Queen", "King"],
    features: [
      "Soft, noiseless cotton top for comfort",
      "100% waterproof protection layer",
      "Anti-dust, anti-allergy design",
      "Easy to wash and quick to dry"
    ],
    benefits: [
      "Keeps mattress fresh and stain-free",
      "Shields against moisture and spills",
      "Extends mattress life and hygiene",
      "Gentle on skin, ideal for everyday use"
    ],
    inStock: true,
    rating: 4.5,
    reviews: 567
  }
];
