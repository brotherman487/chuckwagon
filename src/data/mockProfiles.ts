export const CUSTOMER_PROFILE_MOCK = {
  name: 'CJ Biggins',
  username: '@cjbiggins',
  location: 'Memphis, TN',
  memberSince: 'March 2024',
  favoriteCuisine: ['BBQ', 'Burgers', 'Tacos'],
  profileSummary:
    'A Memphis-based truck tracker who chases smoked brisket, late-night tacos, and every new neighborhood pop-up.',
  preferences: {
    favoriteCuisines: ['BBQ', 'Mexican', 'Asian', 'Seafood', 'Desserts', 'Vegan', 'Soul Food'],
    favoriteDishes: ['Burgers', 'Tacos', 'Wings', 'Pizza', 'Ice Cream'],
    dietaryPreferences: ['Vegetarian', 'Vegan', 'Gluten Free', 'Halal', 'Keto'],
  },
  savedTrucks: [
    { name: 'Gus\'s BBQ Truck', cuisine: 'BBQ', city: 'Memphis' },
    { name: 'Taco Paradise', cuisine: 'Mexican', city: 'Memphis' },
    { name: 'Memphis Wings', cuisine: 'American', city: 'Memphis' },
  ],
  following: [
    { name: 'Gus\'s BBQ Truck', updates: ['New locations', 'Weekend specials', 'Menu updates'] },
    { name: 'Taco Paradise', updates: ['New locations', 'Events', 'Menu updates'] },
    { name: 'Smoke & Roll', updates: ['New locations', 'Specials', 'Events'] },
  ],
  passport: {
    trucksVisited: 27,
    citiesExplored: 3,
    favoriteMeal: 'Best taco: Taco Beast',
    badges: [
      { name: 'Food Explorer', detail: 'Visited 10 trucks' },
      { name: 'Street Food Pro', detail: 'Visited 50 trucks' },
      { name: 'City Explorer', detail: 'Found trucks in 5 cities' },
    ],
  },
  reviews: [
    {
      truck: 'Taco Beast',
      comment: 'The queso birria tacos were the best thing I ate all month.',
      helpfulVotes: 18,
      photos: 2,
    },
    {
      truck: 'Gus\'s BBQ Truck',
      comment: 'Brisket was tender and the service was fast even at lunch rush.',
      helpfulVotes: 12,
      photos: 1,
    },
  ],
  orders: {
    active: [
      { name: 'BBQ Plate', status: 'In prep', receipt: '#CW-4821' },
      { name: 'Taco Trio', status: 'Ready for pickup', receipt: '#CW-4818' },
    ],
    past: [
      { name: 'Wing Combo', status: 'Delivered', receipt: '#CW-4729' },
      { name: 'Veggie Bowl', status: 'Delivered', receipt: '#CW-4705' },
    ],
    receipts: ['#CW-4821', '#CW-4818', '#CW-4729', '#CW-4705'],
  },
  rewards: {
    points: 500,
    coupons: ['$5 off your next order', 'Free fries Friday', '10% off vegan bowl'],
    discounts: ['Birthday coupon', 'Weekend double points'],
  },
  settings: [
    'Personal info',
    'Payment methods',
    'Notifications',
    'Privacy',
    'Connected accounts',
    'Delete account',
  ],
};

export const OWNER_PROFILE_MOCK = {
  businessName: 'Memphis Smoke BBQ',
  tagline: 'Classic Memphis barbecue and neighborhood sides',
  verificationLevel: 'Trusted Vendor',
  verificationStatus: 'Verified',
  rating: 4.9,
  followers: 3180,
  cuisineTypes: ['BBQ', 'Southern', 'Soul Food'],
  location: 'Memphis, TN',
  distance: '2.4 miles away',
  openStatus: 'Open now',
  about:
    'Slow-smoked ribs, pulled pork, and hot tamales from a Memphis truck serving Beale Street, Midtown, and neighborhood events.',
  story:
    'Memphis Smoke BBQ began as a Beale Street pop-up and grew into a neighborhood favorite by leaning into classic smoke, quick service, and city pride.',
  yearsOperating: 8,
  mission:
    'Serve memorable Memphis barbecue with dependable service at lunch rushes, block parties, and private bookings across the city.',
  overview: {
    views: 21450,
    profileVisits: 1480,
    favorites: 672,
    followers: 3180,
    orders: 524,
    revenue: '$15.4K',
  },
  statusOptions: ['Open Now', 'Closed', 'Moving Location', 'Private Event', 'Sold Out'],
  businessLocation: {
    current: '191 Beale St, Memphis, TN',
    upcoming: ['Midtown - Friday 11 AM', 'Cooper-Young - Saturday 6 PM'],
    schedule: [
      { day: 'Monday', hours: '11 AM - 3 PM' },
      { day: 'Tuesday', hours: '11 AM - 3 PM' },
      { day: 'Wednesday', hours: '11 AM - 8 PM' },
      { day: 'Thursday', hours: '11 AM - 8 PM' },
      { day: 'Friday', hours: '11 AM - 10 PM' },
    ],
  },
  menu: [
    {
      category: 'Lunch',
      items: [
        { name: 'Memphis Brisket Plate', description: 'Dry-rub brisket with pickles, slaw, and baked beans.', price: '$17.00', available: true },
        { name: 'Pulled Pork Sandwich', description: 'Slow-smoked pork, tangy slaw, and house sauce.', price: '$15.00', available: true },
      ],
    },
    {
      category: 'Dinner',
      items: [
        { name: 'BBQ Rib Trio', description: 'Memphis ribs with cornbread and mustard slaw.', price: '$16.50', available: true },
        { name: 'Smoked Turkey Plate', description: 'Sliced turkey, greens, and a biscuit.', price: '$14.50', available: true },
      ],
    },
    {
      category: 'Sides & Sweets',
      items: [
        { name: 'Fried Pickles', description: 'Crispy pickles with comeback sauce.', price: '$5.00', available: true },
        { name: 'Pecan Pie Bar', description: 'Brown sugar pecan crumble and flaky crust.', price: '$6.00', available: false },
      ],
    },
  ],
  gallery: ['Truck', 'Food', 'Events', 'Neighborhood Stops', 'Night Service'],
  socialLinks: ['Instagram', 'Facebook', 'TikTok', 'Website'],
  reviews: [
    { name: 'Jordan M.', rating: 5, comment: 'The brisket plate is exactly what you want from a Memphis truck.' },
    { name: 'Priya S.', rating: 4.9, comment: 'Consistent, fast, and easy to find from the social updates.' },
    { name: 'Leo H.', rating: 5, comment: 'Great for events. They handled a huge line without losing quality.' },
  ],
  insights: {
    mostViewedMenuItem: 'Memphis Brisket Plate',
    peakHours: '11:45 AM - 1:15 PM',
    customerLocations: ['Downtown Memphis', 'Midtown', 'East Memphis'],
    repeatCustomers: '47% returning',
    favoriteItems: ['Brisket Plate', 'BBQ Ribs', 'Fried Pickles'],
  },
  verification: [
    { name: 'Business license', level: 'Identity checked' },
    { name: 'Health permit', level: 'Documents verified' },
    { name: 'Insurance', level: 'Trusted Vendor' },
    { name: 'Food permit', level: 'High ratings' },
  ],
};