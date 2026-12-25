export type PortfolioPhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
  album: string;
  placeholder: boolean;
};

export const photos: PortfolioPhoto[] = [
  { src: "/images/photos/sample-1.webp", alt: "Sunlight filtering through a green forest", width: 900, height: 599, album: "Nature studies", placeholder: true },
  { src: "/images/photos/sample-2.webp", alt: "A rugged mountain peak beneath a pale sky", width: 900, height: 600, album: "Nature studies", placeholder: true },
  { src: "/images/photos/sample-3.webp", alt: "Mist drifting over a green mountain valley", width: 900, height: 536, album: "Nature studies", placeholder: true },
  { src: "/images/photos/sample-4.webp", alt: "An open landscape in soft natural light", width: 900, height: 600, album: "Nature studies", placeholder: true },
  { src: "/images/photos/sample-5.webp", alt: "A snowy mountain under a starry night sky", width: 900, height: 601, album: "Nature studies", placeholder: true },
  { src: "/images/photos/sample-6.webp", alt: "Wildlife among trees in a quiet woodland", width: 900, height: 1485, album: "Nature studies", placeholder: true },
];
