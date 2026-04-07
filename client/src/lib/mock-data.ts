export type QCStatus = 'new' | 'in_progress' | 'complete' | 'on_hold';
export type ProductType = 'brochure' | 'waterbottle' | 'business_card' | 'banner';

export interface Note {
  id: string;
  text: string;
  author: string;
  timestamp: string;
}

export interface WorkItem {
  id: string;
  orderNumber: string;
  productName: ProductType;
  totalValue: number;
  isVIP: boolean;
  timeInQCMinutes: number;
  status: QCStatus;
  assignee: string | null;
  notes: Note[];
}

// Generate additional orders here if needed. Change the number to create 100, 500, 1000+ orders.
// Example: generateMockOrders(500) will add 500 random orders to your queue.
const generatedOrders = generateMockOrders(99).map(item => ({
  ...item,
  status: item.status === 'pending' ? 'new' : item.status === 'approved' || item.status === 'rejected' ? 'complete' : item.status
}));

export const mockWorkItems: WorkItem[] = [
  ...generatedOrders,
  {
    id: "wi-101",
    orderNumber: "7732",
    productName: "brochure",
    totalValue: 2450.00,
    isVIP: true,
    timeInQCMinutes: 145,
    status: 'pending',
    assignee: null,
    notes: [
      {
        id: "n-101-1",
        text: "Printer-ready PDF layout looks solid. CMYK values confirmed for emerald branding.",
        author: "Sarah Chen",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
      },
      {
        id: "n-101-2",
        text: "Crop marks and registration confirmed on the outer spread.",
        author: "James Wilson",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString()
      }
    ]
  },
  {
    id: "wi-102",
    orderNumber: "7740",
    productName: "waterbottle",
    totalValue: 850.50,
    isVIP: false,
    timeInQCMinutes: 45,
    status: 'in_progress',
    assignee: "Alex Mercer",
    notes: [
      {
        id: "n-1",
        text: "Checking logo alignment on cylindrical surface.",
        author: "Alex Mercer",
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString()
      }
    ]
  },
  {
    id: "wi-103",
    orderNumber: "7711",
    productName: "business_card",
    totalValue: 120.00,
    isVIP: false,
    timeInQCMinutes: 320,
    status: 'on_hold',
    assignee: "Sarah Chen",
    notes: [
      {
        id: "n-2",
        text: "Waiting for client approval on foil stamping offset.",
        author: "Sarah Chen",
        timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString()
      }
    ]
  },
  {
    id: "wi-104",
    orderNumber: "7755",
    productName: "brochure",
    totalValue: 5600.00,
    isVIP: true,
    timeInQCMinutes: 15,
    status: 'pending',
    assignee: null,
    notes: [
      {
        id: "n-104-1",
        text: "Initial pre-flight check passed. High-res assets confirmed.",
        author: "James Wilson",
        timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString()
      }
    ]
  },
  {
    id: "wi-105",
    orderNumber: "7762",
    productName: "banner",
    totalValue: 450.00,
    isVIP: false,
    timeInQCMinutes: 90,
    status: 'pending',
    assignee: null,
    notes: []
  },
  {
    id: "wi-106",
    orderNumber: "7768",
    productName: "business_card",
    totalValue: 185.00,
    isVIP: false,
    timeInQCMinutes: 35,
    status: 'pending',
    assignee: null,
    notes: []
  },
  {
    id: "wi-107",
    orderNumber: "7774",
    productName: "brochure",
    totalValue: 3200.00,
    isVIP: true,
    timeInQCMinutes: 210,
    status: 'in_progress',
    assignee: "Sarah Chen",
    notes: [
      {
        id: "n-107-1",
        text: "Complex tri-fold layout reviewed. Needs text spacing adjustment.",
        author: "Sarah Chen",
        timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString()
      }
    ]
  },
  {
    id: "wi-108",
    orderNumber: "7781",
    productName: "waterbottle",
    totalValue: 920.00,
    isVIP: false,
    timeInQCMinutes: 72,
    status: 'pending',
    assignee: null,
    notes: []
  },
  {
    id: "wi-109",
    orderNumber: "7789",
    productName: "banner",
    totalValue: 650.00,
    isVIP: false,
    timeInQCMinutes: 145,
    status: 'on_hold',
    assignee: "James Wilson",
    notes: [
      {
        id: "n-109-1",
        text: "Awaiting revised artwork from design team.",
        author: "James Wilson",
        timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString()
      }
    ]
  },
  {
    id: "wi-110",
    orderNumber: "7796",
    productName: "business_card",
    totalValue: 95.50,
    isVIP: false,
    timeInQCMinutes: 28,
    status: 'pending',
    assignee: null,
    notes: []
  },
  {
    id: "wi-111",
    orderNumber: "7803",
    productName: "brochure",
    totalValue: 4150.00,
    isVIP: true,
    timeInQCMinutes: 275,
    status: 'pending',
    assignee: null,
    notes: [
      {
        id: "n-111-1",
        text: "Premium glossy finish selected. Color separation checked.",
        author: "Alex Mercer",
        timestamp: new Date(Date.now() - 1000 * 60 * 150).toISOString()
      }
    ]
  },
  {
    id: "wi-112",
    orderNumber: "7810",
    productName: "waterbottle",
    totalValue: 1100.00,
    isVIP: false,
    timeInQCMinutes: 55,
    status: 'in_progress',
    assignee: "Alex Mercer",
    notes: []
  },
  {
    id: "wi-113",
    orderNumber: "7818",
    productName: "banner",
    totalValue: 520.00,
    isVIP: false,
    timeInQCMinutes: 38,
    status: 'pending',
    assignee: null,
    notes: []
  },
  {
    id: "wi-114",
    orderNumber: "7825",
    productName: "business_card",
    totalValue: 160.00,
    isVIP: false,
    timeInQCMinutes: 68,
    status: 'pending',
    assignee: null,
    notes: [
      {
        id: "n-114-1",
        text: "Edge print quality flagged for review.",
        author: "Sarah Chen",
        timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString()
      }
    ]
  },
  {
    id: "wi-115",
    orderNumber: "7832",
    productName: "brochure",
    totalValue: 2800.00,
    isVIP: false,
    timeInQCMinutes: 112,
    status: 'pending',
    assignee: null,
    notes: []
  },
  {
    id: "wi-116",
    orderNumber: "7839",
    productName: "waterbottle",
    totalValue: 780.00,
    isVIP: false,
    timeInQCMinutes: 42,
    status: 'pending',
    assignee: null,
    notes: []
  },
  {
    id: "wi-117",
    orderNumber: "7846",
    productName: "banner",
    totalValue: 580.00,
    isVIP: true,
    timeInQCMinutes: 95,
    status: 'in_progress',
    assignee: "Sarah Chen",
    notes: [
      {
        id: "n-117-1",
        text: "VIP expedited order. Prioritizing review.",
        author: "Sarah Chen",
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString()
      }
    ]
  },
  {
    id: "wi-118",
    orderNumber: "7853",
    productName: "business_card",
    totalValue: 240.00,
    isVIP: false,
    timeInQCMinutes: 82,
    status: 'pending',
    assignee: null,
    notes: []
  },
  {
    id: "wi-119",
    orderNumber: "7860",
    productName: "brochure",
    totalValue: 1950.00,
    isVIP: false,
    timeInQCMinutes: 125,
    status: 'on_hold',
    assignee: "James Wilson",
    notes: [
      {
        id: "n-119-1",
        text: "Waiting for brand guidelines clarification from client.",
        author: "James Wilson",
        timestamp: new Date(Date.now() - 1000 * 60 * 85).toISOString()
      }
    ]
  },
  {
    id: "wi-120",
    orderNumber: "7867",
    productName: "waterbottle",
    totalValue: 650.00,
    isVIP: false,
    timeInQCMinutes: 59,
    status: 'pending',
    assignee: null,
    notes: []
  },
  {
    id: "wi-121",
    orderNumber: "7874",
    productName: "banner",
    totalValue: 420.00,
    isVIP: false,
    timeInQCMinutes: 18,
    status: 'pending',
    assignee: null,
    notes: []
  },
  {
    id: "wi-122",
    orderNumber: "7881",
    productName: "business_card",
    totalValue: 135.00,
    isVIP: false,
    timeInQCMinutes: 76,
    status: 'in_progress',
    assignee: "Alex Mercer",
    notes: [
      {
        id: "n-122-1",
        text: "Die-cut alignment verified. Ready for final checks.",
        author: "Alex Mercer",
        timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString()
      }
    ]
  },
  {
    id: "wi-123",
    orderNumber: "7888",
    productName: "brochure",
    totalValue: 3600.00,
    isVIP: true,
    timeInQCMinutes: 190,
    status: 'pending',
    assignee: null,
    notes: []
  },
  {
    id: "wi-124",
    orderNumber: "7895",
    productName: "waterbottle",
    totalValue: 810.00,
    isVIP: false,
    timeInQCMinutes: 33,
    status: 'pending',
    assignee: null,
    notes: []
  },
  {
    id: "wi-125",
    orderNumber: "7902",
    productName: "banner",
    totalValue: 750.00,
    isVIP: false,
    timeInQCMinutes: 155,
    status: 'pending',
    assignee: null,
    notes: [
      {
        id: "n-125-1",
        text: "Large format vinyl print quality check in progress.",
        author: "James Wilson",
        timestamp: new Date(Date.now() - 1000 * 60 * 100).toISOString()
      }
    ]
  },
];

