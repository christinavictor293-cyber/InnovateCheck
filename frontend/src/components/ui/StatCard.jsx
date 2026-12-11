import { cn } from 'cn'

function StatCard({ title, value, icon: Icon, description, accent = false }) {
    return (
        <div className={cn(
            'rounded-xl border bg-card p-5 flex flex-col gap-3 shadow-sm transition-shadow hover:shadow-md',
            accent && 'border-primary/20 bg-primary/5'
        )}>
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">{title}</p>
                {Icon && (
                    <span className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-lg',
                        accent ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                    )}>
                        <Icon className="size-4" />
                    </span>
                )}
            </div>
            <p className={cn(
                'text-3xl font-bold tracking-tight',
                accent ? 'text-primary' : 'text-foreground'
            )}>
                {value}
            </p>
            {description && (
                <p className="text-xs text-muted-foreground">{description}</p>
            )}
        </div>
    )
}

export default StatCard
