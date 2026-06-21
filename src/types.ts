export interface LogoAsset {
  url: string;
  alt?: string;
  type?: "img" | "svg" | "favicon" | "apple-touch-icon" | "icon" | "logo";
  resolution?: {
    width: number;
    height: number;
    aspect_ratio: number;
  };
}

export interface ColorAsset {
  hex: string;
  usage?: "primary" | "secondary" | "accent" | "background" | "text";
}

export interface BackdropAsset {
  url: string;
  description?: string;
}

export type FontSource = "google-fonts" | "typekit" | "self-hosted" | "system";

export interface FontAsset {
  family: string;
  source: FontSource;
  weights?: number[];
  url?: string;
}

export interface HeadingStyle {
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: number;
}

export interface BodyStyle {
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: number;
}

export interface TypographyAsset {
  fonts: FontAsset[];
  styles: {
    h1?: HeadingStyle;
    h2?: HeadingStyle;
    body?: BodyStyle;
  };
}

export interface BrandExtractionResult {
  brandName: string;
  logos: LogoAsset[];
  colors: ColorAsset[];
  backdrops: BackdropAsset[];
  typography: TypographyAsset;
}

export interface ExtractionResponse {
  success: boolean;
  data?: BrandExtractionResult;
  error?: string;
  errorCode?: "ACCESS_BLOCKED" | "NOT_FOUND" | "SERVER_ERROR" | "NETWORK_ERROR" | "EMPTY_CONTENT";
}