// Generator function to create N random mock orders
export function generateMockOrders(count: number): WorkItem[] {
  const products: ProductType[] = ['brochure', 'waterbottle', 'business_card', 'banner'];
  const statuses: QCStatus[] = ['pending', 'in_progress', 'on_hold'];
  const assignees = ['Alex Mercer', 'Sarah Chen', 'James Wilson', null];
  const authors = ['Alex Mercer', 'Sarah Chen', 'James Wilson'];

  const sampleNotes = [
    'Initial review completed.',
    'Waiting for client feedback.',
    'Artwork quality flagged.',
    'Pre-flight check passed.',
    'Color profile verified.',
    'Layout needs adjustment.',
    'High-res assets confirmed.',
    'Ready for production.',
    'Pending approval.',
  ];

  const orders: WorkItem[] = [];
  let idCounter = 126;
  let orderNumberCounter = 7909;

  for (let i = 0; i < count; i++) {
    const hasNotes = Math.random() > 0.6; // 40% chance of having notes
    const noteCount = hasNotes ? Math.floor(Math.random() * 2) + 1 : 0;
    const notes: Note[] = [];

    for (let j = 0; j < noteCount; j++) {
      notes.push({
        id: `n-${idCounter}-${j + 1}`,
        text: sampleNotes[Math.floor(Math.random() * sampleNotes.length)],
        author: authors[Math.floor(Math.random() * authors.length)],
        timestamp: new Date(Date.now() - 1000 * 60 * (Math.random() * 200)).toISOString()
      });
    }

    const isVIP = Math.random() > 0.85; // 15% chance of VIP
    const product = products[Math.floor(Math.random() * products.length)];

    // Price ranges based on product type
    let basePrice = 0;
    switch (product) {
      case 'brochure':
        basePrice = Math.random() * 4000 + 1500;
        break;
      case 'waterbottle':
        basePrice = Math.random() * 500 + 600;
        break;
      case 'business_card':
        basePrice = Math.random() * 150 + 80;
        break;
      case 'banner':
        basePrice = Math.random() * 500 + 300;
        break;
    }

    orders.push({
      id: `wi-${idCounter}`,
      orderNumber: orderNumberCounter.toString(),
      productName: product,
      totalValue: Math.round(basePrice * 100) / 100,
      isVIP,
      timeInQCMinutes: Math.floor(Math.random() * 300) + 10,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      assignee: assignees[Math.floor(Math.random() * assignees.length)],
      notes
    });

    idCounter++;
    orderNumberCounter++;
  }

  return orders;
}
