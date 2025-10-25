import React from 'react';
import { Invoice, LineItem } from '../types';
import { AddIcon, DeleteIcon, SparklesIcon, ResetIcon } from './Icons';

interface InvoiceFormProps {
  invoice: Invoice;
  onInvoiceChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onPartyChange: (party: 'from' | 'to', e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onItemChange: (id: string, e: React.ChangeEvent<HTMLInputElement>) => void;
  onAddItem: () => void;
  onRemoveItem: (id: string) => void;
  onGenerateNote: () => void;
  onGenerateDescription: (itemId: string, itemHint: string) => void;
  onReset: () => void;
  aiLoading: Record<string, boolean>;
}

export const InvoiceForm: React.FC<InvoiceFormProps> = ({
  invoice,
  onInvoiceChange,
  onPartyChange,
  onItemChange,
  onAddItem,
  onRemoveItem,
  onGenerateNote,
  onGenerateDescription,
  onReset,
  aiLoading,
}) => {

  const InputGroup: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <div>
      <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">{label}</label>
      {children}
    </div>
  );

  const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input
      {...props}
      className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
    />
  );

  const Textarea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
    <textarea
      {...props}
      className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
    />
  );

  const Card: React.FC<{ title: string; children: React.ReactNode, actions?: React.ReactNode }> = ({ title, children, actions }) => (
    <div className="bg-white dark:bg-slate-800/50 rounded-lg shadow-md p-6 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{title}</h2>
        {actions}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
  
  return (
    <div className="space-y-6">
       <Card title="Invoice Details" actions={
        <button
          onClick={onReset}
          className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 transition"
        >
          <ResetIcon className="h-4 w-4" />
          Reset Form
        </button>
      }>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputGroup label="Invoice Number">
            <Input name="invoiceNumber" value={invoice.invoiceNumber} onChange={onInvoiceChange} />
          </InputGroup>
          <InputGroup label="Invoice Date">
            <Input name="invoiceDate" type="date" value={invoice.invoiceDate} onChange={onInvoiceChange} />
          </InputGroup>
          <InputGroup label="Due Date">
            <Input name="dueDate" type="date" value={invoice.dueDate} onChange={onInvoiceChange} />
          </InputGroup>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="From">
          <InputGroup label="Name">
            <Input name="name" value={invoice.from.name} onChange={(e) => onPartyChange('from', e)} />
          </InputGroup>
          <InputGroup label="Address">
            <Textarea name="address" value={invoice.from.address} onChange={(e) => onPartyChange('from', e)} rows={3} />
          </InputGroup>
        </Card>
        <Card title="To">
          <InputGroup label="Name">
            <Input name="name" value={invoice.to.name} onChange={(e) => onPartyChange('to', e)} />
          </InputGroup>
          <InputGroup label="Address">
            <Textarea name="address" value={invoice.to.address} onChange={(e) => onPartyChange('to', e)} rows={3} />
          </InputGroup>
        </Card>
      </div>

      <Card title="Items">
        {invoice.items.map((item) => (
          <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start border-t border-slate-200 dark:border-slate-700 pt-4 first:pt-0 first:border-none">
            <div className="md:col-span-6">
              <InputGroup label="Description">
                 <div className="relative">
                    <Textarea
                        name="description"
                        value={item.description}
                        onChange={(e) => onItemChange(item.id, e as any)}
                        rows={2}
                        placeholder="Service or Product"
                    />
                    <button
                        onClick={() => onGenerateDescription(item.id, item.description)}
                        disabled={aiLoading[item.id]}
                        className="absolute top-1.5 right-1.5 p-1.5 rounded-full bg-slate-100 dark:bg-slate-700 text-sky-500 hover:bg-sky-100 dark:hover:bg-sky-900 disabled:opacity-50 disabled:cursor-not-allowed transition"
                        title="Generate with AI"
                    >
                         {aiLoading[item.id] ? <div className="h-4 w-4 border-2 border-sky-500 border-t-transparent rounded-full animate-spin"></div> : <SparklesIcon className="h-4 w-4" />}
                    </button>
                 </div>
              </InputGroup>
            </div>
            <div className="md:col-span-2">
              <InputGroup label="Qty">
                <Input name="quantity" type="number" min="0" value={item.quantity} onChange={(e) => onItemChange(item.id, e)} />
              </InputGroup>
            </div>
            <div className="md:col-span-2">
              <InputGroup label="Price">
                <Input name="price" type="number" min="0" step="0.01" value={item.price} onChange={(e) => onItemChange(item.id, e)} />
              </InputGroup>
            </div>
            <div className="md:col-span-1 flex items-end h-full">
               <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1 opacity-0 md:block hidden">Total</label>
               <p className="w-full text-right md:text-left text-sm py-2 text-slate-700 dark:text-slate-300">{(item.quantity * item.price).toFixed(2)}</p>
            </div>
            <div className="md:col-span-1 flex items-end h-full justify-end">
              <button
                onClick={() => onRemoveItem(item.id)}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-full transition"
                title="Remove Item"
              >
                <DeleteIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        ))}
        <button
          onClick={onAddItem}
          className="w-full flex items-center justify-center gap-2 mt-4 px-4 py-2 border border-dashed border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md transition"
        >
          <AddIcon className="h-5 w-5" /> Add Item
        </button>
      </Card>

      <Card title="Notes & Settings">
          <InputGroup label="Acompte versé (DT)">
            <Input name="advancePaid" type="number" min="0" step="0.001" value={invoice.advancePaid} onChange={onInvoiceChange} />
          </InputGroup>
          <InputGroup label="Notes">
             <div className="relative">
                <Textarea name="notes" value={invoice.notes} onChange={onInvoiceChange} rows={3} />
                <button
                    onClick={onGenerateNote}
                    disabled={aiLoading.notes}
                    className="absolute top-1.5 right-1.5 p-1.5 rounded-full bg-slate-100 dark:bg-slate-700 text-sky-500 hover:bg-sky-100 dark:hover:bg-sky-900 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    title="Generate with AI"
                >
                    {aiLoading.notes ? <div className="h-4 w-4 border-2 border-sky-500 border-t-transparent rounded-full animate-spin"></div> : <SparklesIcon className="h-4 w-4" />}
                </button>
             </div>
          </InputGroup>
      </Card>
    </div>
  );
};