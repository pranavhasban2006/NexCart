// The catalogue a fresh install starts from.
//
// These entries mirror the products that are live in the database, photos
// included, so seeding a new database gives the same store instead of a set of
// grey placeholder images. The images here are the real ones (Pexels), not
// picsum.photos placeholders: a seed must never be the reason a product photo
// changes.
//
// seeder.js reads this file and upserts by sku. It does not delete anything
// unless you ask it to with --reset, and even then it leaves the photos of a
// product that already exists alone.

const products = [
  {
    "name": "V-Neck Classic T-Shirt",
    "description": "A classic V-neck t-shirt for everyday wear. This regular-fit tee is made from breathable cotton and features a clean, simple design with a flattering V-neckline. Lightweight fabric and soft texture make it perfect for casual looks.",
    "price": 14.99,
    "discountPrice": 11.99,
    "countInStock": 60,
    "sku": "VNECK-CLS-010",
    "category": "Top Wear",
    "brand": "Everyday Comfort",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "White",
      "Black",
      "Navy"
    ],
    "collections": "Basics",
    "material": "Cotton",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/12565322/pexels-photo-12565322.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "A young man with a beard in an orange t-shirt poses outdoors, showing a casual style."
      },
      {
        "url": "https://images.pexels.com/photos/30725120/pexels-photo-30725120/free-photo-of-contemplative-portrait-of-a-man-with-cross-tattoo.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Side profile portrait of a thoughtful man with a cross tattoo on his neck, wearing a brown t-shirt against a warm background."
      }
    ],
    "rating": 4.7,
    "numReviews": 28
  },
  {
    "name": "Ruffle-Sleeve Blouse",
    "description": "A lightweight ruffle-sleeve blouse with a flattering fit. Perfect for a feminine touch to any outfit.",
    "price": 45,
    "discountPrice": 40,
    "countInStock": 20,
    "sku": "TW-W-008",
    "category": "Top Wear",
    "brand": "FeminineWear",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "colors": [
      "White",
      "Navy",
      "Lavender"
    ],
    "collections": "Summer Collection",
    "material": "Viscose",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/32000096/pexels-photo-32000096/free-photo-of-elegant-hands-with-gold-nail-art-and-ruffled-skirt.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Close-up of hands with gold nail art clasped in front of a white blouse and pink ruffled skirt."
      },
      {
        "url": "https://images.pexels.com/photos/7716941/pexels-photo-7716941.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Close-up of a sheer white blouse with ruffles paired with denim jeans, showcasing modern fashion."
      }
    ],
    "rating": 4.5,
    "numReviews": 19
  },
  {
    "name": "Slim Fit Joggers",
    "description": "Slim-fit joggers with an elasticated drawstring waist. Features ribbed hems and side pockets. Ideal for casual outings or workouts.",
    "price": 40,
    "discountPrice": 35,
    "countInStock": 20,
    "sku": "BW-001",
    "category": "Bottom Wear",
    "brand": "ActiveWear",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Black",
      "Gray",
      "Navy"
    ],
    "collections": "Casual Collection",
    "material": "Cotton Blend",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/9775553/pexels-photo-9775553.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Man in a green tracksuit and white sneakers, minimalist studio setting."
      },
      {
        "url": "https://images.pexels.com/photos/6551226/pexels-photo-6551226.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Side view of serious young ethnic male athlete with dark hair in warm activewear stretching body while leaning leg on metal fence on street during outdoor workout"
      }
    ],
    "rating": 4.5,
    "numReviews": 12
  },
  {
    "name": "Paperbag Waist Shorts",
    "description": "Stylish paperbag waist shorts with a belted waist and wide legs. Perfect for summer outings and keeping cool in style.",
    "price": 35,
    "discountPrice": 30,
    "countInStock": 20,
    "sku": "BW-W-007",
    "category": "Bottom Wear",
    "brand": "SunnyStyle",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "colors": [
      "White",
      "Khaki",
      "Blue"
    ],
    "collections": "Summer Collection",
    "material": "Cotton",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/39457539/pexels-photo-39457539/free-photo-of-stylish-green-shorts-for-women-on-white-background.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Fashionable green shorts for women featured on a clean white background, ideal for e-commerce."
      },
      {
        "url": "https://images.pexels.com/photos/39457538/pexels-photo-39457538/free-photo-of-black-high-waisted-shorts-fashion-studio-shot.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Studio shot of a person wearing stylish black high-waisted shorts on a white background."
      }
    ],
    "rating": 4.5,
    "numReviews": 19
  },
  {
    "name": "Classic Pleated Trousers",
    "description": "Timeless pleated trousers with a tailored fit. A wardrobe essential for workwear or formal occasions.",
    "price": 70,
    "discountPrice": 65,
    "countInStock": 25,
    "sku": "BW-W-010",
    "category": "Bottom Wear",
    "brand": "ElegantWear",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Navy",
      "Black",
      "Gray"
    ],
    "collections": "Formal Collection",
    "material": "Wool Blend",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/13049665/pexels-photo-13049665.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Stylish Asian woman in a pleated suit posing confidently against a studio backdrop."
      },
      {
        "url": "https://images.pexels.com/photos/31400265/pexels-photo-31400265/free-photo-of-fashionable-woman-posing-in-stylish-beige-outfit.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Chic woman in beige trousers and hat posing confidently on a white background."
      }
    ],
    "rating": 4.8,
    "numReviews": 20
  },
  {
    "name": "Lace-Trimmed Cami Top",
    "description": "A delicate cami top with lace trim and adjustable straps. The lightweight fabric makes it perfect for layering or wearing alone during warmer weather.",
    "price": 35,
    "discountPrice": 30,
    "countInStock": 40,
    "sku": "TW-W-005",
    "category": "Top Wear",
    "brand": "DelicateWear",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "colors": [
      "Black",
      "White"
    ],
    "collections": "Lingerie-Inspired",
    "material": "Silk Blend",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/8092614/pexels-photo-8092614.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Fashionable woman poses indoors in a stylish white lace top against a classic backdrop."
      },
      {
        "url": "https://images.pexels.com/photos/16659901/pexels-photo-16659901/free-photo-of-young-woman-in-an-elegant-outfit.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Stylish portrait of a young woman in a blazer and lace top exuding elegance and confidence."
      }
    ],
    "rating": 4.8,
    "numReviews": 22
  },
  {
    "name": "Regular-Fit Henley Shirt",
    "description": "A modern take on the classic Henley shirt, this regular-fit style features a buttoned placket and ribbed cuffs. Made from a soft cotton blend with a touch of elastane for stretch.",
    "price": 22.99,
    "discountPrice": 18.99,
    "countInStock": 35,
    "sku": "REG-HEN-008",
    "category": "Top Wear",
    "brand": "Heritage Wear",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Heather Gray",
      "Olive",
      "Black"
    ],
    "collections": "Casual Wear",
    "material": "Cotton Blend",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/41312674/pexels-photo-41312674/free-photo-of-portrait-in-historic-cusco-with-iconic-cathedral.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "A man poses stylishly with the grand architecture of Cusco Cathedral as a backdrop, showcasing historic charm."
      },
      {
        "url": "https://images.pexels.com/photos/14622881/pexels-photo-14622881.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "A serene portrait of a bearded man standing outdoors with arms crossed, in a lush green environment."
      }
    ],
    "rating": 4.5,
    "numReviews": 25
  },
  {
    "name": "Denim Jeans",
    "description": "Classic slim-fit denim jeans with a slight stretch for comfort. Features a zip fly and five-pocket styling for a timeless look.",
    "price": 60,
    "discountPrice": 50,
    "countInStock": 30,
    "sku": "BW-004",
    "category": "Bottom Wear",
    "brand": "DenimCo",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Dark Blue",
      "Light Blue"
    ],
    "collections": "Denim Collection",
    "material": "Denim",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/8821559/pexels-photo-8821559.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "A man in a yellow shirt and denim jeans sits on a wooden ladder outdoors."
      },
      {
        "url": "https://images.pexels.com/photos/10004177/pexels-photo-10004177.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Young man wearing denim jeans and shirt, sitting in a studio setting with a minimalistic backdrop."
      }
    ],
    "rating": 4.6,
    "numReviews": 22
  },
  {
    "name": "Relaxed Fit Sweatpants",
    "description": "Relaxed-fit sweatpants made from soft fleece fabric. Features an elastic waist and adjustable drawstring for a custom fit.",
    "price": 35,
    "discountPrice": 30,
    "countInStock": 35,
    "sku": "BW-009",
    "category": "Bottom Wear",
    "brand": "LoungeWear",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Gray",
      "Black",
      "Navy"
    ],
    "collections": "Lounge Collection",
    "material": "Fleece",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/37056544/pexels-photo-37056544/free-photo-of-urban-male-fashion-in-gray-hoodie.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "A stylish man in a gray hoodie and sweatpants stands confidently indoors at night."
      },
      {
        "url": "https://images.pexels.com/photos/9775552/pexels-photo-9775552.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Asian man in pastel green hoodie and sweatpants, showcasing modern menswear fashion."
      }
    ],
    "rating": 4.3,
    "numReviews": 14
  },
  {
    "name": "Off-Shoulder Top",
    "description": "An elegant off-shoulder top with ruffled sleeves and a flattering fit. Ideal for adding a touch of femininity to your outfit.",
    "price": 45,
    "discountPrice": 40,
    "countInStock": 35,
    "sku": "TW-W-004",
    "category": "Top Wear",
    "brand": "Elegance",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "colors": [
      "Red",
      "White",
      "Blue"
    ],
    "collections": "Evening Collection",
    "material": "Polyester",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/16325211/pexels-photo-16325211/free-photo-of-woman-posing-in-studio-on-bar-stool.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Stylish brunette woman posing in a black off-shoulder top and jeans, sitting on a chair in a studio setting."
      },
      {
        "url": "https://images.pexels.com/photos/12684661/pexels-photo-12684661.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Stylish woman in off-shoulder striped top and sunglasses walking confidently on a vibrant street."
      }
    ],
    "rating": 4.7,
    "numReviews": 18
  },
  {
    "name": "Graphic Print Tee",
    "description": "A trendy graphic print tee with a relaxed fit. Pair it with jeans or skirts for a cool and casual look.",
    "price": 30,
    "discountPrice": 25,
    "countInStock": 45,
    "sku": "TW-W-006",
    "category": "Top Wear",
    "brand": "StreetStyle",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "White",
      "Black"
    ],
    "collections": "Urban Collection",
    "material": "Cotton",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/9396981/pexels-photo-9396981.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Trendy young woman with curly hair posing confidently indoors, wearing a graphic t-shirt and sunglasses."
      },
      {
        "url": "https://images.pexels.com/photos/31738197/pexels-photo-31738197/free-photo-of-casual-outdoor-portrait-of-a-young-woman-relaxing.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "A young woman sits on grass wearing a graphic tee, enjoying a relaxed outdoor moment."
      }
    ],
    "rating": 4.6,
    "numReviews": 30
  },
  {
    "name": "V-Neck Wrap Top",
    "description": "A chic v-neck wrap top with a tie waist. Its elegant style makes it perfect for both casual and semi-formal occasions.",
    "price": 50,
    "discountPrice": 45,
    "countInStock": 30,
    "sku": "TW-W-010",
    "category": "Top Wear",
    "brand": "ChicWrap",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "colors": [
      "Red",
      "Black",
      "White"
    ],
    "collections": "Evening Collection",
    "material": "Polyester",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/1877740/pexels-photo-1877740.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Elegant woman posing indoors with floral top and wrap skirt against green backdrop."
      },
      {
        "url": "https://images.pexels.com/photos/13543842/pexels-photo-13543842.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Portrait of a woman in a multiway wrap top, exuding modern fashion and style."
      }
    ],
    "rating": 4.7,
    "numReviews": 22
  },
  {
    "name": "Stretch Denim Shorts",
    "description": "Comfortable stretch denim shorts with a high-waisted fit and raw hem. Perfect for pairing with your favorite tops during warmer months.",
    "price": 40,
    "discountPrice": 35,
    "countInStock": 25,
    "sku": "BW-W-008",
    "category": "Bottom Wear",
    "brand": "DenimStyle",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Blue",
      "Black",
      "White"
    ],
    "collections": "Denim Collection",
    "material": "Denim",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/7221927/pexels-photo-7221927.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Young woman in hoodie and denim shorts leaning casually on a blue wall."
      },
      {
        "url": "https://images.pexels.com/photos/10034420/pexels-photo-10034420.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Portrait of a young woman in denim shorts and black tank top standing outdoors."
      }
    ],
    "rating": 4.7,
    "numReviews": 15
  },
  {
    "name": "Printed Resort Shirt",
    "description": "Designed for summer, this printed resort shirt is perfect for vacation or weekend getaways. It features a relaxed fit, short sleeves, and a camp collar. The all-over tropical print adds a playful vibe.",
    "price": 29.99,
    "discountPrice": 22.99,
    "countInStock": 25,
    "sku": "PRNT-RES-004",
    "category": "Top Wear",
    "brand": "Beach Breeze",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Tropical Print",
      "Navy Palms"
    ],
    "collections": "Vacation Wear",
    "material": "Viscose",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/9637741/pexels-photo-9637741.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Fashionable male model posing in floral shirt and white shorts against a white background."
      },
      {
        "url": "https://images.pexels.com/photos/18665098/pexels-photo-18665098/free-photo-of-young-model-in-a-short-sleeved-floral-shirt-and-slim-fit-jeans-posing-with-a-ladder.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Young male model in floral shirt and jeans poses stylishly with a ladder in a bright studio."
      }
    ],
    "rating": 4.4,
    "numReviews": 10
  },
  {
    "name": "Stretch Leggings",
    "description": "Soft, stretch leggings in a high-rise style. Perfect for lounging, working out, or casual wear, with a smooth fit that flatters your body.",
    "price": 25,
    "discountPrice": 20,
    "countInStock": 40,
    "sku": "BW-W-003",
    "category": "Bottom Wear",
    "brand": "ComfyFit",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Black",
      "Gray",
      "Navy"
    ],
    "collections": "Activewear Collection",
    "material": "Cotton Blend",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/16701769/pexels-photo-16701769/free-photo-of-womens-legs-in-pink-leggins.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Model showcasing pink leggings in a studio with a white background for fashion fitness photography."
      },
      {
        "url": "https://images.pexels.com/photos/5262958/pexels-photo-5262958.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Crop anonymous sportswoman in blue leggings and sneakers stretching body and bending forward while warming up before exercising in fitness studio"
      }
    ],
    "rating": 4.5,
    "numReviews": 30
  },
  {
    "name": "Pleated Midi Skirt",
    "description": "Elegant pleated midi skirt with a high waistband and soft fabric that drapes beautifully. Ideal for both formal and casual occasions.",
    "price": 55,
    "discountPrice": 50,
    "countInStock": 20,
    "sku": "BW-W-004",
    "category": "Bottom Wear",
    "brand": "ChicStyle",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "colors": [
      "Pink",
      "Navy",
      "Black"
    ],
    "collections": "Spring Collection",
    "material": "Polyester",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/28497015/pexels-photo-28497015/free-photo-of-fashionable-woman-in-stylish-skirt-outdoors.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Young woman in pleated skirt and coat stands stylishly in front of a classical building."
      },
      {
        "url": "https://images.pexels.com/photos/19871704/pexels-photo-19871704/free-photo-of-brunette-in-denim-jacket-and-long-skirt.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Young woman in denim jacket and pleated skirt poses outdoors at night. Stylish fashion photography."
      }
    ],
    "rating": 4.6,
    "numReviews": 18
  },
  {
    "name": "Boho Floral Blouse",
    "description": "Flowy boho blouse with floral patterns, featuring a relaxed fit and balloon sleeves. Ideal for casual summer days.",
    "price": 50,
    "discountPrice": 45,
    "countInStock": 30,
    "sku": "TW-W-002",
    "category": "Top Wear",
    "brand": "BohoVibes",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "White",
      "Pink"
    ],
    "collections": "Summer Collection",
    "material": "Viscose",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/16500066/pexels-photo-16500066/free-photo-of-woman-in-eyeglasses-and-a-floral-blouse.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Portrait of a young woman with eyeglasses and a floral blouse, smiling outdoors in a relaxed setting."
      },
      {
        "url": "https://images.pexels.com/photos/16896433/pexels-photo-16896433/free-photo-of-brunette-woman-in-floral-blouse.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Stylish portrait of a woman in a floral blouse posing indoors with vibrant background."
      }
    ],
    "rating": 4.7,
    "numReviews": 20
  },
  {
    "name": "Oversized Graphic T-Shirt",
    "description": "An oversized graphic t-shirt that combines comfort with street style. Featuring bold prints across the chest, this relaxed fit tee offers a modern vibe, perfect for pairing with jeans or joggers.",
    "price": 19.99,
    "discountPrice": 15.99,
    "countInStock": 40,
    "sku": "OVS-GRF-007",
    "category": "Top Wear",
    "brand": "Street Vibes",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Black",
      "Gray"
    ],
    "collections": "Streetwear",
    "material": "Cotton",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/37186394/pexels-photo-37186394/free-photo-of-man-wearing-oversized-printed-t-shirt-with-bold-design.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Young man wearing an oversized printed t-shirt with vibrant design and graphics, posing confidently."
      },
      {
        "url": "https://images.pexels.com/photos/37025819/pexels-photo-37025819/free-photo-of-stylish-printed-oversized-t-shirt-for-men.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Trendy oversized t-shirt with vibrant prints perfect for casual wear."
      }
    ],
    "rating": 4.6,
    "numReviews": 30
  },
  {
    "name": "Classic Button-Up Shirt",
    "description": "A versatile button-up shirt that can be dressed up or down. Made from soft fabric with a tailored fit, it's perfect for both casual and formal occasions.",
    "price": 60,
    "discountPrice": 55,
    "countInStock": 25,
    "sku": "TW-W-009",
    "category": "Top Wear",
    "brand": "ClassicStyle",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "White",
      "Light Blue",
      "Black"
    ],
    "collections": "Office Collection",
    "material": "Cotton",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/4316302/pexels-photo-4316302.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Serious portrait of a woman with dreadlocks in a white button-up shirt, set against a blue background."
      },
      {
        "url": "https://images.pexels.com/photos/33729525/pexels-photo-33729525/free-photo-of-elegant-woman-in-white-shirt-against-brown-backdrop.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Portrait of a confident woman in a white shirt, standing against a warm brown background."
      }
    ],
    "rating": 4.8,
    "numReviews": 25
  },
  {
    "name": "Culottes",
    "description": "Wide-leg culottes with a flattering high waist and cropped length. The perfect blend of comfort and style for any casual occasion.",
    "price": 50,
    "discountPrice": 45,
    "countInStock": 30,
    "sku": "BW-W-009",
    "category": "Bottom Wear",
    "brand": "ChicStyle",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Black",
      "White",
      "Olive"
    ],
    "collections": "Casual Collection",
    "material": "Polyester",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/39457700/pexels-photo-39457700/free-photo-of-model-posing-in-fashion-outfit-studio-shot.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "A model posing with back view in white top and green culottes on a white background for a fashion studio shoot."
      }
    ],
    "rating": 4.6,
    "numReviews": 23
  },
  {
    "name": "Casual Denim Shirt",
    "description": "This casual denim shirt is made from lightweight cotton denim. It features a regular fit, snap buttons, and a straight hem. With Western-inspired details, this shirt is perfect for layering or wearing solo.",
    "price": 49.99,
    "discountPrice": 44.99,
    "countInStock": 15,
    "sku": "CAS-DEN-003",
    "category": "Top Wear",
    "brand": "Street Style",
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colors": [
      "Light Blue",
      "Dark Wash"
    ],
    "collections": "Casual Wear",
    "material": "Denim",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/6454667/pexels-photo-6454667.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Stylish portrait of a young man in a denim shirt posing confidently indoors."
      },
      {
        "url": "https://images.pexels.com/photos/38590676/pexels-photo-38590676/free-photo-of-casual-portrait-of-a-man-in-sunglasses-outdoors.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "A man wearing sunglasses and a denim shirt posing confidently outdoors in a natural setting."
      }
    ],
    "rating": 4.6,
    "numReviews": 8
  },
  {
    "name": "Tapered Sweatpants",
    "description": "Tapered sweatpants designed for comfort. Elastic waistband with adjustable drawstring, perfect for lounging or athletic activities.",
    "price": 35,
    "discountPrice": 30,
    "countInStock": 25,
    "sku": "BW-003",
    "category": "Bottom Wear",
    "brand": "ChillZone",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Gray",
      "Charcoal",
      "Blue"
    ],
    "collections": "Lounge Collection",
    "material": "Fleece",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/9775540/pexels-photo-9775540.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Casual streetwear outfit featuring mint green sweatshirt and sweatpants with a hand in the pocket."
      },
      {
        "url": "https://images.pexels.com/photos/16359090/pexels-photo-16359090/free-photo-of-young-man-in-casual-clothing-posing-in-studio.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Young man posing in running stance indoors, wearing casual white t-shirt and sweatpants."
      }
    ],
    "rating": 4.3,
    "numReviews": 18
  },
  {
    "name": "Track Pants",
    "description": "Comfortable track pants with an elasticated waistband and tapered leg. Features side stripes for a sporty look. Ideal for athletic and casual wear.",
    "price": 40,
    "discountPrice": 35,
    "countInStock": 20,
    "sku": "BW-006",
    "category": "Bottom Wear",
    "brand": "SportX",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Black",
      "Red",
      "Blue"
    ],
    "collections": "Activewear Collection",
    "material": "Polyester",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/33055599/pexels-photo-33055599/free-photo-of-casual-black-lounge-pants-and-white-sneakers.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "A person wearing casual black lounge pants paired with stylish white sneakers on a plain background."
      },
      {
        "url": "https://images.pexels.com/photos/7109118/pexels-photo-7109118.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "A close-up of a person in sneakers walking on train tracks, emphasizing movement and fashion in an urban setting."
      }
    ],
    "rating": 4.2,
    "numReviews": 17
  },
  {
    "name": "Casual T-Shirt",
    "description": "A soft, breathable casual t-shirt with a classic fit. Features a round neckline and short sleeves, perfect for everyday wear.",
    "price": 25,
    "discountPrice": 20,
    "countInStock": 50,
    "sku": "TW-W-003",
    "category": "Top Wear",
    "brand": "ComfyTees",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Black",
      "White",
      "Gray"
    ],
    "collections": "Essentials",
    "material": "Cotton",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/9558766/pexels-photo-9558766.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Studio shot of a woman wearing a black t-shirt, standing against a plain background, ideal for mockup designs."
      },
      {
        "url": "https://images.pexels.com/photos/9558777/pexels-photo-9558777.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Young woman in a white tee and cap posing confidently in a studio setting for a casual fashion look."
      }
    ],
    "rating": 4.5,
    "numReviews": 25
  },
  {
    "name": "Classic Oxford Button-Down Shirt",
    "description": "This classic Oxford shirt is tailored for a polished yet casual look. Crafted from high-quality cotton, it features a button-down collar and a comfortable, slightly relaxed fit. Perfect for both formal and casual occasions, it comes with long sleeves, a button placket, and a yoke at the back. The shirt is finished with a gently rounded hem and adjustable button cuffs.",
    "price": 39.99,
    "discountPrice": 34.99,
    "countInStock": 20,
    "sku": "OX-SH-001",
    "category": "Top Wear",
    "brand": "Urban Threads",
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colors": [
      "Red",
      "Blue",
      "Yellow"
    ],
    "collections": "Business Casual",
    "material": "Cotton",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/14777247/pexels-photo-14777247.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Portrait of a man in a button-down shirt standing in a city at night, looking thoughtful."
      },
      {
        "url": "https://images.pexels.com/photos/14678064/pexels-photo-14678064.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Studio portrait of a man in a button-down shirt sitting on a chair against a dark background."
      }
    ],
    "rating": 4.5,
    "numReviews": 12
  },
  {
    "name": "Chino Pants",
    "description": "Slim-fit chino pants made from stretch cotton twill. Features a button closure and front and back pockets. Ideal for both casual and semi-formal wear.",
    "price": 55,
    "discountPrice": 48,
    "countInStock": 40,
    "sku": "BW-005",
    "category": "Bottom Wear",
    "brand": "CasualLook",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Beige",
      "Navy",
      "Black"
    ],
    "collections": "Smart Casual Collection",
    "material": "Cotton",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/21327844/pexels-photo-21327844/free-photo-of-man-in-t-shirt-walking-on-stairs.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Young man in white t-shirt and brown pants walking on stairs in an outdoor urban park."
      },
      {
        "url": "https://images.pexels.com/photos/6447612/pexels-photo-6447612.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "A fashionable young man poses against a modern urban backdrop in Milano, wearing a blue polo shirt and white pants."
      }
    ],
    "rating": 4.8,
    "numReviews": 15
  },
  {
    "name": "Knitted Cropped Top",
    "description": "A stylish knitted cropped top with a flattering fitted silhouette. Perfect for pairing with high-waisted jeans or skirts for a casual look.",
    "price": 40,
    "discountPrice": 35,
    "countInStock": 25,
    "sku": "TW-W-001",
    "category": "Top Wear",
    "brand": "ChicKnit",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "colors": [
      "Beige",
      "White"
    ],
    "collections": "Knits Collection",
    "material": "Cotton Blend",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/25911501/pexels-photo-25911501/free-photo-of-close-up-of-woman-in-blue-sequin-blouse.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Fashionable woman modeling a blue knit crop top and white pants in a sunlit field scene."
      },
      {
        "url": "https://images.pexels.com/photos/19713984/pexels-photo-19713984/free-photo-of-smiling-model-in-a-knitted-green-top-and-loose-pants-in-a-park-at-sunset.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "A young woman in a green crop top sits smiling on the grass at sunset, embodying relaxation and fashion."
      }
    ],
    "rating": 4.6,
    "numReviews": 15
  },
  {
    "name": "Cargo Pants",
    "description": "Loose-fit cargo pants with multiple utility pockets. Features adjustable ankle cuffs and a drawstring waist for versatility and comfort.",
    "price": 50,
    "discountPrice": 45,
    "countInStock": 25,
    "sku": "BW-008",
    "category": "Bottom Wear",
    "brand": "StreetWear",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Olive",
      "Brown",
      "Black"
    ],
    "collections": "Street Style Collection",
    "material": "Cotton",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/19968413/pexels-photo-19968413/free-photo-of-bearded-man-in-a-dirty-tank-top-standing-next-to-a-broken-vehicle.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Muscular man with beard and mustache standing confidently in a garage workshop beside a rusty vehicle."
      },
      {
        "url": "https://images.pexels.com/photos/18057400/pexels-photo-18057400/free-photo-of-man-in-white-t-shirt-posing-with-skateboard-in-hand.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "A young man in a white t-shirt and cargo pants poses with his skateboard on a city sidewalk."
      }
    ],
    "rating": 4.5,
    "numReviews": 13
  },
  {
    "name": "Formal Dress Pants",
    "description": "Classic formal dress pants with a slim fit. Made from lightweight, wrinkle-resistant fabric for a polished look at the office or formal events.",
    "price": 70,
    "discountPrice": 60,
    "countInStock": 20,
    "sku": "BW-010",
    "category": "Bottom Wear",
    "brand": "ElegantStyle",
    "sizes": [
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Black",
      "Navy"
    ],
    "collections": "Formal Collection",
    "material": "Polyester",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/20106402/pexels-photo-20106402/free-photo-of-man-in-necktie-and-white-shirt-is-standing.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "A stylish young man stands confidently in formal attire with a white shirt and patterned tie."
      },
      {
        "url": "https://images.pexels.com/photos/9731828/pexels-photo-9731828.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "A stylish man in formal attire with suspenders stands indoors against a plain wall."
      }
    ],
    "rating": 4.9,
    "numReviews": 8
  },
  {
    "name": "High-Waist Skinny Jeans",
    "description": "High-waist skinny jeans in stretch denim with a button and zip fly. Features a flattering fit that hugs your curves and enhances your silhouette.",
    "price": 50,
    "discountPrice": 45,
    "countInStock": 30,
    "sku": "BW-W-001",
    "category": "Bottom Wear",
    "brand": "DenimStyle",
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Dark Blue",
      "Black",
      "Light Blue"
    ],
    "collections": "Denim Collection",
    "material": "Denim",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/39457759/pexels-photo-39457759/free-photo-of-trendy-women-s-skinny-jeans-on-white-background.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "High-quality image of women's skinny jeans with a clean white background, ideal for e-commerce."
      },
      {
        "url": "https://images.pexels.com/photos/19091359/pexels-photo-19091359/free-photo-of-woman-posing-in-bra-and-jeans.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Model posing in trendy lingerie and jeans in a studio setting, showcasing casual fashion."
      }
    ],
    "rating": 4.8,
    "numReviews": 20
  },
  {
    "name": "Slim-Fit Easy-Iron Shirt",
    "description": "A slim-fit, easy-iron shirt in woven cotton fabric with a fitted silhouette. Features a turn-down collar, classic button placket, and a yoke at the back. Long sleeves and adjustable button cuffs with a rounded hem.",
    "price": 34.99,
    "discountPrice": 29.99,
    "countInStock": 30,
    "sku": "SLIM-EIR-005",
    "category": "Top Wear",
    "brand": "Urban Chic",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "White",
      "Gray"
    ],
    "collections": "Business Wear",
    "material": "Cotton",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/35414988/pexels-photo-35414988/free-photo-of-professional-man-in-formal-wear-standing-confidently.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Portrait of an adult man in a formal outfit posing confidently. Perfect for business-themed content."
      },
      {
        "url": "https://images.pexels.com/photos/6727982/pexels-photo-6727982.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Bearded adult male entrepreneur in white shirt with folded arms looking at camera against wall with shade"
      }
    ],
    "rating": 5,
    "numReviews": 14
  },
  {
    "name": "High-Rise Joggers",
    "description": "Comfortable high-rise joggers with an elastic waistband and drawstring for a perfect fit. Great for lounging or working out.",
    "price": 40,
    "discountPrice": 35,
    "countInStock": 30,
    "sku": "BW-W-006",
    "category": "Bottom Wear",
    "brand": "ActiveWear",
    "sizes": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "colors": [
      "Black",
      "Gray",
      "Pink"
    ],
    "collections": "Loungewear Collection",
    "material": "Cotton Blend",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/6185117/pexels-photo-6185117.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Woman in hoodie and joggers poses in sunny urban street of Rabat."
      },
      {
        "url": "https://images.pexels.com/photos/6436037/pexels-photo-6436037.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Female jogger in red sweatshirt exercising outdoors, wearing headphones."
      }
    ],
    "rating": 4.3,
    "numReviews": 25
  },
  {
    "name": "Polo T-Shirt with Ribbed Collar",
    "description": "A wardrobe classic, this polo t-shirt features a ribbed collar and cuffs. Made from 100% cotton, it offers breathability and comfort throughout the day. Tailored in a slim fit with a button placket at the neckline.",
    "price": 24.99,
    "discountPrice": 19.99,
    "countInStock": 50,
    "sku": "POLO-TSH-006",
    "category": "Top Wear",
    "brand": "Polo Classics",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "White",
      "Navy",
      "Red"
    ],
    "collections": "Casual Wear",
    "material": "Cotton",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/38010898/pexels-photo-38010898/free-photo-of-man-in-blue-polo-shirt-standing-by-ornate-door.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "A man in a navy blue polo shirt stands confidently by an ornate black door with intricate designs."
      },
      {
        "url": "https://images.pexels.com/photos/11751211/pexels-photo-11751211.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Cheerful young adult man wearing a red polo shirt, posing against a bright blue backdrop."
      }
    ],
    "rating": 4.3,
    "numReviews": 22
  },
  {
    "name": "Long-Sleeve Thermal Tee",
    "description": "Stay warm with this long-sleeve thermal tee, made from soft cotton with a waffle-knit texture. Ideal for layering in cooler months, the slim-fit design ensures a snug yet comfortable fit.",
    "price": 27.99,
    "discountPrice": 22.99,
    "countInStock": 20,
    "sku": "LST-THR-009",
    "category": "Top Wear",
    "brand": "Winter Basics",
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colors": [
      "Charcoal",
      "Dark Green",
      "Navy"
    ],
    "collections": "Winter Essentials",
    "material": "Cotton",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/4518029/pexels-photo-4518029.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Low angle shot of a confident man in a pink sweater standing against a bright blue sky with clouds."
      },
      {
        "url": "https://images.pexels.com/photos/41795115/pexels-photo-41795115/free-photo-of-portrait-of-man-in-blue-long-sleeve-shirt.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Close-up portrait of a man wearing a blue long sleeve shirt against a plain background."
      }
    ],
    "rating": 4.4,
    "numReviews": 18
  },
  {
    "name": "Slim Fit Trousers",
    "description": "Tailored slim-fit trousers with belt loops and a hook-and-eye closure. Suitable for formal occasions or smart-casual wear.",
    "price": 65,
    "discountPrice": 55,
    "countInStock": 15,
    "sku": "BW-007",
    "category": "Bottom Wear",
    "brand": "ExecutiveStyle",
    "sizes": [
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Gray",
      "Black"
    ],
    "collections": "Office Wear",
    "material": "Polyester",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/29571011/pexels-photo-29571011/free-photo-of-fashionable-man-in-black-turtleneck-on-urban-street.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Stylish man in black turtleneck and beige pants walking outdoors in sunlight."
      },
      {
        "url": "https://images.pexels.com/photos/29571012/pexels-photo-29571012/free-photo-of-stylish-man-in-black-sweater-and-brown-pants-outdoors.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Fashionable man in black sweater and brown pants walking confidently outdoors."
      }
    ],
    "rating": 4.7,
    "numReviews": 10
  },
  {
    "name": "Cargo Joggers",
    "description": "Relaxed-fit cargo joggers featuring multiple pockets for functionality. Drawstring waist and cuffed hems for a modern look.",
    "price": 45,
    "discountPrice": 40,
    "countInStock": 15,
    "sku": "BW-002",
    "category": "Bottom Wear",
    "brand": "UrbanStyle",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Olive",
      "Black"
    ],
    "collections": "Urban Collection",
    "material": "Cotton",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/30415877/pexels-photo-30415877/free-photo-of-stylish-man-in-casual-streetwear-fashion.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "A fashionable adult man poses outdoors in trendy casual streetwear attire under a clear blue sky."
      },
      {
        "url": "https://images.pexels.com/photos/5384370/pexels-photo-5384370.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Full body of stylish young black guy in casual outfit and sneakers sitting on skateboard and smiling while resting after outdoor training on city square"
      }
    ],
    "rating": 4.7,
    "numReviews": 20
  },
  {
    "name": "Wide-Leg Trousers",
    "description": "Flowy, wide-leg trousers with a high waist and side pockets. Perfect for an elegant look that combines comfort and style.",
    "price": 60,
    "discountPrice": 55,
    "countInStock": 25,
    "sku": "BW-W-002",
    "category": "Bottom Wear",
    "brand": "ElegantWear",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Beige",
      "Black",
      "White"
    ],
    "collections": "Formal Collection",
    "material": "Polyester",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/18532851/pexels-photo-18532851/free-photo-of-young-fashionable-woman-posing-in-studio.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Stylish woman posing in studio with oversized shirt and wide-leg pants."
      },
      {
        "url": "https://images.pexels.com/photos/39457561/pexels-photo-39457561/free-photo-of-fashionable-patterned-wide-leg-trousers-for-women.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Stylish wide-leg patterned trousers paired with white sneakers on a white background."
      }
    ],
    "rating": 4.7,
    "numReviews": 15
  },
  {
    "name": "Slim-Fit Stretch Shirt",
    "description": "A versatile slim-fit shirt perfect for business or evening events. Designed with a fitted silhouette, the added stretch provides maximum comfort throughout the day. Features a crisp turn-down collar, button placket, and adjustable cuffs.",
    "price": 29.99,
    "discountPrice": 24.99,
    "countInStock": 35,
    "sku": "SLIM-SH-002",
    "category": "Top Wear",
    "brand": "Modern Fit",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Black",
      "Navy Blue",
      "Burgundy"
    ],
    "collections": "Formal Wear",
    "material": "Cotton Blend",
    "gender": "Men",
    "images": [
      {
        "url": "https://images.pexels.com/photos/14072176/pexels-photo-14072176.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Young man in white dress shirt standing against gray background, showcasing modern fashion."
      },
      {
        "url": "https://images.pexels.com/photos/22021113/pexels-photo-22021113/free-photo-of-elegant-man-standing-against-the-wooden-door.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Elegant man in blue shirt posing confidently in front of a wooden door in Florence, Italy."
      }
    ],
    "rating": 4.8,
    "numReviews": 15
  },
  {
    "name": "Flared Palazzo Pants",
    "description": "High-waist palazzo pants with a loose, flowing fit. Comfortable and stylish, making them perfect for casual outings or beach days.",
    "price": 45,
    "discountPrice": 40,
    "countInStock": 35,
    "sku": "BW-W-005",
    "category": "Bottom Wear",
    "brand": "BreezyVibes",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "White",
      "Beige",
      "Light Blue"
    ],
    "collections": "Summer Collection",
    "material": "Linen Blend",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/28386385/pexels-photo-28386385/free-photo-of-a-woman-in-a-black-and-white-pantsuit-is-talking-on-her-cell-phone.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Elegant woman in business attire talking on the phone in a serene park setting in Ciudad de México."
      },
      {
        "url": "https://images.pexels.com/photos/39457510/pexels-photo-39457510/free-photo-of-stylish-women-s-tropical-print-wide-leg-pants.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Bright and stylish tropical print wide-leg pants for women, perfect for summer fashion."
      }
    ],
    "rating": 4.4,
    "numReviews": 22
  },
  {
    "name": "Ribbed Long-Sleeve Top",
    "description": "A cozy ribbed long-sleeve top that offers comfort and style. Perfect for layering during cooler months.",
    "price": 55,
    "discountPrice": 50,
    "countInStock": 30,
    "sku": "TW-W-007",
    "category": "Top Wear",
    "brand": "ComfortFit",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      "Gray",
      "Pink",
      "Brown"
    ],
    "collections": "Fall Collection",
    "material": "Cotton Blend",
    "gender": "Women",
    "images": [
      {
        "url": "https://images.pexels.com/photos/6311658/pexels-photo-6311658.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Unemotional African American female with long braids wearing long sleeve t shirt and pants against white background and looking at camera"
      },
      {
        "url": "https://images.pexels.com/photos/29259717/pexels-photo-29259717/free-photo-of-close-up-of-woman-in-blue-ribbed-outfit.jpeg?auto=compress&cs=tinysrgb&w=900",
        "altText": "Stylish blue ribbed outfit on a woman, showcasing fashion and elegance indoors."
      }
    ],
    "rating": 4.7,
    "numReviews": 26
  }
];

module.exports = products;
