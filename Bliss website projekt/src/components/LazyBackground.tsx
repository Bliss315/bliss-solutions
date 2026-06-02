import { useState, useEffect, useRef, CSSProperties, ReactNode } from "react";

interface LazyBackgroundProps {
  src: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  opacityClassName?: string;
}

/**
 * A highly polished React component for lazy-loading background images with IntersectionObserver.
 * Especially well-suited for parallax background sections which can delay initial page loads.
 */
export default function LazyBackground({
  src,
  className = "",
  style = {},
  children,
  opacityClassName = "opacity-[0.12]",
}: LazyBackgroundProps) {
  const [isInView, setIsInView] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // If IntersectionObserver is not supported, fallback to immediate load
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect(); // Disconnect once it is loaded
          }
        });
      },
      { rootMargin: "300px" } // Preload 300px before the element enters the viewport
    );

    const currentRef = containerRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`${className} transition-opacity duration-1000 ${
        isInView ? opacityClassName : "opacity-0"
      }`}
      style={{
        ...style,
        backgroundImage: isInView ? `url('${src}')` : "none",
      }}
    >
      {children}
    </div>
  );
}
