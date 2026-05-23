export interface ProductVariant {
  label: string;
  price: number;
  stock: number;
}

export interface ProductContent {
  shortTitle: string;
  shortDescription: string;
  fullDescription: string;
  keyBenefits: string;
  ingredients: string;
  usageInstructions: string;
}

export interface ProductSuitability {
  pets: ("dog" | "cat" | "fish" | "bird" | "small-pets")[];
  breedSuitability: string;
  ageSuitability: string;
}

export interface ProductVisibility {
  featuredOnHomepage: boolean;
  showInOffers: boolean;
  bestSellerBadge: boolean;
  newArrivalBadge: boolean;
  hidden: boolean;
  displayOrder: number;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: "dog" | "cat" | "fish" | "bird" | "small-pets";
  type: "food" | "toys" | "accessories" | "medicines" | "wellness";
  price: number;
  originalPrice?: number;
  image: string;
  galleryImages?: string[];
  variants: ProductVariant[];
  stock: number;
  rating: number;
  reviews: number;
  description: string;
  brand: string;
  isNewArrival?: boolean;
  content?: ProductContent;
  suitability?: ProductSuitability;
  visibility?: ProductVisibility;
}

export interface CartItem {
  product: Product;
  variant: string;
  quantity: number;
}

export const products: Product[] = [
  {
    id: "p1", name: "Premium Chicken & Rice", sku: "PH-DF-001", category: "dog", type: "food",
    price: 1299, originalPrice: 1599, image: "/images/products/dog-food-chicken.jpg",
    variants: [{ label: "2kg", price: 1299, stock: 45 }, { label: "5kg", price: 2799, stock: 3 }, { label: "10kg", price: 4999, stock: 0 }],
    stock: 45, rating: 4.8, reviews: 234, description: "Veterinarian-recommended premium dry food with real chicken and brown rice. Packed with essential nutrients for your dog's healthy coat, strong bones, and optimal digestion.", brand: "NutriPaws",
    content: { shortTitle: "Chicken & Rice Dog Food", shortDescription: "Premium dry food with real chicken", fullDescription: "Veterinarian-recommended premium dry food with real chicken and brown rice. Packed with essential nutrients for your dog's healthy coat, strong bones, and optimal digestion.", keyBenefits: "Healthy coat, strong bones, optimal digestion, real chicken protein", ingredients: "Chicken, Brown Rice, Oatmeal, Chicken Fat, Dried Egg Product, Fish Oil, Vitamins & Minerals", usageInstructions: "Feed 1-2 cups per day based on dog weight. Always provide fresh water." },
    suitability: { pets: ["dog"], breedSuitability: "All breeds", ageSuitability: "Adult (1-7 years)" },
    visibility: { featuredOnHomepage: true, showInOffers: true, bestSellerBadge: true, newArrivalBadge: false, hidden: false, displayOrder: 1 }
  },
  {
    id: "p2", name: "Salmon & Sweet Potato", sku: "PH-CF-002", category: "cat", type: "food",
    price: 899, originalPrice: 1099, image: "/images/products/cat-food-salmon.jpg",
    variants: [{ label: "1.5kg", price: 899, stock: 3 }, { label: "3kg", price: 1599, stock: 12 }, { label: "6kg", price: 2899, stock: 0 }],
    stock: 3, rating: 4.7, reviews: 189, description: "Grain-free formula with wild-caught salmon for optimal feline nutrition.", brand: "WhiskerChef",
    content: { shortTitle: "Salmon Cat Food", shortDescription: "Grain-free wild-caught salmon formula", fullDescription: "Grain-free formula with wild-caught salmon for optimal feline nutrition.", keyBenefits: "Grain-free, omega-3 rich, healthy skin & coat", ingredients: "Wild-caught Salmon, Sweet Potato, Peas, Chicken Fat, Flaxseed", usageInstructions: "Feed 1/3-2/3 cup per day based on cat weight." },
    suitability: { pets: ["cat"], breedSuitability: "All breeds", ageSuitability: "Adult (1-10 years)" },
    visibility: { featuredOnHomepage: true, showInOffers: true, bestSellerBadge: false, newArrivalBadge: false, hidden: false, displayOrder: 2 }
  },
  {
    id: "p3", name: "Interactive Puzzle Ball", sku: "PH-DT-003", category: "dog", type: "toys",
    price: 499, image: "/images/products/dog-toy-puzzle.jpg",
    variants: [{ label: "Small", price: 499, stock: 67 }, { label: "Medium", price: 649, stock: 23 }, { label: "Large", price: 799, stock: 4 }],
    stock: 67, rating: 4.5, reviews: 156, description: "Mental stimulation toy that dispenses treats as your dog plays.", brand: "PlayPaws", isNewArrival: true,
    visibility: { featuredOnHomepage: false, showInOffers: false, bestSellerBadge: false, newArrivalBadge: true, hidden: false, displayOrder: 3 }
  },
  {
    id: "p4", name: "Feather Wand Deluxe", sku: "PH-CT-004", category: "cat", type: "toys",
    price: 349, image: "/images/products/cat-toy-feather.jpg",
    variants: [{ label: "Standard", price: 349, stock: 28 }, { label: "Premium", price: 549, stock: 0 }],
    stock: 28, rating: 4.6, reviews: 98, description: "Natural feather wand with telescoping handle for interactive play.", brand: "KittyJoy", isNewArrival: true,
    visibility: { featuredOnHomepage: false, showInOffers: false, bestSellerBadge: false, newArrivalBadge: true, hidden: false, displayOrder: 4 }
  },
  {
    id: "p5", name: "Orthopedic Memory Bed", sku: "PH-DA-005", category: "dog", type: "accessories",
    price: 2499, originalPrice: 3299, image: "/images/products/dog-bed-ortho.jpg",
    variants: [{ label: "Medium", price: 2499, stock: 12 }, { label: "Large", price: 3199, stock: 5 }, { label: "XL", price: 3999, stock: 2 }],
    stock: 12, rating: 4.9, reviews: 312, description: "Premium memory foam bed with washable cover and non-slip base.", brand: "ComfortDen",
    visibility: { featuredOnHomepage: true, showInOffers: true, bestSellerBadge: true, newArrivalBadge: false, hidden: false, displayOrder: 5 }
  },
  {
    id: "p6", name: "Joint Care Plus", sku: "PH-DM-006", category: "dog", type: "medicines",
    price: 799, image: "/images/products/dog-joint-care.jpg",
    variants: [{ label: "30 tabs", price: 799, stock: 0 }, { label: "60 tabs", price: 1399, stock: 0 }, { label: "90 tabs", price: 1899, stock: 0 }],
    stock: 0, rating: 4.7, reviews: 87, description: "Glucosamine and chondroitin supplement for joint health.", brand: "VetCare",
    visibility: { featuredOnHomepage: false, showInOffers: false, bestSellerBadge: false, newArrivalBadge: false, hidden: false, displayOrder: 6 }
  },
  {
    id: "p7", name: "Tropical Flakes Mix", sku: "PH-FF-007", category: "fish", type: "food",
    price: 299, image: "/images/products/fish-food-flakes.jpg",
    variants: [{ label: "50g", price: 299, stock: 89 }, { label: "100g", price: 499, stock: 34 }],
    stock: 89, rating: 4.4, reviews: 67, description: "Balanced nutrition blend for tropical freshwater fish.", brand: "AquaLife", isNewArrival: true,
    visibility: { featuredOnHomepage: false, showInOffers: false, bestSellerBadge: false, newArrivalBadge: true, hidden: false, displayOrder: 7 }
  },
  {
    id: "p8", name: "Seed & Pellet Mix", sku: "PH-BF-008", category: "bird", type: "food",
    price: 399, image: "/images/products/bird-food-seed.jpg",
    variants: [{ label: "500g", price: 399, stock: 34 }, { label: "1kg", price: 699, stock: 18 }],
    stock: 34, rating: 4.3, reviews: 45, description: "Premium seed and pellet blend for parakeets and cockatiels.", brand: "FeatherFeast",
    visibility: { featuredOnHomepage: false, showInOffers: false, bestSellerBadge: false, newArrivalBadge: false, hidden: false, displayOrder: 8 }
  },
  {
    id: "p9", name: "LED Collar Pro", sku: "PH-DA-009", category: "dog", type: "accessories",
    price: 699, image: "/images/products/dog-collar-led.jpg",
    variants: [{ label: "Small", price: 699, stock: 52 }, { label: "Medium", price: 699, stock: 20 }, { label: "Large", price: 749, stock: 0 }],
    stock: 52, rating: 4.6, reviews: 201, description: "Rechargeable LED collar with 3 lighting modes for nighttime safety.", brand: "SafePaws", isNewArrival: true,
    visibility: { featuredOnHomepage: false, showInOffers: false, bestSellerBadge: false, newArrivalBadge: true, hidden: false, displayOrder: 9 }
  },
  {
    id: "p10", name: "Hamster Wheel Deluxe", sku: "PH-SPT-010", category: "small-pets", type: "toys",
    price: 599, image: "/images/products/hamster-wheel.jpg",
    variants: [{ label: "Standard", price: 599, stock: 19 }, { label: "Silent Pro", price: 899, stock: 7 }],
    stock: 19, rating: 4.5, reviews: 78, description: "Ultra-quiet exercise wheel with adjustable resistance.", brand: "TinyTails",
    visibility: { featuredOnHomepage: false, showInOffers: false, bestSellerBadge: false, newArrivalBadge: false, hidden: false, displayOrder: 10 }
  },
  {
    id: "p11", name: "Probiotic Digestive Aid", sku: "PH-CM-011", category: "cat", type: "medicines",
    price: 649, originalPrice: 849, image: "/images/products/cat-probiotic.jpg",
    variants: [{ label: "30 sachets", price: 649, stock: 7 }, { label: "60 sachets", price: 1149, stock: 2 }],
    stock: 7, rating: 4.8, reviews: 134, description: "Veterinary-grade probiotic for digestive health support.", brand: "VetCare",
    visibility: { featuredOnHomepage: false, showInOffers: true, bestSellerBadge: false, newArrivalBadge: false, hidden: false, displayOrder: 11 }
  },
  {
    id: "p12", name: "Ceramic Food Bowl Set", sku: "PH-CA-012", category: "cat", type: "accessories",
    price: 899, image: "/images/products/cat-bowl-ceramic.jpg",
    variants: [{ label: "Single", price: 899, stock: 41 }, { label: "Set of 2", price: 1599, stock: 15 }],
    stock: 41, rating: 4.4, reviews: 56, description: "Handcrafted ceramic bowls with non-slip silicone base.", brand: "PetLuxe", isNewArrival: true,
    visibility: { featuredOnHomepage: false, showInOffers: false, bestSellerBadge: false, newArrivalBadge: true, hidden: false, displayOrder: 12 }
  },
];

