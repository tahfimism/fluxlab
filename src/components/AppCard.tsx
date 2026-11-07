import * as React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { cn } from '@/lib/utils';

export function AppCard({ className, children, ...props }: React.ComponentProps<typeof Card>) {
  return (
    <Card className={cn('rounded-lg border-border/60 bg-card/60 transition-colors', className)} {...props}>
      {children}
    </Card>
  );
}

export function AppCardHeader({ className, ...props }: React.ComponentProps<typeof CardHeader>) {
  return <CardHeader className={cn('p-4 pb-2', className)} {...props} />;
}

export function AppCardTitle({ className, ...props }: React.ComponentProps<typeof CardTitle>) {
  return <CardTitle className={cn('text-xs font-medium tracking-tight text-foreground', className)} {...props} />;
}

export function AppCardDescription({ className, ...props }: React.ComponentProps<typeof CardDescription>) {
  return <CardDescription className={cn('text-xs text-muted-foreground', className)} {...props} />;
}

export function AppCardContent({ className, ...props }: React.ComponentProps<typeof CardContent>) {
  return <CardContent className={cn('p-4 pt-2', className)} {...props} />;
}

export function AppCardFooter({ className, ...props }: React.ComponentProps<typeof CardFooter>) {
  return <CardFooter className={cn('p-4 pt-0', className)} {...props} />;
}
