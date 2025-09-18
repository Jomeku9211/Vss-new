import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export class PDFGenerator {
  static async generateDispatchPDF(data: {
    orderId: string;
    clientDetails: any;
    products: any[];
    totalOriginalWeight: number;
    totalActualWeight: number;
    totalWeightDifference: number;
    dispatchDate: string;
    dispatchTime: string;
  }): Promise<string> {
    try {
      // Create a new PDF document
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([595.28, 841.89]); // A4 size
      const { width, height } = page.getSize();

      // Load fonts
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      // Colors
      const primaryColor = rgb(0.4, 0.4, 0.4);
      const secondaryColor = rgb(0.6, 0.6, 0.6);
      const accentColor = rgb(0.9, 0.4, 0.1);

      let yPosition = height - 50;

      // Header
      page.drawText('DISPATCH ORDER', {
        x: 50,
        y: yPosition,
        size: 24,
        font: boldFont,
        color: accentColor,
      });

      yPosition -= 40;

      // Order ID
      page.drawText(`Order ID: ${data.orderId}`, {
        x: 50,
        y: yPosition,
        size: 16,
        font: boldFont,
        color: primaryColor,
      });

      yPosition -= 30;

      // Dispatch Info
      page.drawText(`Dispatch Date: ${data.dispatchDate}`, {
        x: 50,
        y: yPosition,
        size: 12,
        font: font,
        color: secondaryColor,
      });

      page.drawText(`Dispatch Time: ${data.dispatchTime}`, {
        x: 300,
        y: yPosition,
        size: 12,
        font: font,
        color: secondaryColor,
      });

      yPosition -= 40;

      // Client Information
      page.drawText('CLIENT INFORMATION', {
        x: 50,
        y: yPosition,
        size: 14,
        font: boldFont,
        color: primaryColor,
      });

      yPosition -= 20;

      page.drawText(`Client Name: ${data.clientDetails.clientName}`, {
        x: 50,
        y: yPosition,
        size: 12,
        font: font,
        color: secondaryColor,
      });

      yPosition -= 15;

      page.drawText(`Firm Name: ${data.clientDetails.firmName}`, {
        x: 50,
        y: yPosition,
        size: 12,
        font: font,
        color: secondaryColor,
      });

      yPosition -= 15;

      page.drawText(`Email: ${data.clientDetails.email}`, {
        x: 50,
        y: yPosition,
        size: 12,
        font: font,
        color: secondaryColor,
      });

      yPosition -= 15;

      page.drawText(`Phone: ${data.clientDetails.phone}`, {
        x: 50,
        y: yPosition,
        size: 12,
        font: font,
        color: secondaryColor,
      });

      yPosition -= 15;

      page.drawText(`City: ${data.clientDetails.city}`, {
        x: 50,
        y: yPosition,
        size: 12,
        font: font,
        color: secondaryColor,
      });

      yPosition -= 15;

      page.drawText(`Delivery Date: ${data.clientDetails.deliveryDate}`, {
        x: 50,
        y: yPosition,
        size: 12,
        font: font,
        color: secondaryColor,
      });

      yPosition -= 40;

      // Products Section
      page.drawText('DISPATCHED PRODUCTS', {
        x: 50,
        y: yPosition,
        size: 14,
        font: boldFont,
        color: primaryColor,
      });

      yPosition -= 30;

      // Table Header
      const tableY = yPosition;
      const colWidths = [120, 80, 80, 80, 80];
      const colX = [50, 170, 250, 330, 410];

      // Draw table header background
      page.drawRectangle({
        x: 50,
        y: tableY - 20,
        width: 500,
        height: 20,
        color: rgb(0.9, 0.9, 0.9),
      });

      // Table headers
      const headers = ['Product', 'Original (kg)', 'Actual (kg)', 'Difference', 'Status'];
      headers.forEach((header, index) => {
        page.drawText(header, {
          x: colX[index] + 5,
          y: tableY - 15,
          size: 10,
          font: boldFont,
          color: primaryColor,
        });
      });

      yPosition -= 40;

      // Product rows
      data.products.forEach((product, index) => {
        if (yPosition < 100) {
          // Add new page if needed
          const newPage = pdfDoc.addPage([595.28, 841.89]);
          yPosition = newPage.getSize().height - 50;
        }

        const weightDifference = product.weightDifference || 0;
        const status = weightDifference > 0 ? 'Excess' : weightDifference < 0 ? 'Short' : 'Exact';

        // Draw row background
        if (index % 2 === 0) {
          page.drawRectangle({
            x: 50,
            y: yPosition - 15,
            width: 500,
            height: 20,
            color: rgb(0.98, 0.98, 0.98),
          });
        }

        // Product name
        page.drawText(`${product.category} - ${product.company}`, {
          x: colX[0] + 5,
          y: yPosition - 10,
          size: 9,
          font: font,
          color: secondaryColor,
        });

        // Original weight
        page.drawText(product.originalWeight.toFixed(2), {
          x: colX[1] + 5,
          y: yPosition - 10,
          size: 9,
          font: font,
          color: secondaryColor,
        });

        // Actual weight
        page.drawText(product.actualWeight.toFixed(2), {
          x: colX[2] + 5,
          y: yPosition - 10,
          size: 9,
          font: font,
          color: secondaryColor,
        });

        // Difference
        const diffColor = weightDifference > 0 ? rgb(0.8, 0.2, 0.2) : 
                         weightDifference < 0 ? rgb(0.2, 0.8, 0.2) : 
                         secondaryColor;
        page.drawText(weightDifference.toFixed(2), {
          x: colX[3] + 5,
          y: yPosition - 10,
          size: 9,
          font: font,
          color: diffColor,
        });

        // Status
        page.drawText(status, {
          x: colX[4] + 5,
          y: yPosition - 10,
          size: 9,
          font: font,
          color: diffColor,
        });

        yPosition -= 25;
      });

      yPosition -= 20;

      // Summary Section
      page.drawText('DISPATCH SUMMARY', {
        x: 50,
        y: yPosition,
        size: 14,
        font: boldFont,
        color: primaryColor,
      });

      yPosition -= 30;

      // Summary details
      page.drawText(`Total Original Weight: ${data.totalOriginalWeight.toFixed(2)} kg`, {
        x: 50,
        y: yPosition,
        size: 12,
        font: font,
        color: secondaryColor,
      });

      yPosition -= 20;

      page.drawText(`Total Actual Weight: ${data.totalActualWeight.toFixed(2)} kg`, {
        x: 50,
        y: yPosition,
        size: 12,
        font: font,
        color: secondaryColor,
      });

      yPosition -= 20;

      const totalDiffColor = data.totalWeightDifference > 0 ? rgb(0.8, 0.2, 0.2) : 
                            data.totalWeightDifference < 0 ? rgb(0.2, 0.8, 0.2) : 
                            secondaryColor;
      page.drawText(`Total Weight Difference: ${data.totalWeightDifference.toFixed(2)} kg`, {
        x: 50,
        y: yPosition,
        size: 12,
        font: font,
        color: totalDiffColor,
      });

      yPosition -= 40;

      // Disclaimer
      page.drawText('DISCLAIMER', {
        x: 50,
        y: yPosition,
        size: 12,
        font: boldFont,
        color: primaryColor,
      });

      yPosition -= 20;

      page.drawText('This order has been dispatched from our warehouse. We are no longer responsible for the products listed above.', {
        x: 50,
        y: yPosition,
        size: 10,
        font: font,
        color: secondaryColor,
      });

      yPosition -= 15;

      page.drawText('Please verify the products and weights upon receipt.', {
        x: 50,
        y: yPosition,
        size: 10,
        font: font,
        color: secondaryColor,
      });

      yPosition -= 30;

      // Footer
      page.drawText('Generated by VSS Order Management System', {
        x: 50,
        y: 30,
        size: 8,
        font: font,
        color: secondaryColor,
      });

      // Save the PDF
      const pdfBytes = await pdfDoc.save();
      
      // In a real app, you would save this to a file and return the path
      // For now, we'll return a mock path
      return `dispatch_${data.orderId}_${Date.now()}.pdf`;
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw new Error('Failed to generate dispatch PDF');
    }
  }
}
