import { cn } from 'cn'

function Skeleton({ className }) {
    return (
        <div className={cn('animate-pulse rounded-md bg-muted', className)} />
    )
}

function LoadingSkeleton({ rows = 3 }) {
    return (
        <div className="space-y-3">
            {Array.from({ length: rows }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
            ))}
        </div>
    )
}

export { Skeleton, LoadingSkeleton }