export const testimonials = [
  { id: 1, name: "Priya Sharma", avatar: "PS", text: "The Pet Hub transformed how I care for my Golden Retriever. Their products are top-notch!", rating: 5, pet: "Dog parent" },
  { id: 2, name: "Arjun Mehta", avatar: "AM", text: "Best grooming products in town. My Persian cat has never looked better. Premium quality at fair prices.", rating: 5, pet: "Cat parent" },
  { id: 3, name: "Sneha Reddy", avatar: "SR", text: "Love the fast delivery. Products arrived quickly and packaging was excellent.", rating: 4, pet: "Multi-pet parent" },
  { id: 4, name: "Vikram Patel", avatar: "VP", text: "The wellness supplements really helped my dog's joint health. Highly recommended!", rating: 5, pet: "Dog parent" },
];

export const blogPosts = [
  { id: 1, title: "5 Signs Your Pet Needs a Vet Visit", excerpt: "Learn the subtle signs that indicate your pet may need professional medical attention.", category: "Healthcare", readTime: "4 min", date: "Mar 5, 2026" },
  { id: 2, title: "Nutrition Guide: Raw vs Kibble", excerpt: "A veterinarian's perspective on choosing the right diet for your furry friend.", category: "Food", readTime: "6 min", date: "Mar 3, 2026" },
  { id: 3, title: "Creating a Pet-Safe Home", excerpt: "Essential tips for decorating your home while keeping your pets safe and comfortable.", category: "Lifestyle", readTime: "5 min", date: "Feb 28, 2026" },
];

