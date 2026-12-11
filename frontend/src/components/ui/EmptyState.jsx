import { cn } from 'cn'

function EmptyState({ icon: Icon, title, description, action, className }) {
    return (
        <div className={cn(
            'flex flex-col items-center justify-center rounded-xl border border-dashed bg-muted/30 py-14 px-6 text-center',
            className
        )}>
            {Icon && (
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <Icon className="size-6" />
                </span>
            )}
            <p className="text-sm font-medium text-foreground">{title}</p>
            {description && (
                <p className="mt-1 text-xs text-muted-foreground max-w-xs">{description}</p>
            )}
            {action && <div className="mt-4">{action}</div>}
        </div>
    )
}

export default EmptyState
