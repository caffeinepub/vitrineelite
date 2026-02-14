import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Product {
    id: string;
    tag?: string;
    url: string;
    order: bigint;
    name: string;
    createdAt: Time;
    clickCount: bigint;
    image?: ExternalBlob;
    price?: bigint;
}
export type Time = bigint;
export interface Profile {
    bio: string;
    displayName: string;
    owner: Principal;
    instagram?: string;
    createdAt: Time;
    slug: string;
    whatsapp?: string;
    updatedAt: Time;
    youtube?: string;
    products: Array<Product>;
    totalClicks: bigint;
    avatar?: ExternalBlob;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addProduct(slug: string, name: string, url: string, image: ExternalBlob | null, price: bigint | null, tag: string | null): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createProfile(displayName: string, bio: string, slug: string, avatar: ExternalBlob | null, whatsapp: string | null, instagram: string | null, youtube: string | null): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getProfileBySlug(slug: string): Promise<Profile>;
    getStorefront(slug: string): Promise<{
        bio: string;
        social: {
            instagram?: string;
            whatsapp?: string;
            youtube?: string;
        };
        displayName: string;
        products: Array<Product>;
        avatar?: ExternalBlob;
    }>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    incrementProductClick(slug: string, productId: string): Promise<void>;
    incrementProfileClick(slug: string): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    removeProduct(slug: string, productId: string): Promise<void>;
    reorderProducts(slug: string, newOrder: Array<string>): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateProduct(slug: string, productId: string, name: string, url: string, image: ExternalBlob | null, price: bigint | null, tag: string | null): Promise<void>;
    updateProfile(slug: string, displayName: string, bio: string, avatar: ExternalBlob | null, whatsapp: string | null, instagram: string | null, youtube: string | null): Promise<void>;
}
