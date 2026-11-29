import React from 'react'
import { cn } from '@/lib/cn'

/**
 * Pricing card, rebuilt from the shadcn component.
 *
 * Same parts and same structure. The shadcn theme tokens (bg-card,
 * text-muted-foreground, border-border) are swapped for concrete colours,
 * because this project has no shadcn theme defined and those classes would
 * render as nothing.
 */

function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'relative w-full max-w-sm rounded-none bg-white',
        'border border-neutral-200 p-1.5',
        'shadow-[0_24px_60px_-28px_rgba(15,17,21,0.35)]',
        className
      )}
      {...props}
    />
  )
}

function Header({
  className,
  children,
  glassEffect = true,
  ...props
}: React.ComponentProps<'div'> & { glassEffect?: boolean }) {
  return (
    <div
      className={cn(
        'relative mb-4 rounded-none border border-neutral-200 bg-[#F4F6F7] p-5',
        className
      )}
      {...props}
    >
      {glassEffect && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-48 rounded-[inherit]"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.45) 40%, rgba(255,255,255,0) 100%)',
          }}
        />
      )}
      <div className="relative">{children}</div>
    </div>
  )
}

function Plan({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn('mb-7 flex items-center justify-between', className)}
      {...props}
    />
  )
}

function Description({ className, ...props }: React.ComponentProps<'p'>) {
  return <p className={cn('text-xs text-neutral-500', className)} {...props} />
}

function PlanName({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 text-sm font-medium text-neutral-600',
        className
      )}
      {...props}
    />
  )
}

function Badge({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      className={cn(
        'rounded-none border border-[#1B4965]/30 px-2 py-0.5 text-xs text-[#1B4965]',
        className
      )}
      {...props}
    />
  )
}

function Price({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div className={cn('mb-4 flex items-end gap-1.5', className)} {...props} />
  )
}

function MainPrice({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      className={cn(
        'pw-plain text-4xl font-extrabold tracking-tight text-neutral-900',
        className
      )}
      {...props}
    />
  )
}

function Period({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span className={cn('pb-1.5 text-sm text-neutral-500', className)} {...props} />
  )
}

function OriginalPrice({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      className={cn('ml-auto mr-1 text-lg text-neutral-400 line-through', className)}
      {...props}
    />
  )
}

function Body({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('space-y-5 p-4', className)} {...props} />
}

function List({ className, ...props }: React.ComponentProps<'ul'>) {
  return <ul className={cn('space-y-3', className)} {...props} />
}

function ListItem({ className, ...props }: React.ComponentProps<'li'>) {
  return (
    <li
      className={cn('flex items-start gap-3 text-sm text-neutral-600', className)}
      {...props}
    />
  )
}

function Separator({
  children = 'Upgrade to access',
  className,
  ...props
}: React.ComponentProps<'div'> & { children?: string }) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 text-xs uppercase tracking-[0.12em] text-neutral-400',
        className
      )}
      {...props}
    >
      <span className="h-px flex-1 bg-neutral-200" />
      <span className="shrink-0">{children}</span>
      <span className="h-px flex-1 bg-neutral-200" />
    </div>
  )
}

export {
  Card,
  Header,
  Description,
  Plan,
  PlanName,
  Badge,
  Price,
  MainPrice,
  Period,
  OriginalPrice,
  Body,
  List,
  ListItem,
  Separator,
}
