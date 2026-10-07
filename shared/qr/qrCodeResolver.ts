import { IMapRepository } from '../../database/data/repositories/IMapRepository';
import { QRResolveResult } from '../types/qr';

export class QRCodeResolver {
  private mapRepo: IMapRepository;

  constructor(mapRepo: IMapRepository) {
    this.mapRepo = mapRepo;
  }

  public async resolveQRCode(qrCode: string): Promise<QRResolveResult> {
    const text = qrCode.trim();
    if (!text) {
      return { success: false, rawCode: qrCode, error: 'Empty QR code provided.' };
    }

    let nodeId = text;
    // Format: HOSPINAV:LOC:{NODE_ID}:{FLOOR}
    if (text.startsWith('HOSPINAV:LOC:')) {
      const parts = text.split(':');
      if (parts.length >= 3 && parts[2]) {
        nodeId = parts[2];
      }
    }

    const node = await this.mapRepo.getNodeById(nodeId);
    if (!node) {
      return {
        success: false,
        rawCode: qrCode,
        error: `QR code scanned does not correspond to a valid hospital navigation node (${nodeId}).`
      };
    }

    return {
      success: true,
      rawCode: qrCode,
      node
    };
  }
}
