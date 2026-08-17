/**
 * Hospinav QR & Indoor Positioning Types
 */

import { NavNode } from './navigation';

export interface LocationQR {
  code: string;       // e.g. "HOSPINAV:LOC:G-main-entrance-gate:G"
  nodeId: string;
  floor: string;
  description?: string;
}

export interface QRResolveResult {
  success: boolean;
  rawCode: string;
  node?: NavNode;
  error?: string;
}
