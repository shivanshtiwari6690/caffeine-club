import React, { useEffect, useMemo, useState } from 'react';
import { useCart } from '../../context/CartContext.jsx';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Coffee, CheckCircle2, AlertCircle, Receipt, QrCode, Printer, RotateCcw } from 'lucide-react';

const money = (n) => `₹${Number(n).toFixed(2)}`;
const maskPhone = (phone='') => phone.length >= 4 ? `******${phone.slice(-4)}` : '******';

export default function CartDrawer() {
  const { cartItems,isCartOpen,closeCart,updateQuantity,removeFromCart,clearCart,subtotal,gst,grandTotal,totalItemCount,processDemoCheckout,checkoutData,closeCheckoutModal } = useCart();
  const [step,setStep] = useState('cart');
  const [form,setForm] = useState({ name:'', tableNo:'', phone:'', paymentMode:'' });
  const [errors,setErrors] = useState({});

  useEffect(() => {
    const key = (e) => { if(e.key==='Escape'){ if(checkoutData) closeCheckoutModal(); else if(isCartOpen) closeCart(); } };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  },[isCartOpen,checkoutData,closeCart,closeCheckoutModal]);

  useEffect(() => { if (!isCartOpen && !checkoutData) { setStep('cart'); setErrors({}); } }, [isCartOpen, checkoutData]);

  const validate = () => {
    const e={};
    if(!form.name.trim()) e.name='Please enter the customer name.';
    if(!form.tableNo.trim()) e.tableNo='Please enter the table number.';
    if(!/^\d{10}$/.test(form.phone.trim())) e.phone='Enter a valid 10-digit Indian mobile number.';
    if(!form.paymentMode) e.paymentMode='Select a payment mode.';
    setErrors(e); return Object.keys(e).length===0;
  };

  const receiptPayload = useMemo(() => checkoutData ? JSON.stringify({
    type:'CAFFEINE_CLUB_TEMP_RECEIPT', orderId:checkoutData.orderId, date:checkoutData.displayDate, time:checkoutData.displayTime,
    table:checkoutData.customer.tableNo, paymentMode:checkoutData.customer.paymentMode,
    items:checkoutData.items.map(i=>({name:i.name,qty:i.quantity,amount:i.price*i.quantity})), subtotal:checkoutData.subtotal,gst:checkoutData.gst,total:checkoutData.grandTotal
  }) : '', [checkoutData]);
  const qrUrl = receiptPayload ? `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(receiptPayload)}` : '';

  const printReceipt = () => window.print();
  const downloadReceipt = () => {
    if(!checkoutData) return;
    const lines=[
      'CAFFEINE CLUB','Brew. Connect. Belong.','TEMPORARY ORDER RECEIPT','',
      `Order ID: ${checkoutData.orderId}`,`${checkoutData.displayDate} ${checkoutData.displayTime}`,
      `Customer: ${checkoutData.customer.name}`,`Table: ${checkoutData.customer.tableNo}`,`Phone: ${maskPhone(checkoutData.customer.phone)}`,`Payment: ${checkoutData.customer.paymentMode}`,'',
      ...checkoutData.items.map(i=>`${i.quantity} x ${i.name} @ ₹${i.price} = ₹${(i.price*i.quantity).toFixed(2)}`),'',
      `Subtotal: ${money(checkoutData.subtotal)}`,`GST (5%): ${money(checkoutData.gst)}`,`GRAND TOTAL: ${money(checkoutData.grandTotal)}`,'',
      'Thank you for visiting Caffeine Club.','This is a computer-generated temporary demo receipt.'
    ];
    const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}); const url=URL.createObjectURL(blob);
    const a=document.createElement('a'); a.href=url; a.download=`${checkoutData.orderId}-receipt.txt`; a.click(); URL.revokeObjectURL(url);
  };

  const newOrder = () => { closeCheckoutModal(); setForm({name:'',tableNo:'',phone:'',paymentMode:''}); setStep('cart'); };

  return <>
    {isCartOpen && !checkoutData && <div className="fixed inset-0 z-50 overflow-hidden animate-fade-in" role="dialog" aria-modal="true">
      <div onClick={closeCart} className="absolute inset-0 bg-coffee-950/60 backdrop-blur-xs" />
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <div className="w-screen max-w-md bg-cream-50 border-l border-cream-200 shadow-2xl flex flex-col">
          <div className="p-5 border-b border-cream-200 flex items-center justify-between bg-cream-100/60">
            <div className="flex items-center gap-2.5"><div className="w-8 h-8 rounded-lg bg-coffee-950 text-cream-50 flex items-center justify-center"><ShoppingBag className="w-4 h-4"/></div><div><h2 className="font-serif font-black text-xl text-coffee-950">{step==='cart'?'Your Order Tray':step==='details'?'Order Details':'Review Order'}</h2><span className="text-xs text-coffee-600 font-mono">{totalItemCount} {totalItemCount===1?'item':'items'} selected</span></div></div>
            <button onClick={closeCart} className="p-2 rounded-xl text-coffee-700 hover:bg-cream-200"><X className="w-5 h-5"/></button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {step==='cart' && (cartItems.length ? cartItems.map(item=><div key={item.id} className="bg-cream-100/80 p-3.5 rounded-2xl border border-cream-200 flex gap-3 items-center">
              <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover"/><div className="flex-1 min-w-0"><h4 className="font-serif font-bold text-sm truncate">{item.name}</h4><span className="font-mono text-xs text-caramel-600">₹{item.price} each</span><div className="flex items-center gap-2 mt-2"><div className="flex items-center border border-cream-300 rounded-lg bg-white overflow-hidden"><button onClick={()=>updateQuantity(item.id,item.quantity-1)} className="px-2 py-1"><Minus className="w-3 h-3"/></button><span className="w-6 text-center font-mono font-bold text-xs">{item.quantity}</span><button onClick={()=>updateQuantity(item.id,item.quantity+1)} className="px-2 py-1"><Plus className="w-3 h-3"/></button></div><span className="ml-auto font-mono text-xs font-bold">{money(item.price*item.quantity)}</span></div></div><button onClick={()=>removeFromCart(item.id)} className="p-1.5 text-coffee-400 hover:text-terracotta-600"><Trash2 className="w-4 h-4"/></button>
            </div>) : <div className="text-center py-20"><Coffee className="w-9 h-9 mx-auto text-coffee-400 mb-3"/><h3 className="font-serif font-bold text-lg">Your tray is empty</h3></div>)}

            {step==='details' && <div className="space-y-4">
              <div className="bg-cream-100 p-4 rounded-2xl border border-cream-200 text-xs"><strong>Demo checkout only.</strong> These details are held temporarily for this receipt and are not sent to BEAN.</div>
              {[['name','Customer Name','e.g. Shivansh'],['tableNo','Table Number','e.g. T-08'],['phone','Phone Number','10-digit mobile number']].map(([key,label,ph])=><label key={key} className="block text-sm font-semibold text-coffee-900">{label}<input value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})} placeholder={ph} maxLength={key==='phone'?10:50} className="mt-1.5 w-full px-4 py-3 rounded-xl border border-cream-300 bg-white focus:outline-none focus:border-caramel-500"/>{errors[key]&&<span className="text-[11px] text-terracotta-600 mt-1 block">{errors[key]}</span>}</label>)}
              <div><span className="text-sm font-semibold">Mode of Payment</span><div className="grid grid-cols-3 gap-2 mt-2">{['Cash','UPI','Card'].map(p=><button key={p} onClick={()=>setForm({...form,paymentMode:p})} className={`py-3 rounded-xl border text-sm font-semibold ${form.paymentMode===p?'bg-coffee-950 text-cream-50 border-coffee-950':'bg-white border-cream-300 text-coffee-800'}`}>{p}</button>)}</div>{errors.paymentMode&&<span className="text-[11px] text-terracotta-600 mt-1 block">{errors.paymentMode}</span>}<p className="text-[10px] text-coffee-500 mt-2">No card number, CVV, UPI PIN, OTP or banking credential is collected.</p></div>
            </div>}

            {step==='review' && <div className="space-y-4">
              <div className="bg-cream-100 p-4 rounded-2xl border border-cream-200 text-sm space-y-2"><div className="flex justify-between"><span>Name</span><b>{form.name}</b></div><div className="flex justify-between"><span>Table</span><b>{form.tableNo}</b></div><div className="flex justify-between"><span>Phone</span><b>{maskPhone(form.phone)}</b></div><div className="flex justify-between"><span>Payment</span><b>{form.paymentMode}</b></div></div>
              <div className="space-y-2">{cartItems.map(i=><div key={i.id} className="flex justify-between text-xs"><span>{i.quantity}x {i.name}</span><b>{money(i.price*i.quantity)}</b></div>)}</div>
            </div>}
          </div>

          {cartItems.length>0 && <div className="p-5 border-t border-cream-200 bg-cream-100/60 space-y-3">
            <div className="space-y-1.5 text-xs"><div className="flex justify-between"><span>Subtotal</span><span className="font-mono">{money(subtotal)}</span></div><div className="flex justify-between"><span>GST (5%)</span><span className="font-mono">{money(gst)}</span></div><div className="flex justify-between text-base font-bold pt-2 border-t border-cream-200"><span>Grand Total</span><span className="font-mono text-caramel-600 text-lg">{money(grandTotal)}</span></div></div>
            {step==='cart' && <><div className="flex gap-2 text-[11px] text-coffee-700"><AlertCircle className="w-4 h-4 shrink-0 text-caramel-600"/><span>Academic demo: payment modes are recorded only; no real transaction occurs.</span></div><button onClick={()=>setStep('details')} className="w-full py-3.5 rounded-xl bg-caramel-500 text-white font-semibold flex justify-center gap-2">Confirm Order <ArrowRight className="w-4 h-4"/></button><button onClick={clearCart} className="w-full py-2 text-xs text-coffee-600">Clear entire tray</button></>}
            {step==='details' && <div className="flex gap-2"><button onClick={()=>setStep('cart')} className="w-1/3 py-3 rounded-xl border border-cream-300">Back</button><button onClick={()=>{if(validate())setStep('review')}} className="flex-1 py-3 rounded-xl bg-caramel-500 text-white font-semibold">Review Order</button></div>}
            {step==='review' && <div className="flex gap-2"><button onClick={()=>setStep('details')} className="w-1/3 py-3 rounded-xl border border-cream-300">Edit</button><button onClick={()=>processDemoCheckout(form)} className="flex-1 py-3 rounded-xl bg-coffee-950 text-cream-50 font-semibold">Confirm & Generate Bill</button></div>}
          </div>}
        </div>
      </div>
    </div>}

    {checkoutData && <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-coffee-950/75 backdrop-blur-sm overflow-y-auto print:static print:bg-white print:p-0" role="dialog" aria-modal="true">
      <div id="temporary-receipt" className="bg-cream-50 rounded-3xl max-w-lg w-full border border-cream-200 shadow-2xl p-5 sm:p-7 space-y-5 my-auto print:shadow-none print:border-none print:max-w-none">
        <div className="text-center"><CheckCircle2 className="w-12 h-12 mx-auto text-sage-600 mb-2"/><span className="font-mono text-xs uppercase tracking-widest text-caramel-600 font-semibold">ORDER CONFIRMED</span><h3 className="font-serif font-black text-2xl text-coffee-950">Thanks, {checkoutData.customer.name}!</h3><p className="text-xs text-coffee-600">Your temporary demo receipt is ready.</p></div>
        <div className="bg-white rounded-2xl p-4 border border-cream-200 space-y-3 text-xs">
          <div className="text-center border-b border-dashed border-cream-300 pb-3"><h4 className="font-serif font-black text-xl">CAFFEINE CLUB</h4><p className="text-[10px] uppercase tracking-widest">Brew. Connect. Belong.</p><b className="block mt-2">TEMPORARY ORDER RECEIPT</b></div>
          <div className="grid grid-cols-2 gap-2"><span>Order ID</span><b className="text-right">{checkoutData.orderId}</b><span>Date / Time</span><b className="text-right">{checkoutData.displayDate} · {checkoutData.displayTime}</b><span>Table</span><b className="text-right">{checkoutData.customer.tableNo}</b><span>Phone</span><b className="text-right">{maskPhone(checkoutData.customer.phone)}</b><span>Payment</span><b className="text-right">{checkoutData.customer.paymentMode}</b></div>
          <div className="border-t border-dashed border-cream-300 pt-3 space-y-1">{checkoutData.items.map(i=><div key={i.id} className="grid grid-cols-[1fr_auto] gap-3"><span>{i.quantity}x {i.name} @ ₹{i.price}</span><b>{money(i.price*i.quantity)}</b></div>)}</div>
          <div className="border-t border-dashed border-cream-300 pt-3 space-y-1"><div className="flex justify-between"><span>Subtotal</span><b>{money(checkoutData.subtotal)}</b></div><div className="flex justify-between"><span>GST (5%)</span><b>{money(checkoutData.gst)}</b></div><div className="flex justify-between text-base font-black"><span>GRAND TOTAL</span><span className="text-caramel-600">{money(checkoutData.grandTotal)}</span></div></div>
        </div>
        <div className="grid sm:grid-cols-[220px_1fr] gap-4 items-center"><div className="bg-white p-3 rounded-2xl border border-cream-200 text-center"><img src={qrUrl} alt="QR code containing non-sensitive temporary receipt summary" className="w-44 h-44 mx-auto"/><div className="flex items-center justify-center gap-1 mt-2 text-[10px] font-bold uppercase tracking-wider"><QrCode className="w-3 h-3"/> Scan for receipt summary</div></div><div className="text-xs text-coffee-600 space-y-2"><p>The QR contains the order ID, table, item summary, GST, total and payment mode only.</p><p><b>Your phone number is not encoded in the QR.</b></p><p>This is a computer-generated temporary demo receipt. No real payment was processed.</p></div></div>
        <div className="grid grid-cols-3 gap-2 print:hidden"><button onClick={downloadReceipt} className="py-3 rounded-xl bg-caramel-500 text-white text-xs font-semibold flex items-center justify-center gap-1"><Receipt className="w-4 h-4"/> Download</button><button onClick={printReceipt} className="py-3 rounded-xl border border-cream-300 text-xs font-semibold flex items-center justify-center gap-1"><Printer className="w-4 h-4"/> Print/PDF</button><button onClick={newOrder} className="py-3 rounded-xl bg-coffee-950 text-cream-50 text-xs font-semibold flex items-center justify-center gap-1"><RotateCcw className="w-4 h-4"/> New Order</button></div>
      </div>
    </div>}
  </>;
}
