import React, { useState, useCallback } from 'react';
import { InvoiceForm } from './components/InvoiceForm';
import { InvoicePreview } from './components/InvoicePreview';
import { Invoice, LineItem } from './types';
import { generateInvoiceNote, generateItemDescription } from './services/geminiService';
import { LogoIcon } from './components/Icons';

const App: React.FC = () => {
  const getInitialInvoice = (): Invoice => ({
    invoiceNumber: `INV-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    from: {
      name: 'SABER KALLEL',
      address: '123 Main St, Suite 400\nCity, State 12345',
    },
    to: {
      name: 'Client Company',
      address: '456 Oak Ave, Suite 100\nCity, State 67890',
    },
    items: [
      {
        id: crypto.randomUUID(),
        description: 'Web Development Services',
        quantity: 10,
        price: 150,
      },
      {
        id: crypto.randomUUID(),
        description: 'UI/UX Design Consultation',
        quantity: 5,
        price: 120,
      }
    ],
    notes: 'Thank you for your business!',
    advancePaid: 0,
  });

  const [invoice, setInvoice] = useState<Invoice>(getInitialInvoice());
  const [aiLoading, setAiLoading] = useState<Record<string, boolean>>({});

  const handleInvoiceChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const type = 'type' in e.target ? e.target.type : '';
    setInvoice(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value
    }));
  }, []);

  const handlePartyChange = useCallback((party: 'from' | 'to', e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setInvoice(prev => ({
      ...prev,
      [party]: {
        ...prev[party],
        [name]: value
      }
    }));
  }, []);

  const handleItemChange = useCallback((id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInvoice(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.id === id ? { ...item, [name]: name === 'description' ? value : parseFloat(value) || 0 } : item
      )
    }));
  }, []);

  const addItem = useCallback(() => {
    const newItem: LineItem = {
      id: crypto.randomUUID(),
      description: '',
      quantity: 1,
      price: 0,
    };
    setInvoice(prev => ({
      ...prev,
      items: [...prev.items, newItem]
    }));
  }, []);

  const removeItem = useCallback((id: string) => {
    setInvoice(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== id)
    }));
  }, []);

  const handleGenerateNote = useCallback(async () => {
    setAiLoading(prev => ({ ...prev, notes: true }));
    try {
      const note = await generateInvoiceNote(invoice.to.name);
      setInvoice(prev => ({ ...prev, notes: note }));
    } catch (error) {
      console.error("Failed to generate note:", error);
      alert("AI generation failed. Please check your API key and try again.");
    } finally {
      setAiLoading(prev => ({ ...prev, notes: false }));
    }
  }, [invoice.to.name]);

  const handleGenerateDescription = useCallback(async (itemId: string, itemHint: string) => {
    if (!itemHint.trim()) {
      alert("Please provide a hint for the description.");
      return;
    }
    setAiLoading(prev => ({ ...prev, [itemId]: true }));
    try {
      const description = await generateItemDescription(itemHint);
      setInvoice(prev => ({
        ...prev,
        items: prev.items.map(item =>
          item.id === itemId ? { ...item, description } : item
        )
      }));
    } catch (error) {
      console.error("Failed to generate description:", error);
      alert("AI generation failed. Please check your API key and try again.");
    } finally {
      setAiLoading(prev => ({ ...prev, [itemId]: false }));
    }
  }, []);
  
  const resetInvoice = useCallback(() => {
    setInvoice(getInitialInvoice());
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200">
      <header className="bg-white dark:bg-slate-800/50 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 p-4 sticky top-0 z-10 no-print">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <LogoIcon className="h-8 w-8 text-sky-500" />
            <h1 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-white">SABER KALLEL</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 no-print">
            <InvoiceForm
              invoice={invoice}
              onInvoiceChange={handleInvoiceChange}
              onPartyChange={handlePartyChange}
              onItemChange={handleItemChange}
              onAddItem={addItem}
              onRemoveItem={removeItem}
              onGenerateNote={handleGenerateNote}
              onGenerateDescription={handleGenerateDescription}
              onReset={resetInvoice}
              aiLoading={aiLoading}
            />
          </div>
          <div className="lg:col-span-2">
            <div className="sticky top-24">
              <InvoicePreview invoice={invoice} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;