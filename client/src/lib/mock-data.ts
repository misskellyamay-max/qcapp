export type QCStatus = 'pending' | 'in_progress' | 'approved' | 'rejected' | 'on_hold';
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

export const mockWorkItems: WorkItem[] = [
  {
    id: "wi-101",
    orderNumber: "ORD-7732-A",
    productName: "brochure",
    totalValue: 2450.00,
    isVIP: true,
    timeInQCMinutes: 145,
    status: 'pending',
    assignee: null,
    notes: []
  },
  {
    id: "wi-102",
    orderNumber: "ORD-7740-B",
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
    orderNumber: "ORD-7711-X",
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
    orderNumber: "ORD-7755-C",
    productName: "brochure",
    totalValue: 5600.00,
    isVIP: true,
    timeInQCMinutes: 15,
    status: 'pending',
    assignee: null,
    notes: []
  },
  {
    id: "wi-105",
    orderNumber: "ORD-7762-Y",
    productName: "banner",
    totalValue: 450.00,
    isVIP: false,
    timeInQCMinutes: 90,
    status: 'pending',
    assignee: null,
    notes: []
  },
];
