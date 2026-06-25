export function randomDelay(): Promise<void> {
    const delayMs = Math.floor(Math.random() * 10_000);

    return new Promise<void>((resolve) => {
        setTimeout(resolve, delayMs);
    });
}

export function getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
        return error.message;
    }

    return 'Unknown error';
}

export function isValidUrl(value: string): boolean {
    try {
        const url = new URL(value);

        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
}
