interface City {
  name: string;
  intro: string;
  image: string;
  attractions: string[];
  bestTime: string;
}

interface Province {
  id: string;
  name: string;
  intro: string;
  heroImage: string;
  cities: City[];
}

export const provinces: Province[] = [
  {
    id: 'North_Central',
    name: 'North Central',
    intro:
      'The cultural heartland of ancient Sri Lanka — UNESCO-listed ruins, sacred sites, and the iconic Sigiriya Rock Fortress rising from pristine jungle.',
    heroImage: '/Photos/Hero Slide Photo 1 Sigiriya.jpeg',
    cities: [
      {
        name: 'Sigiriya',
        intro: 'The iconic Lion Rock fortress — a marvel of ancient engineering and artistry.',
        image: '/Photos/Hero Slide Photo 1 Sigiriya.jpeg',
        attractions: ['Sigiriya Rock Fortress', 'Pidurangala Rock', 'Minneriya National Park'],
        bestTime: 'Jan – Apr',
      },
      {
        name: 'Dambulla',
        intro: 'Five sacred cave temples adorned with 150+ Buddha statues and ancient murals.',
        image: '/Photos/Other sections/Destination Dambulla.jpg',
        attractions: ['Dambulla Cave Temple', 'Golden Temple'],
        bestTime: 'Jan – Apr',
      },
      {
        name: 'Polonnaruwa',
        intro:
          "A medieval capital's remarkably preserved stone ruins tell the story of a great kingdom.",
        image: '/Photos/Other sections/Polonnaruwa.jpeg',
        attractions: ['Ancient City', 'Gal Vihara'],
        bestTime: 'May – Sep',
      },
      {
        name: 'Anuradhapura',
        intro: "One of the world's oldest cities — towering dagobas and sacred pilgrimage sites.",
        image: '/Photos/Other sections/Anuradhapura.jpeg',
        attractions: ['Sacred Bo Tree', 'Ruwanweli Maha Seya'],
        bestTime: 'Jan – Apr',
      },
    ],
  },
  {
    id: 'Central',
    name: 'Central',
    intro:
      "Misty highlands, tea-draped hills, and Kandy — the soul of Sri Lanka's enchanting hill country filled with colonial charm.",
    heroImage: '/Photos/Other sections/Destination Tea.jpeg',
    cities: [
      {
        name: 'Kandy',
        intro: 'The hill capital home to the sacred Temple of the Sacred Tooth Relic.',
        image: '/Photos/Other sections/Our Journeys_Classic Discovery.jpeg',
        attractions: ['Temple of the Tooth', 'Peradeniya Gardens'],
        bestTime: 'Jan – Apr',
      },
      {
        name: 'Nuwara Eliya',
        intro: 'Colonial charm at 1,868m — rolling tea plantations and the finest Ceylon tea.',
        image: '/Photos/Other sections/Nuwara Eliya.jpeg',
        attractions: ['Tea Factory Tours', 'Horton Plains'],
        bestTime: 'Mar – May',
      },
    ],
  },
  {
    id: 'Uva',
    name: 'Uva',
    intro:
      "Iconic scenic rail journeys, cascading waterfalls, and the laid-back mountain charm of Ella — Sri Lanka's most photogenic province.",
    heroImage: '/Photos/Other sections/Destination Ella.jpeg',
    cities: [
      {
        name: 'Ella',
        intro: 'Nine Arches Bridge, dramatic viewpoints, and cascading waterfalls.',
        image: '/Photos/Other sections/Destination Ella.jpeg',
        attractions: ['Nine Arches Bridge', 'Ella Rock', 'Ravana Falls'],
        bestTime: 'Jan – Mar',
      },
      {
        name: 'Hatton',
        intro: "Remote colonial tea estate bungalows and the sacred Adam's Peak pilgrimage.",
        image: '/Photos/Other sections/Destination Hatton.webp',
        attractions: ["Adam's Peak Trek", 'Tea Estate Bungalows'],
        bestTime: 'Dec – May',
      },
    ],
  },
  {
    id: 'Southern',
    name: 'Southern',
    intro:
      "Golden beaches, the UNESCO-listed Galle Fort, and world-class blue whale watching along Sri Lanka's stunning southern coast.",
    heroImage: '/Photos/Other sections/Destination Galle.jpeg',
    cities: [
      {
        name: 'Galle',
        intro: 'A UNESCO World Heritage Dutch fort with ocean-facing ramparts and boutique cafés.',
        image: '/Photos/Other sections/Destination Galle.jpeg',
        attractions: ['Galle Fort', 'Unawatuna Beach'],
        bestTime: 'Dec – Apr',
      },
      {
        name: 'Mirissa',
        intro: 'Premier whale watching in Asia — blue whales, sperm whales, and dolphins.',
        image: '/Photos/Other sections/Destination Mirissa.jpeg',
        attractions: ['Whale Watching', 'Coconut Tree Hill'],
        bestTime: 'Nov – Apr',
      },
    ],
  },
  {
    id: 'Western',
    name: 'Western',
    intro:
      "Cosmopolitan Colombo's vibrant energy meets serene Bentota beach retreats and mangrove river safari adventures.",
    heroImage: '/Photos/Other sections/Bentota water sports.webp',
    cities: [
      {
        name: 'Colombo',
        intro: 'The dynamic capital — colonial heritage, modern skyscrapers, and diverse cuisine.',
        image: '/Photos/Other sections/Collection page.jpeg',
        attractions: ['Gangaramaya Temple', 'Pettah Market'],
        bestTime: 'Year-round',
      },
      {
        name: 'Bentota',
        intro: "Golden sands, mangrove river safaris, and Geoffrey Bawa's artistry.",
        image: '/Photos/Other sections/Bentota water sports.webp',
        attractions: ['Bentota Beach', 'Madu River Safari'],
        bestTime: 'Nov – Apr',
      },
    ],
  },
  {
    id: 'North_Western',
    name: 'North Western',
    intro:
      "Untouched national parks and Sri Lanka's premier leopard territory in the ancient wilderness of Wilpattu.",
    heroImage: '/Photos/Other sections/Wild life .jpeg',
    cities: [
      {
        name: 'Wilpattu',
        intro: "Sri Lanka's largest national park — famed for natural lakes and leopard density.",
        image: '/Photos/Other sections/Wild life .jpeg',
        attractions: ['Wilpattu Safari', 'Villu Lakes', 'Leopard Tracking'],
        bestTime: 'Feb – Oct',
      },
    ],
  },
  {
    id: 'Sabaragamuwa',
    name: 'Sabaragamuwa',
    intro:
      "Raw adventure through ancient rainforests, white-water rapids, and hidden waterfalls deep in Sri Lanka's lush interior.",
    heroImage: '/Photos/Other sections/Water Rafting Kitulgala.jpg',
    cities: [
      {
        name: 'Kitulgala',
        intro: 'Adventure capital on the Kelani River — where Bridge on the River Kwai was filmed.',
        image: '/Photos/Other sections/Water Rafting Kitulgala.jpg',
        attractions: ['White-Water Rafting', 'Rainforest Trekking'],
        bestTime: 'Year-round',
      },
    ],
  },
  {
    id: 'Eastern',
    name: 'Eastern',
    intro:
      'Pristine east coast beaches, world-class surf, ancient Hindu temples, and untouched natural beauty off the beaten path.',
    heroImage: '/Photos/Other sections/Section 2 _ Coast.jpeg',
    cities: [
      {
        name: 'Trincomalee',
        intro: 'A stunning harbour with sacred Hindu temples perched on dramatic clifftops.',
        image: '/Photos/Other sections/Section 2 _ Coast.jpeg',
        attractions: ['Koneswaram Temple', 'Pigeon Island'],
        bestTime: 'May – Sep',
      },
      {
        name: 'Pasikuda',
        intro:
          'One of the calmest beaches in the world — turquoise shallow waters stretching a kilometre.',
        image: '/Photos/Other sections/Section 2 _ Coast.jpeg',
        attractions: ['Pasikuda Beach', 'Batticaloa Lagoon'],
        bestTime: 'Apr – Sep',
      },
    ],
  },
  {
    id: 'Northern',
    name: 'Northern',
    intro:
      'Rich Tamil culture, ancient Hindu temples, unique cuisine, and an untouched northern coastline waiting to be discovered.',
    heroImage: '/Photos/Other sections/jafna culture.jpg',
    cities: [
      {
        name: 'Jaffna',
        intro:
          'The cultural capital of the Tamil north — ancient temples, unique cuisine, warm hospitality.',
        image: '/Photos/Other sections/jafna culture.jpg',
        attractions: ['Nallur Temple', 'Jaffna Fort', 'Nagadeepa Island'],
        bestTime: 'Feb – Sep',
      },
    ],
  },
];
