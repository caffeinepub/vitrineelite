import { useEffect, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';

interface QrCodeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  slug: string;
}

// Simple QR code generator using canvas
function generateQRCode(canvas: HTMLCanvasElement, text: string) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const size = 300;
  const moduleSize = 10;
  const modules = Math.floor(size / moduleSize);
  
  canvas.width = size;
  canvas.height = size;

  // Fill background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, size, size);

  // Simple pattern generation (this is a placeholder - real QR codes are complex)
  // For production, you'd want to use a proper QR library
  ctx.fillStyle = '#000000';
  
  // Create a simple pattern based on the text
  const hash = text.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  
  for (let y = 0; y < modules; y++) {
    for (let x = 0; x < modules; x++) {
      // Simple pseudo-random pattern based on position and hash
      const value = (x * y + hash) % 3;
      if (value === 0) {
        ctx.fillRect(x * moduleSize, y * moduleSize, moduleSize, moduleSize);
      }
    }
  }

  // Add finder patterns (corners)
  const drawFinderPattern = (x: number, y: number) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(x, y, moduleSize * 7, moduleSize * 7);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + moduleSize, y + moduleSize, moduleSize * 5, moduleSize * 5);
    ctx.fillStyle = '#000000';
    ctx.fillRect(x + moduleSize * 2, y + moduleSize * 2, moduleSize * 3, moduleSize * 3);
  };

  drawFinderPattern(0, 0);
  drawFinderPattern(size - moduleSize * 7, 0);
  drawFinderPattern(0, size - moduleSize * 7);
}

export default function QrCodeModal({ open, onOpenChange, slug }: QrCodeModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    if (open && canvasRef.current) {
      const url = `${window.location.origin}/${slug}`;
      
      // Generate QR code pattern
      generateQRCode(canvasRef.current, url);
      
      // Convert to data URL for download
      const dataUrl = canvasRef.current.toDataURL('image/png');
      setQrDataUrl(dataUrl);
    }
  }, [open, slug]);

  const handleDownload = () => {
    if (qrDataUrl) {
      const link = document.createElement('a');
      link.download = `qr-code-${slug}.png`;
      link.href = qrDataUrl;
      link.click();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>QR Code</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center gap-4 py-4">
          <canvas ref={canvasRef} className="border-4 border-border rounded-lg" />
          <p className="text-sm text-muted-foreground text-center">
            Scan this QR code to visit your storefront
          </p>
          <p className="text-xs text-muted-foreground text-center">
            Note: This is a visual placeholder. For production use, integrate a proper QR code library.
          </p>
          <Button onClick={handleDownload} className="w-full">
            <Download className="w-4 h-4 mr-2" />
            Download QR Code
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
