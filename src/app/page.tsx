"use client";

import { useEffect, useRef, useState } from "react";
import toast, { Toaster } from "react-hot-toast";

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

interface SavedClient extends ClientInfo {
  id: string;
  createdAt: string;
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
  const [activeView, setActiveView] = useState<"calculator" | "invoice" | "history" | "dashboard">("calculator");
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

  // Saved Clients
  const [savedClients, setSavedClients] = useState<SavedClient[]>([]);
  const [showClientSelector, setShowClientSelector] = useState(false);

  // Collapsible Sections
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({
    business: true,
    display: true,
  });

  // Show Toast Helper (using react-hot-toast)
  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    if (type === "success") {
      toast.success(message);
    } else if (type === "error") {
      toast.error(message);
    } else {
      toast(message, { icon: "ℹ️" });
    }
  };

  const toggleSection = (section: string) => {
    setCollapsedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };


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
    const savedClientsList = localStorage.getItem("savedClients");

    if (savedHistory) {
      setInvoiceHistory(JSON.parse(savedHistory));
    }
    if (savedNextNumber) {
      setNextInvoiceNumber(parseInt(savedNextNumber));
    }
    if (savedClientsList) {
      setSavedClients(JSON.parse(savedClientsList));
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

  // Save clients list
  useEffect(() => {
    localStorage.setItem("savedClients", JSON.stringify(savedClients));
  }, [savedClients]);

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

    showToast(`Invoice ${newInvoice.invoiceNumber} berhasil disimpan!`, "success");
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

  // Save Client to List
  const saveClientToList = () => {
    if (!client.name.trim()) {
      showToast("Nama klien harus diisi untuk menyimpan!", "error");
      return;
    }

    // Check if client already exists by name
    const existingIndex = savedClients.findIndex(
      c => c.name.toLowerCase() === client.name.toLowerCase()
    );

    if (existingIndex >= 0) {
      if (confirm(`Client "${client.name}" sudah ada. Update data?`)) {
        const updatedClients = [...savedClients];
        updatedClients[existingIndex] = {
          ...client,
          id: savedClients[existingIndex].id,
          createdAt: savedClients[existingIndex].createdAt,
        };
        setSavedClients(updatedClients);
        showToast("Data client berhasil diupdate!", "success");
      }
    } else {
      const newClient: SavedClient = {
        ...client,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      setSavedClients([newClient, ...savedClients]);
      showToast(`Client "${client.name}" berhasil disimpan!`, "success");
    }
  };

  // Load Client from Saved List
  const loadClientFromList = (savedClient: SavedClient) => {
    setClient({
      name: savedClient.name,
      email: savedClient.email,
      phone: savedClient.phone,
      company: savedClient.company,
    });
    setShowClientSelector(false);
    showToast(`Data "${savedClient.name}" berhasil dimuat!`, "success");
  };

  // Delete Client from List
  const deleteClientFromList = (id: string) => {
    if (confirm("Hapus client ini dari daftar tersimpan?")) {
      setSavedClients(savedClients.filter(c => c.id !== id));
      showToast("Client berhasil dihapus", "info");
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
    showToast("Invoice disalin ke clipboard!", "success");
  };

  const getStatusColor = (status: Invoice["status"]) => {
    switch (status) {
      case "draft": return "bg-gray-500/20 text-gray-400";
      case "sent": return "bg-blue-500/20 text-blue-400";
      case "paid": return "bg-green-500/20 text-green-400";
    }
  };

  // Export to PDF (using print dialog - more reliable)
  const exportToPDF = () => {
    // Set custom filename for PDF download
    const originalTitle = document.title;
    const clientName = client.name || "Client";
    const pdfTitle = `${displaySettings.invoiceTitle}_${invoiceNumber}_${clientName}`.replace(/\s+/g, "_");
    document.title = pdfTitle;

    showToast("Membuka dialog print untuk export PDF...", "info");

    // Trigger print - user can select "Save as PDF" or "Microsoft Print to PDF"
    window.print();

    // Restore original title after print dialog
    setTimeout(() => {
      document.title = displaySettings.pageTitle || originalTitle;
    }, 1000);
  };

  // Share to WhatsApp
  const shareToWhatsApp = () => {
    const message = `
*${displaySettings.invoiceTitle} ${invoiceNumber}*

Dari: ${businessName}
${businessEmail} | ${businessPhone}

Kepada: ${client.name || "Client"}${client.company ? ` - ${client.company}` : ""}

Tanggal: ${invoiceDate}
Jatuh Tempo: ${dueDate}

*DETAIL LAYANAN:*
${items.map(item => `• ${item.name} (${item.quantity}x) = ${formatCurrency(item.price * item.quantity)}`).join("\n")}

*SUBTOTAL:* ${formatCurrency(subtotal)}${discountValue > 0 ? `\n*DISKON:* -${formatCurrency(discountAmount)}` : ""}${includeTax ? `\n*PPN (${taxPercentage}%):* ${formatCurrency(taxAmount)}` : ""}
*TOTAL:* ${formatCurrency(grandTotal)}
*DP (${dpPercentage}%):* ${formatCurrency(dpAmount)}
*SISA:* ${formatCurrency(remainingAmount)}

*PEMBAYARAN:*
${bankAccounts.map(acc => `${acc.bank} ${acc.number} a.n ${acc.name}`).join("\n")}

${notes ? `_${notes}_` : ""}
${displaySettings.footerMessage ? `\n${displaySettings.footerMessage}` : ""}
    `.trim();

    const encodedMessage = encodeURIComponent(message);
    const phoneNumber = client.phone ? client.phone.replace(/[^0-9]/g, "") : "";
    const waUrl = phoneNumber
      ? `https://wa.me/${phoneNumber.startsWith("0") ? "62" + phoneNumber.slice(1) : phoneNumber}?text=${encodedMessage}`
      : `https://wa.me/?text=${encodedMessage}`;

    window.open(waUrl, "_blank");
    showToast("Membuka WhatsApp...", "success");
  };

  // Dashboard Statistics
  const dashboardStats = {
    totalRevenue: invoiceHistory
      .filter(inv => inv.status === "paid")
      .reduce((sum, inv) => sum + inv.subtotal, 0),

    thisMonthRevenue: invoiceHistory
      .filter(inv => {
        const invDate = new Date(inv.createdAt);
        const now = new Date();
        return inv.status === "paid" &&
          invDate.getMonth() === now.getMonth() &&
          invDate.getFullYear() === now.getFullYear();
      })
      .reduce((sum, inv) => sum + inv.subtotal, 0),

    invoiceCount: {
      total: invoiceHistory.length,
      draft: invoiceHistory.filter(inv => inv.status === "draft").length,
      sent: invoiceHistory.filter(inv => inv.status === "sent").length,
      paid: invoiceHistory.filter(inv => inv.status === "paid").length,
    },

    topClients: Object.entries(
      invoiceHistory.reduce((acc, inv) => {
        const name = inv.client.name || "Unknown";
        acc[name] = (acc[name] || 0) + inv.subtotal;
        return acc;
      }, {} as Record<string, number>)
    )
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5),
  };

  return (
    <div className="min-h-screen py-6 px-4 sm:py-8 sm:px-6 lg:px-8 print:bg-white print:p-0">
      {/* Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'rgba(30, 30, 30, 0.95)',
            color: '#fff',
            borderRadius: '12px',
            padding: '12px 16px',
          },
          success: {
            iconTheme: { primary: '#10b981', secondary: '#fff' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#fff' },
          },
        }}
      />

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
          <p className="text-xs text-[var(--text-muted)] mt-1">Buat invoice profesional dengan mudah</p>
        </header>

        {/* View Toggle */}
        <div className="flex gap-2 mb-5 print:hidden">
          <button
            onClick={() => setActiveView("calculator")}
            className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all text-sm ${activeView === "calculator"
              ? "bg-gradient-to-r from-[var(--primary-start)] to-[var(--primary-end)] text-white shadow-lg"
              : "glass-card text-[var(--text-secondary)] hover:text-white"
              }`}
          >
            <span className="flex items-center justify-center gap-2">
              🧮 <span className="hidden sm:inline">Kalkulator</span>
            </span>
          </button>
          <button
            onClick={() => setActiveView("invoice")}
            className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all text-sm ${activeView === "invoice"
              ? "bg-gradient-to-r from-[var(--accent)] to-[#0891B2] text-white shadow-lg"
              : "glass-card text-[var(--text-secondary)] hover:text-white"
              }`}
          >
            <span className="flex items-center justify-center gap-2">
              📄 <span className="hidden sm:inline">Preview</span>
            </span>
          </button>
          <button
            onClick={() => setActiveView("history")}
            className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all text-sm ${activeView === "history"
              ? "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg"
              : "glass-card text-[var(--text-secondary)] hover:text-white"
              }`}
          >
            <span className="flex items-center justify-center gap-2">
              📚 <span className="hidden sm:inline">History</span> <span className="text-xs opacity-75">({invoiceHistory.length})</span>
            </span>
          </button>
          <button
            onClick={() => setActiveView("dashboard")}
            className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all text-sm ${activeView === "dashboard"
              ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg"
              : "glass-card text-[var(--text-secondary)] hover:text-white"
              }`}
          >
            <span className="flex items-center justify-center gap-2">
              📊 <span className="hidden sm:inline">Stats</span>
            </span>
          </button>
        </div>

        {/* Calculator View */}
        {activeView === "calculator" && (
          <div className="space-y-4 print:hidden page-with-fab">
            {/* Quick Add */}
            <section className="card-section">
              <div className="card-section-header">
                <h2 className="card-section-title">⚡ Tambah Cepat</h2>
                <button onClick={resetForm} className="btn-secondary text-xs py-1.5 px-3">
                  🔄 Reset
                </button>
              </div>
              <div className="card-section-body">
                <div className="flex flex-wrap gap-2">
                  {serviceTemplates.map((t, i) => (
                    <button key={i} onClick={() => applyTemplate(t)}
                      className="px-3 py-1.5 text-xs rounded-full glass-card hover:bg-[var(--bg-card-hover)] transition-all hover:scale-105">
                      + {t.name}
                    </button>
                  ))}
                </div>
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
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-semibold">👤 Klien & Invoice</h2>
                <div className="flex gap-1.5">
                  <div className="relative">
                    <button
                      onClick={() => setShowClientSelector(!showClientSelector)}
                      className="px-2 py-1 text-xs rounded glass-card hover:bg-[var(--bg-card-hover)] flex items-center gap-1"
                    >
                      � Pilih Client ({savedClients.length})
                    </button>
                    {showClientSelector && savedClients.length > 0 && (
                      <div className="absolute right-0 top-full mt-1 w-72 max-h-64 overflow-y-auto z-[100] glass-card rounded-lg shadow-xl border border-[var(--border-color)]">
                        {savedClients.map((sc) => (
                          <div
                            key={sc.id}
                            className="p-2 hover:bg-[var(--bg-card-hover)] border-b border-[var(--border-color)] last:border-b-0 flex items-center gap-2 cursor-pointer"
                            onClick={() => loadClientFromList(sc)}
                          >
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm truncate">{sc.name}</div>
                              <div className="text-[10px] text-[var(--text-muted)] truncate">
                                {sc.company && `${sc.company} • `}
                                {sc.email || sc.phone || "No contact"}
                              </div>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteClientFromList(sc.id);
                              }}
                              className="p-1.5 text-red-400 hover:bg-red-500/20 rounded text-xs shrink-0"
                            >
                              🗑️
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    {showClientSelector && savedClients.length === 0 && (
                      <div className="absolute right-0 top-full mt-1 w-48 z-50 glass-card rounded-lg shadow-xl border border-[var(--border-color)] p-3 text-center text-xs text-[var(--text-muted)]">
                        Belum ada client tersimpan
                      </div>
                    )}
                  </div>
                  <button
                    onClick={saveClientToList}
                    className="px-2 py-1 text-xs rounded glass-card hover:bg-[var(--bg-card-hover)]"
                    title="Simpan data client untuk digunakan lagi nanti"
                  >
                    💾 Simpan
                  </button>
                </div>
              </div>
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

            {/* Business Info - Collapsible */}
            <section className="card-section">
              <div
                className="card-section-header cursor-pointer select-none hover:bg-[var(--bg-card-hover)] transition-colors"
                onClick={() => toggleSection("business")}
              >
                <h2 className="card-section-title">🏢 Bisnis & Pembayaran</h2>
                <span className={`transition-transform ${collapsedSections.business ? "" : "rotate-180"}`}>▼</span>
              </div>
              {!collapsedSections.business && (
                <div className="card-section-body">
                  <div className="grid gap-3 grid-cols-1 sm:grid-cols-3 mb-4">
                    <div>
                      <label className="form-label">Nama Bisnis</label>
                      <input type="text" className="input-field py-2 text-sm"
                        value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
                    </div>
                    <div>
                      <label className="form-label">Email</label>
                      <input type="text" className="input-field py-2 text-sm"
                        value={businessEmail} onChange={(e) => setBusinessEmail(e.target.value)} />
                    </div>
                    <div>
                      <label className="form-label">Telepon</label>
                      <input type="text" className="input-field py-2 text-sm"
                        value={businessPhone} onChange={(e) => setBusinessPhone(e.target.value)} />
                    </div>
                  </div>
                  <div className="border-t border-[var(--border-color)] pt-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="form-label">💳 Rekening Bank</span>
                      <button onClick={() => setBankAccounts([...bankAccounts, { id: generateId(), bank: "", number: "", name: "" }])}
                        className="btn-secondary text-xs py-1 px-2">+ Tambah</button>
                    </div>
                    <div className="space-y-2">
                      {bankAccounts.map((acc, idx) => (
                        <div key={acc.id} className="grid gap-2 grid-cols-12 items-center bg-[rgba(0,0,0,0.2)] p-2 rounded-lg">
                          <input type="text" className="input-field py-1.5 text-xs col-span-3" placeholder="Bank"
                            value={acc.bank} onChange={(e) => {
                              const updated = [...bankAccounts];
                              updated[idx].bank = e.target.value;
                              setBankAccounts(updated);
                            }} />
                          <input type="text" className="input-field py-1.5 text-xs col-span-4" placeholder="No Rekening"
                            value={acc.number} onChange={(e) => {
                              const updated = [...bankAccounts];
                              updated[idx].number = e.target.value;
                              setBankAccounts(updated);
                            }} />
                          <input type="text" className="input-field py-1.5 text-xs col-span-4" placeholder="a.n Nama"
                            value={acc.name} onChange={(e) => {
                              const updated = [...bankAccounts];
                              updated[idx].name = e.target.value;
                              setBankAccounts(updated);
                            }} />
                          <button onClick={() => bankAccounts.length > 1 && setBankAccounts(bankAccounts.filter(a => a.id !== acc.id))}
                            disabled={bankAccounts.length === 1}
                            className="col-span-1 btn-icon btn-danger text-xs w-7 h-7">×</button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Invoice Display Settings - Collapsible */}
            <section className="card-section">
              <div
                className="card-section-header cursor-pointer select-none hover:bg-[var(--bg-card-hover)] transition-colors"
                onClick={() => toggleSection("display")}
              >
                <h2 className="card-section-title">⚙️ Tampilan Invoice</h2>
                <span className={`transition-transform ${collapsedSections.display ? "" : "rotate-180"}`}>▼</span>
              </div>
              {!collapsedSections.display && (
                <div className="card-section-body">
                  <div className="grid gap-3 grid-cols-2 sm:grid-cols-4 mb-3">
                    <div>
                      <label className="form-label">Judul Halaman</label>
                      <input type="text" className="input-field py-2 text-sm"
                        value={displaySettings.pageTitle}
                        onChange={(e) => setDisplaySettings({ ...displaySettings, pageTitle: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">Judul Invoice</label>
                      <input type="text" className="input-field py-2 text-sm"
                        value={displaySettings.invoiceTitle}
                        onChange={(e) => setDisplaySettings({ ...displaySettings, invoiceTitle: e.target.value })} />
                    </div>
                    <div>
                      <label className="form-label">Warna Tema</label>
                      <div className="flex items-center gap-2">
                        <input type="color" className="w-10 h-10 rounded cursor-pointer border-0"
                          value={displaySettings.invoiceColor}
                          onChange={(e) => setDisplaySettings({ ...displaySettings, invoiceColor: e.target.value })} />
                        <span className="text-xs text-[var(--text-muted)]">{displaySettings.invoiceColor}</span>
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-[var(--border-color)] pt-3">
                    <label className="form-label mb-2">Toggle Elemen</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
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
                        <label key={item.key} className="flex items-center gap-2 cursor-pointer text-xs p-2 rounded hover:bg-[var(--bg-card-hover)] transition-colors">
                          <input type="checkbox" className="w-4 h-4 accent-[var(--accent)]"
                            checked={displaySettings[item.key as keyof typeof displaySettings] as boolean}
                            onChange={(e) => setDisplaySettings({ ...displaySettings, [item.key]: e.target.checked })} />
                          <span className="text-[var(--text-secondary)]">{item.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  {displaySettings.showWatermark && (
                    <div className="mt-3 flex gap-2 items-center">
                      <input type="text" className="input-field py-2 text-xs flex-1" placeholder="Teks Watermark"
                        value={displaySettings.watermarkText}
                        onChange={(e) => setDisplaySettings({ ...displaySettings, watermarkText: e.target.value })} />
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[var(--text-muted)]">Opacity:</span>
                        <input type="range" min="5" max="30" className="w-20 h-2 accent-[var(--accent)]"
                          value={displaySettings.watermarkOpacity}
                          onChange={(e) => setDisplaySettings({ ...displaySettings, watermarkOpacity: parseInt(e.target.value) })} />
                        <span className="text-xs text-[var(--text-muted)]">{displaySettings.watermarkOpacity}%</span>
                      </div>
                    </div>
                  )}
                  {displaySettings.showNotes && (
                    <div className="mt-3">
                      <label className="form-label">Catatan Invoice</label>
                      <textarea className="input-field w-full text-sm py-2" rows={2}
                        placeholder="Syarat, ketentuan, dll..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)} />
                    </div>
                  )}
                  {displaySettings.showFooterMessage && (
                    <div className="mt-3">
                      <label className="form-label">Pesan Footer</label>
                      <textarea className="input-field w-full text-sm py-2" rows={2}
                        placeholder="Ucapan terima kasih, dll..."
                        value={displaySettings.footerMessage}
                        onChange={(e) => setDisplaySettings({ ...displaySettings, footerMessage: e.target.value })} />
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Floating Action Bar for Calculator */}
        {activeView === "calculator" && (
          <div className="floating-action-bar print:hidden">
            <button onClick={() => setActiveView("invoice")} className="btn-primary py-3 text-sm">
              📄 Preview Invoice
            </button>
            <button onClick={() => saveInvoice("draft")} className="btn-secondary py-3">
              💾 Simpan
            </button>
            <button onClick={copyInvoiceText} className="btn-secondary py-3">
              📋 Copy
            </button>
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

        {/* Dashboard View */}
        {activeView === "dashboard" && (
          <div className="space-y-4 print:hidden">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">📊 Dashboard Statistik</h2>
              <button onClick={() => setActiveView("calculator")} className="btn-secondary text-xs py-1.5 px-3">
                + Buat Invoice Baru
              </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="card-section p-4">
                <div className="text-xs text-[var(--text-muted)] mb-1">Total Revenue</div>
                <div className="text-xl font-bold text-emerald-400">{formatCurrency(dashboardStats.totalRevenue)}</div>
                <div className="text-[10px] text-[var(--text-muted)]">Dari invoice paid</div>
              </div>
              <div className="card-section p-4">
                <div className="text-xs text-[var(--text-muted)] mb-1">Bulan Ini</div>
                <div className="text-xl font-bold text-cyan-400">{formatCurrency(dashboardStats.thisMonthRevenue)}</div>
                <div className="text-[10px] text-[var(--text-muted)]">{new Date().toLocaleDateString("id-ID", { month: "long", year: "numeric" })}</div>
              </div>
              <div className="card-section p-4">
                <div className="text-xs text-[var(--text-muted)] mb-1">Total Invoice</div>
                <div className="text-xl font-bold">{dashboardStats.invoiceCount.total}</div>
                <div className="text-[10px] text-[var(--text-muted)]">Sepanjang waktu</div>
              </div>
              <div className="card-section p-4">
                <div className="text-xs text-[var(--text-muted)] mb-1">Sudah Dibayar</div>
                <div className="text-xl font-bold text-green-400">{dashboardStats.invoiceCount.paid}</div>
                <div className="text-[10px] text-[var(--text-muted)]">dari {dashboardStats.invoiceCount.total} invoice</div>
              </div>
            </div>

            {/* Invoice Status */}
            <div className="card-section">
              <div className="card-section-header">
                <h3 className="card-section-title">📋 Status Invoice</h3>
              </div>
              <div className="card-section-body">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 rounded-lg bg-gray-500/10">
                    <div className="text-2xl font-bold text-gray-400">{dashboardStats.invoiceCount.draft}</div>
                    <div className="text-xs text-[var(--text-muted)]">Draft</div>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-blue-500/10">
                    <div className="text-2xl font-bold text-blue-400">{dashboardStats.invoiceCount.sent}</div>
                    <div className="text-xs text-[var(--text-muted)]">Terkirim</div>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-green-500/10">
                    <div className="text-2xl font-bold text-green-400">{dashboardStats.invoiceCount.paid}</div>
                    <div className="text-xs text-[var(--text-muted)]">Dibayar</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Top Clients */}
            <div className="card-section">
              <div className="card-section-header">
                <h3 className="card-section-title">🏆 Top Clients</h3>
              </div>
              <div className="card-section-body">
                {dashboardStats.topClients.length === 0 ? (
                  <div className="text-center text-[var(--text-muted)] py-4">
                    <div className="text-3xl mb-2">📭</div>
                    <p className="text-sm">Belum ada data client</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {dashboardStats.topClients.map(([name, revenue], index) => (
                      <div key={name} className="flex items-center justify-between p-2 rounded-lg bg-[rgba(0,0,0,0.2)]">
                        <div className="flex items-center gap-3">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${index === 0 ? "bg-yellow-500/20 text-yellow-400" :
                            index === 1 ? "bg-gray-400/20 text-gray-300" :
                              index === 2 ? "bg-amber-700/20 text-amber-600" :
                                "bg-[var(--bg-card)] text-[var(--text-muted)]"
                            }`}>
                            {index + 1}
                          </span>
                          <span className="font-medium text-sm">{name}</span>
                        </div>
                        <span className="text-sm font-semibold text-emerald-400">{formatCurrency(revenue)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex gap-2">
              <button onClick={() => setActiveView("calculator")} className="flex-1 btn-primary py-3">
                🧮 Buat Invoice Baru
              </button>
              <button onClick={() => setActiveView("history")} className="flex-1 btn-secondary py-3">
                📚 Lihat Semua Invoice
              </button>
            </div>
          </div>
        )}

        {/* Invoice Preview */}
        {activeView === "invoice" && (
          <div>
            <div className="flex flex-wrap gap-2 mb-3 print:hidden">
              <button onClick={() => setActiveView("calculator")}
                className="px-3 py-1.5 rounded-lg glass-card hover:bg-[var(--bg-card-hover)] text-sm">← Kembali</button>
              <button onClick={exportToPDF}
                className="px-3 py-1.5 rounded-lg bg-[var(--primary-start)] text-white text-sm">🖨️ Save PDF</button>
              <button onClick={shareToWhatsApp}
                className="px-3 py-1.5 rounded-lg bg-green-600 text-white text-sm">📱 WhatsApp</button>
              <button onClick={printInvoice}
                className="px-3 py-1.5 rounded-lg glass-card hover:bg-[var(--bg-card-hover)] text-sm">🖨️ Print</button>
              <button onClick={() => saveInvoice("sent")}
                className="px-3 py-1.5 rounded-lg glass-card hover:bg-[var(--bg-card-hover)] text-sm">💾 Simpan</button>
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
            margin: 5mm;
          }
          html, body {
            background: white !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            margin: 0 !important;
            padding: 0 !important;
          }
          .print\\:hidden { display: none !important; }
        }
      `}</style>
    </div >
  );
}
