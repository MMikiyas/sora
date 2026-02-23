
import { UserRole, JobPhase, JobStatus, DesignStatus, QCStatus, Machine } from './types';

export const THEME = {
  primary: '#F97316', // Orange-500
  secondary: '#000000',
  accent: '#FFFFFF',
  danger: '#EF4444',
  success: '#22C55E',
  warning: '#FBBF24',
};

export const ROLE_CONFIG: Record<UserRole, { primaryModule: string; icon: string }> = {
  [UserRole.SALES_REP]: { primaryModule: 'Order Intake', icon: 'fa-file-invoice-dollar' },
  [UserRole.FINANCE]: { primaryModule: 'Finance Gates', icon: 'fa-vault' },
  [UserRole.GRAPHIC_DESIGNER]: { primaryModule: 'Design Studio', icon: 'fa-pen-nib' },
  [UserRole.PLATE_DIE_TECH]: { primaryModule: 'Tooling Hub', icon: 'fa-layer-group' },
  [UserRole.PRODUCTION_MANAGER]: { primaryModule: 'Floor Mgmt', icon: 'fa-industry' },
  [UserRole.QUALITY_CONTROL]: { primaryModule: 'QA Lab', icon: 'fa-microscope' },
  [UserRole.CEO]: { primaryModule: 'Command Center', icon: 'fa-crown' },
};

export const MOCK_MACHINES: Machine[] = [
  ...Array.from({ length: 6 }, (_, i) => ({
    id: `HEI-KORS-0${i + 1}`,
    name: `Heidelberg KORS #${i + 1}`,
    type: 'Offset' as const,
    assignedOperator: '',
    status: 'Idle' as const,
  })),
  {
    id: 'CYL-DIE-01',
    name: 'Cylinder Die Cut Machine',
    type: 'Die-Cut',
    assignedOperator: '',
    status: 'Idle',
  },
  {
    id: 'FOLD-GLUE-01',
    name: 'Folding & Gluing Machine',
    type: 'Finishing',
    assignedOperator: '',
    status: 'Idle',
  },
  ...Array.from({ length: 2 }, (_, i) => ({
    id: `CUT-PAPER-0${i + 1}`,
    name: `Paper Cutting Machine #${i + 1}`,
    type: 'Cutting' as const,
    assignedOperator: '',
    status: 'Idle' as const,
  })),
  ...Array.from({ length: 2 }, (_, i) => ({
    id: `GTO-46-DU-0${i + 1}`,
    name: `Double Unit GTO46 #${i + 1}`,
    type: 'Offset' as const,
    assignedOperator: '',
    status: 'Idle' as const,
  })),
];

export const MOCK_JOBS = [
  {
    id: 'JOB-8821',
    customerName: 'Abyssinia Coffee Corp',
    productType: 'Mono Carton',
    quantity: 50000,
    unitPrice: 4.5,
    price: 225000,
    depositPaid: 112500,
    finalPaid: 0,
    phase: JobPhase.PHASE_3_DESIGN,
    status: JobStatus.ARTWORK_IN_PROGRESS,
    designStatus: DesignStatus.LAYOUT,
    createdAt: '2024-03-01',
    deadline: '2024-03-25',
    specifications: {
      paperStock: '350gsm Duplex',
      colors: ['CMYK', 'Pantone 485C'],
      finishing: ['UV Coating', 'Die-cut'],
      dimensions: { length: 100, width: 60, height: 150, unit: 'mm' }
    },
    notes: ['Priority client'],
    history: [{ timestamp: '2024-03-01T10:00:00Z', action: 'Order Created', user: 'Sales Rep' }],
  },
  {
    id: 'JOB-9042',
    customerName: 'Zemen Beverages',
    productType: 'Product Label',
    quantity: 100000,
    unitPrice: 1.2,
    price: 120000,
    depositPaid: 60000,
    finalPaid: 0,
    phase: JobPhase.PHASE_5_EXECUTION,
    status: JobStatus.IN_PRODUCTION,
    createdAt: '2024-03-05',
    deadline: '2024-03-20',
    specifications: {
      paperStock: '80gsm Self-adhesive',
      colors: ['CMYK'],
      finishing: ['Gloss Lamination'],
      dimensions: { length: 200, width: 80, height: 0, unit: 'mm' }
    },
    notes: [],
    history: [],
  }
];

export const MOCK_DIES = [
  {
    id: 'DIE-MC-001',
    name: 'Small Mono Carton (Standard)',
    totalHits: 4500,
    status: 'Active',
    lastUsed: '2024-03-10',
    customerOwned: false
  },
  {
    id: 'DIE-RB-022',
    name: 'Rigid Box - Luxury Watch',
    totalHits: 9200,
    status: 'Warning',
    lastUsed: '2024-03-12',
    customerOwned: true
  }
];
