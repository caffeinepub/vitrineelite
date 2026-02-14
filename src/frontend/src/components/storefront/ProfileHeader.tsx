import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ExternalBlob } from '../../backend';
import { User } from 'lucide-react';

interface ProfileHeaderProps {
  displayName: string;
  bio: string;
  avatar?: ExternalBlob;
}

export default function ProfileHeader({ displayName, bio, avatar }: ProfileHeaderProps) {
  const avatarUrl = avatar
    ? avatar.getDirectURL()
    : '/assets/generated/placeholder-avatar.dim_512x512.png';

  return (
    <div className="text-center">
      <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary/20 shadow-lg shadow-primary/20">
        <AvatarImage src={avatarUrl} alt={displayName} />
        <AvatarFallback className="bg-accent text-accent-foreground">
          <User className="w-12 h-12" />
        </AvatarFallback>
      </Avatar>
      <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-primary to-chart-1 bg-clip-text text-transparent">
        {displayName}
      </h1>
      <p className="text-muted-foreground text-lg max-w-md mx-auto">{bio}</p>
    </div>
  );
}
