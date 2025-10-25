import React, { useMemo } from 'react';
import { Invoice } from '../types';
import { PrintIcon, LogoIcon } from './Icons';

interface InvoicePreviewProps {
  invoice: Invoice;
}

export const InvoicePreview: React.FC<InvoicePreviewProps> = ({ invoice }) => {
  const { subtotal, balanceDue } = useMemo(() => {
    const subtotal = invoice.items.reduce((acc, item) => acc + item.quantity * item.price, 0);
    const balanceDue = subtotal - invoice.advancePaid;
    return { subtotal, balanceDue };
  }, [invoice.items, invoice.advancePaid]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-TN', {
        style: 'decimal',
        minimumFractionDigits: 3,
        maximumFractionDigits: 3,
    }).format(amount) + ' DT';
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white dark:bg-slate-800 shadow-lg rounded-lg overflow-hidden">
      <div id="invoice-preview" className="p-8 md:p-12 text-sm text-slate-700 dark:text-slate-300">
        <header className="flex justify-between items-start pb-8 border-b border-slate-200 dark:border-slate-700">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white">{invoice.from.name}</h1>
            <pre className="text-xs text-slate-500 dark:text-slate-400 whitespace-pre-wrap mt-2">{invoice.from.address}</pre>
          </div>
          <div className="text-right">
            <h2 className="text-2xl font-semibold uppercase text-slate-400 dark:text-slate-500">Facture</h2>
            <p className="mt-1"># {invoice.invoiceNumber}</p>
          </div>
        </header>

        <section className="grid grid-cols-2 gap-8 my-8">
          <div>
            <h3 className="text-xs uppercase font-semibold text-slate-400 dark:text-slate-500 tracking-wider">Facturé à</h3>
            <p className="font-bold text-slate-800 dark:text-white mt-1">{invoice.to.name}</p>
            <pre className="text-xs text-slate-500 dark:text-slate-400 whitespace-pre-wrap mt-1">{invoice.to.address}</pre>
          </div>
          <div className="text-right">
            <div className="mb-2">
              <p className="text-xs uppercase font-semibold text-slate-400 dark:text-slate-500 tracking-wider">Date de facturation</p>
              <p className="font-medium text-slate-800 dark:text-white">{invoice.invoiceDate}</p>
            </div>
            <div>
              <p className="text-xs uppercase font-semibold text-slate-400 dark:text-slate-500 tracking-wider">Date d'échéance</p>
              <p className="font-medium text-slate-800 dark:text-white">{invoice.dueDate}</p>
            </div>
          </div>
        </section>

        <section>
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-700/50">
                <th className="p-3 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 tracking-wider">Description</th>
                <th className="p-3 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 tracking-wider text-center">Qté</th>
                <th className="p-3 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 tracking-wider text-right">Prix Unitaire</th>
                <th className="p-3 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 tracking-wider text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.id} className="border-b border-slate-100 dark:border-slate-700">
                  <td className="p-3 font-medium text-slate-800 dark:text-slate-200">{item.description}</td>
                  <td className="p-3 text-center">{item.quantity}</td>
                  <td className="p-3 text-right">{formatCurrency(item.price)}</td>
                  <td className="p-3 text-right font-medium">{formatCurrency(item.quantity * item.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="flex justify-end mt-8">
          <div className="w-full max-w-sm space-y-2">
            <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                <span className="font-semibold text-slate-600 dark:text-slate-300">Total:</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{formatCurrency(subtotal)}</span>
            </div>
            {invoice.advancePaid > 0 && (
                <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Acompte versé:</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">-{formatCurrency(invoice.advancePaid)}</span>
                </div>
            )}
            <div className="flex justify-between pt-2 border-t-2 border-slate-300 dark:border-slate-600 mt-2">
              <span className="font-bold text-lg text-slate-800 dark:text-white">Net à payer:</span>
              <span className="font-bold text-lg text-slate-800 dark:text-white">{formatCurrency(balanceDue)}</span>
            </div>
          </div>
        </section>

        {invoice.notes && (
          <section className="mt-12">
            <h3 className="text-xs uppercase font-semibold text-slate-400 dark:text-slate-500 tracking-wider">Notes</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{invoice.notes}</p>
          </section>
        )}
        
        <footer className="mt-12 pt-4 border-t border-slate-200 dark:border-slate-700 text-center text-xs text-slate-400">
            <div className="flex justify-center items-center gap-2">
                <LogoIcon className="h-4 w-4 text-slate-400"/>
                <span>SABER KALLEL</span>
            </div>
        </footer>
      </div>
      <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 no-print">
        <button
          onClick={handlePrint}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-sky-500 text-white font-semibold rounded-lg shadow-md hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition"
        >
          <PrintIcon className="h-5 w-5" />
          Print / Download PDF
        </button>
      </div>
    </div>
  );
};