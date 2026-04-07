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

const legacyOrders: WorkItem[] = [
  {
    id: "wi-101",
    orderNumber: "7732",
    productName: "brochure",
    totalValue: 2450.00,
    isVIP: true,
    timeInQCMinutes: 145,
    status: 'new',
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
    status: 'new',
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
    status: 'complete',
    assignee: null,
    notes: []
  }
];

export const productionOrders: WorkItem[] = [
  ...legacyOrders,
  ...generatedOrders,
];

export const seededProductionOrders: WorkItem[] = [
  ...productionOrders,
];

export const mockWorkItems: WorkItem[] = [
  ...legacyOrders,
  ...generatedOrders,
];

export function generateMockOrders(count: number): WorkItem[] {
  const products: ProductType[] = ['brochure', 'waterbottle', 'business_card', 'banner'];
  const statuses: QCStatus[] = ['new', 'in_progress', 'on_hold'];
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
    const hasNotes = Math.random() > 0.6;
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

    const isVIP = Math.random() > 0.85;
    const product = products[Math.floor(Math.random() * products.length)];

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
