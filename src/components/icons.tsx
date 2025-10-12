import type { SVGProps } from "react";

export function AnugerahIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            {...props}
        >
            <path d="M12 2a10 10 0 0 0-9.94 9.55c.09 5.52 4.53 9.94 10 9.94s9.91-4.42 10-9.94A10 10 0 0 0 12 2z" />
            <path d="M12 12a5 5 0 0 0-5 5" />
            <path d="M12 8a.5.5 0 0 1 .5.5v2.5a.5.5 0 0 1-1 0V8.5A.5.5 0 0 1 12 8z" />
            <path d="M12 12a5 5 0 0 1 5 5" />
        </svg>
    );
}
