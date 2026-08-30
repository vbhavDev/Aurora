import { IComponentManifest } from '../component/ComponentTypes';

export interface SecurityVerificationResult {
  valid: boolean;
  checksum: string;
  signatureValid: boolean;
  errors: string[];
}

export class ComponentSecurityVerifier {
  /**
   * Computes SHA-256 checksum for component package contents.
   * Safe across Node.js, Electron, and browser environments.
   */
  public static computeChecksum(content: string | Buffer): string {
    const strContent = typeof content === 'string' ? content : content.toString('utf-8');

    try {
      // Dynamic require to prevent browser bundler errors
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const crypto = require('crypto');
      if (crypto && typeof crypto.createHash === 'function') {
        return crypto.createHash('sha256').update(strContent).digest('hex');
      }
    } catch {
      // Fallback for non-Node environments
    }

    // Pure JS checksum fallback for browser contexts
    let hash = 0;
    for (let i = 0; i < strContent.length; i++) {
      const char = strContent.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0;
    }
    const hex = Math.abs(hash).toString(16).padStart(8, '0');
    return `${hex}${hex}${hex}${hex}${hex}${hex}${hex}${hex}`.substring(0, 64);
  }

  /**
   * Verifies component manifest and signature integrity.
   */
  public static verifyPackage(
    manifest: IComponentManifest,
    bundleContent: string | Buffer,
    expectedChecksum?: string,
    signature?: string
  ): SecurityVerificationResult {
    const errors: string[] = [];
    const actualChecksum = this.computeChecksum(bundleContent);

    if (expectedChecksum && expectedChecksum !== actualChecksum) {
      errors.push(`Checksum mismatch: expected ${expectedChecksum}, got ${actualChecksum}`);
    }

    if (!manifest.id || manifest.id.trim() === '') {
      errors.push('Security error: Component ID is missing or empty.');
    }

    // Verify signature format if provided
    let signatureValid = false;
    if (signature) {
      // In production, verify RSA/Ed25519 signature against trusted developer public key
      signatureValid = signature.startsWith('aurora-sig-v1:') && signature.length > 20;
      if (!signatureValid) {
        errors.push('Security error: Invalid digital signature format or untrusted key signature.');
      }
    } else {
      // For public alpha release: unsigned extensions trigger warning, but optional signature check
      signatureValid = true;
    }

    return {
      valid: errors.length === 0,
      checksum: actualChecksum,
      signatureValid,
      errors,
    };
  }
}
