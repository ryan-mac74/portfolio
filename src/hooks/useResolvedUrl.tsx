import { useEffect, useState } from 'react';
import { ProjectLinkProps } from '@/components/ProjectsSection';

const REACHABILITY_TIMEOUT_MS = 5000; // in ms

// Check if a URL is reachable by making a fetch request with a timeout
const isReachable = async (url: string): Promise<boolean> => {
    const controller = new AbortController();
    const timer = setTimeout(
        () => controller.abort(), REACHABILITY_TIMEOUT_MS
    );

    try {
        await fetch(url, {
            mode: 'no-cors',
            cache: 'no-store',
            signal: controller.signal
        });
        return true;
    } catch {
        return false;
    } finally {
        clearTimeout(timer);
    }
};

// Resolve URL if reachable, else return fallback URL if provided
export const useResolvedUrl = (
    { url, fallbackUrl }: ProjectLinkProps
): string => {
    const [resolved, setResolved] = useState(url);

    useEffect(() => {
        if (!fallbackUrl) {
            return;
        }

        let cancelled = false;
        isReachable(url).then((ok) => {
            if (!cancelled) {
                setResolved(ok ? url : fallbackUrl);
            }
        });

        return () => {
            cancelled = true;
        };
    }, [url, fallbackUrl]);

    return resolved;
};
