
export enum UserRole {
  SALES_REP = 'Sales Rep',
  FINANCE = 'Finance',
  GRAPHIC_DESIGNER = 'Graphic Designer',
  PLATE_DIE_TECH = 'Plate & Die Technician',
  PRODUCTION_MANAGER = 'Production Manager',
  QUALITY_CONTROL = 'Quality Control',
  CEO = 'CEO'
}

export enum JobPhase {
  PHASE_1_ORDER_CREATION = 'Order Creation',
  PHASE_2_FINANCE_GATE_1 = 'Finance Gate 1',
  PHASE_3_DESIGN = 'Design',
  PHASE_4_PLATE_DIE = 'Plate & Die',
  PHASE_5_EXECUTION = 'Execution',
  PHASE_6_QC = 'Quality Control',
  PHASE_7_FINANCE_GATE_2 = 'Finance Gate 2',
  PHASE_8_SHIPPING = 'Shipping'
}

export enum JobStatus {
  QUOTE = 'Quote',
  PENDING_DEPOSIT = 'Pending Deposit',
  DEPOSIT_CLEARED = 'Deposit Cleared',
  ARTWORK_IN_PROGRESS = 'Artwork In Progress',
  ARTWORK_APPROVED = 'Artwork Approved',
  PLATES_MOLDS_READY = 'Plates & Molds Ready',
  SCHEDULED = 'Scheduled',
  IN_PRODUCTION = 'In Production',
  PRODUCTION_COMPLETE = 'Production Complete',
  QC_PASSED = 'QC Passed',
  FINAL_PAYMENT_PENDING = 'Final Payment Pending',
  READY_FOR_SHIPPING = 'Ready for Shipping',
  SHIPPED = 'Shipped'
}

export enum DesignStatus {
  BRIEFING = 'Briefing',
  DIELINE = 'Dieline Creation',
  LAYOUT = 'Layout & Design',
  PREFLIGHT = 'Technical Pre-flight',
  PROOFING = 'Client Proofing',
  LOCKED = 'Artwork Locked'
}

export enum QCStatus {
  PENDING = 'Pending Inspection',
  PRE_PRESS = 'Pre-press Validation',
  IN_PROCESS = 'In-Process Press Audit',
  POST_PRESS = 'Post-Press Finishing',
  PASSED = 'Certified / QC Passed',
  REJECTED = 'Rejected / Rework'
}

export interface JobDocument {
  id: string;
  type: 'Studio' | 'Tooling' | 'Production' | 'Finance';
  targetDept: string;
  generatedAt: string;
}

export interface Machine {
  id: string;
  name: string;
  type: 'Offset' | 'Die-Cut' | 'Finishing' | 'Cutting';
  assignedOperator: string;
  currentJobId?: string;
  status: 'Idle' | 'Running' | 'Maintenance';
}

export interface Job {
  id: string;
  customerName: string;
  productType: string;
  quantity: number;
  unitPrice: number;
  price: number;
  depositPaid: number;
  finalPaid: number;
  bankSlipUrl?: string;
  phase: JobPhase;
  status: JobStatus;
  designStatus?: DesignStatus;
  qcStatus?: QCStatus;
  qcMetrics?: {
    inkDensity: number; // 0.0 - 2.0
    registrationError: number; // mm
    substrateThickness: string;
    barcodeScannability: 'A' | 'B' | 'C' | 'F';
    preflightPassed: boolean;
    notes?: string;
    attachments?: string[];
  };
  packingDetails?: {
    totalBoxes: number;
    weightPerBox: number;
    carrier: string;
    waybillNumber: string;
  };
  designStartedAt?: string;
  createdAt: string;
  deadline: string;
  specifications: {
    paperStock: string;
    colors: string[];
    finishing: string[];
    dimensions?: {
      length: number;
      width: number;
      height: number;
      unit: string;
    };
    cuttingDieId?: string;
  };
  artworkUrl?: string;
  notes: string[];
  documents?: JobDocument[];
  history: { timestamp: string; action: string; user: string }[];
}

export interface Die {
  id: string;
  name: string;
  totalHits: number;
  status: 'Active' | 'Warning' | 'Maintenance';
  lastUsed: string;
  customerOwned: boolean;
}
