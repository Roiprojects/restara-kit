import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download, FileSpreadsheet, FileText } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import JSZip from "jszip";
import { useToast } from "@/hooks/use-toast";

interface Order {
  id: string;
  order_number: string;
  created_at: string;
  gst_company_name: string;
  gst_number: string;
  subtotal: number;
  gst_amount: number;
  total_amount: number;
  is_gst_invoice: boolean;
  shipping_address: any;
  billing_address: any;
}

const GSTExport = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [filterType, setFilterType] = useState("all");
  const { toast } = useToast();

  useEffect(() => {
    loadOrders();
  }, [startDate, endDate, filterType]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (startDate) {
        query = query.gte("created_at", startDate);
      }
      if (endDate) {
        query = query.lte("created_at", endDate);
      }
      if (filterType === "gst") {
        query = query.eq("is_gst_invoice", true);
      } else if (filterType === "non-gst") {
        query = query.eq("is_gst_invoice", false);
      }

      const { data, error } = await query;
      if (error) throw error;
      setOrders(data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = () => {
    const headers = [
      "Order Number",
      "Date",
      "Company Name",
      "GSTIN",
      "Subtotal",
      "GST Amount",
      "Total Amount",
      "Invoice Type",
    ];

    const escapeCsvCell = (value: string | number) => {
      const str = String(value ?? "");
      if (/[",\r\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = orders.map((order) => [
      order.order_number,
      new Date(order.created_at).toLocaleDateString(),
      order.gst_company_name || "N/A",
      order.gst_number || "N/A",
      order.subtotal || 0,
      order.gst_amount || 0,
      order.total_amount,
      order.is_gst_invoice ? "GST" : "Regular",
    ]);

    const csvContent =
      "\uFEFF" +
      [headers, ...rows]
        .map((row) => row.map(escapeCsvCell).join(","))
        .join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `orders_${filterType}_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Export Successful",
      description: "Excel-compatible CSV file downloaded successfully",
    });
  };

  const generateGSTInvoicePDF = (order: Order) => {
    const doc = new jsPDF();

    // Header
    doc.setFontSize(20);
    doc.text("RESTARA MATTRESS", 105, 20, { align: "center" });
    doc.setFontSize(12);
    doc.text("Tax Invoice", 105, 30, { align: "center" });

    // Seller Details
    doc.setFontSize(10);
    doc.text("Seller Details:", 20, 45);
    doc.text("Restara Mattress Pvt Ltd", 20, 52);
    doc.text("Factory Address: Bangalore, Karnataka", 20, 59);
    doc.text("GSTIN: [Your GSTIN]", 20, 66);

    // Invoice Details
    doc.text(`Invoice No: ${order.order_number}`, 120, 45);
    doc.text(`Date: ${new Date(order.created_at).toLocaleDateString()}`, 120, 52);

    // Buyer Details
    doc.text("Buyer Details:", 20, 80);
    if (order.is_gst_invoice) {
      doc.text(`Company: ${order.gst_company_name}`, 20, 87);
      doc.text(`GSTIN: ${order.gst_number}`, 20, 94);
    }
    const addr = order.billing_address;
    doc.text(`Address: ${addr.addressLine1}, ${addr.city}, ${addr.state} - ${addr.pincode}`, 20, 101);

    // Table
    autoTable(doc, {
      startY: 115,
      head: [["Description", "HSN Code", "Qty", "Rate", "Taxable Amount", "CGST 9%", "SGST 9%", "Total"]],
      body: [
        [
          "Mattress",
          "9404",
          "1",
          order.subtotal || order.total_amount,
          order.subtotal || order.total_amount,
          ((order.gst_amount || 0) / 2).toFixed(2),
          ((order.gst_amount || 0) / 2).toFixed(2),
          order.total_amount,
        ],
      ],
    });

    // Total
    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.text(`Total Amount: ₹${order.total_amount}`, 20, finalY);

    return doc;
  };

  const exportBulkPDF = async () => {
    const zip = new JSZip();

    orders.forEach((order) => {
      if (order.is_gst_invoice) {
        const doc = generateGSTInvoicePDF(order);
        const pdfBlob = doc.output("blob");
        zip.file(`${order.order_number}.pdf`, pdfBlob);
      }
    });

    const content = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(content);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gst_invoices_${new Date().toISOString().split('T')[0]}.zip`;
    a.click();

    toast({
      title: "Export Successful",
      description: "PDF invoices downloaded as ZIP",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">GST Orders Export</h1>
        <p className="text-muted-foreground">Export orders with GST details</p>
      </div>

      <Card className="p-6">
        <div className="grid md:grid-cols-4 gap-4 mb-6">
          <div className="space-y-2">
            <Label>Start Date</Label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>End Date</Label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Filter Type</Label>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Orders</SelectItem>
                <SelectItem value="gst">GST Invoices Only</SelectItem>
                <SelectItem value="non-gst">Regular Orders Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Actions</Label>
            <div className="flex gap-2">
              <Button onClick={exportToExcel} disabled={loading}>
                <FileSpreadsheet className="mr-2 h-4 w-4" />
                Excel
              </Button>
              <Button onClick={exportBulkPDF} disabled={loading}>
                <FileText className="mr-2 h-4 w-4" />
                PDF Zip
              </Button>
            </div>
          </div>
        </div>

        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order No</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>GSTIN</TableHead>
                <TableHead>Subtotal</TableHead>
                <TableHead>GST</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Type</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.order_number}</TableCell>
                  <TableCell>{new Date(order.created_at).toLocaleDateString()}</TableCell>
                  <TableCell>{order.gst_company_name || "-"}</TableCell>
                  <TableCell>{order.gst_number || "-"}</TableCell>
                  <TableCell>₹{(order.subtotal || 0).toLocaleString()}</TableCell>
                  <TableCell>₹{(order.gst_amount || 0).toLocaleString()}</TableCell>
                  <TableCell>₹{order.total_amount.toLocaleString()}</TableCell>
                  <TableCell>
                    {order.is_gst_invoice ? "GST" : "Regular"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
};

export default GSTExport;