export interface LivePet {
  id: string;
  name: string;
  breed: string;
  category: "dog" | "cat" | "fish" | "bird" | "small-pets";
  age: string;
  gender: "Male" | "Female";
  description: string;
  image: string;
  vaccinated: boolean;
  vaccinationDetails?: string;
  healthChecked: boolean;
  price: number | null;
  availability: "available" | "reserved" | "sold";
  traits: string[];
}

export const livePets: LivePet[] = [
  {
    id: "lp1", name: "Bruno", breed: "Golden Retriever", category: "dog", age: "3 months", gender: "Male",
    description: "Playful and affectionate Golden Retriever puppy from champion bloodline. Excellent temperament, great with kids and other pets. KCI registered.",
    image: "/images/products/dog-food-chicken.jpg", vaccinated: true, vaccinationDetails: "1st & 2nd dose Nobivac DHPPi + Rabies", healthChecked: true,
    price: 25000, availability: "available", traits: ["KCI Registered", "Dewormed", "Microchipped"]
  },
  {
    id: "lp2", name: "Whiskers", breed: "Persian Cat", category: "cat", age: "2 months", gender: "Female",
    description: "Beautiful pure white Persian kitten with blue eyes. Very calm and gentle nature, perfect for apartment living. Litter trained.",
    image: "/images/products/cat-food-salmon.jpg", vaccinated: true, vaccinationDetails: "1st dose Tricat Trio", healthChecked: true,
    price: 18000, availability: "available", traits: ["Pedigree Certified", "Litter Trained", "Dewormed"]
  },
  {
    id: "lp3", name: "Nemo", breed: "Flowerhorn Cichlid", category: "fish", age: "4 months", gender: "Male",
    description: "Premium quality Flowerhorn with vibrant red and blue coloring. Prominent nuchal hump. Active and healthy specimen.",
    image: "/images/products/fish-food-flakes.jpg", vaccinated: false, healthChecked: true,
    price: null, availability: "available", traits: ["Premium Grade", "Health Certified", "Color Enhanced"]
  },
  {
    id: "lp4", name: "Kiwi", breed: "Indian Ringneck Parakeet", category: "bird", age: "5 months", gender: "Male",
    description: "Hand-tamed green Indian Ringneck. Very social and starting to talk. Comes with DNA sexing certificate.",
    image: "/images/products/bird-food-seed.jpg", vaccinated: false, healthChecked: true,
    price: 8500, availability: "reserved", traits: ["Hand Tamed", "DNA Sexed", "Talking"]
  },
  {
    id: "lp5", name: "Coco", breed: "Syrian Hamster", category: "small-pets", age: "6 weeks", gender: "Female",
    description: "Adorable golden Syrian hamster. Very friendly and easy to handle. Perfect first pet for families.",
    image: "/images/products/hamster-wheel.jpg", vaccinated: false, healthChecked: true,
    price: 800, availability: "available", traits: ["Tame", "Healthy", "Young"]
  },
  {
    id: "lp6", name: "Shadow", breed: "German Shepherd", category: "dog", age: "2 months", gender: "Male",
    description: "Strong and intelligent German Shepherd puppy from working bloodline. Excellent guard dog potential with a loyal temperament.",
    image: "/images/products/dog-bed-ortho.jpg", vaccinated: true, vaccinationDetails: "1st dose Nobivac DHPPi", healthChecked: true,
    price: 30000, availability: "available", traits: ["KCI Registered", "Working Line", "Dewormed"]
  },
];

export const adminStats = {
  dailyRevenue: 47850,
  totalOrders: 156,
  lowStockItems: 4,
  monthlyRevenue: [
    { month: "Sep", revenue: 320000 }, { month: "Oct", revenue: 380000 },
    { month: "Nov", revenue: 420000 }, { month: "Dec", revenue: 510000 },
    { month: "Jan", revenue: 450000 }, { month: "Feb", revenue: 480000 },
    { month: "Mar", revenue: 470000 },
  ],
  topProducts: [
    { name: "Premium Chicken & Rice", sold: 234 },
    { name: "Orthopedic Memory Bed", sold: 189 },
    { name: "LED Collar Pro", sold: 156 },
    { name: "Salmon & Sweet Potato", sold: 145 },
    { name: "Joint Care Plus", sold: 123 },
  ],
};
