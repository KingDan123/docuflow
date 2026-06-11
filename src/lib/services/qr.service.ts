import QRCode from 'qrcode';

export async function generateVerificationQR(serialNumber: string, baseUrl: string): Promise<Buffer> {
  try {
    const verificationUrl = `${baseUrl}/verify/${serialNumber}`;
    
    const qrCodeBuffer = await QRCode.toBuffer(verificationUrl, {
      errorCorrectionLevel: 'H',
      type: 'png',
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });

    return qrCodeBuffer;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw new Error('Failed to generate QR code');
  }
}

export async function generateVerificationQRDataURL(serialNumber: string, baseUrl: string): Promise<string> {
  try {
    const verificationUrl = `${baseUrl}/verify/${serialNumber}`;
    
    const qrCodeDataURL = await QRCode.toDataURL(verificationUrl, {
      errorCorrectionLevel: 'H',
      width: 300,
      margin: 2,
    });

    return qrCodeDataURL;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw new Error('Failed to generate QR code');
  }
}
