// ============================================================
//  YOUR "BACKEND" - simple JSON-style data.
//  To change a piece: edit its name, price (in rupees) or image.
//  "focus" = which part of the photo to show in the card
//  (first number = left/right, second = up/down, in %).
//  Photos live in the "images" folder.
// ============================================================
const PRODUCTS = [
  {
    "id": 1,
    "name": "Ruby Halo Pendant & Earrings",
    "price": 195000,
    "image": "images/ruby-set.jpg",
    "focus": "50% 70%",
    "tag": "Ruby · Diamond · 18k gold"
  },
  {
    "id": 2,
    "name": "Brilliant Solitaire Ring",
    "price": 245000,
    "image": "images/solitaire.jpg",
    "focus": "30% 25%",
    "tag": "Diamond · 18k white gold"
  },
  {
    "id": 3,
    "name": "Cascade Diamond Necklace Set",
    "price": 495000,
    "image": "images/cascade.jpg",
    "focus": "50% 60%",
    "tag": "Diamond · White gold"
  },
  {
    "id": 4,
    "name": "Rose Gold Diamond Choker Set",
    "price": 375000,
    "image": "images/rose-choker.jpg",
    "focus": "58% 40%",
    "tag": "Diamond · 18k rose gold"
  },
  {
    "id": 5,
    "name": "Pavé Diamond Choker",
    "price": 295000,
    "image": "images/pave-choker.jpg",
    "focus": "50% 36%",
    "tag": "Pavé diamond · White gold"
  },
  {
    "id": 6,
    "name": "Pearl & Gold Layered Choker",
    "price": 89000,
    "image": "images/pearl-choker.jpg",
    "focus": "45% 55%",
    "tag": "Pearl · Rock crystal · Gold"
  },
  {
    "id": 7,
    "name": "Kundan Bridal Choker Set",
    "price": 325000,
    "image": "images/kundan.jpg",
    "focus": "50% 60%",
    "tag": "Kundan · Pearl · Gold"
  }
];

// Shop name and hero text. \n means a new line.
const SHOP = {
  "name": "AURELLE",
  "heroTitle": "Join the\nCollective",
  "heroText": "Fine jewellery for the days you wear it and the ones you keep it for.",
  "heroImage": "images/hero.jpg"
};
