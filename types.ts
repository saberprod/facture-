export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  price: number;
}

export interface Invoice {
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  from: {
    name: string;
    address: string;
  };
  to: {
    name:string;
    address: string;
  };
  items: LineItem[];
  notes: string;
  advancePaid: number;
}