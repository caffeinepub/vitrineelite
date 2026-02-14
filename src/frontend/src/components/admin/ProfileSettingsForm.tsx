import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetProfileBySlug, useCreateProfile, useUpdateProfile } from '../../hooks/useQueries';
import { ExternalBlob } from '../../backend';
import { Loader2, Upload, User } from 'lucide-react';
import { toast } from 'sonner';
import OwnerOnboardingCard from './OwnerOnboardingCard';

export default function ProfileSettingsForm() {
  const { identity } = useInternetIdentity();
  const [slug, setSlug] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  const { data: profile, isLoading, refetch } = useGetProfileBySlug(slug);
  const createProfile = useCreateProfile();
  const updateProfile = useUpdateProfile();

  const [formData, setFormData] = useState({
    displayName: '',
    bio: '',
    slug: '',
    whatsapp: '',
    instagram: '',
    youtube: '',
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>('');

  useEffect(() => {
    if (profile) {
      setFormData({
        displayName: profile.displayName,
        bio: profile.bio,
        slug: profile.slug,
        whatsapp: profile.whatsapp || '',
        instagram: profile.instagram || '',
        youtube: profile.youtube || '',
      });
      if (profile.avatar) {
        setAvatarPreview(profile.avatar.getDirectURL());
      }
    }
  }, [profile]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSearchProfile = async () => {
    if (!slug.trim()) {
      toast.error('Please enter a slug to search');
      return;
    }
    setHasSearched(true);
    await refetch();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.displayName.trim() || !formData.bio.trim() || !formData.slug.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      let avatarBlob: ExternalBlob | null = null;

      if (avatarFile) {
        const arrayBuffer = await avatarFile.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        avatarBlob = ExternalBlob.fromBytes(uint8Array);
      } else if (profile?.avatar) {
        avatarBlob = profile.avatar;
      }

      if (profile) {
        await updateProfile.mutateAsync({
          slug: formData.slug,
          displayName: formData.displayName,
          bio: formData.bio,
          avatar: avatarBlob,
          whatsapp: formData.whatsapp || null,
          instagram: formData.instagram || null,
          youtube: formData.youtube || null,
        });
        toast.success('Profile updated successfully!');
      } else {
        await createProfile.mutateAsync({
          displayName: formData.displayName,
          bio: formData.bio,
          slug: formData.slug,
          avatar: avatarBlob,
          whatsapp: formData.whatsapp || null,
          instagram: formData.instagram || null,
          youtube: formData.youtube || null,
        });
        toast.success('Profile created successfully!');
        setHasSearched(false);
        setSlug(formData.slug);
        await refetch();
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to save profile');
    }
  };

  if (!hasSearched) {
    return (
      <>
        <OwnerOnboardingCard onSlugSet={(newSlug) => {
          setSlug(newSlug);
          setFormData({ ...formData, slug: newSlug });
        }} />
        
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Load Existing Profile</CardTitle>
            <CardDescription>Enter your slug to load and edit your profile</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                placeholder="your-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
              />
              <Button onClick={handleSearchProfile} disabled={isLoading}>
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Load'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{profile ? 'Edit Profile' : 'Create Profile'}</CardTitle>
        <CardDescription>
          {profile ? 'Update your storefront information' : 'Set up your Link-in-Bio storefront'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex items-center gap-6">
            <Avatar className="w-24 h-24 border-4 border-primary/20">
              <AvatarImage src={avatarPreview || '/assets/generated/placeholder-avatar.dim_512x512.png'} />
              <AvatarFallback>
                <User className="w-12 h-12" />
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <Label htmlFor="avatar" className="cursor-pointer">
                <div className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                  <Upload className="w-4 h-4" />
                  Upload Avatar
                </div>
              </Label>
              <Input
                id="avatar"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>
          </div>

          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="displayName">Display Name *</Label>
              <Input
                id="displayName"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                placeholder="Your Name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Bio *</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Tell people about yourself..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Slug * (your custom URL)</Label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">{window.location.origin}/</span>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''),
                    })
                  }
                  placeholder="your-slug"
                  disabled={!!profile}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="whatsapp">WhatsApp (phone or wa.me link)</Label>
              <Input
                id="whatsapp"
                value={formData.whatsapp}
                onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                placeholder="+1234567890 or https://wa.me/1234567890"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="instagram">Instagram</Label>
              <Input
                id="instagram"
                value={formData.instagram}
                onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                placeholder="@username or https://instagram.com/username"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="youtube">YouTube</Label>
              <Input
                id="youtube"
                value={formData.youtube}
                onChange={(e) => setFormData({ ...formData, youtube: e.target.value })}
                placeholder="Channel URL"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              type="submit"
              disabled={createProfile.isPending || updateProfile.isPending}
              className="flex-1"
            >
              {createProfile.isPending || updateProfile.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : profile ? (
                'Update Profile'
              ) : (
                'Create Profile'
              )}
            </Button>
            {profile && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setHasSearched(false);
                  setSlug('');
                }}
              >
                Back
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
