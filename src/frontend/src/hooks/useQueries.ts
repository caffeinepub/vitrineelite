import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Product, Profile, UserProfile } from '../backend';
import { ExternalBlob } from '../backend';

export function useGetStorefront(slug: string) {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['storefront', slug],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getStorefront(slug);
    },
    enabled: !!actor && !isFetching && !!slug,
    retry: false,
  });
}

export function useGetProfileBySlug(slug: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Profile>({
    queryKey: ['profile', slug],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getProfileBySlug(slug);
    },
    enabled: !!actor && !isFetching && !!slug,
    retry: false,
  });
}

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useCreateProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      displayName: string;
      bio: string;
      slug: string;
      avatar: ExternalBlob | null;
      whatsapp: string | null;
      instagram: string | null;
      youtube: string | null;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createProfile(
        data.displayName,
        data.bio,
        data.slug,
        data.avatar,
        data.whatsapp,
        data.instagram,
        data.youtube
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['storefront'] });
    },
  });
}

export function useUpdateProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      slug: string;
      displayName: string;
      bio: string;
      avatar: ExternalBlob | null;
      whatsapp: string | null;
      instagram: string | null;
      youtube: string | null;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateProfile(
        data.slug,
        data.displayName,
        data.bio,
        data.avatar,
        data.whatsapp,
        data.instagram,
        data.youtube
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['profile', variables.slug] });
      queryClient.invalidateQueries({ queryKey: ['storefront', variables.slug] });
    },
  });
}

export function useAddProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      slug: string;
      name: string;
      url: string;
      image: ExternalBlob | null;
      price: bigint | null;
      tag: string | null;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addProduct(data.slug, data.name, data.url, data.image, data.price, data.tag);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['profile', variables.slug] });
      queryClient.invalidateQueries({ queryKey: ['storefront', variables.slug] });
    },
  });
}

export function useUpdateProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      slug: string;
      productId: string;
      name: string;
      url: string;
      image: ExternalBlob | null;
      price: bigint | null;
      tag: string | null;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateProduct(
        data.slug,
        data.productId,
        data.name,
        data.url,
        data.image,
        data.price,
        data.tag
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['profile', variables.slug] });
      queryClient.invalidateQueries({ queryKey: ['storefront', variables.slug] });
    },
  });
}

export function useRemoveProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { slug: string; productId: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.removeProduct(data.slug, data.productId);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['profile', variables.slug] });
      queryClient.invalidateQueries({ queryKey: ['storefront', variables.slug] });
    },
  });
}

export function useReorderProducts() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { slug: string; newOrder: string[] }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.reorderProducts(data.slug, data.newOrder);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['profile', variables.slug] });
      queryClient.invalidateQueries({ queryKey: ['storefront', variables.slug] });
    },
  });
}

export function useIncrementProductClick() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (data: { slug: string; productId: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.incrementProductClick(data.slug, data.productId);
    },
  });
}

export function useIncrementProfileClick() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (slug: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.incrementProfileClick(slug);
    },
  });
}
