import { jsPDF } from "jspdf";

export function generateOrderReceiptPDF({ order, payment }) {
  if (!order) return;

  const doc = new jsPDF();
  const orderCode = String(order._id || "").slice(-8).toUpperCase();

  doc.setFillColor(15, 118, 110);
  doc.rect(0, 0, 210, 34, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text("BechaKena.com", 16, 17);
  doc.setFontSize(10);
  doc.text("Official Payment Receipt & Order Invoice", 16, 25);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.text(`Invoice #: BK-${orderCode}`, 16, 48);
  doc.text(
    `Date: ${new Date(payment?.payment_date || order.createdAt).toLocaleDateString("en-US")}`,
    140,
    48
  );

  doc.setDrawColor(226, 232, 240);
  doc.line(16, 54, 194, 54);

  doc.setFontSize(11);
  doc.text("Buyer Information", 16, 65);
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(`Name: ${order.buyerName || "Buyer"}`, 16, 72);
  doc.text(`Email: ${order.buyerEmail || "—"}`, 16, 78);
  doc.text(`Shipping Address: ${order.shippingAddress || "—"}`, 16, 84, {
    maxWidth: 175,
  });

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text("Seller Information", 16, 102);
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Store / Seller: ${order.sellerBusinessName || order.sellerName || "Seller"}`,
    16,
    109
  );

  doc.setFillColor(241, 245, 249);
  doc.rect(16, 120, 178, 10, "F");
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.text("Item", 20, 127);
  doc.text("Condition", 120, 127);
  doc.text("Amount (BDT)", 160, 127);

  doc.text(
    String(order.listingSnapshot?.title || "Marketplace Listing").slice(0, 48),
    20,
    138
  );
  doc.text(String(order.listingSnapshot?.condition || "used"), 120, 138);
  doc.text(`BDT ${Math.round(Number(order.amount) || 0)}`, 160, 138);

  doc.line(16, 148, 194, 148);
  doc.setFontSize(12);
  doc.text(
    `Total Paid: BDT ${Math.round(Number(order.amount) || 0)}`,
    140,
    158
  );

  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(`Order Status: ${String(order.status || "").toUpperCase()}`, 16, 172);
  doc.text(
    `Payment Status: ${String(order.paymentStatus || "").toUpperCase()}`,
    16,
    178
  );
  if (payment?.transactionId) {
    doc.text(`Transaction Ref: ${payment.transactionId}`, 16, 184);
  }

  doc.setFontSize(9);
  doc.text(
    "Thank you for shopping safely on BechaKena.com — Community Buy & Sell Marketplace.",
    16,
    275
  );

  doc.save(`BechaKena-Receipt-${orderCode}.pdf`);
}
