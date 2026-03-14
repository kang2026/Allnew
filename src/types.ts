export interface SocialLink {
  id: string;
  platform: string;
  url: string;
}

export interface UpdateItem {
  id: string;
  category: string;
  title: string;
  date: string;
  readTime: string;
  imageUrl: string;
  url: string;
}

export interface ProfileData {
  name: string;
  title: string;
  bio: string;
  profileImageUrl: string;
  socialLinks: SocialLink[];
  updates: UpdateItem[];
}
