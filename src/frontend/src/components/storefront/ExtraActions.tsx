import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Share2, MessageCircle, QrCode } from 'lucide-react';
import { SiInstagram, SiYoutube } from 'react-icons/si';
import { toast } from 'sonner';
import QrCodeModal from './QrCodeModal';

interface ExtraActionsProps {
  slug: string;
  social: {
    whatsapp?: string;
    instagram?: string;
    youtube?: string;
  };
}

export default function ExtraActions({ slug, social }: ExtraActionsProps) {
  const [showQrCode, setShowQrCode] = useState(false);

  const handleShare = async () => {
    const url = `${window.location.origin}/${slug}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Check out my products',
          url,
        });
      } catch (error) {
        // User cancelled or error occurred
      }
    } else {
      try {
        await navigator.clipboard.writeText(url);
        toast.success('Link copied to clipboard!');
      } catch (error) {
        toast.error('Failed to copy link');
      }
    }
  };

  const handleWhatsApp = () => {
    if (social.whatsapp) {
      const url = social.whatsapp.startsWith('http')
        ? social.whatsapp
        : `https://wa.me/${social.whatsapp.replace(/\D/g, '')}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleInstagram = () => {
    if (social.instagram) {
      const url = social.instagram.startsWith('http')
        ? social.instagram
        : `https://instagram.com/${social.instagram.replace('@', '')}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleYouTube = () => {
    if (social.youtube) {
      const url = social.youtube.startsWith('http') ? social.youtube : `https://youtube.com/${social.youtube}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <>
      <div className="mt-12 flex flex-wrap justify-center gap-3">
        {social.whatsapp && (
          <Button variant="outline" size="lg" onClick={handleWhatsApp} className="gap-2">
            <MessageCircle className="w-5 h-5" />
            WhatsApp
          </Button>
        )}
        {social.instagram && (
          <Button variant="outline" size="lg" onClick={handleInstagram} className="gap-2">
            <SiInstagram className="w-5 h-5" />
            Instagram
          </Button>
        )}
        {social.youtube && (
          <Button variant="outline" size="lg" onClick={handleYouTube} className="gap-2">
            <SiYoutube className="w-5 h-5" />
            YouTube
          </Button>
        )}
        <Button variant="outline" size="lg" onClick={handleShare} className="gap-2">
          <Share2 className="w-5 h-5" />
          Share
        </Button>
        <Button variant="outline" size="lg" onClick={() => setShowQrCode(true)} className="gap-2">
          <QrCode className="w-5 h-5" />
          QR Code
        </Button>
      </div>

      <QrCodeModal open={showQrCode} onOpenChange={setShowQrCode} slug={slug} />
    </>
  );
}
