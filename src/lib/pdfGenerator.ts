import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export interface OrderPDFData {
  orderId: string;
  orderDate: string;
  clientDetails: {
    clientName: string;
    firmName: string;
    email?: string;
    phone: string;
    address?: string;
    city: string;
    deliveryDate: string;
  };
  products: Array<{
    category: string;
    company: string;
    grade: string;
    color: string;
    coating: string;
    temper: string;
    guardFilm: string;
    thickness: string;
    width: string;
    length: string;
    pieces: string;
    totalWeight: number;
    rate: string;
    includeGST: boolean;
    totalAmount: number;
    totalAmountWithGST: number;
  }>;
  totalWeight: number;
  totalAmount: number;
  totalAmountWithGST: number;
  status: string;
}

export class PDFGenerator {
  /**
   * Render a DOM element (the Order Review page section) into an A4 PDF.
   * This preserves the exact typography and colors from the UI.
   */
  static async generateFromElementA4(element: HTMLElement, filename: string = 'Order.pdf'): Promise<void> {
    // Render with a higher scale for sharper text
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight,
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'portrait' });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 32; // 32pt (~11mm)
    const maxWidth = pageWidth - margin * 2;
    const maxHeight = pageHeight - margin * 2;

    // Compute scale to fit entire element on a single A4 page (as requested)
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const scale = Math.min(maxWidth / imgWidth, maxHeight / imgHeight);
    const renderWidth = imgWidth * scale;
    const renderHeight = imgHeight * scale;

    const x = (pageWidth - renderWidth) / 2;
    const y = (pageHeight - renderHeight) / 2;

    pdf.addImage(imgData, 'PNG', x, y, renderWidth, renderHeight, undefined, 'FAST');
    pdf.save(filename);
  }
  static generateOrderPDF(data: OrderPDFData): void {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);
    
    let yPosition = margin;
    
    // Header
    doc.setFillColor(25, 84, 166); // Brand blue
    doc.rect(0, 0, pageWidth, 36, 'F');

    // Company Title
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('VSS STEEL TRADING', margin, 22);

    // Order ID and Date in header
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    const headerRight = [`Order # ${data.orderId}`, `Date: ${data.orderDate}`];
    headerRight.forEach((t, i) => {
      const textWidth = doc.getTextWidth(t);
      doc.text(t, pageWidth - margin - textWidth, 16 + i * 8);
    });
    
    yPosition = 50;
    
    // Order Details Section
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Order Details', margin, yPosition);
    yPosition += 15;
    
    // Order Info Table
    const orderInfo = [
      ['Order ID', data.orderId],
      ['Order Date', data.orderDate],
      ['Status', data.status.toUpperCase()],
      ['Total Weight', `${data.totalWeight.toFixed(2)} kg`],
      ['Subtotal', PDFGenerator.formatINR(data.totalAmount)],
      ['GST (18%)', PDFGenerator.formatINR(data.totalAmountWithGST - data.totalAmount)],
      ['Total Amount', PDFGenerator.formatINR(data.totalAmountWithGST)]
    ];

    this.drawTable(doc, orderInfo, margin, yPosition, contentWidth);
    yPosition += 90;
    
    // Client Details Section
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Client Information', margin, yPosition);
    yPosition += 15;
    
    const clientInfo = [
      ['Client Name', data.clientDetails.clientName],
      ['Firm Name', data.clientDetails.firmName],
      ['Phone', data.clientDetails.phone],
      ['Email', data.clientDetails.email || 'N/A'],
      ['City', data.clientDetails.city],
      ['Address', data.clientDetails.address || 'N/A'],
      ['Delivery Date', data.clientDetails.deliveryDate]
    ];
    
    this.drawTable(doc, clientInfo, margin, yPosition, contentWidth);
    yPosition += 95;
    
    // Products Section
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Product Details', margin, yPosition);
    yPosition += 15;
    
    // Products table with borders and alignment
    const colXs = [margin, margin + 60, margin + 120, margin + 150, margin + 175];
    const colWs = [60, 60, 30, 25, contentWidth - (colXs[4] - margin)];

    // Header row
    doc.setFillColor(245, 247, 250);
    doc.rect(margin, yPosition - 8, contentWidth, 12, 'F');
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('Product', colXs[0] + 2, yPosition);
    doc.text('Specs', colXs[1] + 2, yPosition);
    doc.text('Weight', colXs[2] + 2, yPosition);
    doc.text('Rate', colXs[3] + 2, yPosition);
    doc.text('Amount', colXs[4] + 2, yPosition);
    yPosition += 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);

    data.products.forEach((p) => {
      // Page break handling
      if (yPosition + 14 > pageHeight - margin) {
        doc.addPage();
        yPosition = margin;
      }

      // Row background (zebra)
      doc.setFillColor(255, 255, 255);
      doc.rect(margin, yPosition - 6, contentWidth, 12, 'F');

      const prod = `${p.category} - ${p.company}`;
      const specs = `${p.grade} | ${p.color} | ${p.coating}`;
      const dims = `${p.thickness}mm × ${p.width}mm × ${p.length}mm (${p.pieces} pcs)`;
      const weight = `${p.totalWeight.toFixed(2)} kg`;
      const rate = `${PDFGenerator.formatINR(parseFloat(p.rate || '0')).replace('₹', '₹ ')} / kg`;
      const amount = p.includeGST ? p.totalAmountWithGST : p.totalAmount;

      // Draw text with basic wrapping for specs/dims
      doc.text(prod, colXs[0] + 2, yPosition);
      doc.text(specs, colXs[1] + 2, yPosition - 2);
      doc.text(dims, colXs[1] + 2, yPosition + 3);

      // Right aligned numeric columns
      const weightW = doc.getTextWidth(weight);
      doc.text(weight, colXs[2] + colWs[2] - 2 - weightW, yPosition);

      const rateW = doc.getTextWidth(rate);
      doc.text(rate, colXs[3] + colWs[3] - 2 - rateW, yPosition);

      const amtTxt = `${PDFGenerator.formatINR(amount)}${p.includeGST ? ' (GST)' : ''}`;
      const amtW = doc.getTextWidth(amtTxt);
      doc.text(amtTxt, colXs[4] + colWs[4] - 2 - amtW, yPosition);

      // Row bottom divider
      doc.setDrawColor(235, 235, 235);
      doc.line(margin, yPosition + 4, margin + contentWidth, yPosition + 4);

      yPosition += 12;
    });
    
    yPosition += 10;
    
    // Summary Section
    if (yPosition + 50 > pageHeight - margin) {
      doc.addPage();
      yPosition = margin;
    }
    
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Order Summary', margin, yPosition);
    yPosition += 15;
    
    const summaryInfo = [
      ['Total Products', data.products.length.toString()],
      ['Total Weight', `${data.totalWeight.toFixed(2)} kg`],
      ['Subtotal', PDFGenerator.formatINR(data.totalAmount)],
      ['GST (18%)', PDFGenerator.formatINR(data.totalAmountWithGST - data.totalAmount)],
      ['Total Amount', PDFGenerator.formatINR(data.totalAmountWithGST)]
    ];
    
    this.drawTable(doc, summaryInfo, margin, yPosition, contentWidth);
    yPosition += 70;

    // Signatures / Terms
    if (yPosition + 35 > pageHeight - margin) {
      doc.addPage();
      yPosition = margin;
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('Terms: Goods once sold will not be taken back. All disputes subject to jurisdiction.', margin, yPosition);
    yPosition += 18;

    // Signature lines
    doc.setDrawColor(180, 180, 180);
    doc.line(margin, yPosition, margin + 60, yPosition);
    doc.line(pageWidth - margin - 60, yPosition, pageWidth - margin, yPosition);
    doc.setFontSize(10);
    doc.text('Authorized Signatory', margin, yPosition + 6);
    doc.text('Customer Signature', pageWidth - margin - 60, yPosition + 6);

    // Footer
    const footerY = pageHeight - 18;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(128, 128, 128);
    doc.text('Generated by VSS Order Management System', margin, footerY);
    const genTxt = `Generated on: ${new Date().toLocaleString()}`;
    const genW = doc.getTextWidth(genTxt);
    doc.text(genTxt, pageWidth - margin - genW, footerY);
    
    // Save the PDF
    doc.save(`Order_${data.orderId}_${new Date().toISOString().split('T')[0]}.pdf`);
  }
  
  private static drawTable(doc: jsPDF, data: string[][], x: number, y: number, width: number): void {
    const rowHeight = 12;
    const colWidth = width / 2;
    
    data.forEach((row, index) => {
      const currentY = y + (index * rowHeight);
      
      // Alternate row colors
      if (index % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(x, currentY - 8, width, rowHeight, 'F');
      }
      
      // Labels
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(75, 85, 99);
      doc.text(row[0] + ':', x + 5, currentY);
      
      // Values
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
      doc.text(row[1], x + colWidth, currentY);
    });
  }

  private static formatINR(amount: number): string {
    try {
      return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(amount || 0);
    } catch {
      // Fallback
      return `₹${(amount || 0).toFixed(2)}`;
    }
  }
}
