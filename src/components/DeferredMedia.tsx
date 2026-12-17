import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ImgHTMLAttributes,
  type VideoHTMLAttributes,
} from "react";

const DEFAULT_ROOT_MARGIN = "200px 0px";

function useNearViewport<T extends HTMLElement>(rootMargin: string) {
  const ref = useRef<T>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (!("IntersectionObserver" in window)) {
      setShouldLoad(true);
      setIsNear(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setIsNear(entry.isIntersecting);
        if (entry.isIntersecting) setShouldLoad(true);
      },
      { rootMargin },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin]);

  return { ref, shouldLoad, isNear };
}

type DeferredImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  src: string;
  eager?: boolean;
  rootMargin?: string;
};

/** Loads the original image shortly before it is needed, without recompressing it. */
export function DeferredImage({
  src,
  eager = false,
  rootMargin = DEFAULT_ROOT_MARGIN,
  loading,
  decoding = "async",
  fetchPriority,
  ...props
}: DeferredImageProps) {
  const { ref, shouldLoad } = useNearViewport<HTMLImageElement>(rootMargin);
  const loadNow = eager || shouldLoad;

  return (
    <img
      {...props}
      ref={ref}
      src={loadNow ? src : undefined}
      loading={loading ?? (eager ? "eager" : "lazy")}
      decoding={decoding}
      fetchPriority={fetchPriority ?? (eager ? "high" : "low")}
    />
  );
}

type DeferredVideoProps = VideoHTMLAttributes<HTMLVideoElement> & {
  src: string;
  rootMargin?: string;
};

/** Defers video bytes and pauses off-screen playback while preserving the source file. */
export const DeferredVideo = forwardRef<HTMLVideoElement, DeferredVideoProps>(function DeferredVideo(
  {
    src,
    autoPlay = false,
    preload = "metadata",
    rootMargin = DEFAULT_ROOT_MARGIN,
    ...props
  },
  forwardedRef,
) {
  const { ref, shouldLoad, isNear } = useNearViewport<HTMLVideoElement>(rootMargin);
  useImperativeHandle(forwardedRef, () => ref.current as HTMLVideoElement);

  useEffect(() => {
    const video = ref.current;
    if (!video || !shouldLoad) return;

    if (!isNear) {
      video.pause();
      return;
    }

    if (autoPlay) {
      void video.play().catch(() => {
        // Browser autoplay policy or an interrupted load can reject playback.
      });
    }
  }, [autoPlay, isNear, ref, shouldLoad, src]);

  return (
    <video
      {...props}
      ref={ref}
      src={shouldLoad ? src : undefined}
      autoPlay={autoPlay && isNear}
      preload={shouldLoad ? preload : "none"}
    />
  );
});
