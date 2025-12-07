"use client";

import { useEffect, useRef, useState } from "react";

interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

interface ClientInfo {
  name: string;
  email: string;
  phone: string;
  company?: string;
}

interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  dueDate: string;
  client: ClientInfo;
  items: InvoiceItem[];
  dpPercentage: number;
  taxPercentage: number;
  includeTax: boolean;
  subtotal: number;
  status: "draft" | "sent" | "paid";
  createdAt: string;
}

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const parseCurrency = (value: string): number => {
  const cleaned = value.replace(/[^\d]/g, "");
  return parseInt(cleaned) || 0;
};

const generateId = () => Math.random().toString(36).substr(2, 9);

const serviceTemplates = [
  { name: "Logo Design", price: 1500000 },
  { name: "Brand Identity", price: 5000000 },
  { name: "Social Media (10)", price: 1200000 },
  { name: "Banner/Poster", price: 350000 },
  { name: "Kartu Nama", price: 300000 },
  { name: "Flyer/Brosur", price: 500000 },
  { name: "Website UI", price: 5000000 },
  { name: "Company Profile", price: 3500000 },
  { name: "Revisi Tambahan", price: 150000 },
];

export default function Home() {
  const [activeView, setActiveView] = useState<"calculator" | "invoice" | "history">("calculator");
  const invoiceRef = useRef<HTMLDivElement>(null);

  // Invoice History
  const [invoiceHistory, setInvoiceHistory] = useState<Invoice[]>([]);
  const [nextInvoiceNumber, setNextInvoiceNumber] = useState(1);

  // Business Info
  const [businessName, setBusinessName] = useState("Studio Design");
  const [businessEmail, setBusinessEmail] = useState("hello@studio.com");
  const [businessPhone, setBusinessPhone] = useState("0812-3456-7890");

  // Client Info
  const [client, setClient] = useState<ClientInfo>({
    name: "",
    email: "",
    phone: "",
    company: "",
  });

  // Invoice Items
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: generateId(), name: "Logo Design", quantity: 1, price: 1500000 }
  ]);

  // Invoice Settings
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split("T")[0]);
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split("T")[0];
  });
  const [dpPercentage, setDpPercentage] = useState(50);
  const [includeTax, setIncludeTax] = useState(false);
  const [taxPercentage, setTaxPercentage] = useState(11); // PPN Indonesia 11%
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">("percentage");
  const [discountValue, setDiscountValue] = useState(0);
  const [notes, setNotes] = useState("Terima kasih atas kepercayaan Anda.");
  const [bankAccounts, setBankAccounts] = useState([
    { id: "1", bank: "BCA", number: "1234567890", name: "Studio Design" }
  ]);
  const [copiedText, setCopiedText] = useState("");

  // Invoice Display Settings
  const [displaySettings, setDisplaySettings] = useState({
    showHeader: true,
    showFooter: true,
    showBusinessEmail: true,
    showBusinessPhone: true,
    showClientEmail: true,
    showClientPhone: true,
    showClientCompany: true,
    showDueDate: true,
    showDP: true,
    showBankInfo: true,
    showNotes: true,
    showFooterMessage: true,
    showWatermark: false,
    watermarkText: "DRAFT",
    watermarkOpacity: 10,
    invoiceTitle: "INVOICE",
    invoiceColor: "#7c3aed", // purple-600
    pageTitle: "Kalkulator Jasa Desain",
    footerMessage: "Terima kasih atas kepercayaan Anda. Semoga kerjasama ini berkelanjutan.",
  });

  // Load from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem("invoiceHistory");
    const savedNextNumber = localStorage.getItem("nextInvoiceNumber");
    const savedBusiness = localStorage.getItem("businessInfo");
    const savedSettings = localStorage.getItem("invoiceSettings");
    const savedDisplay = localStorage.getItem("displaySettings");

    if (savedHistory) {
      setInvoiceHistory(JSON.parse(savedHistory));
    }
    if (savedNextNumber) {
      setNextInvoiceNumber(parseInt(savedNextNumber));
    }
    if (savedBusiness) {
      const business = JSON.parse(savedBusiness);
      setBusinessName(business.name || "Studio Design");
      setBusinessEmail(business.email || "hello@studio.com");
      setBusinessPhone(business.phone || "0812-3456-7890");
      if (business.bankAccounts) {
        setBankAccounts(business.bankAccounts);
      }
    }
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      setDpPercentage(settings.dpPercentage ?? 50);
      setIncludeTax(settings.includeTax ?? false);
      setTaxPercentage(settings.taxPercentage ?? 11);
      setDiscountType(settings.discountType ?? "percentage");
      setDiscountValue(settings.discountValue ?? 0);
      setNotes(settings.notes ?? "Terima kasih atas kepercayaan Anda.");
    }
    if (savedDisplay) {
      setDisplaySettings(prev => ({ ...prev, ...JSON.parse(savedDisplay) }));
    }

    // Set initial invoice number
    const num = savedNextNumber ? parseInt(savedNextNumber) : 1;
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, "0");
    setInvoiceNumber(`INV-${year}${month}-${String(num).padStart(4, "0")}`);
  }, []);

  // Update page title dynamically
  useEffect(() => {
    document.title = displaySettings.pageTitle || "Kalkulator Jasa Desain";
  }, [displaySettings.pageTitle]);

  // Save business info
  useEffect(() => {
    localStorage.setItem("businessInfo", JSON.stringify({
      name: businessName,
      email: businessEmail,
      phone: businessPhone,
      bankAccounts: bankAccounts,
    }));
  }, [businessName, businessEmail, businessPhone, bankAccounts]);

  // Save invoice settings
  useEffect(() => {
    localStorage.setItem("invoiceSettings", JSON.stringify({
      dpPercentage,
      includeTax,
      taxPercentage,
      discountType,
      discountValue,
      notes,
    }));
  }, [dpPercentage, includeTax, taxPercentage, discountType, discountValue, notes]);

  // Save display settings
  useEffect(() => {
    localStorage.setItem("displaySettings", JSON.stringify(displaySettings));
  }, [displaySettings]);

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discountAmount = discountType === "percentage"
    ? subtotal * (discountValue / 100)
    : discountValue;
  const afterDiscount = subtotal - discountAmount;
  const taxAmount = includeTax ? afterDiscount * (taxPercentage / 100) : 0;
  const grandTotal = afterDiscount + taxAmount;
  const dpAmount = grandTotal * (dpPercentage / 100);
  const remainingAmount = grandTotal - dpAmount;

  // Generate next invoice number
  const generateNextInvoiceNumber = () => {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, "0");
    return `INV-${year}${month}-${String(nextInvoiceNumber).padStart(4, "0")}`;
  };

  // Save Invoice to History
  const saveInvoice = (status: Invoice["status"] = "draft") => {
    const newInvoice: Invoice = {
      id: generateId(),
      invoiceNumber,
      date: invoiceDate,
      dueDate,
      client: { ...client },
      items: [...items],
      dpPercentage,
      taxPercentage,
      includeTax,
      subtotal,
      status,
      createdAt: new Date().toISOString(),
    };

    const updatedHistory = [newInvoice, ...invoiceHistory];
    setInvoiceHistory(updatedHistory);
    localStorage.setItem("invoiceHistory", JSON.stringify(updatedHistory));

    // Increment invoice number
    const newNextNumber = nextInvoiceNumber + 1;
    setNextInvoiceNumber(newNextNumber);
    localStorage.setItem("nextInvoiceNumber", String(newNextNumber));

    // Set new invoice number for next invoice
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, "0");
    setInvoiceNumber(`INV-${year}${month}-${String(newNextNumber).padStart(4, "0")}`);

    alert(`Invoice ${newInvoice.invoiceNumber} berhasil disimpan!`);
  };

  // Load Invoice from History
  const loadInvoice = (invoice: Invoice) => {
    setClient(invoice.client);
    setItems(invoice.items);
    setInvoiceNumber(invoice.invoiceNumber);
    setInvoiceDate(invoice.date);
    setDueDate(invoice.dueDate);
    setDpPercentage(invoice.dpPercentage);
    setTaxPercentage(invoice.taxPercentage || 11);
    setIncludeTax(invoice.includeTax || false);
    setActiveView("calculator");
  };

  // Delete Invoice from History
  const deleteInvoice = (id: string) => {
    if (confirm("Hapus invoice ini dari history?")) {
      const updatedHistory = invoiceHistory.filter(inv => inv.id !== id);
      setInvoiceHistory(updatedHistory);
      localStorage.setItem("invoiceHistory", JSON.stringify(updatedHistory));
    }
  };

  // Update Invoice Status
  const updateInvoiceStatus = (id: string, status: Invoice["status"]) => {
    const updatedHistory = invoiceHistory.map(inv =>
      inv.id === id ? { ...inv, status } : inv
    );
    setInvoiceHistory(updatedHistory);
    localStorage.setItem("invoiceHistory", JSON.stringify(updatedHistory));
  };

  // Reset Form for new invoice
  const resetForm = () => {
    setClient({ name: "", email: "", phone: "", company: "" });
    setItems([{ id: generateId(), name: "Logo Design", quantity: 1, price: 1500000 }]);
    setInvoiceNumber(generateNextInvoiceNumber());
    setInvoiceDate(new Date().toISOString().split("T")[0]);
    const d = new Date();
    d.setDate(d.getDate() + 7);
    setDueDate(d.toISOString().split("T")[0]);
    setDpPercentage(50);
  };

  // Actions
  const addItem = () => {
    setItems([...items, { id: generateId(), name: "", quantity: 1, price: 0 }]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setItems(items.map(item => {
      if (item.id !== id) return item;
      if (field === "price") {
        return { ...item, [field]: typeof value === "string" ? parseCurrency(value) : value };
      }
      if (field === "quantity") {
        return { ...item, [field]: Math.max(1, typeof value === "string" ? parseInt(value) || 1 : value) };
      }
      return { ...item, [field]: value };
    }));
  };

  const applyTemplate = (template: typeof serviceTemplates[0]) => {
    setItems([...items, { id: generateId(), name: template.name, quantity: 1, price: template.price }]);
  };

  const printInvoice = () => {
    // Set custom filename for PDF download
    const originalTitle = document.title;
    const clientName = client.name || "Client";
    const pdfTitle = `${displaySettings.invoiceTitle}_${invoiceNumber}_${clientName}`.replace(/\s+/g, "_");
    document.title = pdfTitle;

    window.print();

    // Restore original title after print dialog
    setTimeout(() => {
      document.title = displaySettings.pageTitle || originalTitle;
    }, 1000);
  };

  const copyInvoiceText = () => {
    const text = `
INVOICE ${invoiceNumber}
==================
Dari: ${businessName}
Email: ${businessEmail} | Telp: ${businessPhone}

Kepada: ${client.name || "Client"}${client.company ? ` - ${client.company}` : ""}
${client.email ? `Email: ${client.email}` : ""}${client.phone ? ` | Telp: ${client.phone}` : ""}

Tanggal: ${invoiceDate} | Jatuh Tempo: ${dueDate}

DETAIL LAYANAN:
${items.map(item => `• ${item.name} (${item.quantity}x) = ${formatCurrency(item.price * item.quantity)}`).join("\n")}

SUBTOTAL: ${formatCurrency(subtotal)}${discountValue > 0 ? `\nDISKON${discountType === "percentage" ? ` (${discountValue}%)` : ""}: -${formatCurrency(discountAmount)}` : ""}${includeTax ? `\nPPN (${taxPercentage}%): ${formatCurrency(taxAmount)}` : ""}
TOTAL: ${formatCurrency(grandTotal)}
DP (${dpPercentage}%): ${formatCurrency(dpAmount)}
SISA: ${formatCurrency(remainingAmount)}

PEMBAYARAN:
${bankAccounts.map(acc => `${acc.bank} ${acc.number} a.n ${acc.name}`).join("\n")}
${notes}
    `.trim();
    navigator.clipboard.writeText(text);
    alert("Invoice disalin ke clipboard!");
  };

  const getStatusColor = (status: Invoice["status"]) => {
    switch (status) {
      case "draft": return "bg-gray-500/20 text-gray-400";
      case "sent": return "bg-blue-500/20 text-blue-400";
      case "paid": return "bg-green-500/20 text-green-400";
    }
  };

  return (
    <div className="min-h-screen py-6 px-4 sm:py-8 sm:px-6 lg:px-8 print:bg-white print:p-0">
      <div className="fixed inset-0 -z-10 overflow-hidden print:hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full opacity-20"
          style={{ background: "radial-gradient(circle, var(--primary-start) 0%, transparent 70%)" }} />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full opacity-15"
          style={{ background: "radial-gradient(circle, var(--accent) 0%, transparent 70%)" }} />
      </div>

      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="text-center mb-4 print:hidden">
          <h1 className="text-2xl sm:text-3xl font-bold gradient-text">
            Kalkulator & Invoice
          </h1>
        </header>

        {/* View Toggle */}
        <div className="flex gap-2 mb-5 print:hidden">
          <button
            onClick={() => setActiveView("calculator")}
            className={`flex-1 py-2.5 px-3 rounded-xl font-medium transition-all text-sm ${activeView === "calculator"
              ? "bg-gradient-to-r from-[var(--primary-start)] to-[var(--primary-end)] text-white"
              : "glass-card text-[var(--text-secondary)] hover:text-white"
              }`}
          >
            🧮 Kalkulator
          </button>
          <button
            onClick={() => setActiveView("invoice")}
            className={`flex-1 py-2.5 px-3 rounded-xl font-medium transition-all text-sm ${activeView === "invoice"
              ? "bg-gradient-to-r from-[var(--accent)] to-[#0891B2] text-white"
              : "glass-card text-[var(--text-secondary)] hover:text-white"
              }`}
          >
            📄 Invoice
          </button>
          <button
            onClick={() => setActiveView("history")}
            className={`flex-1 py-2.5 px-3 rounded-xl font-medium transition-all text-sm ${activeView === "history"
              ? "bg-gradient-to-r from-orange-500 to-red-500 text-white"
              : "glass-card text-[var(--text-secondary)] hover:text-white"
              }`}
          >
            📚 History ({invoiceHistory.length})
          </button>
        </div>

        {/* Calculator View */}
        {activeView === "calculator" && (
          <div className="space-y-4 print:hidden">
            {/* Quick Add */}
            <section className="glass-card p-3">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-semibold">⚡ Tambah Cepat</h2>
                <button onClick={resetForm} className="text-xs text-[var(--text-muted)] hover:text-white">
                  🔄 Reset
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {serviceTemplates.map((t, i) => (
                  <button key={i} onClick={() => applyTemplate(t)}
                    className="px-2 py-1 text-xs rounded-full glass-card hover:bg-[var(--bg-card-hover)]">
                    + {t.name}
                  </button>
                ))}
              </div>
            </section>

            {/* Items */}
            <section className="glass-card p-3">
              <h2 className="text-sm font-semibold mb-2">📋 Layanan</h2>
              <div className="space-y-2">
                {items.map((item) => (
                  <div key={item.id} className="grid gap-2 grid-cols-12 items-end p-2 bg-[rgba(0,0,0,0.2)] rounded-lg">
                    <div className="col-span-5">
                      <input type="text" className="input-field text-sm py-1.5" placeholder="Nama"
                        value={item.name} onChange={(e) => updateItem(item.id, "name", e.target.value)} />
                    </div>
                    <div className="col-span-2">
                      <input type="number" min="1" className="input-field text-sm py-1.5 text-center"
                        value={item.quantity} onChange={(e) => updateItem(item.id, "quantity", e.target.value)} />
                    </div>
                    <div className="col-span-4">
                      <input type="text" className="input-field text-sm py-1.5" placeholder="Harga"
                        value={item.price > 0 ? formatCurrency(item.price).replace("Rp", "").trim() : ""}
                        onChange={(e) => updateItem(item.id, "price", e.target.value)} />
                    </div>
                    <div className="col-span-1">
                      <button onClick={() => removeItem(item.id)} disabled={items.length === 1}
                        className="w-7 h-7 rounded glass-card flex items-center justify-center text-red-400 hover:bg-red-500/20 text-sm">×</button>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={addItem}
                className="mt-2 w-full py-1.5 rounded-lg border border-dashed border-[var(--border-color)] text-[var(--text-muted)] hover:border-[var(--primary-start)] text-sm">
                + Tambah
              </button>
            </section>

            {/* Total */}
            <section className="glass-card p-3">
              <div className="grid gap-3 sm:grid-cols-2 items-start">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-[var(--text-muted)]">DP %</span>
                    <input type="number" min="0" max="100" className="input-field py-1.5 w-20 text-center"
                      value={dpPercentage} onChange={(e) => setDpPercentage(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))} />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={includeTax} onChange={(e) => setIncludeTax(e.target.checked)}
                        className="w-4 h-4 rounded accent-[var(--accent)]" />
                      <span className="text-sm text-[var(--text-muted)]">PPN</span>
                    </label>
                    {includeTax && (
                      <input type="number" min="0" max="100" className="input-field py-1.5 w-16 text-center text-sm"
                        value={taxPercentage} onChange={(e) => setTaxPercentage(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))} />
                    )}
                    {includeTax && <span className="text-xs text-[var(--text-muted)]">%</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-[var(--text-muted)]">Diskon</span>
                    <select value={discountType} onChange={(e) => setDiscountType(e.target.value as "percentage" | "fixed")}
                      className="input-field py-1 text-xs w-14">
                      <option value="percentage">%</option>
                      <option value="fixed">Rp</option>
                    </select>
                    <input type="text" className="input-field py-1.5 w-24 text-center text-sm"
                      value={discountValue > 0 ? (discountType === "fixed" ? formatCurrency(discountValue).replace("Rp", "").trim() : discountValue) : ""}
                      placeholder="0"
                      onChange={(e) => {
                        if (discountType === "fixed") {
                          setDiscountValue(parseCurrency(e.target.value));
                        } else {
                          setDiscountValue(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)));
                        }
                      }} />
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--text-muted)]">Subtotal</span>
                    <span className="font-medium">{formatCurrency(subtotal)}</span>
                  </div>
                  {discountValue > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-[var(--text-muted)]">Diskon {discountType === "percentage" ? `(${discountValue}%)` : ""}</span>
                      <span className="text-red-400">-{formatCurrency(discountAmount)}</span>
                    </div>
                  )}
                  {includeTax && (
                    <div className="flex justify-between text-sm">
                      <span className="text-[var(--text-muted)]">PPN ({taxPercentage}%)</span>
                      <span className="text-yellow-400">{formatCurrency(taxAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--text-muted)]">Total</span>
                    <span className="font-semibold">{formatCurrency(grandTotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--text-muted)]">DP ({dpPercentage}%)</span>
                    <span style={{ color: "var(--accent)" }}>{formatCurrency(dpAmount)}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-[var(--border-color)]">
                    <span className="font-medium">Sisa</span>
                    <span className="font-bold text-orange-400">{formatCurrency(remainingAmount)}</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Client & Invoice Info */}
            <section className="glass-card p-3">
              <h2 className="text-sm font-semibold mb-2">👤 Klien & Invoice</h2>
              <div className="grid gap-2 grid-cols-2 sm:grid-cols-3">
                <input type="text" className="input-field py-1.5 text-sm" placeholder="Nama Klien *"
                  value={client.name} onChange={(e) => setClient({ ...client, name: e.target.value })} />
                <input type="text" className="input-field py-1.5 text-sm" placeholder="Perusahaan"
                  value={client.company} onChange={(e) => setClient({ ...client, company: e.target.value })} />
                <input type="text" className="input-field py-1.5 text-sm" placeholder="Email"
                  value={client.email} onChange={(e) => setClient({ ...client, email: e.target.value })} />
                <input type="text" className="input-field py-1.5 text-sm" placeholder="Telepon"
                  value={client.phone} onChange={(e) => setClient({ ...client, phone: e.target.value })} />
                <input type="text" className="input-field py-1.5 text-sm" placeholder="No Invoice"
                  value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} />
                <input type="date" className="input-field py-1.5 text-sm"
                  value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
            </section>

            {/* Business Info */}
            <section className="glass-card p-3">
              <h2 className="text-sm font-semibold mb-2">🏢 Bisnis</h2>
              <div className="grid gap-2 grid-cols-2 sm:grid-cols-3 mb-2">
                <input type="text" className="input-field py-1.5 text-sm" placeholder="Nama Bisnis"
                  value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
                <input type="text" className="input-field py-1.5 text-sm" placeholder="Email"
                  value={businessEmail} onChange={(e) => setBusinessEmail(e.target.value)} />
                <input type="text" className="input-field py-1.5 text-sm" placeholder="Telepon"
                  value={businessPhone} onChange={(e) => setBusinessPhone(e.target.value)} />
              </div>
              <div className="border-t border-[var(--border-color)] pt-2 mt-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-[var(--text-muted)]">💳 Rekening Bank</span>
                  <button onClick={() => setBankAccounts([...bankAccounts, { id: generateId(), bank: "", number: "", name: "" }])}
                    className="text-xs px-2 py-0.5 rounded glass-card hover:bg-[var(--bg-card-hover)]">+ Tambah</button>
                </div>
                {bankAccounts.map((acc, idx) => (
                  <div key={acc.id} className="grid gap-1 grid-cols-12 items-center mb-1">
                    <input type="text" className="input-field py-1 text-xs col-span-2" placeholder="Bank"
                      value={acc.bank} onChange={(e) => {
                        const updated = [...bankAccounts];
                        updated[idx].bank = e.target.value;
                        setBankAccounts(updated);
                      }} />
                    <input type="text" className="input-field py-1 text-xs col-span-4" placeholder="No Rekening"
                      value={acc.number} onChange={(e) => {
                        const updated = [...bankAccounts];
                        updated[idx].number = e.target.value;
                        setBankAccounts(updated);
                      }} />
                    <input type="text" className="input-field py-1 text-xs col-span-5" placeholder="a.n Nama"
                      value={acc.name} onChange={(e) => {
                        const updated = [...bankAccounts];
                        updated[idx].name = e.target.value;
                        setBankAccounts(updated);
                      }} />
                    <button onClick={() => bankAccounts.length > 1 && setBankAccounts(bankAccounts.filter(a => a.id !== acc.id))}
                      disabled={bankAccounts.length === 1}
                      className="col-span-1 text-red-400 hover:text-red-300 disabled:opacity-30 text-xs">×</button>
                  </div>
                ))}
              </div>
            </section>

            {/* Invoice Display Settings */}
            <section className="glass-card p-3">
              <h2 className="text-sm font-semibold mb-2">⚙️ Tampilan Invoice</h2>
              <div className="grid gap-2 grid-cols-2 sm:grid-cols-4">
                <input type="text" className="input-field py-1.5 text-sm" placeholder="Judul Halaman"
                  value={displaySettings.pageTitle}
                  onChange={(e) => setDisplaySettings({ ...displaySettings, pageTitle: e.target.value })} />
                <input type="text" className="input-field py-1.5 text-sm" placeholder="Judul Invoice"
                  value={displaySettings.invoiceTitle}
                  onChange={(e) => setDisplaySettings({ ...displaySettings, invoiceTitle: e.target.value })} />
                <div className="flex items-center gap-2">
                  <label className="text-xs text-[var(--text-muted)]">Warna:</label>
                  <input type="color" className="w-8 h-8 rounded cursor-pointer border-0"
                    value={displaySettings.invoiceColor}
                    onChange={(e) => setDisplaySettings({ ...displaySettings, invoiceColor: e.target.value })} />
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                {[
                  { key: "showHeader", label: "Header" },
                  { key: "showFooter", label: "Footer" },
                  { key: "showBusinessEmail", label: "Email Bisnis" },
                  { key: "showBusinessPhone", label: "Telp Bisnis" },
                  { key: "showClientEmail", label: "Email Klien" },
                  { key: "showClientPhone", label: "Telp Klien" },
                  { key: "showClientCompany", label: "Perusahaan" },
                  { key: "showDueDate", label: "Jatuh Tempo" },
                  { key: "showDP", label: "DP" },
                  { key: "showBankInfo", label: "Rekening" },
                  { key: "showNotes", label: "Catatan" },
                  { key: "showFooterMessage", label: "Pesan Footer" },
                  { key: "showWatermark", label: "Watermark" },
                ].map(item => (
                  <label key={item.key} className="flex items-center gap-1 cursor-pointer text-[var(--text-muted)] hover:text-white">
                    <input type="checkbox" className="w-3 h-3 accent-[var(--accent)]"
                      checked={displaySettings[item.key as keyof typeof displaySettings] as boolean}
                      onChange={(e) => setDisplaySettings({ ...displaySettings, [item.key]: e.target.checked })} />
                    {item.label}
                  </label>
                ))}
              </div>
              {displaySettings.showWatermark && (
                <div className="mt-2 flex gap-2 items-center">
                  <input type="text" className="input-field py-1 text-xs flex-1" placeholder="Teks Watermark"
                    value={displaySettings.watermarkText}
                    onChange={(e) => setDisplaySettings({ ...displaySettings, watermarkText: e.target.value })} />
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-[var(--text-muted)]">Opacity:</span>
                    <input type="range" min="5" max="30" className="w-16 h-2 accent-[var(--accent)]"
                      value={displaySettings.watermarkOpacity}
                      onChange={(e) => setDisplaySettings({ ...displaySettings, watermarkOpacity: parseInt(e.target.value) })} />
                    <span className="text-xs text-[var(--text-muted)] w-6">{displaySettings.watermarkOpacity}%</span>
                  </div>
                </div>
              )}
              {displaySettings.showNotes && (
                <textarea className="input-field mt-2 w-full text-xs py-2" rows={2}
                  placeholder="Catatan invoice (syarat, ketentuan, dll)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)} />
              )}
              {displaySettings.showFooterMessage && (
                <textarea className="input-field mt-2 w-full text-xs py-2" rows={2}
                  placeholder="Pesan footer (ucapan terima kasih, dll)"
                  value={displaySettings.footerMessage}
                  onChange={(e) => setDisplaySettings({ ...displaySettings, footerMessage: e.target.value })} />
              )}
            </section>

            {/* Actions */}
            <div className="flex gap-2">
              <button onClick={() => setActiveView("invoice")} className="flex-1 btn-primary py-2.5 text-sm">
                📄 Preview
              </button>
              <button onClick={() => saveInvoice("draft")} className="px-4 py-2.5 rounded-xl glass-card hover:bg-[var(--bg-card-hover)] text-sm">
                💾 Simpan
              </button>
              <button onClick={copyInvoiceText} className="px-4 py-2.5 rounded-xl glass-card hover:bg-[var(--bg-card-hover)] text-sm">
                📋 Copy
              </button>
            </div>
          </div>
        )}

        {/* History View */}
        {activeView === "history" && (
          <div className="space-y-4 print:hidden">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">📚 Riwayat Invoice</h2>
              <span className="text-sm text-[var(--text-muted)]">{invoiceHistory.length} invoice</span>
            </div>

            {invoiceHistory.length === 0 ? (
              <div className="glass-card p-8 text-center text-[var(--text-muted)]">
                <div className="text-4xl mb-2">📭</div>
                <p>Belum ada invoice tersimpan</p>
              </div>
            ) : (
              <div className="space-y-2">
                {invoiceHistory.map((inv) => (
                  <div key={inv.id} className="glass-card p-3 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{inv.invoiceNumber}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase ${getStatusColor(inv.status)}`}>
                          {inv.status}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--text-muted)] truncate">
                        {inv.client.name || "No Name"} {inv.client.company && `- ${inv.client.company}`}
                      </div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {new Date(inv.date).toLocaleDateString("id-ID")} • {formatCurrency(inv.subtotal)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <select
                        value={inv.status}
                        onChange={(e) => updateInvoiceStatus(inv.id, e.target.value as Invoice["status"])}
                        className="text-xs py-1 px-2 rounded bg-[rgba(0,0,0,0.3)] border border-[var(--border-color)] text-white"
                      >
                        <option value="draft">Draft</option>
                        <option value="sent">Sent</option>
                        <option value="paid">Paid</option>
                      </select>
                      <button onClick={() => loadInvoice(inv)}
                        className="p-1.5 rounded glass-card hover:bg-[var(--bg-card-hover)] text-xs">📝</button>
                      <button onClick={() => deleteInvoice(inv.id)}
                        className="p-1.5 rounded glass-card hover:bg-red-500/20 text-red-400 text-xs">🗑️</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Invoice Preview */}
        {activeView === "invoice" && (
          <div>
            <div className="flex gap-2 mb-3 print:hidden">
              <button onClick={() => setActiveView("calculator")}
                className="px-3 py-1.5 rounded-lg glass-card hover:bg-[var(--bg-card-hover)] text-sm">← Kembali</button>
              <button onClick={printInvoice}
                className="px-3 py-1.5 rounded-lg bg-[var(--primary-start)] text-white text-sm">🖨️ Print</button>
              <button onClick={() => saveInvoice("sent")}
                className="px-3 py-1.5 rounded-lg glass-card hover:bg-[var(--bg-card-hover)] text-sm">💾 Simpan & Kirim</button>
              <button onClick={copyInvoiceText}
                className="px-3 py-1.5 rounded-lg glass-card hover:bg-[var(--bg-card-hover)] text-sm">📋 Copy</button>
            </div>

            <div ref={invoiceRef} className="bg-white text-gray-900 rounded-xl overflow-hidden shadow-2xl print:shadow-none print:rounded-none relative">
              {/* Watermark */}
              {displaySettings.showWatermark && displaySettings.watermarkText && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 overflow-hidden">
                  <div
                    className="text-gray-400 font-bold text-6xl uppercase tracking-widest select-none whitespace-nowrap"
                    style={{
                      transform: "rotate(-35deg)",
                      opacity: displaySettings.watermarkOpacity / 100,
                      fontSize: "clamp(40px, 10vw, 80px)",
                    }}
                  >
                    {displaySettings.watermarkText}
                  </div>
                </div>
              )}
              {displaySettings.showHeader && (
                <div className="text-white p-5 print:p-6" style={{ background: `linear-gradient(135deg, ${displaySettings.invoiceColor} 0%, #3b82f6 100%)` }}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h1 className="text-xl font-bold">{businessName}</h1>
                      <p className="opacity-80 text-xs mt-1">
                        {displaySettings.showBusinessEmail && businessEmail}
                        {displaySettings.showBusinessEmail && displaySettings.showBusinessPhone && " | "}
                        {displaySettings.showBusinessPhone && businessPhone}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{displaySettings.invoiceTitle}</div>
                      <div className="opacity-80 text-sm">{invoiceNumber}</div>
                    </div>
                  </div>
                </div>
              )}

              <div className="p-5 grid sm:grid-cols-2 gap-4 border-b print:p-6">
                <div>
                  <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Tagihan Kepada</div>
                  <div className="font-semibold">{client.name || "Nama Klien"}</div>
                  {displaySettings.showClientCompany && client.company && <div className="text-gray-600 text-sm">{client.company}</div>}
                  {displaySettings.showClientEmail && client.email && <div className="text-gray-500 text-xs">{client.email}</div>}
                  {displaySettings.showClientPhone && client.phone && <div className="text-gray-500 text-xs">{client.phone}</div>}
                </div>
                <div className="text-right">
                  <div className="mb-2">
                    <div className="text-[10px] text-gray-500 uppercase">Tanggal</div>
                    <div className="text-sm">{new Date(invoiceDate).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</div>
                  </div>
                  {displaySettings.showDueDate && (
                    <div>
                      <div className="text-[10px] text-gray-500 uppercase">Jatuh Tempo</div>
                      <div className="text-sm text-red-600 font-medium">{new Date(dueDate).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</div>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-5 print:p-6">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="text-left py-2 text-[10px] text-gray-500 uppercase">Layanan</th>
                      <th className="text-center py-2 text-[10px] text-gray-500 uppercase w-16">Qty</th>
                      <th className="text-right py-2 text-[10px] text-gray-500 uppercase w-28">Harga</th>
                      <th className="text-right py-2 text-[10px] text-gray-500 uppercase w-32">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id} className="border-b border-gray-100">
                        <td className="py-2">{item.name || "Item"}</td>
                        <td className="py-2 text-center text-gray-600">{item.quantity}</td>
                        <td className="py-2 text-right text-gray-600">{formatCurrency(item.price)}</td>
                        <td className="py-2 text-right font-medium">{formatCurrency(item.price * item.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-4 flex justify-end">
                  <div className="w-64">
                    <div className="flex justify-between py-1.5 border-b border-gray-100 text-sm">
                      <span className="text-gray-600">Subtotal</span>
                      <span>{formatCurrency(subtotal)}</span>
                    </div>
                    {discountValue > 0 && (
                      <div className="flex justify-between py-1.5 border-b border-gray-100 text-sm">
                        <span className="text-gray-600">Diskon {discountType === "percentage" ? `(${discountValue}%)` : ""}</span>
                        <span className="text-red-500">-{formatCurrency(discountAmount)}</span>
                      </div>
                    )}
                    {includeTax && (
                      <div className="flex justify-between py-1.5 border-b border-gray-100 text-sm">
                        <span className="text-gray-600">PPN ({taxPercentage}%)</span>
                        <span className="text-amber-600">{formatCurrency(taxAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between py-1.5 border-b border-gray-100 text-sm">
                      <span className="text-gray-600 font-medium">Total</span>
                      <span className="font-semibold">{formatCurrency(grandTotal)}</span>
                    </div>
                    {displaySettings.showDP && (
                      <div className="flex justify-between py-1.5 border-b border-gray-100 text-sm">
                        <span className="text-gray-600">DP ({dpPercentage}%)</span>
                        <span className="text-green-600">{formatCurrency(dpAmount)}</span>
                      </div>
                    )}
                    {displaySettings.showDP && (
                      <div className="flex justify-between py-2 text-base">
                        <span className="font-semibold">Sisa Pembayaran</span>
                        <span className="font-bold" style={{ color: displaySettings.invoiceColor }}>{formatCurrency(remainingAmount)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {displaySettings.showFooter && (displaySettings.showBankInfo || displaySettings.showNotes) && (
                <div className="bg-gray-50 p-5 print:p-6">
                  <div className="grid sm:grid-cols-2 gap-4 text-sm">
                    {displaySettings.showBankInfo && (
                      <div>
                        <div className="text-[10px] text-gray-500 uppercase mb-1">Pembayaran</div>
                        {bankAccounts.map((acc) => (
                          <div key={acc.id}
                            className="text-gray-800 flex items-center gap-2 cursor-pointer hover:bg-gray-200 rounded px-1 -mx-1 print:bg-transparent"
                            onClick={() => {
                              const text = `${acc.bank} ${acc.number} a.n ${acc.name}`;
                              navigator.clipboard.writeText(text);
                              setCopiedText(text);
                              setTimeout(() => setCopiedText(""), 2000);
                            }}>
                            <span>{acc.bank} {acc.number} a.n {acc.name}</span>
                            <span className="text-[10px] text-gray-400 print:hidden">
                              {copiedText === `${acc.bank} ${acc.number} a.n ${acc.name}` ? "✓" : "📋"}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                    {displaySettings.showNotes && (
                      <div>
                        <div className="text-[10px] text-gray-500 uppercase mb-1">Catatan</div>
                        <div className="text-gray-600 text-xs">{notes}</div>
                      </div>
                    )}
                  </div>
                  {/* Quick Copy Section - only visible on screen */}
                  <div className="mt-3 pt-3 border-t border-gray-200 flex flex-wrap gap-2 print:hidden">
                    <button onClick={() => {
                      navigator.clipboard.writeText(grandTotal.toString());
                      setCopiedText("total");
                      setTimeout(() => setCopiedText(""), 2000);
                    }} className="text-xs px-2 py-1 bg-gray-200 hover:bg-gray-300 rounded flex items-center gap-1">
                      {copiedText === "total" ? "✓ Copied" : `📋 Total: ${formatCurrency(grandTotal)}`}
                    </button>
                    {displaySettings.showDP && (
                      <button onClick={() => {
                        navigator.clipboard.writeText(dpAmount.toString());
                        setCopiedText("dp");
                        setTimeout(() => setCopiedText(""), 2000);
                      }} className="text-xs px-2 py-1 bg-green-100 hover:bg-green-200 rounded flex items-center gap-1">
                        {copiedText === "dp" ? "✓ Copied" : `📋 DP: ${formatCurrency(dpAmount)}`}
                      </button>
                    )}
                    {displaySettings.showDP && (
                      <button onClick={() => {
                        navigator.clipboard.writeText(remainingAmount.toString());
                        setCopiedText("sisa");
                        setTimeout(() => setCopiedText(""), 2000);
                      }} className="text-xs px-2 py-1 bg-purple-100 hover:bg-purple-200 rounded flex items-center gap-1">
                        {copiedText === "sisa" ? "✓ Copied" : `📋 Sisa: ${formatCurrency(remainingAmount)}`}
                      </button>
                    )}
                  </div>
                </div>
              )}
              {displaySettings.showFooter && displaySettings.showFooterMessage && displaySettings.footerMessage && (
                <div className="text-center py-4 border-t border-gray-200">
                  <p className="text-gray-600 text-xs italic">{displaySettings.footerMessage}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 8mm;
          }
          html, body {
            background: white !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            margin: 0;
            padding: 0;
            font-size: 12px;
          }
          .print\\:hidden { display: none !important; }
          .print\\:p-6 { padding: 12px !important; }
        }
      `}</style>
    </div>
  );
}
