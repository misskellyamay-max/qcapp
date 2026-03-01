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
];
