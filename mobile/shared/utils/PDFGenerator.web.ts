// Web stub for PDF generation to avoid native/pdf-lib crashes in Expo Web
// Matches the interface used in native code paths.

export type DispatchPDFData = Record<string, any>;

export class PDFGenerator {
  static async generateDispatchPDF(_data: DispatchPDFData): Promise<void> {
    // No-op on web: we don't generate a binary PDF in web preview.
    // You can replace this with a web-friendly implementation later if needed.
    console.info('[web] Skipping PDF generation in web preview.');
  }
}


