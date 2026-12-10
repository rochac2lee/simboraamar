import type { CSSProperties, ImgHTMLAttributes } from "react";
import { imagePositionStyle } from "@/lib/image-position";

type WeddingImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  objectPosition?: string | null;
};

export function WeddingImage({ objectPosition, style, className, ...props }: WeddingImageProps) {
  const positionStyle = imagePositionStyle(objectPosition);
  const mergedStyle: CSSProperties = { ...positionStyle, ...style };
  return <img {...props} className={className} style={mergedStyle} />;
}
