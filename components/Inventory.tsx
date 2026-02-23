
import React from 'react';

const Inventory: React.FC = () => {
  const stockItems = [
    { name: '350gsm C2S Art Card', stock: '25,000 sheets', status: 'In Stock' },
    { name: 'Pantone 293 (Cyan) Ink', stock: '45 kgs', status: 'Warning' },
    { name: 'BOPP Matte Film', stock: '12 rolls', status: 'In Stock' },
    { name: 'Hot Foil Gold', stock: '2 rolls', status: 'Low Stock' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Inventory & Raw Materials</h2>
        <div className="flex space-x-2">
           <button className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold">Log Wastage</button>
           <button className="px-4 py-2 bg-black text-white rounded-lg text-sm font-semibold">Purchase Order</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stockItems.map((item, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <h3 className="text-sm font-bold text-gray-800 mb-1">{item.name}</h3>
            <p className="text-2xl font-black mb-4">{item.stock}</p>
            <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
              item.status === 'In Stock' ? 'bg-green-100 text-green-600' : 
              item.status === 'Warning' ? 'bg-yellow-100 text-yellow-600' : 
              'bg-red-100 text-red-600'
            }`}>
              {item.status}
            </span>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center">
         <i className="fa-solid fa-barcode text-gray-200 text-7xl mb-4"></i>
         <h3 className="text-xl font-bold text-gray-800">Scan Material QR</h3>
         <p className="text-gray-500 text-sm max-w-xs mx-auto mt-2">Use the production floor tablet to scan material batches and log usage in real-time.</p>
         <button className="mt-6 px-8 py-3 bg-orange-500 text-white rounded-full font-bold hover:bg-orange-600 transition shadow-lg">
           <i className="fa-solid fa-camera mr-2"></i> Launch Scanner
         </button>
      </div>
    </div>
  );
};

export default Inventory;
