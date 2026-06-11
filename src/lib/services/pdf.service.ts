import { PDFDocument, rgb } from 'pdf-lib';

interface Placement {
  assetId: string;
  type: 'SIGNATURE' | 'STAMP';
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export async function embedAuthAssets(
  pdfUrl: string,
  signatureUrl: string,
  stampUrl: string | undefined,
  placements: Placement[]
): Promise<Uint8Array> {
  try {
    // Fetch the original PDF
    const pdfResponse = await fetch(pdfUrl);
    const pdfBytes = await pdfResponse.arrayBuffer();

    // Load the PDF
    const pdfDoc = await PDFDocument.load(pdfBytes);

    // Process each placement
    for (const placement of placements) {
      const assetUrl = placement.type === 'SIGNATURE' ? signatureUrl : stampUrl;
      if (!assetUrl) continue;

      // Fetch the asset image
      const imageResponse = await fetch(assetUrl);
      const imageBytes = await imageResponse.arrayBuffer();

      // Embed the image (assuming PNG)
      let image;
      try {
        image = await pdfDoc.embedPng(imageBytes);
      } catch {
        // If PNG fails, try JPEG
        image = await pdfDoc.embedJpg(imageBytes);
      }

      // Get the page
      const page = pdfDoc.getPage(placement.page - 1); // 0-indexed

      // Draw the image
      page.drawImage(image, {
        x: placement.x,
        y: page.getHeight() - placement.y - placement.height, // Convert from top-left to bottom-left origin
        width: placement.width,
        height: placement.height,
      });
    }

    // Add metadata
    pdfDoc.setTitle('Authenticated Document');
    pdfDoc.setAuthor('DocuFlow Authentication System');
    pdfDoc.setCreationDate(new Date());
    pdfDoc.setModificationDate(new Date());

    // Save the PDF
    const modifiedPdfBytes = await pdfDoc.save();
    return modifiedPdfBytes;
  } catch (error) {
    console.error('Error embedding auth assets:', error);
    throw new Error('Failed to embed authentication assets into PDF');
  }
}

export async function addQRCodeToPDF(pdfBytes: Uint8Array, qrCodeUrl: string): Promise<Uint8Array> {
  try {
    const pdfDoc = await PDFDocument.load(pdfBytes);

    // Fetch QR code image
    const qrResponse = await fetch(qrCodeUrl);
    const qrBytes = await qrResponse.arrayBuffer();
    const qrImage = await pdfDoc.embedPng(qrBytes);

    // Add QR code to the last page, bottom right
    const lastPage = pdfDoc.getPage(pdfDoc.getPageCount() - 1);
    const qrSize = 80;

    lastPage.drawImage(qrImage, {
      x: lastPage.getWidth() - qrSize - 20,
      y: 20,
      width: qrSize,
      height: qrSize,
    });

    // Add verification text
    lastPage.drawText('Scan to verify', {
      x: lastPage.getWidth() - qrSize - 20,
      y: 10,
      size: 8,
      color: rgb(0.3, 0.3, 0.3),
    });

    return await pdfDoc.save();
  } catch (error) {
    console.error('Error adding QR code to PDF:', error);
    throw new Error('Failed to add QR code to PDF');
  }
}
